import React from 'react';
import { PriceDetail } from '../../types';
import { useTranslation } from '../../lib/i18n';

interface PriceDetailCardProps {
    priceDetail: PriceDetail;
}

const PriceDetailCard: React.FC<PriceDetailCardProps> = ({ priceDetail }) => {
    const { t } = useTranslation();

    return (
        <div className="bg-brand-dark border border-gray-700 p-4 rounded-2xl space-y-3">
            <h3 className="text-lg font-semibold text-brand-light">{t('priceDetail.title')}</h3>
            <div className="text-sm space-y-2">
                <div className="flex justify-between">
                    <span className="text-brand-secondary">{t('priceDetail.distance', { km: priceDetail.kmRedondeado, rate: priceDetail.tarifaKm })}</span>
                    <span className="font-medium">${priceDetail.subtotalBase.toLocaleString('es-AR')}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-brand-secondary">{t('priceDetail.commission')}</span>
                    <span className="font-medium">+ ${priceDetail.markupPasajero9.toLocaleString('es-AR')}</span>
                </div>
            </div>
            <div className="border-t border-gray-700 pt-3">
                <div className="flex justify-between font-bold text-lg">
                    <span className="text-brand-light">{t('priceDetail.total')}</span>
                    <span className="text-brand-accent">${priceDetail.totalVisiblePasajero.toLocaleString('es-AR')}</span>
                </div>
            </div>
            <div className="border-t border-gray-700 pt-3 mt-3 text-sm">
                <div className="flex justify-between">
                    <span className="text-brand-secondary">{t('priceDetail.downPayment')}</span>
                    <span className="font-medium text-brand-light">${priceDetail.anticipo50.toLocaleString('es-AR')}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-brand-secondary">{t('priceDetail.balance')}</span>
                    <span className="font-medium text-brand-light">${priceDetail.saldo50.toLocaleString('es-AR')}</span>
                </div>
            </div>
        </div>
    );
};

export default PriceDetailCard;