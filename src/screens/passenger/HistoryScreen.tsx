import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useUserStore } from '@/store/index';
import { Trip, TripStatus, UserRole } from '@/types';
import { useTranslation } from '@/lib/index';
import RatingModal from "@/components/shared/RatingModal";
import { useNotificationStore } from '@/store/index';

const HistoryScreen = () => {
    const { t } = useTranslation();
    const { user } = useUserStore();
    const addNotification = useNotificationStore(s => s.addNotification);
    const [status, setStatus] = useState<'ANY' | TripStatus>('ANY');
    const [page, setPage] = useState(1);
    const pageSize = 10;
    const [rateOpen, setRateOpen] = useState(false);
    const [rateTrip, setRateTrip] = useState<Trip | null>(null);
    const { data, isLoading, error } = useQuery<{ items: Trip[]; total: number } | any, Error>({
        queryKey: ['passenger-history', { user: user?.id, status, page, pageSize }],
        queryFn: () => api.getTripsPaged(UserRole.PASSENGER, { status: status === 'ANY' ? undefined : status, page, pageSize }),
        enabled: !!user,
    });
    const items: Trip[] = (data?.items as Trip[] | undefined) || [];
    const total = Number(data?.total || 0);
    const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                <h1 className="text-2xl font-bold text-brand-light">{t('history.title')}</h1>
                <p className="text-brand-secondary">{t('history.subtitle')}</p>
            </header>

            <div className="px-6 pt-3 flex items-center gap-3">
                <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value as any); }} className="px-3 py-2 rounded bg-brand-surface text-brand-light border border-gray-700 outline-none">
                    <option value="ANY">{t('history.all') || 'Todos'}</option>
                    <option value={TripStatus.COMPLETED}>{t('history.completed') || 'Completados'}</option>
                    <option value={TripStatus.CANCELLED}>{t('history.cancelled') || 'Cancelados'}</option>
                </select>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto no-scrollbar px-6 pb-24 pt-3">
                {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.history')}</p>}
                {error && <p className="text-red-400 text-center pt-10">{t('errors.loadHistory')}</p>}
                {items.length > 0 ? (
                    items.map(trip => (
                        <div key={trip.id} className="bg-brand-surface-light p-4 rounded-2xl">
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-bold text-brand-light truncate">{trip.origin?.address} → {trip.destination?.address}</p>
                                    <p className="text-sm text-brand-secondary">{trip.scheduledTime}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {trip.status === 'COMPLETED' && (
                                        <button
                                          className="px-3 py-1.5 rounded-xl bg-brand-accent text-brand-dark text-sm font-semibold"
                                          onClick={() => { setRateTrip(trip); setRateOpen(true); }}
                                        >
                                          {t('rating.ratePrompt') || 'Calificar'}
                                        </button>
                                    )}
                                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${trip.status === 'COMPLETED' ? 'bg-green-900/80 text-green-300' : trip.status === 'CANCELLED' ? 'bg-gray-700 text-gray-300' : 'bg-yellow-900/60 text-yellow-300'}`}>{trip.status}</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    !isLoading && (
                        <div className="text-center py-20">
                            <p className="text-brand-secondary">{t('history.noHistory')}</p>
                        </div>
                    )
                )}
            </div>

            <RatingModal
              open={rateOpen}
              onClose={() => setRateOpen(false)}
              onSubmit={(rating, comment) => {
                if (rateTrip) {
                  addNotification(`Calificación enviada (local): ${rating}★`, 'success');
                }
              }}
              title={`Calificar viaje`}
            />
            <div className="px-6 pb-6 mt-2 flex items-center justify-between">
                <div className="text-sm text-brand-secondary">{t('common.total') || 'Total'}: {total}</div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50">{t('common.prev') || 'Anterior'}</button>
                    <span className="text-sm">{page} / {totalPages}</span>
                    <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50">{t('common.next') || 'Siguiente'}</button>
                </div>
            </div>
        </div>
    );
};

export default HistoryScreen;