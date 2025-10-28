import React from 'react';
import { useTranslation } from '@/lib/index';

export default function Drivers(){
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-semibold mb-4">{t('admin.drivers.title') || 'Conductores'}</h1></div>;
}
