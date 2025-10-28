import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useTranslation } from '@/lib/index';

export default function Payments(){
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [passenger, setPassenger] = useState('');
  const [plan, setPlan] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-payments', { status, type, passenger, plan, page, pageSize }],
    queryFn: () => api.adminListPayments({ status: status as any || undefined, type: type as any || undefined, passenger: passenger || undefined, plan: plan || undefined, page, pageSize }),
    keepPreviousData: true,
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detail = useQuery({
    queryKey: ['admin-payment', selectedId],
    queryFn: () => api.adminGetPayment(selectedId as string),
    enabled: !!selectedId,
  });
  const reconcileMut = useMutation({
    mutationFn: (id: string) => api.adminReconcilePayment(id),
    onSuccess: () => {
      if (selectedId) {
        qc.invalidateQueries({ queryKey: ['admin-payment', selectedId] });
      }
      qc.invalidateQueries({ queryKey: ['admin-payments'] });
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">{t('admin.payments.title') || 'Pagos'}</h1>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none">
          <option value="">{t('admin.payments.filters.statusAll') || 'Estado (todos)'}</option>
          <option value="pending">{t('admin.payments.status.pending') || 'Pendiente'}</option>
          <option value="approved">{t('admin.payments.status.approved') || 'Aprobado'}</option>
          <option value="rejected">{t('admin.payments.status.rejected') || 'Rechazado'}</option>
        </select>
        <select value={type} onChange={(e) => { setPage(1); setType(e.target.value); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none">
          <option value="">{t('admin.payments.filters.typeAll') || 'Tipo (todos)'}</option>
          <option value="reservation">{t('admin.payments.type.reservation') || 'Anticipo'}</option>
          <option value="balance">{t('admin.payments.type.balance') || 'Saldo'}</option>
        </select>
        <input value={passenger} onChange={(e) => { setPage(1); setPassenger(e.target.value); }} placeholder={t('admin.payments.filters.passengerPlaceholder') || 'ID pasajero'} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <input value={plan} onChange={(e) => { setPage(1); setPlan(e.target.value); }} placeholder={t('admin.payments.filters.planPlaceholder') || 'ID plan'} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
      </div>

      {selectedId && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50" onClick={() => setSelectedId(null)}>
          <div className="w-full sm:max-w-lg bg-brand-surface rounded-t-lg sm:rounded-lg p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">{t('admin.payments.detail.title') || 'Detalle de pago'}</h2>
              <button onClick={() => setSelectedId(null)} className="text-brand-secondary hover:text-brand-light">{t('admin.payments.detail.close') || 'Cerrar'}</button>
            </div>
            {detail.isLoading && <div className="text-brand-secondary">{t('admin.payments.detail.loading') || 'Cargando...'}</div>}
            {detail.isError && <div className="text-red-400">{t('admin.payments.detail.error') || 'Error al cargar detalle'}</div>}
            {detail.data && (
              <div className="space-y-2 text-sm">
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.id') || 'ID'}:</span> {(detail.data as any)._id}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.plan') || 'Plan'}:</span> {(detail.data as any).planId}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.passenger') || 'Pasajero'}:</span> {(detail.data as any).passengerId}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.type') || 'Tipo'}:</span> {(detail.data as any).type}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.amount') || 'Monto'}:</span> ${(detail.data as any).amount}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.status') || 'Estado'}:</span> {(detail.data as any).status}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.mpPaymentId') || 'MP Payment ID'}:</span> {(detail.data as any).mpPaymentId || '-'}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.mpPreferenceId') || 'MP Pref ID'}:</span> {(detail.data as any).mpPreferenceId || '-'}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.statusDetail') || 'Status detail'}:</span> {(detail.data as any).statusDetail || '-'}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.payerEmail') || 'Payer email'}:</span> {(detail.data as any).payerEmail || '-'}</div>
                <div><span className="text-brand-secondary">{t('admin.payments.detail.fields.description') || 'Descripción'}:</span> {(detail.data as any).description || '-'}</div>
                <div className="pt-2">
                  <button
                    disabled={reconcileMut.isPending || !(detail.data as any).mpPaymentId}
                    onClick={() => selectedId && reconcileMut.mutate(selectedId)}
                    className="px-3 py-2 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
                  >{t('admin.payments.detail.refresh') || 'Refrescar estado'}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded border border-gray-800">
        <table className="min-w-full text-sm">
          <thead className="bg-brand-surface">
            <tr className="text-left">
              <th className="px-4 py-2">{t('admin.payments.columns.plan') || 'Plan'}</th>
              <th className="px-4 py-2">{t('admin.payments.columns.passenger') || 'Pasajero'}</th>
              <th className="px-4 py-2">{t('admin.payments.columns.type') || 'Tipo'}</th>
              <th className="px-4 py-2">{t('admin.payments.columns.amount') || 'Monto'}</th>
              <th className="px-4 py-2">{t('admin.payments.columns.status') || 'Estado'}</th>
              <th className="px-4 py-2">{t('admin.payments.columns.created') || 'Creado'}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="px-4 py-6 text-center text-brand-secondary">{t('admin.payments.loading') || 'Cargando...'}</td></tr>}
            {isError && <tr><td colSpan={6} className="px-4 py-6 text-center text-red-400">{t('admin.payments.error') || 'Error al cargar pagos'}</td></tr>}
            {!isLoading && !isError && items.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-brand-secondary">{t('admin.payments.empty') || 'Sin resultados'}</td></tr>}
            {items.map((p: any) => (
              <tr key={String(p._id)} className="border-t border-gray-800 hover:bg-brand-surface-light cursor-pointer" onClick={() => setSelectedId(String(p._id))}>
                <td className="px-4 py-2">{p.planId}</td>
                <td className="px-4 py-2">{p.passengerId}</td>
                <td className="px-4 py-2">{p.type}</td>
                <td className="px-4 py-2">${p.amount}</td>
                <td className="px-4 py-2">{p.status}</td>
                <td className="px-4 py-2">{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-brand-secondary">{t('common.total') || 'Total'}: {total}</div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50">{t('common.prev') || 'Anterior'}</button>
          <span className="text-sm">{page} / {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50">{t('common.next') || 'Siguiente'}</button>
        </div>
      </div>

    </div>
  );
}
