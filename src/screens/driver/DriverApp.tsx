import React, { useEffect, useState } from 'react';
import { Trip } from '@/types';
import DriverHomeScreen from './DriverHomeScreen';
import DriverTripExecutionScreen from './DriverTripExecutionScreen';
import EarningsScreen from './EarningsScreen';
import ProfileScreen from './ProfileScreen';
import SupportScreen from '@/screens/shared/SupportScreen';
import BottomNav from "@/components/shared/BottomNav";
import PlanProposalsScreen from './PlanProposalsScreen';
import { useLocationStore } from '@/store/index';

export type DriverScreen = 'proposals' | 'home' | 'execution' | 'earnings' | 'profile' | 'support';

const DriverApp = () => {
    const [activeScreen, setActiveScreen] = useState<DriverScreen>('proposals');
    const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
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
    
    const navigateTo = (screen: DriverScreen) => setActiveScreen(screen);

    const startTrip = (trip: Trip) => {
        setActiveTrip(trip);
        navigateTo('execution');
    };
    
    const endTrip = () => {
        setActiveTrip(null);
        navigateTo('home');
    }

    const renderContent = () => {
        switch (activeScreen) {
            case 'proposals':
                return <PlanProposalsScreen />;
            case 'home':
                return <DriverHomeScreen onStartTrip={startTrip} />;
            case 'execution':
                return activeTrip ? <DriverTripExecutionScreen trip={activeTrip} onEndTrip={endTrip} /> : <DriverHomeScreen onStartTrip={startTrip} />;
            case 'earnings':
                return <EarningsScreen />;
            case 'profile':
                return <ProfileScreen navigateTo={navigateTo} />;
            case 'support':
                return <SupportScreen onBack={() => navigateTo('profile')} />;
            default:
                return <PlanProposalsScreen />;
        }
    };

    const showNav = !['execution', 'support'].includes(activeScreen);

    return (
        <div className="flex-1 flex flex-col bg-brand-dark">
            <main className="flex-1 overflow-hidden">
                {renderContent()}
            </main>
             {showNav && (
                <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} isDriver={true} />
             )}
        </div>
    );
};

export default DriverApp;