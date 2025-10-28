
import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface ReplicateTripModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (days: number[], time: string) => void;
    initialTime: string;
    availableDays: number[];
}

const ReplicateTripModal: React.FC<ReplicateTripModalProps> = ({ isOpen, onClose, onConfirm, initialTime, availableDays }) => {
    const { t } = useTranslation();
    const [selectedDays, setSelectedDays] = useState<number[]>([]);
    const [replicateTime, setReplicateTime] = useState(initialTime);

    const handleConfirm = () => {
        onConfirm(selectedDays, replicateTime);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('createPlan.replicateTitle')}</DialogTitle>
                    <DialogDescription>{t('createPlan.replicateSubtitle')}</DialogDescription>
                </DialogHeader>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-4">
                    {availableDays.map(d => (
                        <Button
                            key={d}
                            variant={selectedDays.includes(d) ? 'default' : 'outline'}
                            onClick={() => setSelectedDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])}
                        >
                            {t(`weekdays.${d}` as any)}
                        </Button>
                    ))}
                </div>

                <div>
                    <label htmlFor="replicate-time" className="text-sm font-medium text-brand-secondary">{t('createPlan.replicateTimeLabel')}</label>
                    <Input
                        id="replicate-time"
                        type="time"
                        value={replicateTime}
                        onChange={(e) => setReplicateTime(e.target.value)}
                        className="w-full mt-1"
                    />
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>{t('createPlan.replicateCancel')}</Button>
                    <Button onClick={handleConfirm} disabled={selectedDays.length === 0}>{t('createPlan.replicateApply')}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ReplicateTripModal;
