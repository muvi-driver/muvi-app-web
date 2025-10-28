import React from 'react';

export default function StatTile({ label, value, helper }: { label: string; value: React.ReactNode; helper?: React.ReactNode }) {
  return (
    <div className="bg-brand-surface rounded-xl border border-brand-surface-light/60 p-4">
      <div className="text-xs uppercase tracking-wide text-brand-secondary">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
      {helper && <div className="text-xs text-brand-secondary mt-1">{helper}</div>}
    </div>
  );
}
