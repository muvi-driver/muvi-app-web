import type { Request, Response } from 'express';
import { Plan } from '../models/Plan';
import { WebhookEvent } from '../models/WebhookEvent';
import { calcularTarifa } from '../../shared/pricing';
import { MercadoPagoConfig, Preference } from 'mercadopago';

const accessToken = process.env.MP_ACCESS_TOKEN || '';
const mpClient = accessToken ? new MercadoPagoConfig({ accessToken }) : null;
const preferenceClient = mpClient ? new Preference(mpClient) : null;
if (!mpClient) {
  console.warn('MP_ACCESS_TOKEN not set. Mercado Pago disabled.');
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
      back_urls: { success: 'https://example.com/success', failure: 'https://example.com/failure', pending: 'https://example.com/pending' },
      notification_url: process.env.MP_WEBHOOK_URL || `${process.env.PUBLIC_URL || 'http://localhost:'+ (process.env.PORT || 3000)}/api/payments/webhook`
    }
  });
  return preference;
}

export async function mpCreateBalancePayment(planId: string) {
  if (!preferenceClient) return { disabled: true } as any;
  const plan = await Plan.findById(planId);
  if (!plan) throw new Error('Plan not found');
  const { saldo } = estimatePlanTotals(plan);
  const unit_price = Math.max(1, Math.round(saldo));
  const preference = await preferenceClient.create({
    body: {
      items: [{ id: String(plan._id), title: `Saldo semana ${plan.name}`, quantity: 1, currency_id: 'ARS', unit_price }],
      back_urls: { success: 'https://example.com/success', failure: 'https://example.com/failure', pending: 'https://example.com/pending' },
      notification_url: process.env.MP_WEBHOOK_URL || `${process.env.PUBLIC_URL || 'http://localhost:'+ (process.env.PORT || 3000)}/api/payments/webhook`
    }
  });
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
    res.status(200).send('ok');
  } catch (e: any) {
    console.error('Webhook error', e);
    res.status(500).send('error');
  }
}
