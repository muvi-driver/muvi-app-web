import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useUserStore } from '@/store/index';
import { Trip, TripStatus, UserRole } from '@/types';
import TripCard from "@/components/shared/TripCard";
import { useTranslation } from '@/lib/index';
import RatingModal from "@/components/shared/RatingModal";
import { useNotificationStore } from '@/store/index';

interface DriverHomeScreenProps {
  onStartTrip: (trip: Trip) => void;
}

const DriverHomeScreen: React.FC<DriverHomeScreenProps> = ({ onStartTrip }) => {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const addNotification = useNotificationStore(s => s.addNotification);
  const [histPage, setHistPage] = useState(1);
  const pageSize = 10;
  const { data: trips, isLoading, error } = useQuery<Trip[], Error>({
    queryKey: ['trips', user?.id, UserRole.DRIVER],
    queryFn: () => api.getTrips(user!.id, UserRole.DRIVER),
    enabled: !!user,
    refetchInterval: 5000,
  });

  const all: Trip[] = trips || [];
  const assignments = all.filter(t => t.status !== TripStatus.COMPLETED && t.status !== TripStatus.CANCELLED);
  const completed = all.filter(t => t.status === TripStatus.COMPLETED);
  const total = completed.length;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);
  const histList = completed.slice((histPage - 1) * pageSize, histPage * pageSize);
  const [rateOpen, setRateOpen] = useState(false);
  const [rateTrip, setRateTrip] = useState<Trip | null>(null);
  
  return (
    <div className="h-full flex flex-col bg-brand-dark">
      <header className="flex justify-between items-center p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
        <div>
          <h1 className="text-2xl font-bold text-brand-light">{t('driverHome.mySchedule')}</h1>
          <p className="text-brand-secondary">{t('driverHome.subtitle')}</p>
        </div>
      </header>
      
      <div className="flex-1 overflow-y-auto space-y-6 no-scrollbar px-6 pb-24 pt-3">
        <section>
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-700/40 to-indigo-500/20 border border-indigo-700">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-indigo-200 font-semibold">{t('driverHome.referral.title')}</p>
                <h3 className="text-brand-light font-bold text-lg">{t('driverHome.referral.headline')}</h3>
                <p className="text-sm text-brand-secondary">{t('driverHome.referral.body')}</p>
                <div className="mt-2 text-sm text-brand-light">
                  <span className="opacity-70 mr-2">{t('driverHome.referral.yourCode')}</span>
                  <span className="font-mono bg-brand-dark/60 px-2 py-1 rounded">{user?.id}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 min-w-[140px]">
                <button
                  className="px-3 py-1.5 rounded-xl bg-brand-accent text-brand-dark text-sm font-semibold"
                  onClick={async () => { try { await navigator.clipboard.writeText(String(user?.id || '')); } catch {} }}
                >
                  {t('driverHome.referral.copy')}
                </button>
                <button
                  className="px-3 py-1.5 rounded-xl bg-brand-surface text-brand-secondary border border-gray-700 text-sm font-semibold"
                  onClick={async () => {
                    const text = t('driverHome.referral.shareText', { code: user?.id });
                    if ((navigator as any).share) {
                      try { await (navigator as any).share({ title: 'Muvi', text }); } catch {}
                    } else {
                      try { await navigator.clipboard.writeText(text); } catch {}
                    }
                  }}
                >
                  {t('driverHome.referral.share')}
                </button>
              </div>
            </div>
          </div>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-brand-light mb-2">{t('driverHome.upcoming') || 'Próximos'}</h2>
          {isLoading && <p className="text-brand-secondary text-center pt-6">{t('loading.assignments')}</p>}
          {error && <p className="text-red-400 text-center pt-6">{t('errors.loadAssignments')}</p>}
          {assignments.length > 0 ? (
            assignments.map(trip => (
              <TripCard key={trip.id} trip={trip} isDriver onStart={() => onStartTrip(trip)} />
            ))
          ) : (
            !isLoading && (
              <div className="text-center py-10">
                <p className="text-brand-secondary">{t('driverHome.noAssignments')}</p>
                <p className="text-sm text-gray-500 mt-2">{t('driverHome.checkProposals')}</p>
              </div>
            )
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-brand-light mb-2">{t('driverHome.history') || 'Historial'}</h2>
          {isLoading && <p className="text-brand-secondary text-center pt-6">{t('loading.history') || 'Cargando historial...'}</p>}
          {error && <p className="text-red-400 text-center pt-6">{t('errors.loadHistory') || 'Error al cargar historial'}</p>}
          {histList.length > 0 ? (
            <div className="space-y-3">
              {histList.map(trip => (
                <div key={trip.id} className="space-y-2">
                  <TripCard trip={trip} isDriver />
                  {trip.status === TripStatus.COMPLETED && (
                    <div className="flex justify-end">
                      <button
                        className="px-3 py-1.5 rounded-xl bg-brand-accent text-brand-dark text-sm font-semibold"
                        onClick={() => { setRateTrip(trip); setRateOpen(true); }}
                      >
                        {t('rating.ratePrompt') || 'Calificar'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            !isLoading && (
              <div className="text-center py-10">
                <p className="text-brand-secondary">{t('driverHome.noHistory') || 'Sin viajes completados'}</p>
              </div>
            )
          )}
          <div className="flex items-center justify-between mt-3">
            <div className="text-sm text-brand-secondary">{t('common.total') || 'Total'}: {total}</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setHistPage((p) => Math.max(1, p - 1))} disabled={histPage <= 1} className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50">{t('common.prev') || 'Anterior'}</button>
              <span className="text-sm">{histPage} / {totalPages}</span>
              <button onClick={() => setHistPage((p) => Math.min(totalPages, p + 1))} disabled={histPage >= totalPages} className="px-3 py-1.5 rounded bg-brand-surface text-brand-secondary hover:text-brand-light disabled:opacity-50">{t('common.next') || 'Siguiente'}</button>
            </div>
          </div>
        </section>
        <RatingModal
          open={rateOpen}
          onClose={() => setRateOpen(false)}
          onSubmit={(rating) => {
            if (rateTrip) addNotification(`Calificación enviada (local): ${rating}★`, 'success');
          }}
          title={`Calificar viaje`}
        />
      </div>
    </div>
  );
};

export default DriverHomeScreen;