import React, { useState, useEffect } from 'react';
import { Location, PlanTripDefinition } from '@/types';
import { useTranslation } from '@/lib/i18n';
import MapDisplay from '@/components/shared/map/MapDisplay';
import { useNotificationStore } from '@/store/notificationStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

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

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl h-[90vh] max-h-[700px] flex flex-col p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle>{t('tripEditor.title', { day: t(`weekdays.${dayOfWeek}` as any) })}</DialogTitle>
                </DialogHeader>
                <div className="flex-1 px-6 rounded-2xl overflow-hidden">
                    <MapDisplay
                        origin={origin}
                        setOrigin={setOrigin}
                        destination={destination}
                        setDestination={setDestination}
                        isPicker={true}
                    />
                </div>
                <div className="px-6">
                    <label htmlFor="trip-time" className="text-sm font-medium text-brand-secondary">{t('tripEditor.timeLabel')}</label>
                    <Input
                        id="trip-time"
                        type="time"
                        value={time}
                        onChange={e => setTime(e.target.value)}
                        required
                        className="w-full mt-1"
                    />
                </div>
                <DialogFooter className="p-6">
                    <DialogClose asChild>
                        <Button type="button" variant="outline">{t('tripEditor.cancelButton')}</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleSave}>{t('tripEditor.saveButton')}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default TripEditorModal;