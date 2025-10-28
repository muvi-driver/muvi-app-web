import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { Trip, TripStatus, Driver } from '@/types';
import { Phone, ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/lib/index';
import MapDisplay from "@/components/shared/map/MapDisplay";

interface TrackingScreenProps {
    trip: Trip;
    onBack: () => void;
}

const TrackingScreen: React.FC<TrackingScreenProps> = ({ trip, onBack }) => {
    const { t } = useTranslation();

     const { data: driver } = useQuery<Driver, Error>({
        queryKey: ['driverProfile', trip.driverId],
        queryFn: () => api.getDriverProfile(trip.driverId!),
        enabled: !!trip.driverId,
    });

    const statusMap: { [key in TripStatus]?: { title: string, subtitle: string} } = {
        [TripStatus.DRIVER_ASSIGNED]: { title: t('tracking.status.assigned_title'), subtitle: t('tracking.status.assigned_subtitle') },
        [TripStatus.DRIVER_EN_ROUTE]: { title: t('tracking.status.en_route_title'), subtitle: t('tracking.status.en_route_subtitle') },
        [TripStatus.DRIVER_AT_PICKUP]: { title: t('tracking.status.at_pickup_title'), subtitle: t('tracking.status.at_pickup_subtitle') },
        [TripStatus.IN_PROGRESS]: { title: t('tracking.status.in_progress_title'), subtitle: t('tracking.status.in_progress_subtitle') },
    };

    const statusInfo = statusMap[trip.status] || { title: t('tracking.status.scheduled_title'), subtitle: t('tracking.status.scheduled_subtitle') };

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="flex items-center relative p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                <button onClick={onBack} className="absolute left-0 p-2"><ArrowLeft size={24} /></button>
                <h1 className="text-2xl font-bold text-brand-light text-center w-full">{t('execution.title') || 'En Viaje'}</h1>
            </header>
            <div className="flex-1 bg-gray-700 relative overflow-hidden">
                <MapDisplay
                    origin={trip.origin}
                    destination={trip.destination}
                    routeGeometry={trip.routeGeometry}
                    isPicker={false}
                />
            </div>
            <div className="p-6 bg-brand-surface rounded-t-2xl shadow-lg -mt-10 relative z-10 pb-24">
                <div className="text-center mb-4">
                    <h2 className="text-xl font-bold text-brand-light">{statusInfo.title}</h2>
                    <p className="text-brand-secondary">{statusInfo.subtitle}</p>
                </div>

                {driver && (
                    <div className="flex items-center p-4 bg-brand-dark rounded-2xl">
                        <img src={driver.profilePictureUrl} alt={driver.name} className="w-16 h-16 rounded-full mr-4" />
                        <div className="flex-1">
                            <p className="font-bold text-brand-light">{driver.name}</p>
                            <p className="text-sm text-brand-secondary">{driver.vehicle} - {driver.licensePlate}</p>
                            <p className="text-sm text-brand-secondary">⭐ {driver.rating}</p>
                        </div>
                        <button className="p-3 bg-brand-accent rounded-full">
                            <Phone size={20} className="text-brand-dark"/>
                        </button>
                    </div>
                )}

                <div className="mt-4 text-sm">
                    <p className="text-brand-secondary uppercase text-xs font-bold">{t('trip.origin')}</p>
                    <p className="text-brand-light font-medium">{trip.origin.address}</p>
                    <p className="text-brand-secondary uppercase text-xs font-bold mt-2">{t('trip.destination')}</p>
                    <p className="text-brand-light font-medium">{trip.destination.address}</p>
                </div>
            </div>
        </div>
    );
};

export default TrackingScreen;