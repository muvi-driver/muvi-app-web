import React, { useState } from 'react';

interface RatingModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment?: string) => void;
  title?: string;
}

const RatingModal: React.FC<RatingModalProps> = ({ open, onClose, onSubmit, title }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md bg-brand-surface-light rounded-2xl p-5 border border-gray-800">
        <h3 className="text-lg font-semibold text-brand-light mb-2">{title || 'Calificar viaje'}</h3>
        <div className="flex items-center gap-2 mb-3">
          {[1,2,3,4,5].map(n => (
            <button
              key={n}
              onClick={() => setRating(n)}
              className={`w-9 h-9 rounded-full border ${rating >= n ? 'bg-yellow-500/20 border-yellow-400' : 'bg-transparent border-gray-700'}`}
              aria-label={`Rate ${n}`}
            >
              <span className={`text-sm ${rating >= n ? 'text-yellow-400' : 'text-gray-500'}`}>★</span>
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e)=>setComment(e.target.value)}
          placeholder="Comentario (opcional)"
          className="w-full min-h-[90px] p-3 bg-brand-dark border border-gray-700 rounded-xl text-sm mb-4"
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-brand-surface text-brand-secondary border border-gray-700">Cancelar</button>
          <button onClick={() => { onSubmit(rating, comment); onClose(); }} className="px-4 py-2 rounded-xl bg-brand-accent text-brand-dark font-semibold">Enviar</button>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;
