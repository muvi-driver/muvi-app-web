import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useTranslation } from '@/lib/index';

export default function Payouts(){
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [week, setWeek] = useState(''); // YYYY-Www
  const [driver, setDriver] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError } = useQuery<{ items: any[]; total: number; page: number; pageSize: number }>({
    queryKey: ['admin-payouts', { week, driver, status, page, pageSize }],
    queryFn: () => api.adminListPayouts({ week: week || undefined, driver: driver || undefined, status: status as any || undefined, page, pageSize }),
  });

  const genMut = useMutation({
    mutationFn: (w: string) => api.adminGeneratePayouts(w),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-payouts'] }),
  });
  const markMut = useMutation({
    mutationFn: (id: string) => api.adminMarkPayoutPaid(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-payouts'] }),
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">{t('admin.payouts.title') || 'Liquidaciones'}</h1>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <input value={week} onChange={(e) => { setPage(1); setWeek(e.target.value); }} placeholder={t('admin.payouts.filters.weekPlaceholder') || 'Semana (YYYY-Www)'} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <input value={driver} onChange={(e) => { setPage(1); setDriver(e.target.value); }} placeholder={t('admin.payouts.filters.driverPlaceholder') || 'ID conductor'} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none">
          <option value="">{t('admin.payouts.filters.statusAll') || 'Estado (todos)'}</option>
          <option value="pending">{t('admin.payouts.filters.pending') || 'Pendiente'}</option>
          <option value="paid">{t('admin.payouts.filters.paid') || 'Pagado'}</option>
        </select>
        <button
          disabled={!week || genMut.isPending}
          onClick={() => genMut.mutate(week)}
          className="px-3 py-2 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
        >{t('admin.payouts.actions.generateWeek') || 'Generar semana'}</button>
      </div>

      <div className="overflow-x-auto rounded border border-gray-800">
        <table className="min-w-full text-sm">
          <thead className="bg-brand-surface">
            <tr className="text-left">
              <th className="px-4 py-2">{t('admin.payouts.columns.week') || 'Semana'}</th>
              <th className="px-4 py-2">{t('admin.payouts.columns.driver') || 'Conductor'}</th>
              <th className="px-4 py-2">{t('admin.payouts.columns.trips') || 'Viajes'}</th>
              <th className="px-4 py-2">{t('admin.payouts.columns.amount') || 'Monto'}</th>
              <th className="px-4 py-2">{t('admin.payouts.columns.status') || 'Estado'}</th>
              <th className="px-4 py-2">{t('admin.payouts.columns.actions') || 'Acciones'}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="px-4 py-6 text-center text-brand-secondary">{t('admin.payouts.loading') || 'Cargando...'}</td></tr>}
            {isError && <tr><td colSpan={6} className="px-4 py-6 text-center text-red-400">{t('admin.payouts.error') || 'Error al cargar liquidaciones'}</td></tr>}
            {!isLoading && !isError && items.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-brand-secondary">{t('admin.payouts.empty') || 'Sin resultados'}</td></tr>}
            {items.map((po: any) => (
              <tr key={String(po._id)} className="border-t border-gray-800">
                <td className="px-4 py-2">{po.weekIdentifier}</td>
                <td className="px-4 py-2">{po.driverId}</td>
                <td className="px-4 py-2">{po.tripIds?.length || 0}</td>
                <td className="px-4 py-2">${po.amount}</td>
                <td className="px-4 py-2">{po.status}</td>
                <td className="px-4 py-2">
                  {po.status !== 'paid' && (
                    <button
                      disabled={markMut.isPending}
                      onClick={() => markMut.mutate(String(po._id))}
                      className="px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light disabled:opacity-50"
                    >{t('admin.payouts.actions.markPaid') || 'Marcar pagado'}</button>
                  )}
                </td>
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
