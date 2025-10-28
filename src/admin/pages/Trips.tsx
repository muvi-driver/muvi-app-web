import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/index';
import { Trip, TripStatus } from '@/types';
import { useTranslation } from '@/lib/index';

export default function Trips() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [status, setStatus] = useState<TripStatus | ''>('');
  const [driver, setDriver] = useState('');
  const [passenger, setPassenger] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError } = useQuery<{ items: Trip[]; total: number; page: number; pageSize: number }>({
    queryKey: ['admin-trips', { status, driver, passenger, dateFrom, dateTo, page, pageSize }],
    queryFn: () => api.adminListTrips({ status: status || undefined, driver: driver || undefined, passenger: passenger || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined, page, pageSize }),
  });

  const createMut = useMutation({
    mutationFn: api.adminCreateTrip,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-trips'] });
      setCreateOpen(false);
      setCreateForm({ passengerId: '', driverId: '', originAddress: '', originLat: '', originLng: '', destAddress: '', destLat: '', destLng: '', scheduledTime: '' });
    },
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TripStatus }) => api.adminUpdateTripStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-trips'] }),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    passengerId: '',
    driverId: '',
    originAddress: '', originLat: '', originLng: '',
    destAddress: '', destLat: '', destLng: '',
    scheduledTime: '',
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">{t('admin.trips.title') || 'Viajes'}</h1>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <select value={status} onChange={(e) => { setPage(1); setStatus((e.target.value as TripStatus) || ''); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none">
          <option value="">{t('admin.trips.filters.all') || 'Todos'}</option>
          {['PENDING_CONFIRMATION','SCHEDULED','DRIVER_ASSIGNED','DRIVER_EN_ROUTE','DRIVER_AT_PICKUP','IN_PROGRESS','COMPLETED','CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input value={passenger} onChange={(e) => { setPage(1); setPassenger(e.target.value); }} placeholder={t('admin.trips.filters.passenger') || 'ID pasajero'} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <input value={driver} onChange={(e) => { setPage(1); setDriver(e.target.value); }} placeholder={t('admin.trips.filters.driver') || 'ID conductor'} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <input type="datetime-local" value={dateFrom} onChange={(e) => { setPage(1); setDateFrom(e.target.value); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <input type="datetime-local" value={dateTo} onChange={(e) => { setPage(1); setDateTo(e.target.value); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none" />
        <button onClick={() => setCreateOpen(true)} className="px-3 py-2 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light">{t('admin.trips.actions.create') || 'Crear viaje'}</button>
      </div>

      <div className="overflow-x-auto rounded border border-gray-800">
        <table className="min-w-full text-sm">
          <thead className="bg-brand-surface">
            <tr className="text-left">
              <th className="px-4 py-2">{t('admin.trips.columns.passenger') || 'Pasajero'}</th>
              <th className="px-4 py-2">{t('admin.trips.columns.driver') || 'Conductor'}</th>
              <th className="px-4 py-2">{t('admin.trips.columns.origin') || 'Inicio'}</th>
              <th className="px-4 py-2">{t('admin.trips.columns.destination') || 'Fin'}</th>
              <th className="px-4 py-2">{t('admin.trips.columns.scheduled') || 'Programado'}</th>
              <th className="px-4 py-2">{t('admin.trips.columns.status') || 'Estado'}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="px-4 py-6 text-center text-brand-secondary">{t('admin.trips.loading') || 'Cargando...'}</td></tr>}
            {isError && <tr><td colSpan={6} className="px-4 py-6 text-center text-red-400">{t('admin.trips.error') || 'Error al cargar viajes'}</td></tr>}
            {!isLoading && !isError && items.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-brand-secondary">{t('admin.trips.empty') || 'Sin resultados'}</td></tr>}
            {items.map((t: Trip) => (
              <tr key={(t as any)._id || (t as any).id || t.scheduledTime} className="border-t border-gray-800">
                <td className="px-4 py-2">{t.passengerId}</td>
                <td className="px-4 py-2">{t.driverId || '-'}</td>
                <td className="px-4 py-2">{t.origin?.address}</td>
                <td className="px-4 py-2">{t.destination?.address}</td>
                <td className="px-4 py-2">{t.scheduledTime}</td>
                <td className="px-4 py-2">
                  <select
                    defaultValue={t.status}
                    onChange={(e) => statusMut.mutate({ id: (t as any)._id || (t as any).id, status: e.target.value as TripStatus })}
                    className="px-2 py-1 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none"
                  >
                    {['PENDING_CONFIRMATION','SCHEDULED','DRIVER_ASSIGNED','DRIVER_EN_ROUTE','DRIVER_AT_PICKUP','IN_PROGRESS','COMPLETED','CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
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

      {createOpen && (
        <div className="mt-6 border border-gray-800 rounded p-4 bg-brand-surface">
          <h2 className="text-lg font-semibold mb-3">{t('admin.trips.create.title') || 'Crear viaje manual'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input placeholder={t('admin.trips.create.passenger') || 'Passenger ID'} value={createForm.passengerId} onChange={(e) => setCreateForm({ ...createForm, passengerId: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.driver') || 'Driver ID (opcional)'} value={createForm.driverId} onChange={(e) => setCreateForm({ ...createForm, driverId: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.originAddress') || 'Origen dirección'} value={createForm.originAddress} onChange={(e) => setCreateForm({ ...createForm, originAddress: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.originLat') || 'Origen lat'} value={createForm.originLat} onChange={(e) => setCreateForm({ ...createForm, originLat: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.originLng') || 'Origen lng'} value={createForm.originLng} onChange={(e) => setCreateForm({ ...createForm, originLng: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.destAddress') || 'Destino dirección'} value={createForm.destAddress} onChange={(e) => setCreateForm({ ...createForm, destAddress: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.destLat') || 'Destino lat'} value={createForm.destLat} onChange={(e) => setCreateForm({ ...createForm, destLat: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input placeholder={t('admin.trips.create.destLng') || 'Destino lng'} value={createForm.destLng} onChange={(e) => setCreateForm({ ...createForm, destLng: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
            <input type="datetime-local" placeholder={t('admin.trips.create.scheduled') || 'Programado'} value={createForm.scheduledTime} onChange={(e) => setCreateForm({ ...createForm, scheduledTime: e.target.value })} className="px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => createMut.mutate({
                passengerId: createForm.passengerId,
                driverId: createForm.driverId || undefined,
                origin: { address: createForm.originAddress, lat: Number(createForm.originLat), lng: Number(createForm.originLng) },
                destination: { address: createForm.destAddress, lat: Number(createForm.destLat), lng: Number(createForm.destLng) },
                scheduledTime: createForm.scheduledTime,
              })}
              disabled={createMut.isPending}
              className="px-3 py-2 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
            >{t('admin.trips.create.submit') || 'Crear'}</button>
            <button onClick={() => setCreateOpen(false)} className="px-3 py-2 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light">{t('admin.trips.create.cancel') || 'Cancelar'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
