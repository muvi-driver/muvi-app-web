import React from 'react';
import { Trip, TripStatus } from '../../types';
import { Calendar, Clock, MapPin, Play, LocateFixed, ArrowRight } from 'lucide-react';
import { useTranslation } from '../../lib/i18n';

interface TripCardProps {
    trip: Trip;
    isDriver?: boolean;
    onTrack?: () => void;
    onStart?: () => void;
}

const TripCard: React.FC<TripCardProps> = ({ trip, isDriver = false, onTrack, onStart }) => {
    const { t } = useTranslation();

    const statusStyles: { [key in TripStatus]?: { text: string; color: string; bg: string } } = {
        [TripStatus.SCHEDULED]: { text: t('tripStatus.scheduled'), color: 'text-blue-300', bg: 'bg-blue-900/50' },
        [TripStatus.DRIVER_ASSIGNED]: { text: t('tripStatus.assigned'), color: 'text-green-300', bg: 'bg-green-900/50' },
        [TripStatus.DRIVER_EN_ROUTE]: { text: t('tripStatus.en_route'), color: 'text-yellow-300', bg: 'bg-yellow-900/50' },
        [TripStatus.IN_PROGRESS]: { text: t('tripStatus.in_progress'), color: 'text-orange-300', bg: 'bg-orange-900/50' },
        [TripStatus.DRIVER_AT_PICKUP]: { text: t('tripStatus.at_pickup'), color: 'text-teal-300', bg: 'bg-teal-900/50' },
        [TripStatus.COMPLETED]: { text: t('tripStatus.completed'), color: 'text-gray-400', bg: 'bg-gray-700/50' },
        [TripStatus.CANCELLED]: { text: t('tripStatus.cancelled'), color: 'text-red-400', bg: 'bg-red-900/50' },
    };

    const statusInfo = statusStyles[trip.status] || { text: trip.status, color: 'text-brand-secondary', bg: 'bg-gray-700' };
    const date = new Date(trip.scheduledTime);
    
    const canStart = trip.status === TripStatus.DRIVER_ASSIGNED;
    const canTrack = !isDriver && trip.status !== TripStatus.SCHEDULED && trip.status !== TripStatus.COMPLETED;

    return (
        <div className="bg-brand-surface-light p-4 rounded-2xl border border-gray-800 shadow-sm space-y-3">
            <div className="flex justify-between items-start">
                <div className="flex items-center text-sm text-brand-secondary gap-4">
                    <span className="flex items-center gap-1.5"><Calendar size={14} /> {date.toLocaleDateString('es-AR')}</span>
                    <span className="flex items-center gap-1.5"><Clock size={14} /> {date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusInfo.color} ${statusInfo.bg}`}>{statusInfo.text}</span>
            </div>
            <div className="space-y-2 text-brand-light">
                 <div className="flex items-center">
                    <MapPin size={16} className="text-brand-accent mr-2 flex-shrink-0"/>
                    <p className="font-medium truncate">{trip.origin.address}</p>
                 </div>
                 <div className="flex items-center">
                    <ArrowRight size={16} className="text-brand-secondary mr-2 flex-shrink-0"/>
                    <p className="font-medium truncate">{trip.destination.address}</p>
                 </div>
            </div>
            <div className="border-t border-gray-800 pt-3 flex justify-between items-center">
                <div className="text-sm">
                    <p className="text-brand-secondary">{t('trip.estimated')}</p>
                    <p className="text-brand-light font-bold text-lg">
                        ${(isDriver ? trip.priceDetail.totalVisibleConductor : trip.priceDetail.totalVisiblePasajero).toLocaleString('es-AR')}
                    </p>
                </div>
                {canTrack && onTrack && <button onClick={onTrack} className="bg-brand-dark text-brand-accent font-semibold py-2 px-4 rounded-xl flex items-center gap-2"><LocateFixed size={16}/> {t('trip.track')}</button>}
                {isDriver && canStart && onStart && <button onClick={onStart} className="bg-brand-accent text-brand-dark font-bold py-2 px-4 rounded-xl flex items-center gap-2">{t('trip.start')} <Play size={16}/></button>}
            </div>
        </div>
    );
};

export default TripCard;