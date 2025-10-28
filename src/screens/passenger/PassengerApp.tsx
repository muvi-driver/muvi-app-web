import React, { useEffect, useState } from 'react';
import HomeScreen from './HomeScreen';
import BookingScreen from './BookingScreen';
import TrackingScreen from './TrackingScreen';
import HistoryScreen from './HistoryScreen';
import ProfileScreen from './ProfileScreen';
import PlanScreen from './PlanScreen';
import CreatePlanScreen from './CreatePlanScreen';
import SupportScreen from '@/screens/shared/SupportScreen';
import { Trip } from '@/types';
import BottomNav from "@/components/shared/BottomNav";
import { useLocationStore } from '@/store/index';

export type PassengerScreen = 'home' | 'booking' | 'tracking' | 'history' | 'profile' | 'plans' | 'createPlan' | 'support';

const PassengerApp = () => {
    const [activeScreen, setActiveScreen] = useState<PassengerScreen>('home');
    const [trackingTrip, setTrackingTrip] = useState<Trip | null>(null);
    const { setLocation } = useLocationStore();

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setLocation(pos.coords.latitude, pos.coords.longitude),
                () => {},
                { enableHighAccuracy: true, maximumAge: 10_000, timeout: 10_000 }
            );
        }
    }, [setLocation]);

    const navigateTo = (screen: PassengerScreen) => setActiveScreen(screen);
    
    const navigateToTracking = (trip: Trip) => {
        setTrackingTrip(trip);
        setActiveScreen('tracking');
    };
    const navigateToHome = () => setActiveScreen('home');

    const renderContent = () => {
        switch (activeScreen) {
            case 'home':
                return <HomeScreen onBookNewTrip={() => navigateTo('booking')} onTrackTrip={navigateToTracking} onViewPlans={() => navigateTo('plans')} />;
            case 'booking':
                return <BookingScreen onBookingComplete={navigateToHome} onBack={navigateToHome} />;
            case 'tracking':
                return trackingTrip ? <TrackingScreen trip={trackingTrip} onBack={navigateToHome} /> : <HomeScreen onBookNewTrip={() => navigateTo('booking')} onTrackTrip={navigateToTracking} />;
            case 'history':
                return <HistoryScreen />;
            case 'profile':
                return <ProfileScreen navigateTo={navigateTo} />;
            case 'plans':
                return <PlanScreen onCreatePlan={() => navigateTo('createPlan')} onBack={() => navigateTo('profile')} />;
            case 'createPlan':
                return <CreatePlanScreen onPlanCreated={() => navigateTo('plans')} onBack={() => navigateTo('plans')} />;
            case 'support':
                return <SupportScreen onBack={() => navigateTo('profile')} />;
            default:
                return <HomeScreen onBookNewTrip={() => navigateTo('booking')} onTrackTrip={navigateToTracking} />;
        }
    };
    
    const showNav = true;

    return (
        <div className="flex-1 flex flex-col bg-brand-dark">
            <main className="flex-1 overflow-hidden">
                {renderContent()}
            </main>
            {showNav && (
                <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} isDriver={false} />
            )}
        </div>
    );
};

export default PassengerApp;