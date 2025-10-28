import type { Request, Response } from 'express';
import { Plan } from '../models/Plan';
import { WebhookEvent } from '../models/WebhookEvent';
import { Payment } from '../models/Payment';
import { calcularTarifa } from '@/shared/pricing';
import { Recargo } from '../models/Recargo';
import { MercadoPagoConfig, Preference, Payment as MPPayment } from 'mercadopago';

const accessToken = process.env.MP_ACCESS_TOKEN || '';
const mpClient = accessToken ? new MercadoPagoConfig({ accessToken }) : null;
const preferenceClient = mpClient ? new Preference(mpClient) : null;
const paymentClient = mpClient ? new MPPayment(mpClient) : null;
if (!mpClient) {
  console.warn('MP_ACCESS_TOKEN not set. Mercado Pago disabled.');
}

export async function reconcilePayment(mpPaymentId: string) {
  if (!paymentClient || !mpPaymentId) return { ok: false };
  try {
    const payment = await paymentClient.get({ id: mpPaymentId });
    const pbody: any = (payment as any)?.body || payment || {};
    const status = String(pbody.status || '').toLowerCase();
    const statusDetail = String(pbody.status_detail || '');
    const payerEmail = String(pbody.payer?.email || '');
    const description = String(pbody.description || '');
    const prefId = String(pbody.additional_info?.items?.[0]?.id || pbody.order?.id || '');
    const update: any = { mpPaymentId, statusDetail, payerEmail, description };
    if (status === 'approved') update.status = 'approved';
    if (status === 'rejected') update.status = 'rejected';
    if (prefId) {
      await Payment.updateMany({ mpPreferenceId: prefId }, update);
    } else {
      await Payment.updateMany({ mpPaymentId }, update);
    }
    return { ok: true };
  } catch (e) {
    console.error('reconcilePayment error', e);
    return { ok: false };
  }
}

function estimatePlanTotals(plan: any) {
  // Estimar km por viaje si no hay distancia real: 10km
  const trips = Array.isArray(plan.schedule) ? plan.schedule : [];
  let totalPasajero = 0;
  for (const t of trips) {
    const [hh, mm] = String(t.time || '08:00').split(':');
    const date = new Date();
    date.setHours(Number(hh || 8), Number(mm || 0), 0, 0);
    const { totalPasajero: tp } = calcularTarifa(10, date);
    totalPasajero += tp;
  }
  const anticipo = totalPasajero * 0.5;
  const saldo = totalPasajero * 0.5; // recargos se agregan aparte en balance real
  return { totalPasajero, anticipo, saldo };
}

export async function mpCreateReservationPayment(planId: string) {
  if (!preferenceClient) return { disabled: true } as any;
  const plan = await Plan.findById(planId);
  if (!plan) throw new Error('Plan not found');
  const { anticipo } = estimatePlanTotals(plan);
  const unit_price = Math.max(1, Math.round(anticipo));
  const preference = await preferenceClient.create({
    body: {
      items: [{ id: String(plan._id), title: `Anticipo semana ${plan.name}`, quantity: 1, currency_id: 'ARS', unit_price }],
      back_urls: {
        success: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/payments/success`,
        failure: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/payments/failure`,
        pending: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/payments/pending`
      },
      notification_url: process.env.MP_WEBHOOK_URL || `${process.env.PUBLIC_URL || 'http://localhost:3000'}/api/payments/webhook`,
      payment_methods: {
        excluded_payment_types: [
          { id: 'ticket' },
          { id: 'atm' },
          { id: 'debit_card' },
          { id: 'prepaid_card' }
        ],
      }
    }
  });
  // Persist pending payment
  try {
    await Payment.create({ planId: String(plan._id), passengerId: plan.passengerId, amount: unit_price, type: 'reservation', status: 'pending', mpPreferenceId: (preference as any)?.id });
  } catch {}
  return preference;
}

export async function mpCreateBalancePayment(planId: string) {
  if (!preferenceClient) return { disabled: true } as any;
  const plan = await Plan.findById(planId);
  if (!plan) throw new Error('Plan not found');
  const { saldo } = estimatePlanTotals(plan);
  // Add recargo total if exists
  let recargoTotal = 0;
  try {
    const rec = await Recargo.findOne({ planId: String(plan._id) }).lean();
    recargoTotal = Math.max(0, Number(rec?.total || 0));
  } catch {}
  const unit_price = Math.max(1, Math.round(saldo + recargoTotal));
  const preference = await preferenceClient.create({
    body: {
      items: [{ id: String(plan._id), title: `Saldo semana ${plan.name}`, quantity: 1, currency_id: 'ARS', unit_price }],
      back_urls: {
        success: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/payments/success`,
        failure: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/payments/failure`,
        pending: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/payments/pending`
      },
      notification_url: process.env.MP_WEBHOOK_URL || `${process.env.PUBLIC_URL || 'http://localhost:3000'}/api/payments/webhook`,
      payment_methods: {
        excluded_payment_types: [
          { id: 'ticket' },
          { id: 'atm' },
          { id: 'debit_card' },
          { id: 'prepaid_card' }
        ],
      }
    }
  });
  // Persist pending payment
  try {
    await Payment.create({ planId: String(plan._id), passengerId: plan.passengerId, amount: unit_price, type: 'balance', status: 'pending', mpPreferenceId: (preference as any)?.id });
  } catch {}
  return preference;
}

export async function mpWebhookHandler(req: Request, res: Response) {
  try {
    // Idempotencia simple por id de evento
    const eventId = String((req.body && (req.body.id || req.body.data?.id)) || Date.now());
    const exists = await WebhookEvent.findOne({ provider: 'MP', eventId });
    if (exists) return res.status(200).send('ok');
    await WebhookEvent.create({ provider: 'MP', eventId });
    // TODO: validar firma si configuras encabezado x-signature de MP
    console.log('MP webhook event stored', eventId, req.body);
    // Reconcile: if it's a payment event, fetch details
    const dataId = String(req.body?.data?.id || req.body?.id || '');
    const type = String(req.body?.type || req.query?.type || '');
    if (paymentClient && dataId && (type === 'payment' || !type)) {
      try {
        const payment = await paymentClient.get({ id: dataId });
        const pbody: any = (payment as any)?.body || payment || {};
        const status = String(pbody.status || '').toLowerCase();
        const statusDetail = String(pbody.status_detail || '');
        const payerEmail = String(pbody.payer?.email || '');
        const description = String(pbody.description || '');
        const prefId = String(pbody.additional_info?.items?.[0]?.id || pbody.order?.id || '');
        const update: any = { mpPaymentId: dataId, statusDetail, payerEmail, description };
        if (status === 'approved') update.status = 'approved';
        if (status === 'rejected') update.status = 'rejected';
        if (prefId) {
          await Payment.updateMany({ mpPreferenceId: prefId }, update);
        } else {
          await Payment.updateMany({ mpPaymentId: dataId }, update);
        }
      } catch (e) { console.error('MP payments get error', e); }
    }
    res.status(200).send('ok');
  } catch (e: any) {
    console.error('Webhook error', e);
    res.status(500).send('error');
  }
}
