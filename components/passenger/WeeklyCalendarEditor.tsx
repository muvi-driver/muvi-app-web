import React, { useState } from 'react';
import { PlanTripDefinition } from '../../types';
import { useTranslation } from '../../lib/i18n';
import TripEditorModal from './TripEditorModal';
import { Plus } from 'lucide-react';

interface WeeklyCalendarEditorProps {
    schedule: PlanTripDefinition[];
    setSchedule: React.Dispatch<React.SetStateAction<PlanTripDefinition[]>>;
}

const weekDays = [1, 2, 3, 4, 5, 6, 0]; // Mon, Tue, Wed, Thu, Fri, Sat, Sun

const WeeklyCalendarEditor: React.FC<WeeklyCalendarEditorProps> = ({ schedule, setSchedule }) => {
    const { t } = useTranslation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);

    const handleAddTripClick = (day: number) => {
        setSelectedDay(day);
        setIsModalOpen(true);
    };

    const handleSaveTrip = (trip: Omit<PlanTripDefinition, 'dayOfWeek'>) => {
        if (selectedDay === null) return;
        setSchedule(prev => [...prev, { ...trip, dayOfWeek: selectedDay }]);
    };
    
    return (
        <div className="bg-brand-dark p-3 rounded-2xl flex-1 overflow-y-auto no-scrollbar">
            <div className="space-y-3">
                {weekDays.map(day => {
                    const tripsForDay = schedule.filter(s => s.dayOfWeek === day);
                    return (
                        <div key={day} className="bg-brand-surface-light p-3 rounded-xl">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-brand-light">{t(`weekdays.${day}` as any)}</h3>
                                <button onClick={() => handleAddTripClick(day)} className="p-1 bg-brand-accent/20 text-brand-accent rounded-full">
                                    <Plus size={16} />
                                </button>
                            </div>
                            <div className="space-y-2">
                                {tripsForDay.length > 0 ? (
                                    tripsForDay.map((trip, index) => (
                                        <div key={index} className="text-xs bg-brand-dark p-2 rounded-lg">
                                            <p className="font-semibold text-brand-light">{trip.time}</p>
                                            <p className="text-brand-secondary truncate">{trip.origin.address} → {trip.destination.address}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-brand-secondary italic">{t('createPlan.addTripPrompt')}</p>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {selectedDay !== null && (
                 <TripEditorModal 
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveTrip}
                    dayOfWeek={selectedDay}
                />
            )}
        </div>
    );
};

export default WeeklyCalendarEditor;