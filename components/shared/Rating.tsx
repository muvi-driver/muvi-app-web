import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { UserRole } from '../../types';
import { useTranslation } from '../../lib/i18n';

interface RatingProps {
    planId: string;
    currentRating?: number;
    userRole: UserRole;
}

const Rating: React.FC<RatingProps> = ({ planId, currentRating = 0, userRole }) => {
    const { t } = useTranslation();
    const [rating, setRating] = useState(currentRating);
    const [hoverRating, setHoverRating] = useState(0);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (newRating: number) => api.ratePlan(planId, userRole, newRating),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['weeklyPlans'] });
        }
    });

    const handleRating = (rate: number) => {
        setRating(rate);
        mutation.mutate(rate);
    }
    
    const hasRated = currentRating > 0;

    return (
        <div className="border-t border-gray-800 mt-3 pt-3">
            <p className="text-sm font-semibold mb-2 text-brand-secondary">{hasRated ? t('rating.thanks') : t('rating.ratePrompt')}</p>
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        onClick={() => !hasRated && handleRating(star)}
                        onMouseEnter={() => !hasRated && setHoverRating(star)}
                        onMouseLeave={() => !hasRated && setHoverRating(0)}
                        disabled={hasRated}
                        className="disabled:cursor-not-allowed"
                    >
                        <Star
                            className={`transition-colors ${
                                (hoverRating || rating) >= star
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-gray-600'
                            }`}
                            size={24}
                        />
                    </button>
                ))}
                 {mutation.isPending && <p className="text-xs text-brand-secondary ml-2">{t('rating.sending')}</p>}
            </div>
        </div>
    );
};

export default Rating;