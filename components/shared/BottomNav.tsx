import React from 'react';
import { Home, List, User, DollarSign, FileText } from 'lucide-react';
import { PassengerScreen } from '../../screens/passenger/PassengerApp';
import { DriverScreen } from '../../screens/driver/DriverApp';
import { useTranslation } from '../../lib/i18n';

interface PassengerNavItem {
    id: PassengerScreen;
    labelKey: string;
    icon: React.ReactNode;
}

interface DriverNavItem {
    id: DriverScreen;
    labelKey: string;
    icon: React.ReactNode;
}

const passengerNavItems: PassengerNavItem[] = [
    { id: 'home', labelKey: 'nav.home', icon: <Home size={24} /> },
    { id: 'history', labelKey: 'nav.history', icon: <List size={24} /> },
    { id: 'profile', labelKey: 'nav.profile', icon: <User size={24} /> },
];

const driverNavItems: DriverNavItem[] = [
    { id: 'proposals', labelKey: 'nav.proposals', icon: <FileText size={24} /> },
    { id: 'home', labelKey: 'nav.mySchedule', icon: <Home size={24} /> },
    { id: 'earnings', labelKey: 'nav.earnings', icon: <DollarSign size={24} /> },
    { id: 'profile', labelKey: 'nav.profile', icon: <User size={24} /> },
];

type PassengerNavProps = {
    activeScreen: PassengerScreen;
    setActiveScreen: (screen: PassengerScreen) => void;
    isDriver: false;
};

type DriverNavProps = {
    activeScreen: DriverScreen;
    setActiveScreen: (screen: DriverScreen) => void;
    isDriver: true;
};

type BottomNavProps = PassengerNavProps | DriverNavProps;

const BottomNav: React.FC<BottomNavProps> = (props) => {
    const { t } = useTranslation();

    if (props.isDriver) {
        return (
            <nav className="bg-brand-surface-light p-2 border-t border-gray-800">
                <div className="flex justify-around items-center">
                    {driverNavItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => props.setActiveScreen(item.id)}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors duration-300 w-24 ${props.activeScreen === item.id ? 'text-brand-accent' : 'text-brand-secondary'}`}
                        >
                            {item.icon}
                            <span className="text-xs font-medium mt-1">{t(item.labelKey)}</span>
                        </button>
                    ))}
                </div>
            </nav>
        );
    }
    
    // FIX: Use `props.activeScreen` and `props.setActiveScreen` directly instead of destructuring to help TypeScript with type narrowing in the discriminated union.
    return (
        <nav className="bg-brand-surface-light p-2 border-t border-gray-800">
            <div className="flex justify-around items-center">
                {passengerNavItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => props.setActiveScreen(item.id)}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors duration-300 w-24 ${props.activeScreen === item.id ? 'text-brand-accent' : 'text-brand-secondary'}`}
                    >
                        {item.icon}
                        <span className="text-xs font-medium mt-1">{t(item.labelKey)}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};

export default BottomNav;
