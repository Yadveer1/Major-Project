import { useState } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { feedbackApi } from '@/api/feedbackApi';
import { FeedbackReferenceType } from '@/types/feedback';
import toast from 'react-hot-toast';

export interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  referenceType: FeedbackReferenceType;
  referenceId: string;
  title?: string;
  onSuccess?: () => void;
}

export function FeedbackModal({
  isOpen,
  onClose,
  referenceType,
  referenceId,
  title = 'Share Your Feedback',
  onSuccess,
}: FeedbackModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please enter a feedback comment');
      return;
    }

    setIsSubmitting(true);
    try {
      await feedbackApi.submitFeedback({
        referenceType,
        referenceId,
        rating,
        comment,
      });
      toast.success('Thank you for your valuable feedback!');
      onSuccess?.();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Satisfaction Rating
          </label>
          <div className="flex items-center justify-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1 text-slate-300 hover:text-amber-400 focus:outline-none transition-colors"
                aria-label={`Rate ${star} star`}
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-slate-500 mt-1 font-medium">
            {rating === 5 && 'Outstanding'}
            {rating === 4 && 'Good'}
            {rating === 3 && 'Average'}
            {rating === 2 && 'Needs Improvement'}
            {rating === 1 && 'Poor'}
          </p>
        </div>

        <Textarea
          label="Your Comments & Suggestions"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was the resolution experience? What could be improved?"
          rows={4}
          required
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="outline" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting} leftIcon={<MessageSquare className="w-4 h-4" />}>
            Submit Feedback
          </Button>
        </div>
      </form>
    </Modal>
  );
}
