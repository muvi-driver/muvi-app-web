import React, { useState } from 'react';
import MapDisplay from '@/components/shared/map/MapDisplay';
import { Location } from '@/types';

export default function PassengerHome(){
  const [origin, setOrigin] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-gray-800">
        <h1 className="text-xl font-semibold">Pasajero - Inicio</h1>
        <p className="text-sm text-brand-secondary">Seleccione origen y destino tocando el mapa o buscando por dirección.</p>
      </div>
      <div className="flex-1 min-h-0">
        <MapDisplay origin={origin || undefined} destination={destination || undefined} setOrigin={setOrigin as any} setDestination={setDestination as any} isPicker={true} />
      </div>
    </div>
  );
}
