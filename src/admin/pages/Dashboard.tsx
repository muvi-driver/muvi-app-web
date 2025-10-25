import React from 'react';

export default function Dashboard() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-brand-surface rounded-lg">Viajes</div>
        <div className="p-4 bg-brand-surface rounded-lg">Ingresos</div>
        <div className="p-4 bg-brand-surface rounded-lg">Comisiones</div>
      </div>
    </div>
  );
}
