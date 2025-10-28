import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useUserStore } from '@/store/index';
import { PriceDetail, Trip, Location } from '@/types';
import { calcularTarifa } from '@/services/index';
import PriceDetailCard from "@/components/shared/PriceDetailCard";
import { ArrowLeft, CheckCircle, CreditCard, Loader2 } from 'lucide-react';
import { useTranslation } from '@/lib/index';
import MapDisplay from "@/components/shared/map/MapDisplay";
import { useNotificationStore } from '@/store/index';

interface BookingScreenProps {
    onBookingComplete: () => void;
    onBack: () => void;
}

const BookingScreen: React.FC<BookingScreenProps> = ({ onBookingComplete, onBack }) => {
    const { t } = useTranslation();
    const addNotification = useNotificationStore(state => state.addNotification);
    const [step, setStep] = useState(1);
    const [origin, setOrigin] = useState<Location | null>(null);
    const [destination, setDestination] = useState<Location | null>(null);
    const [scheduledTime, setScheduledTime] = useState('');
    const [priceDetail, setPriceDetail] = useState<PriceDetail | null>(null);
    const [tripDetails, setTripDetails] = useState<{ distanceKm: number; routeGeometry: number[][] } | null>(null);
    const [loadingPrice, setLoadingPrice] = useState(false);

    const user = useUserStore(state => state.user);
    const queryClient = useQueryClient();

    const bookingMutation = useMutation<Trip, Error, Omit<Trip, 'id' | 'status' | 'recargoEvents'>>({
        mutationFn: (tripData) => {
          // This function is currently not used for booking as weekly plans are the focus.
          // It could be repurposed for single, on-demand trips in the future.
          console.log("On-demand trip booking is not the primary flow.", tripData);
          // For now, we'll just simulate success.
          return Promise.resolve({} as Trip);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['trips'] });
            setStep(3);
        }
    });

    const handleStep1Submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!origin || !destination) {
            addNotification(t('errors.map.selectPoints'), 'error');
            return;
        }
        setLoadingPrice(true);
        try {
            const { distanceKm, routeGeometry } = await api.getDistanceAndEta(origin, destination);
            const price = calcularTarifa(distanceKm, scheduledTime);
            
            setTripDetails({ distanceKm, routeGeometry });
            setPriceDetail(price);
            setStep(2);
        } catch (error) {
            console.error("Failed to calculate fare:", error);
            addNotification(t('errors.fareCalculation'), 'error');
        } finally {
            setLoadingPrice(false);
        }
    };
    
    const handleBookingConfirm = () => {
        // This confirms a single trip, which is not the main flow.
        // The main flow is creating a weekly plan proposal.
        // This button is effectively a placeholder in the current business model.
        addNotification("Reserva de viaje único confirmada (simulación).", 'success');
        onBookingComplete();
    };
    
    useEffect(() => {
        const now = new Date();
        now.setHours(now.getHours() + 2);
        now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15);
        setScheduledTime(now.toISOString().slice(0, 16));
    }, []);

    const renderStep1 = () => (
        <form onSubmit={handleStep1Submit} className="space-y-4 flex flex-col h-full">
            <div className="flex-1 rounded-2xl overflow-hidden border border-gray-800">
                <MapDisplay
                    origin={origin}
                    setOrigin={setOrigin}
                    destination={destination}
                    setDestination={setDestination}
                    isPicker={true}
                />
            </div>
            <div>
                <label className="text-sm font-medium text-brand-secondary">{t('booking.dateTimeLabel')}</label>
                <input type="datetime-local" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent" />
            </div>
            <button type="submit" disabled={loadingPrice || !origin || !destination} className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl mt-auto flex items-center justify-center disabled:opacity-50">
                {loadingPrice && <Loader2 className="animate-spin mr-2" />}
                {loadingPrice ? t('booking.calculating') : t('booking.calculateButton')}
            </button>
        </form>
    );

    const renderStep2 = () => (
        <div>
            {priceDetail && <PriceDetailCard priceDetail={priceDetail} />}
            <div className="mt-6 space-y-4">
                <div className="p-4 bg-brand-dark rounded-xl border border-gray-700">
                    <p className="font-semibold flex items-center gap-2"><CreditCard size={20} /> {t('booking.paymentTitle')}</p>
                    <p className="text-sm text-brand-secondary mt-1">{t('booking.paymentSubtitle', { amount: priceDetail?.anticipo50.toLocaleString('es-AR') })}</p>
                </div>
                 <button onClick={handleBookingConfirm} disabled={bookingMutation.isPending} className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl disabled:opacity-50">
                    {bookingMutation.isPending ? t('booking.confirming') : t('booking.confirmButton', { amount: priceDetail?.anticipo50.toLocaleString('es-AR') })}
                </button>
            </div>
        </div>
    );

     const renderStep3 = () => (
        <div className="text-center flex flex-col items-center justify-center h-full">
            <CheckCircle className="w-20 h-20 text-brand-accent mb-4" />
            <h2 className="text-2xl font-bold text-brand-light">{t('booking.successTitle')}</h2>
            <p className="text-brand-secondary mt-2 max-w-sm">{t('booking.successSubtitle')}</p>
            <button onClick={onBookingComplete} className="mt-8 bg-brand-accent text-brand-dark font-bold py-3 px-8 rounded-xl">{t('booking.successButton')}</button>
        </div>
    );
    
    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="flex items-center relative p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                 <button onClick={step === 1 ? onBack : () => setStep(step - 1)} disabled={step === 3} className="absolute left-0 p-2 disabled:opacity-0"><ArrowLeft size={24} /></button>
                 <h1 className="text-2xl font-bold text-brand-light text-center w-full">
                    {step === 1 && t('booking.titleStep1')}
                    {step === 2 && t('booking.titleStep2')}
                    {step === 3 && t('booking.titleStep3')}
                </h1>
            </header>
            <div className="flex-1 flex flex-col px-6 pb-24 pt-4 overflow-y-auto no-scrollbar">
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
            </div>
        </div>
    );
};

export default BookingScreen;