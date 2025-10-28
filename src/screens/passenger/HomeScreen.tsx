import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useUserStore } from '@/store/index';
import { Trip, TripStatus, UserRole } from '@/types';
import TripCard from "@/components/shared/TripCard";
import { PlusCircle } from 'lucide-react';
import { useTranslation } from '@/lib/index';

interface HomeScreenProps {
  onBookNewTrip: () => void;
  onTrackTrip: (trip: Trip) => void;
  onViewPlans?: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onBookNewTrip, onTrackTrip, onViewPlans }) => {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const [now, setNow] = useState<Date>(new Date());
  const promoEnd = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d;
  }, []);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const remaining = useMemo(() => {
    const diff = promoEnd.getTime() - now.getTime();
    const clamp = Math.max(0, diff);
    const days = Math.floor(clamp / (1000 * 60 * 60 * 24));
    const hours = Math.floor((clamp % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((clamp % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((clamp % (1000 * 60)) / 1000);
    return { days, hours, minutes, seconds };
  }, [now, promoEnd]);
  const { data: trips, isLoading, error } = useQuery<Trip[], Error>({
    queryKey: ['trips', user?.id, UserRole.PASSENGER],
    queryFn: () => api.getTrips(user!.id, UserRole.PASSENGER),
    enabled: !!user,
    refetchInterval: 5000,
  });

  const upcomingTrips = (trips || []).filter(t => t.status !== TripStatus.COMPLETED && t.status !== TripStatus.CANCELLED);
  const activeTrip = upcomingTrips.find(t => t.status === TripStatus.DRIVER_EN_ROUTE || t.status === TripStatus.DRIVER_AT_PICKUP || t.status === TripStatus.IN_PROGRESS);

  return (
    <div className="h-full flex flex-col bg-brand-dark">
      <header className="flex justify-between items-center p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
        <div>
          <h1 className="text-2xl font-bold text-brand-light">{t('home.greeting', { name: user?.name.split(' ')[0] })}</h1>
          <p className="text-brand-secondary">{t('home.welcome')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar px-6 pb-24 pt-3">
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-700/40 to-emerald-500/20 border border-emerald-700">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-emerald-200 font-semibold">{t('home.promo.limited')}</p>
              <h3 className="text-brand-light font-bold text-lg">{t('home.promo.title')}</h3>
              <p className="text-sm text-brand-secondary">{t('home.promo.subtitle')}</p>
            </div>
            <div className="text-center min-w-[120px]">
              <p className="text-xs text-brand-secondary">{t('home.promo.endsIn')}</p>
              <div className="text-brand-light font-mono font-semibold">
                {remaining.days}d {String(remaining.hours).padStart(2,'0')}:{String(remaining.minutes).padStart(2,'0')}:{String(remaining.seconds).padStart(2,'0')}
              </div>
            </div>
          </div>
        </div>
        {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.trips')}</p>}
        {error && <p className="text-red-400 text-center pt-10">{t('errors.loadTrips')}</p>}
        
        {activeTrip && (
            <div>
                <h2 className="text-lg font-semibold text-brand-light mb-2">{t('home.currentTrip')}</h2>
                <TripCard trip={activeTrip} onTrack={() => onTrackTrip(activeTrip)} />
            </div>
        )}

        {upcomingTrips.length > 0 && (
            <div>
                <h2 className="text-lg font-semibold text-brand-light mb-2 mt-4">{t('home.upcomingTrips')}</h2>
                {upcomingTrips.filter(t => t.id !== activeTrip?.id).map(trip => (
                    <TripCard key={trip.id} trip={trip} onTrack={() => onTrackTrip(trip)} />
                ))}
            </div>
        )}
        
        {!isLoading && (trips || []).length === 0 && (
          <div className="text-center py-20">
            <p className="text-brand-secondary">{t('home.noTrips')}</p>
            <p className="text-sm text-gray-500 mt-2">{t('home.readyForTrip')}</p>
          </div>
        )}
      </div>

      <div className="pt-4 mt-auto space-y-3 px-6 pb-6">
        <button
          onClick={onBookNewTrip}
          className="w-full bg-brand-accent text-brand-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-2 text-lg hover:bg-opacity-90 transition-all duration-300"
        >
          <PlusCircle size={24} />
          {t('home.scheduleButton')}
        </button>
        {onViewPlans && (
          <button
            onClick={onViewPlans}
            className="w-full bg-brand-surface text-brand-secondary border border-gray-700 font-semibold py-3 rounded-2xl"
          >
            {t('home.viewPlans') || 'Ver mis planes'}
          </button>
        )}
      </div>
    </div>
  );
};

export default HomeScreen;