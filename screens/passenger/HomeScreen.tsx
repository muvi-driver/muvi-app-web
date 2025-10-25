import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useUserStore } from '../../store/userStore';
import { Trip, TripStatus, UserRole } from '../../types';
import TripCard from '../../components/shared/TripCard';
import { PlusCircle } from 'lucide-react';
import { useTranslation } from '../../lib/i18n';

interface HomeScreenProps {
  onBookNewTrip: () => void;
  onTrackTrip: (trip: Trip) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onBookNewTrip, onTrackTrip }) => {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { data: trips, isLoading, error } = useQuery<Trip[], Error>({
    queryKey: ['trips', user?.id, UserRole.PASSENGER],
    queryFn: () => api.getTrips(user!.id, UserRole.PASSENGER),
    enabled: !!user,
    refetchInterval: 5000, // Poll for updates like driver assignment
  });

  const upcomingTrips = trips?.filter(t => t.status !== TripStatus.COMPLETED && t.status !== TripStatus.CANCELLED) || [];
  const activeTrip = upcomingTrips.find(t => t.status === TripStatus.DRIVER_EN_ROUTE || t.status === TripStatus.DRIVER_AT_PICKUP || t.status === TripStatus.IN_PROGRESS);

  return (
    <div className="p-6 h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-brand-light">{t('home.greeting', { name: user?.name.split(' ')[0] })}</h1>
          <p className="text-brand-secondary">{t('home.welcome')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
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
        
        {!isLoading && trips?.length === 0 && (
          <div className="text-center py-20">
            <p className="text-brand-secondary">{t('home.noTrips')}</p>
            <p className="text-sm text-gray-500 mt-2">{t('home.readyForTrip')}</p>
          </div>
        )}
      </div>

      <div className="pt-4 mt-auto">
        <button
          onClick={onBookNewTrip}
          className="w-full bg-brand-accent text-brand-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-2 text-lg hover:bg-opacity-90 transition-all duration-300"
        >
          <PlusCircle size={24} />
          {t('home.scheduleButton')}
        </button>
      </div>
    </div>
  );
};

export default HomeScreen;