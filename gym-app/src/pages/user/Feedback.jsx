import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Star, CheckCircle, Clock, AlertCircle, Plus, X } from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { feedbackService } from '../../services/firestore';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'suggestion', label: 'Suggestion' },
  { value: 'bug', label: 'Bug Report' },
  { value: 'feature', label: 'Feature Request' },
  { value: 'general', label: 'General' },
  { value: 'support', label: 'Support' },
];

const STATUS_CONFIG = {
  pending: { icon: Clock, variant: 'warning', label: 'Pending' },
  reviewed: { icon: AlertCircle, variant: 'info', label: 'Reviewed' },
  resolved: { icon: CheckCircle, variant: 'success', label: 'Resolved' },
};

function StarRating({ rating, onRate, interactive = false }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onRate(star)}
          onMouseEnter={() => interactive && setHovered(star)}
          onMouseLeave={() => interactive && setHovered(0)}
          className={`transition-transform duration-200 ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
        >
          <Star
            className={`h-6 w-6 transition-colors duration-200 ${
              star <= (hovered || rating)
                ? 'text-amber-400 fill-amber-400'
                : 'text-[var(--border-color)]'
            }`}
          />
        </button>
      ))}
      {rating > 0 && (
        <span className="ml-2 text-sm text-[var(--text-secondary)]">{rating}/5</span>
      )}
    </div>
  );
}

function FeedbackCard({ item }) {
  const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
  const StatusIcon = statusCfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="glass-card p-5 space-y-3"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-[var(--text-primary)] truncate">{item.subject}</h3>
            <Badge variant="info">{item.category}</Badge>
            <Badge variant={statusCfg.variant}>
              <StatusIcon className="h-3 w-3 mr-1 inline" />
              {statusCfg.label}
            </Badge>
          </div>
          {item.rating > 0 && (
            <div className="mt-2">
              <StarRating rating={item.rating} />
            </div>
          )}
          <p className="text-sm text-[var(--text-secondary)] mt-2 whitespace-pre-wrap">{item.message}</p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
        <span className="text-xs text-[var(--text-secondary)]">
          {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleDateString() : 'Just now'}
        </span>
        {item.adminReply && (
          <div className="ml-4 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)]">
            <p className="text-xs font-medium text-primary-500 mb-1">Admin Reply:</p>
            {item.adminReply}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Feedback() {
  const { currentUser } = useAuth();
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    category: 'general',
    subject: '',
    message: '',
    rating: 0,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!currentUser) return;
    const unsub = feedbackService.subscribeToFeedback((data) => {
      const userFeedback = data
        .filter((f) => f.userId === currentUser.uid)
        .sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
          return dateB - dateA;
        });
      setFeedbackList(userFeedback);
      setLoading(false);
    });
    return () => unsub();
  }, [currentUser]);

  const validate = () => {
    const errs = {};
    if (!form.subject.trim()) errs.subject = 'Subject is required';
    if (!form.message.trim()) errs.message = 'Message is required';
    if (form.message.trim().length < 10) errs.message = 'Message must be at least 10 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await feedbackService.createFeedback({
        userId: currentUser.uid,
        userName: currentUser.displayName || 'Anonymous',
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
        rating: form.rating,
      });
      toast.success('Feedback submitted!');
      setForm({ category: 'general', subject: '', message: '', rating: 0 });
      setErrors({});
      setShowForm(false);
    } catch {
      toast.error('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredFeedback =
    filter === 'all' ? feedbackList : feedbackList.filter((f) => f.status === filter);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <MessageSquare className="inline h-8 w-8 mr-2 text-primary-500" />
            Feedback & Support
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Share your thoughts and track support requests</p>
        </div>
        <GradientButton onClick={() => setShowForm(!showForm)}>
          {showForm ? <X className="h-4 w-4 mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
          {showForm ? 'Cancel' : 'New Feedback'}
        </GradientButton>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <GlassCard hover={false}>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Send className="h-5 w-5 text-primary-500" />
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">Submit Feedback</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Category"
                    options={CATEGORIES}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                  <Input
                    label="Subject"
                    placeholder="Brief title for your feedback"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    error={errors.subject}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Message</label>
                  <textarea
                    rows={4}
                    placeholder="Describe your feedback in detail..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border ${errors.message ? 'border-red-500' : 'border-[var(--border-color)]'} text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 resize-none`}
                  />
                  {errors.message && <p className="text-xs text-red-500">{errors.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Rating (optional)</label>
                  <StarRating
                    rating={form.rating}
                    onRate={(r) => setForm({ ...form, rating: r })}
                    interactive
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <GradientButton type="button" variant="secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </GradientButton>
                  <GradientButton type="submit" disabled={submitting}>
                    <Send className="h-4 w-4 mr-1 inline" />
                    {submitting ? 'Submitting...' : 'Submit Feedback'}
                  </GradientButton>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        {['all', 'pending', 'reviewed', 'resolved'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 capitalize ${
              filter === tab
                ? 'gradient-bg text-white'
                : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-5 animate-pulse space-y-3">
              <div className="flex gap-2">
                <div className="h-5 bg-[var(--border-color)] rounded w-40" />
                <div className="h-5 bg-[var(--border-color)] rounded w-16" />
              </div>
              <div className="h-3 bg-[var(--border-color)] rounded w-24" />
              <div className="h-16 bg-[var(--border-color)] rounded w-full" />
            </div>
          ))}
        </div>
      ) : filteredFeedback.length === 0 ? (
        <GlassCard hover={false}>
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 mx-auto text-[var(--text-secondary)] opacity-40" />
            <p className="mt-3 text-[var(--text-secondary)]">
              {filter === 'all'
                ? "You haven't submitted any feedback yet."
                : `No ${filter} feedback.`}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {filteredFeedback.map((item) => (
              <FeedbackCard key={item.id} item={item} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
