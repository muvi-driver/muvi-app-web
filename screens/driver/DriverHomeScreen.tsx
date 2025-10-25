import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useUserStore } from '../../store/userStore';
import { Trip, TripStatus, UserRole } from '../../types';
import TripCard from '../../components/shared/TripCard';
import { useTranslation } from '../../lib/i18n';

interface DriverHomeScreenProps {
  onStartTrip: (trip: Trip) => void;
}

const DriverHomeScreen: React.FC<DriverHomeScreenProps> = ({ onStartTrip }) => {
  const { t } = useTranslation();
  const { user } = useUserStore();
  
  const { data: trips, isLoading, error } = useQuery<Trip[], Error>({
    queryKey: ['trips', user?.id, UserRole.DRIVER],
    queryFn: () => api.getTrips(user!.id, UserRole.DRIVER),
    enabled: !!user,
  });

  const assignments = trips?.filter(t => t.status !== TripStatus.COMPLETED && t.status !== TripStatus.CANCELLED) || [];
  
  return (
    <div className="p-6 h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-brand-light">{t('driverHome.mySchedule')}</h1>
          <p className="text-brand-secondary">{t('driverHome.subtitle')}</p>
        </div>
      </header>
      
      <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
        {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.assignments')}</p>}
        {error && <p className="text-red-400 text-center pt-10">{t('errors.loadAssignments')}</p>}

        {assignments.length > 0 ? (
          assignments.map(trip => (
            <TripCard key={trip.id} trip={trip} isDriver onStart={() => onStartTrip(trip)} />
          ))
        ) : (
          !isLoading && (
            <div className="text-center py-20">
              <p className="text-brand-secondary">{t('driverHome.noAssignments')}</p>
              <p className="text-sm text-gray-500 mt-2">{t('driverHome.checkProposals')}</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default DriverHomeScreen;