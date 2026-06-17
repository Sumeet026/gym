import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Edit, Trash2, X, Search, Award, Phone, Mail, Dumbbell, Star, Users, CheckCircle2, Clock } from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { trainerService, trainingRequestService, userService } from '../../services/firestore';
import toast from 'react-hot-toast';

const SPECIALIZATIONS = [
  'Weight Training', 'Cardio', 'Yoga', 'CrossFit', 'HIIT', 'Pilates',
  'Bodybuilding', 'Functional Training', 'Rehabilitation', 'Nutrition'
];

export default function TrainerManagement() {
  const { userProfile } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editTrainer, setEditTrainer] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', specialization: 'Weight Training',
    experience: '', bio: '', fee: '', availability: 'morning',
  });
  const [assignForm, setAssignForm] = useState({ userId: '', notes: '' });

  useEffect(() => {
    const unsubs = [
      trainerService.subscribeToTrainers(setTrainers),
      trainingRequestService.subscribeToRequests(setRequests),
      userService.subscribeToAllUsers(setUsers),
    ];
    return () => unsubs.forEach(u => u && u());
  }, []);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTrainer) {
        await trainerService.updateTrainer(editTrainer.id, form);
        toast.success('Trainer updated!');
      } else {
        await trainerService.createTrainer({ ...form, addedBy: userProfile?.displayName });
        toast.success('Trainer added!');
      }
      setShowForm(false);
      setEditTrainer(null);
      setForm({ name: '', email: '', phone: '', specialization: 'Weight Training', experience: '', bio: '', fee: '', availability: 'morning' });
    } catch (error) {
      toast.error('Failed to save trainer');
    }
  };

  const handleEdit = (trainer) => {
    setForm({
      name: trainer.name || '', email: trainer.email || '', phone: trainer.phone || '',
      specialization: trainer.specialization || 'Weight Training', experience: trainer.experience || '',
      bio: trainer.bio || '', fee: trainer.fee || '', availability: trainer.availability || 'morning',
    });
    setEditTrainer(trainer);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this trainer?')) return;
    try {
      await trainerService.deleteTrainer(id);
      toast.success('Trainer deleted!');
    } catch (error) {
      toast.error('Failed to delete trainer');
    }
  };

  const handleAssignTrainer = async (request) => {
    try {
      await trainingRequestService.updateRequest(request.id, {
        status: 'approved',
        trainerId: showAssignModal.id,
        trainerName: showAssignModal.name,
        assignedBy: userProfile?.displayName,
      });
      await notificationService.createNotification({
        userId: request.userId,
        title: 'Trainer Assigned',
        message: `${showAssignModal.name} has been assigned as your personal trainer!`,
        type: 'success',
      });
      toast.success('Trainer assigned!');
      setShowAssignModal(null);
    } catch (error) {
      toast.error('Failed to assign trainer');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await trainingRequestService.updateRequest(requestId, { status: 'rejected' });
      toast.success('Request rejected');
    } catch (error) {
      toast.error('Failed to reject request');
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const filteredTrainers = trainers.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <Dumbbell className="inline h-8 w-8 mr-2 text-primary-500" />
            Trainer Management
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Manage trainers and training requests</p>
        </div>
        <GradientButton onClick={() => { setShowForm(true); setEditTrainer(null); setForm({ name: '', email: '', phone: '', specialization: 'Weight Training', experience: '', bio: '', fee: '', availability: 'morning' }); }}>
          <UserPlus className="inline h-4 w-4 mr-1" /> Add Trainer
        </GradientButton>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="text-center">
          <p className="text-xs text-[var(--text-secondary)]">Total Trainers</p>
          <p className="text-3xl font-bold gradient-text">{trainers.length}</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-xs text-[var(--text-secondary)]">Pending Requests</p>
          <p className="text-3xl font-bold gradient-text">{pendingRequests.length}</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-xs text-[var(--text-secondary)]">Active Assignments</p>
          <p className="text-3xl font-bold gradient-text">{requests.filter(r => r.status === 'approved').length}</p>
        </GlassCard>
      </div>

      {pendingRequests.length > 0 && (
        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-500" /> Pending Training Requests
          </h3>
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div key={req.id} className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-sm font-bold">
                    {req.userName?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{req.userName}</p>
                    <p className="text-xs text-[var(--text-secondary)]">Preference: {req.preferredSpecialization || 'Any'} | {req.planType || 'General'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <GradientButton size="sm" onClick={() => setShowAssignModal({ ...req, type: 'assign' })}>
                    Assign Trainer
                  </GradientButton>
                  <GradientButton size="sm" variant="danger" onClick={() => handleRejectRequest(req.id)}>
                    Reject
                  </GradientButton>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input icon={Search} placeholder="Search trainers by name or specialization..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTrainers.map((trainer, i) => (
          <motion.div key={trainer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <GlassCard className="h-full">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center text-white text-lg font-bold">
                    {trainer.name?.[0] || 'T'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--text-primary)]">{trainer.name}</h4>
                    <p className="text-xs text-[var(--text-secondary)]">{trainer.specialization}</p>
                  </div>
                </div>
                <Badge variant={trainer.isActive ? 'success' : 'danger'}>
                  {trainer.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div className="space-y-2 mb-4">
                {trainer.phone && (
                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Phone className="h-3.5 w-3.5" /> {trainer.phone}
                  </div>
                )}
                {trainer.email && (
                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Mail className="h-3.5 w-3.5" /> {trainer.email}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Award className="h-3.5 w-3.5" /> {trainer.experience || 'N/A'} experience
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Star className="h-3.5 w-3.5" /> {trainer.fee ? `₹${trainer.fee}/month` : 'Fee not set'}
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Clock className="h-3.5 w-3.5" /> {trainer.availability || 'Flexible'}
                </div>
              </div>

              {trainer.bio && <p className="text-xs text-[var(--text-secondary)] mb-3 line-clamp-2">{trainer.bio}</p>}

              <div className="flex gap-2">
                <GradientButton variant="secondary" size="sm" className="flex-1" onClick={() => handleEdit(trainer)}>
                  <Edit className="inline h-3.5 w-3.5 mr-1" /> Edit
                </GradientButton>
                <GradientButton variant="danger" size="sm" onClick={() => handleDelete(trainer.id)}>
                  <Trash2 className="inline h-3.5 w-3.5" />
                </GradientButton>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {filteredTrainers.length === 0 && (
        <GlassCard>
          <p className="text-center text-[var(--text-secondary)] py-8">No trainers found. Add your first trainer!</p>
        </GlassCard>
      )}

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-lg glass-card p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[var(--text-primary)]">{editTrainer ? 'Edit Trainer' : 'Add New Trainer'}</h3>
                <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-[var(--text-secondary)]" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Full Name" name="name" placeholder="e.g. Rahul Sharma" value={form.name} onChange={handleChange} required />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Email" name="email" type="email" placeholder="trainer@email.com" value={form.email} onChange={handleChange} />
                  <Input label="Phone" name="phone" placeholder="9876543210" value={form.phone} onChange={handleChange} />
                </div>
                <Select label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} options={SPECIALIZATIONS.map(s => ({ value: s, label: s }))} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Experience (years)" name="experience" type="number" placeholder="5" value={form.experience} onChange={handleChange} />
                  <Input label="Monthly Fee (₹)" name="fee" type="number" placeholder="2000" value={form.fee} onChange={handleChange} />
                </div>
                <Select label="Availability" name="availability" value={form.availability} onChange={handleChange} options={[
                  { value: 'morning', label: 'Morning (6AM - 12PM)' },
                  { value: 'afternoon', label: 'Afternoon (12PM - 5PM)' },
                  { value: 'evening', label: 'Evening (5PM - 10PM)' },
                  { value: 'flexible', label: 'Flexible' },
                ]} />
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Bio</label>
                  <textarea name="bio" rows={3} placeholder="About the trainer..." value={form.bio} onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none" />
                </div>
                <div className="flex gap-3">
                  <GradientButton type="button" variant="secondary" className="flex-1" onClick={() => setShowForm(false)}>Cancel</GradientButton>
                  <GradientButton type="submit" className="flex-1">{editTrainer ? 'Update' : 'Add'} Trainer</GradientButton>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAssignModal?.type === 'assign' && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowAssignModal(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-md glass-card p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[var(--text-primary)]">Assign Trainer</h3>
                <button onClick={() => setShowAssignModal(null)}><X className="h-5 w-5 text-[var(--text-secondary)]" /></button>
              </div>
              <p className="text-sm text-[var(--text-secondary)] mb-4">Select a trainer for <strong>{showAssignModal.userName}</strong></p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {trainers.filter(t => t.isActive).map(trainer => (
                  <button key={trainer.id} onClick={() => handleAssignTrainer({ ...showAssignModal, trainerId: trainer.id })} className="w-full flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-primary-500 transition-all text-left">
                    <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white font-bold">{trainer.name?.[0]}</div>
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">{trainer.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{trainer.specialization} | ₹{trainer.fee || 'N/A'}/mo</p>
                    </div>
                  </button>
                ))}
                {trainers.filter(t => t.isActive).length === 0 && (
                  <p className="text-center text-[var(--text-secondary)] py-4">No active trainers available</p>
                )}
              </div>
              <GradientButton variant="secondary" className="w-full mt-4" onClick={() => setShowAssignModal(null)}>Cancel</GradientButton>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
