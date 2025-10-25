import React, { useState } from 'react';
import { Trip } from '../../types';
import DriverHomeScreen from './DriverHomeScreen';
import DriverTripExecutionScreen from './DriverTripExecutionScreen';
import EarningsScreen from './EarningsScreen';
import ProfileScreen from './ProfileScreen';
import SupportScreen from '../shared/SupportScreen';
import BottomNav from '../../components/shared/BottomNav';
import PlanProposalsScreen from './PlanProposalsScreen';

export type DriverScreen = 'proposals' | 'home' | 'execution' | 'earnings' | 'profile' | 'support';

const DriverApp = () => {
    const [activeScreen, setActiveScreen] = useState<DriverScreen>('proposals');
    const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
    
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
            <main className="flex-1 overflow-y-auto">
                {renderContent()}
            </main>
             {showNav && (
                <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} isDriver={true} />
             )}
        </div>
    );
};

export default DriverApp;