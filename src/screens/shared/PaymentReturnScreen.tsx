import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useNotificationStore } from '@/store/index';

const PaymentReturnScreen: React.FC = () => {
  const { status } = useParams();
  const navigate = useNavigate();
  const addNotification = useNotificationStore((s) => s.addNotification);

  const title = status === 'success' ? 'Pago aprobado' : status === 'failure' ? 'Pago rechazado' : 'Pago pendiente';
  const desc = status === 'success'
    ? 'Tu anticipo fue procesado correctamente.'
    : status === 'failure'
      ? 'No pudimos procesar tu pago. Intenta nuevamente.'
      : 'Tu pago está pendiente de confirmación.';

  const qc = useQueryClient();

  useEffect(() => {
    // After return, proactively refresh common queries so state updates fast
    qc.invalidateQueries({ queryKey: ['weeklyPlans'] });
    qc.invalidateQueries({ queryKey: ['admin-payments'] });
    qc.invalidateQueries({ queryKey: ['admin-plans'] });
    // Toast feedback
    if (status === 'success') addNotification('Pago procesado correctamente', 'success');
    else if (status === 'failure') addNotification('No pudimos procesar tu pago', 'error');
    else addNotification('Pago pendiente de confirmación', 'info');
  }, [qc, status, addNotification]);

  return (
    <div className="bg-brand-dark min-h-screen text-brand-light flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-brand-surface rounded-2xl p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">{title}</h1>
        <p className="text-brand-secondary mb-6">{desc}</p>
        <div className="space-y-3">
          <button
            onClick={() => navigate('/')}
            className="w-full bg-brand-accent text-brand-dark font-semibold py-3 rounded-xl"
          >
            Volver a la app
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { qc.invalidateQueries({ queryKey: ['weeklyPlans'] }); navigate('/'); }} 
              className="w-full bg-brand-surface text-brand-secondary border border-gray-700 py-3 rounded-xl"
            >
              Ir a mis planes
            </button>
            <button
              onClick={() => { qc.invalidateQueries({ queryKey: ['admin-payments'] }); qc.invalidateQueries({ queryKey: ['admin-plans'] }); navigate('/admin'); }} 
              className="w-full bg-brand-surface text-brand-secondary border border-gray-700 py-3 rounded-xl"
            >
              Ir al Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentReturnScreen;
