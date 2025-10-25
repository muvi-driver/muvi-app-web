import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trip, TripStatus } from '../../types';
import { api } from '../../services/api';
import { Navigation } from 'lucide-react';
import { useTranslation } from '../../lib/i18n';
import MapDisplay from '../../components/shared/map/MapDisplay';

interface DriverTripExecutionScreenProps {
    trip: Trip;
    onEndTrip: () => void;
}

const DriverTripExecutionScreen: React.FC<DriverTripExecutionScreenProps> = ({ trip, onEndTrip }) => {
    const { t } = useTranslation();
    const [currentStatus, setCurrentStatus] = useState<TripStatus>(trip.status);
    const queryClient = useQueryClient();
    
    const updateStatusMutation = useMutation<Trip, Error, { tripId: string; status: TripStatus }>({
        mutationFn: ({ tripId, status }) => api.updateTripStatus(tripId, status),
        onSuccess: (data) => {
            setCurrentStatus(data.status);
            queryClient.invalidateQueries({ queryKey: ['trips'] });
            if (data.status === TripStatus.COMPLETED) {
                setTimeout(() => onEndTrip(), 1000);
            }
        },
    });

    const handleUpdateStatus = (status: TripStatus) => {
        updateStatusMutation.mutate({ tripId: trip.id, status });
    };

    const getNextAction = () => {
        switch (currentStatus) {
            case TripStatus.DRIVER_ASSIGNED:
                return { label: t('execution.action.startToPickup'), nextStatus: TripStatus.DRIVER_EN_ROUTE };
            case TripStatus.DRIVER_EN_ROUTE:
                return { label: t('execution.action.arriveAtPickup'), nextStatus: TripStatus.DRIVER_AT_PICKUP };
            case TripStatus.DRIVER_AT_PICKUP:
                return { label: t('execution.action.startTrip'), nextStatus: TripStatus.IN_PROGRESS };
            case TripStatus.IN_PROGRESS:
                return { label: t('execution.action.endTrip'), nextStatus: TripStatus.COMPLETED };
            case TripStatus.COMPLETED:
                return { label: t('execution.action.completed'), nextStatus: TripStatus.COMPLETED, completed: true };
            default:
                return null;
        }
    };

    const nextAction = getNextAction();

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="p-6">
                 <h1 className="text-2xl font-bold text-brand-light">{t('execution.title')}</h1>
                 <p className="text-brand-secondary truncate">{trip.origin.address} → {trip.destination.address}</p>
            </header>
            <div className="flex-1 bg-gray-700 relative overflow-hidden">
                <MapDisplay
                    origin={trip.origin}
                    destination={trip.destination}
                    routeGeometry={trip.routeGeometry}
                    isPicker={false}
                />
                <button className="absolute top-4 right-4 bg-brand-dark p-3 rounded-full shadow-lg">
                    <Navigation size={24} />
                </button>
            </div>
            <div className="p-6 bg-brand-surface rounded-t-2xl shadow-lg -mt-10 relative z-10 space-y-4">
                <div className="flex justify-around">
                    <button className="bg-brand-dark text-brand-light font-semibold py-3 px-4 rounded-xl flex-1 mx-2">{t('execution.recordDelay')}</button>
                    <button className="bg-brand-dark text-brand-light font-semibold py-3 px-4 rounded-xl flex-1 mx-2">{t('execution.addStop')}</button>
                </div>
                {nextAction && (
                    <button
                        onClick={() => !nextAction.completed && handleUpdateStatus(nextAction.nextStatus)}
                        disabled={updateStatusMutation.isPending || nextAction.completed}
                        className="w-full bg-brand-accent text-brand-dark font-bold py-4 rounded-2xl text-lg hover:bg-opacity-90 transition-all duration-300 disabled:opacity-50 disabled:bg-green-500"
                    >
                        {updateStatusMutation.isPending ? t('execution.updating') : nextAction.label}
                    </button>
                )}
            </div>
        </div>
    );
};

export default DriverTripExecutionScreen;