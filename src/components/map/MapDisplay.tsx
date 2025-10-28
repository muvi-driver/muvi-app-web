import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Location } from '@/types';
import { api } from '@/services/index';
import { useTranslation } from '@/lib/index';
import { Search, Loader2 } from 'lucide-react';
import { useNotificationStore } from '@/store/index';
import { useLocationStore } from '@/store/index';

// Fix Leaflet's default icon path issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapDisplayProps {
    origin?: Location | null;
    destination?: Location | null;
    setOrigin?: (location: Location) => void;
    setDestination?: (location: Location) => void;
    routeGeometry?: number[][];
    isPicker: boolean;
}

const MapUpdater = ({ origin, destination }: { origin?: Location | null; destination?: Location | null; }) => {
    const map = useMap();
    useEffect(() => {
        if (origin && destination) {
            map.fitBounds([
                [origin.lat, origin.lng],
                [destination.lat, destination.lng],
            ], { padding: [50, 50] });
        } else if (origin) {
            map.setView([origin.lat, origin.lng], 15);
        } else if (destination) {
            map.setView([destination.lat, destination.lng], 15);
        }
    }, [origin, destination, map]);

    return null;
};


const MapDisplay: React.FC<MapDisplayProps> = ({ origin, destination, setOrigin, setDestination, routeGeometry, isPicker }) => {
    const { t } = useTranslation();
    const addNotification = useNotificationStore(state => state.addNotification);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const loc = useLocationStore();
    const [mapCenter, setMapCenter] = useState<[number, number]>([
      typeof loc.lat === 'number' ? loc.lat : -34.6037,
      typeof loc.lng === 'number' ? loc.lng : -58.3816
    ]); // prefer user location, fallback CABA
    const [currentRoute, setCurrentRoute] = useState<number[][] | undefined>(routeGeometry);

    const MapClickHandler = () => {
        useMap().on('click', async (e) => {
            if (!isPicker) return;
            const { lat, lng } = e.latlng;
            const location = await api.reverseGeocode(lat, lng);
            if(location) {
                if(!origin && setOrigin) setOrigin(location);
                else if(!destination && setDestination) setDestination(location);
            } else {
                 addNotification(t('errors.map.geocode'), 'error');
            }
        });
        return null;
    }

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        const location = await api.geocodeAddress(searchQuery);
        if (location) {
            if (!origin && setOrigin) {
                setOrigin(location);
            } else if (!destination && setDestination) {
                setDestination(location);
            }
             setMapCenter([location.lat, location.lng]);
        } else {
            addNotification(t('errors.map.geocode'), 'error');
        }
        setIsSearching(false);
        setSearchQuery('');
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch();
        }
    };

    useEffect(() => {
        const fetchRoute = async () => {
            if (origin && destination) {
                try {
                    const { routeGeometry } = await api.getDistanceAndEta(origin, destination);
                    setCurrentRoute(routeGeometry);
                } catch (error) {
                    addNotification(t('errors.map.route'), 'error');
                    setCurrentRoute(undefined);
                }
            } else {
                setCurrentRoute(undefined);
            }
        };
        if (isPicker) {
            fetchRoute();
        }
    }, [origin, destination, isPicker, addNotification, t]);
    
    return (
        <div className="w-full h-full flex flex-col relative">
            {isPicker && (
                 <div className="p-2 bg-brand-dark z-10">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={t('map.searchPlaceholder')}
                            className="flex-1 p-2 bg-brand-surface-light border border-gray-700 rounded-lg outline-none text-sm"
                        />
                        <button type="button" onClick={handleSearch} className="p-2 bg-brand-accent rounded-lg" disabled={isSearching}>
                            {isSearching ? <Loader2 size={20} className="animate-spin text-brand-dark" /> : <Search size={20} className="text-brand-dark" />}
                        </button>
                    </div>
                 </div>
            )}
             <MapContainer key={`map-${origin?.lat}-${destination?.lat}`} center={mapCenter} zoom={13} scrollWheelZoom={true} style={{ flex: 1, zIndex: 0 }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {origin && <Marker position={[origin.lat, origin.lng]} />}
                {destination && <Marker position={[destination.lat, destination.lng]} />}
                {currentRoute && <Polyline positions={currentRoute as L.LatLngExpression[]} color="#10E8E0" weight={5} />}
                <MapUpdater origin={origin} destination={destination} />
                <MapClickHandler />
            </MapContainer>
            {isPicker && (
                <div className="absolute bottom-2 left-2 right-2 z-10 bg-brand-dark/80 backdrop-blur-sm p-2 rounded-lg text-xs space-y-1">
                    <p><b>{t('map.origin')}:</b> {origin ? origin.address : <span className="text-brand-secondary">{t('map.clickToSet')}</span>}</p>
                    <p><b>{t('map.destination')}:</b> {destination ? destination.address : <span className="text-brand-secondary">{t('map.clickToSet')}</span>}</p>
                </div>
            )}
        </div>
    );
};

export default MapDisplay;