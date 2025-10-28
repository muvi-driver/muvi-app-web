import React, { useMemo, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/index';
import { PlanStatus, WeeklyPlan, UserRole, User } from '@/types';
import { useTranslation } from '@/lib/index';

export default function Plans() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [status, setStatus] = useState<PlanStatus | 'ANY'>('ANY');
  const [passenger, setPassenger] = useState('');
  const [driver, setDriver] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-plans', { status, passenger, driver, page, pageSize }],
    queryFn: () => api.adminListPlans({ status, passenger: passenger || undefined, driver: driver || undefined, page, pageSize }),
    keepPreviousData: true,
  });

  const assignMut = useMutation({
    mutationFn: ({ id, driverId }: { id: string; driverId?: string }) => api.adminAssignDriver(id, driverId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-plans'] }),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: PlanStatus }) => api.adminUpdatePlanStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-plans'] }),
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  // Driver selector state
  const [selectForPlan, setSelectForPlan] = useState<string | null>(null);
  const [driverQuery, setDriverQuery] = useState('');
  const driversQuery = useQuery({
    queryKey: ['admin-drivers', { driverQuery }],
    queryFn: () => api.adminListUsers({ role: UserRole.DRIVER, query: driverQuery, page: 1, pageSize: 10 }),
  });

  // Preload first page of drivers to map names in table
  const allDrivers = useQuery({
    queryKey: ['admin-drivers-initial'],
    queryFn: () => api.adminListUsers({ role: UserRole.DRIVER, page: 1, pageSize: 100 }),
  });
  const driverMap: Record<string, User> = (allDrivers.data?.items || []).reduce((acc: Record<string, User>, u: User) => { acc[u.id] = u; return acc; }, {} as Record<string, User>);

  // Recargo modal state
  const [recargoForPlan, setRecargoForPlan] = useState<string | null>(null);
  const [recData, setRecData] = useState<{ demoraMinutes: number; paradasCount: number; peajesTotal: number; total: number } | null>(null);
  useEffect(() => {
    (async () => {
      if (recargoForPlan) {
        try {
          const r = await api.getPlanRecargo(recargoForPlan);
          setRecData(r as any);
        } catch { setRecData({ demoraMinutes: 0, paradasCount: 0, peajesTotal: 0, total: 0 }); }
      }
    })();
  }, [recargoForPlan]);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">{t('admin.plans.title') || 'Planes'}</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <select
          value={status}
          onChange={(e) => { setPage(1); setStatus((e.target.value as any) || 'ANY'); }}
          className="w-full sm:w-48 px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none"
        >
          <option value="ANY">{t('admin.plans.filters.all') || 'Todos'}</option>
          <option value={PlanStatus.PROPOSAL}>{t('admin.plans.status.proposal') || 'Propuesta'}</option>
          <option value={PlanStatus.CONFIRMED}>{t('admin.plans.status.confirmed') || 'Confirmado'}</option>
          <option value={PlanStatus.COMPLETED}>{t('admin.plans.status.completed') || 'Completado'}</option>
        </select>
        <input
          value={passenger}
          onChange={(e) => { setPage(1); setPassenger(e.target.value); }}
          placeholder={t('admin.plans.filters.passenger') || 'ID pasajero (opcional)'}
          className="w-full sm:w-64 px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none"
        />
        <input
          value={driver}
          onChange={(e) => { setPage(1); setDriver(e.target.value); }}
          placeholder={t('admin.plans.filters.driver') || 'ID conductor (opcional)'}
          className="w-full sm:w-64 px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none"
        />
      </div>

      {selectForPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="w-full max-w-lg bg-brand-surface rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">{t('admin.plans.assign.title') || 'Seleccionar conductor'}</h2>
              <button onClick={() => setSelectForPlan(null)} className="text-brand-secondary hover:text-brand-light">{t('admin.plans.assign.close') || 'Cerrar'}</button>
            </div>
            <input
              autoFocus
              value={driverQuery}
              onChange={(e) => setDriverQuery(e.target.value)}
              placeholder={t('admin.plans.assign.searchPlaceholder') || 'Buscar conductor por nombre o email'}
              className="w-full px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none mb-3"
            />
            <div className="max-h-64 overflow-y-auto divide-y divide-gray-800">
              {(driversQuery.data?.items as User[] | undefined)?.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-medium">{d.name}</div>
                    <div className="text-xs text-brand-secondary">{d.email}</div>
                  </div>
                  <button
                    disabled={assignMut.isPending}
                    onClick={() => assignMut.mutate({ id: selectForPlan, driverId: d.id })}
                    className="px-3 py-1.5 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
                  >{t('admin.plans.assign.assignButton') || 'Asignar'}</button>
                </div>
              ))}
              {driversQuery.isLoading && <div className="text-sm text-brand-secondary py-2">{t('admin.plans.assign.loading') || 'Cargando...'}</div>}
              {driversQuery.isError && <div className="text-sm text-red-400 py-2">{t('admin.plans.assign.error') || 'Error al cargar conductores'}</div>}
            </div>
          </div>
        </div>
      )}

      {recargoForPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="w-full max-w-lg bg-brand-surface rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">{t('admin.plans.surcharges.title') || 'Recargos del plan'}</h2>
              <button onClick={() => { setRecargoForPlan(null); setRecData(null); }} className="text-brand-secondary hover:text-brand-light">{t('admin.plans.surcharges.close') || 'Cerrar'}</button>
            </div>
            {!recData ? (
              <div className="text-sm text-brand-secondary">{t('admin.plans.surcharges.loading') || 'Cargando...'}</div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2">
                  <label className="text-sm text-brand-secondary">{t('admin.plans.surcharges.delay') || 'Demora (min)'}</label>
                  <input type="number" value={recData.demoraMinutes} onChange={(e)=>setRecData({ ...recData, demoraMinutes: Math.max(0, Number(e.target.value)||0) })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <label className="text-sm text-brand-secondary">{t('admin.plans.surcharges.stops') || 'Paradas'}</label>
                  <input type="number" value={recData.paradasCount} onChange={(e)=>setRecData({ ...recData, paradasCount: Math.max(0, Number(e.target.value)||0) })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <label className="text-sm text-brand-secondary">{t('admin.plans.surcharges.tolls') || 'Peajes ($)'}</label>
                  <input type="number" value={recData.peajesTotal} onChange={(e)=>setRecData({ ...recData, peajesTotal: Math.max(0, Number(e.target.value)||0) })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
                </div>
                <div className="text-right">
                  <button
                    onClick={async ()=>{
                      if (!recargoForPlan || !recData) return;
                      await api.setPlanRecargo(recargoForPlan, { demoraMinutes: recData.demoraMinutes, paradasCount: recData.paradasCount, peajesTotal: recData.peajesTotal });
                      const r = await api.getPlanRecargo(recargoForPlan);
                      setRecData(r as any);
                    }}
                    className="px-4 py-2 rounded bg-brand-accent text-brand-dark font-semibold"
                  >{t('admin.plans.surcharges.save') || 'Guardar'}</button>
                </div>
                <div className="text-sm text-brand-secondary">{t('admin.plans.surcharges.total') || 'Total de recargos (según política actual)'}: <b className="text-brand-light">${recData.total}</b></div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded border border-gray-800">
        <table className="min-w-full text-sm">
          <thead className="bg-brand-surface">
            <tr className="text-left">
              <th className="px-4 py-2">{t('admin.plans.columns.name') || 'Nombre'}</th>
              <th className="px-4 py-2">{t('admin.plans.columns.passenger') || 'Pasajero'}</th>
              <th className="px-4 py-2">{t('admin.plans.columns.driver') || 'Conductor'}</th>
              <th className="px-4 py-2">{t('admin.plans.columns.status') || 'Estado'}</th>
              <th className="px-4 py-2">{t('admin.plans.columns.actions') || 'Acciones'}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-brand-secondary">{t('admin.plans.loading') || 'Cargando...'}</td></tr>
            )}
            {isError && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-red-400">{t('admin.plans.error') || 'Error al cargar planes'}</td></tr>
            )}
            {!isLoading && !isError && items.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-brand-secondary">{t('admin.plans.empty') || 'Sin resultados'}</td></tr>
            )}
            {items.map((p: WeeklyPlan) => (
              <tr key={p.id} className="border-t border-gray-800">
                <td className="px-4 py-2">{p.name}</td>
                <td className="px-4 py-2">{p.passengerName}</td>
                <td className="px-4 py-2">{p.driverId ? (driverMap[p.driverId]?.name || p.driverId) : '-'}</td>
                <td className="px-4 py-2">{p.status}</td>
                <td className="px-4 py-2 flex items-center gap-2">
                  <button
                    onClick={() => { setSelectForPlan(p.id); setDriverQuery(''); }}
                    className="px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light"
                  >{t('admin.plans.actions.assign') || 'Asignar'}</button>
                  <select
                    defaultValue={p.status}
                    onChange={(e) => statusMut.mutate({ id: p.id, status: e.target.value as PlanStatus })}
                    className="px-2 py-1 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none"
                  >
                    <option value={PlanStatus.PROPOSAL}>{t('admin.plans.status.proposal') || 'Propuesta'}</option>
                    <option value={PlanStatus.CONFIRMED}>{t('admin.plans.status.confirmed') || 'Confirmado'}</option>
                    <option value={PlanStatus.COMPLETED}>{t('admin.plans.status.completed') || 'Completado'}</option>
                  </select>
                  <button
                    onClick={() => setRecargoForPlan(p.id)}
                    className="px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light"
                  >{t('admin.plans.actions.surcharges') || 'Recargos'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-brand-secondary">{t('common.total') || 'Total'}: {total}</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50"
          >{t('common.prev') || 'Anterior'}</button>
          <span className="text-sm">{page} / {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50"
          >{t('common.next') || 'Siguiente'}</button>
        </div>
      </div>
    </div>
  );
}
