import React, { useState, useEffect } from 'react';
import { Location, PlanTripDefinition } from '../../types';
import { useTranslation } from '../../lib/i18n';
import MapDisplay from '../shared/map/MapDisplay';
import { useNotificationStore } from '../../store/notificationStore';

interface TripEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (trip: Omit<PlanTripDefinition, 'dayOfWeek'>) => void;
    dayOfWeek: number;
}

const TripEditorModal: React.FC<TripEditorModalProps> = ({ isOpen, onClose, onSave, dayOfWeek }) => {
    const { t } = useTranslation();
    const addNotification = useNotificationStore(state => state.addNotification);
    const [origin, setOrigin] = useState<Location | null>(null);
    const [destination, setDestination] = useState<Location | null>(null);
    const [time, setTime] = useState('08:00');

    useEffect(() => {
        if (isOpen) {
            setOrigin(null);
            setDestination(null);
            setTime('08:00');
        }
    }, [isOpen]);

    const handleSave = () => {
        if (!origin || !destination) {
            addNotification(t('errors.map.selectPoints'), 'error');
            return;
        }
        onSave({ origin, destination, time });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 z-40 flex items-center justify-center p-4">
            <div className="bg-brand-surface rounded-2xl w-full max-w-md h-[90vh] max-h-[700px] flex flex-col p-6 shadow-lg">
                <h2 className="text-xl font-bold text-brand-light mb-4">{t('tripEditor.title', { day: t(`weekdays.${dayOfWeek}` as any) })}</h2>
                <div className="flex-1 rounded-2xl overflow-hidden border border-gray-800">
                    <MapDisplay
                        origin={origin}
                        setOrigin={setOrigin}
                        destination={destination}
                        setDestination={setDestination}
                        isPicker={true}
                    />
                </div>
                <div className="mt-4">
                    <label className="text-sm font-medium text-brand-secondary">{t('tripEditor.timeLabel')}</label>
                    <input
                        type="time"
                        value={time}
                        onChange={e => setTime(e.target.value)}
                        required
                        className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl"
                    />
                </div>
                <div className="mt-6 flex gap-4">
                    <button onClick={onClose} className="flex-1 bg-brand-surface-light py-3 rounded-xl font-semibold">{t('tripEditor.cancelButton')}</button>
                    <button onClick={handleSave} className="flex-1 bg-brand-accent text-brand-dark py-3 rounded-xl font-bold">{t('tripEditor.saveButton')}</button>
                </div>
            </div>
        </div>
    );
};

export default TripEditorModal;