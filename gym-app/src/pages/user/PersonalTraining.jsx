import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Dumbbell, Star, Clock, Award, Phone, Send, CheckCircle2, XCircle, Filter, X, Shield } from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { trainerService, trainingRequestService } from '../../services/firestore';
import toast from 'react-hot-toast';

export default function PersonalTraining() {
  const { currentUser, userProfile } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [requestForm, setRequestForm] = useState({
    preferredSpecialization: '',
    planType: 'one-on-one',
    goals: '',
    schedule: 'morning',
    notes: '',
  });

  useEffect(() => {
    const unsubs = [
      trainerService.subscribeToTrainers(setTrainers),
      trainingRequestService.subscribeToUserRequests(currentUser?.uid, setMyRequests),
    ];
    return () => unsubs.forEach(u => u && u());
  }, [currentUser]);

  const filteredTrainers = trainers.filter(t => {
    if (!t.isActive) return false;
    if (filter === 'all') return true;
    return t.specialization?.toLowerCase().includes(filter.toLowerCase());
  });

  const handleRequestTraining = (trainer) => {
    setSelectedTrainer(trainer);
    setShowRequestModal(true);
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await trainingRequestService.createRequest({
        userId: currentUser.uid,
        userName: userProfile?.displayName || currentUser?.displayName,
        userEmail: currentUser?.email,
        trainerId: selectedTrainer.id,
        trainerName: selectedTrainer.name,
        ...requestForm,
      });
      toast.success('Training request sent!');
      setShowRequestModal(false);
      setSelectedTrainer(null);
      setRequestForm({ preferredSpecialization: '', planType: 'one-on-one', goals: '', schedule: 'morning', notes: '' });
    } catch (error) {
      toast.error('Failed to send request');
    }
    setLoading(false);
  };

  const approvedRequest = myRequests.find(r => r.status === 'approved');
  const pendingRequest = myRequests.find(r => r.status === 'pending');

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          <Dumbbell className="inline h-8 w-8 mr-2 text-primary-500" />
          Personal Training
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Browse trainers and request personal training</p>
      </motion.div>

      {approvedRequest && (
        <GlassCard className="border-emerald-500/30">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Your Personal Trainer</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                <strong>{approvedRequest.trainerName}</strong> has been assigned to you!
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Contact: {approvedRequest.trainerName}</p>
            </div>
          </div>
        </GlassCard>
      )}

      {pendingRequest && !approvedRequest && (
        <GlassCard className="border-amber-500/30">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-amber-500/10 rounded-xl flex items-center justify-center">
              <Clock className="h-7 w-7 text-amber-500" />
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Request Pending</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Your request to <strong>{pendingRequest.trainerName}</strong> is being reviewed.
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['all', 'Weight Training', 'Cardio', 'Yoga', 'CrossFit', 'HIIT', 'Bodybuilding'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${filter === f ? 'gradient-bg text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-[var(--border-color)]'}`}
          >
            {f === 'all' ? 'All Trainers' : f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTrainers.map((trainer, i) => (
          <motion.div key={trainer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }}>
            <GlassCard className="h-full flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 gradient-bg rounded-xl flex items-center justify-center text-white text-xl font-bold">
                  {trainer.name?.[0] || 'T'}
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)]">{trainer.name}</h4>
                  <p className="text-xs text-primary-500 font-medium">{trainer.specialization}</p>
                </div>
              </div>

              <div className="space-y-2 mb-4 flex-1">
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Award className="h-4 w-4" /> {trainer.experience || 'N/A'} years experience
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Star className="h-4 w-4" /> ₹{trainer.fee || 'N/A'}/month
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Clock className="h-4 w-4" /> {trainer.availability || 'Flexible'}
                </div>
                {trainer.phone && (
                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Phone className="h-4 w-4" /> {trainer.phone}
                  </div>
                )}
              </div>

              {trainer.bio && <p className="text-xs text-[var(--text-secondary)] mb-4 line-clamp-2">{trainer.bio}</p>}

              <GradientButton
                className="w-full"
                onClick={() => handleRequestTraining(trainer)}
                disabled={!!pendingRequest || !!approvedRequest}
              >
                <Send className="inline h-4 w-4 mr-1" />
                {approvedRequest?.trainerId === trainer.id ? 'Your Trainer' : pendingRequest ? 'Request Pending' : 'Request Training'}
              </GradientButton>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {filteredTrainers.length === 0 && (
        <GlassCard>
          <p className="text-center text-[var(--text-secondary)] py-8">No trainers available for this specialization yet.</p>
        </GlassCard>
      )}

      {myRequests.length > 0 && (
        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">My Training Requests</h3>
          <div className="space-y-3">
            {myRequests.map(req => (
              <div key={req.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Trainer: {req.trainerName}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{req.planType} | {req.schedule} | {req.goals || 'No goals specified'}</p>
                </div>
                <Badge variant={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'danger' : 'warning'}>
                  {req.status}
                </Badge>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <AnimatePresence>
        {showRequestModal && selectedTrainer && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowRequestModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-md glass-card p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[var(--text-primary)]">Request Training</h3>
                <button onClick={() => setShowRequestModal(false)}><X className="h-5 w-5 text-[var(--text-secondary)]" /></button>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] mb-4">
                <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white font-bold">{selectedTrainer.name?.[0]}</div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{selectedTrainer.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{selectedTrainer.specialization} | ₹{selectedTrainer.fee}/mo</p>
                </div>
              </div>

              <form onSubmit={submitRequest} className="space-y-4">
                <Select
                  label="Training Type"
                  name="planType"
                  value={requestForm.planType}
                  onChange={(e) => setRequestForm({ ...requestForm, planType: e.target.value })}
                  options={[
                    { value: 'one-on-one', label: 'One-on-One Training' },
                    { value: 'duo', label: 'Duo Training (2 people)' },
                    { value: 'group', label: 'Small Group (3-5 people)' },
                  ]}
                />
                <Select
                  label="Preferred Schedule"
                  name="schedule"
                  value={requestForm.schedule}
                  onChange={(e) => setRequestForm({ ...requestForm, schedule: e.target.value })}
                  options={[
                    { value: 'morning', label: 'Morning (6AM - 10AM)' },
                    { value: 'afternoon', label: 'Afternoon (12PM - 4PM)' },
                    { value: 'evening', label: 'Evening (5PM - 9PM)' },
                  ]}
                />
                <Select
                  label="Preferred Specialization"
                  name="preferredSpecialization"
                  value={requestForm.preferredSpecialization}
                  onChange={(e) => setRequestForm({ ...requestForm, preferredSpecialization: e.target.value })}
                  options={[
                    { value: '', label: 'Any' },
                    { value: 'Weight Training', label: 'Weight Training' },
                    { value: 'Cardio', label: 'Cardio' },
                    { value: 'Yoga', label: 'Yoga' },
                    { value: 'CrossFit', label: 'CrossFit' },
                    { value: 'HIIT', label: 'HIIT' },
                    { value: 'Bodybuilding', label: 'Bodybuilding' },
                  ]}
                />
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Your Fitness Goals</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Lose 5kg, build muscle, improve endurance..."
                    value={requestForm.goals}
                    onChange={(e) => setRequestForm({ ...requestForm, goals: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Additional Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Any injuries, preferences, etc."
                    value={requestForm.notes}
                    onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <GradientButton type="button" variant="secondary" className="flex-1" onClick={() => setShowRequestModal(false)}>Cancel</GradientButton>
                  <GradientButton type="submit" className="flex-1" disabled={loading}>
                    <Send className="inline h-4 w-4 mr-1" /> {loading ? 'Sending...' : 'Send Request'}
                  </GradientButton>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
