import React, { useMemo, useState } from 'react';
import { PlanTripDefinition } from '@/types';
import { useTranslation } from '@/lib/i18n';
import TripEditorModal from './TripEditorModal';
import ReplicateTripModal from './ReplicateTripModal';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface WeeklyCalendarEditorProps {
    schedule: PlanTripDefinition[];
    setSchedule: React.Dispatch<React.SetStateAction<PlanTripDefinition[]>>;
}

const weekDays = [1, 2, 3, 4, 5, 6, 0]; // Mon, Tue, Wed, Thu, Fri, Sat, Sun

const WeeklyCalendarEditor: React.FC<WeeklyCalendarEditorProps> = ({ schedule, setSchedule }) => {
    const { t } = useTranslation();
    const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
    const [isReplicateModalOpen, setIsReplicateModalOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [lastTripTime, setLastTripTime] = useState('');

    const handleAddTripClick = (day: number) => {
        setSelectedDay(day);
        setIsEditorModalOpen(true);
    };

    const handleSaveTrip = (trip: Omit<PlanTripDefinition, 'dayOfWeek'>) => {
        if (selectedDay === null) return;
        setSchedule(prev => [...prev, { ...trip, dayOfWeek: selectedDay }]);
        setLastTripTime(trip.time);
        setIsReplicateModalOpen(true); // Open replicate modal after saving a trip
    };

    const handleConfirmReplicate = (days: number[], time: string) => {
        if (selectedDay === null) return;
        setSchedule(prev => {
            const next = [...prev];
            const lastAddedTrip = next.find(p => p.dayOfWeek === selectedDay && p.time === lastTripTime);
            if (!lastAddedTrip) return prev; // Should not happen

            for (const d of days) {
                const exists = next.some(s => s.dayOfWeek === d && s.time === time);
                if (!exists) {
                    next.push({
                        ...lastAddedTrip,
                        dayOfWeek: d,
                        time: time,
                    });
                }
            }
            return next;
        });
    };

    const availableReplicateDays = useMemo(() => selectedDay === null ? [] : weekDays.filter(d => d !== selectedDay), [selectedDay]);

    return (
        <div className="space-y-4">
            {weekDays.map(day => {
                const tripsForDay = schedule.filter(s => s.dayOfWeek === day).sort((a, b) => a.time.localeCompare(b.time));
                return (
                    <Card key={day}>
                        <CardHeader className="flex flex-row items-center justify-between py-4">
                            <CardTitle className="text-base">{t(`weekdays.${day}` as any)}</CardTitle>
                            <Button variant="ghost" size="icon" onClick={() => handleAddTripClick(day)}>
                                <Plus className="h-5 w-5" />
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="space-y-2">
                                {tripsForDay.length > 0 ? (
                                    tripsForDay.map((trip, index) => (
                                        <div key={index} className="text-sm bg-brand-surface p-3 rounded-lg border border-brand-border">
                                            <p className="font-semibold text-brand-light">{trip.time}</p>
                                            <p className="text-brand-secondary truncate text-xs">{trip.origin.address} → {trip.destination.address}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-brand-secondary italic px-3">{t('createPlan.addTripPrompt')}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )
            })}

            {selectedDay !== null && (
                <TripEditorModal 
                    isOpen={isEditorModalOpen}
                    onClose={() => setIsEditorModalOpen(false)}
                    onSave={handleSaveTrip}
                    dayOfWeek={selectedDay}
                />
            )}

            <ReplicateTripModal 
                isOpen={isReplicateModalOpen}
                onClose={() => setIsReplicateModalOpen(false)}
                onConfirm={handleConfirmReplicate}
                initialTime={lastTripTime}
                availableDays={availableReplicateDays}
            />
        </div>
    );
};

export default WeeklyCalendarEditor;