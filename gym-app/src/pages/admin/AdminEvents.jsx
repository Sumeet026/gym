import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Plus, Edit, Trash2, X, MapPin, Users, Clock, Send, AlertTriangle, Search
} from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { eventService } from '../../services/firestore';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const emptyForm = {
  title: '',
  date: '',
  time: '',
  description: '',
  location: '',
  maxAttendees: '',
};

export default function AdminEvents() {
  const { userProfile } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsub = eventService.subscribeToEvents((data) => {
      setEvents(data.sort((a, b) => (a.date || '').localeCompare(b.date || '')));
      setLoading(false);
    });
    return () => unsub && unsub();
  }, []);

  const filtered = events.filter(e =>
    e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (event) => {
    setForm({
      title: event.title || '',
      date: event.date || '',
      time: event.time || '',
      description: event.description || '',
      location: event.location || '',
      maxAttendees: event.maxAttendees || '',
    });
    setEditingId(event.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date.trim() || !form.time.trim()) {
      toast.error('Title, date, and time are required');
      return;
    }
    setSubmitting(true);
    try {
      const data = {
        ...form,
        maxAttendees: form.maxAttendees ? parseInt(form.maxAttendees, 10) : null,
        attendees: editingId ? events.find(ev => ev.id === editingId)?.attendees || [] : [],
        authorName: userProfile?.displayName || 'Admin',
        authorId: userProfile?.uid || userProfile?.id,
      };
      if (editingId) {
        await eventService.updateEvent(editingId, data);
        toast.success('Event updated');
      } else {
        await eventService.createEvent(data);
        toast.success('Event created');
      }
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await eventService.deleteEvent(id);
      toast.success('Event deleted');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const getAttendeeCount = (event) => {
    return event.attendees?.length || 0;
  };

  const isUpcoming = (dateStr) => {
    if (!dateStr) return false;
    return dateStr >= new Date().toISOString().split('T')[0];
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <span className="gradient-text">Events</span> Management
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Create and manage gym events</p>
        </div>
        <GradientButton onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="inline h-4 w-4 mr-1" /> New Event
        </GradientButton>
      </motion.div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-4 bg-[var(--border-color)] rounded w-1/3 mb-3" />
              <div className="h-6 bg-[var(--border-color)] rounded w-2/3 mb-2" />
              <div className="h-4 bg-[var(--border-color)] rounded w-full mb-4" />
              <div className="h-4 bg-[var(--border-color)] rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard>
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 mx-auto text-[var(--text-secondary)] opacity-50" />
            <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
              {searchQuery ? 'No matching events' : 'No events yet'}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {searchQuery ? 'Try a different search term' : 'Create your first event to get started'}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((event, i) => {
              const attendeeCount = getAttendeeCount(event);
              const upcoming = isUpcoming(event.date);
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                  layout
                  className="glass-card p-5 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge variant={upcoming ? 'success' : 'danger'}>{upcoming ? 'Upcoming' : 'Past'}</Badge>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {attendeeCount}{event.maxAttendees ? `/${event.maxAttendees}` : ''} attendees
                    </span>
                  </div>
                  <h3 className="font-semibold text-[var(--text-primary)] mb-2 line-clamp-2">{event.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2 flex-1">{event.description}</p>
                  <div className="space-y-1.5 mt-3 pt-3 border-t border-[var(--border-color)]">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(event.date, 'MMM dd, yyyy')}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <Clock className="h-3.5 w-3.5" />
                      {event.time}
                    </div>
                    {event.location && (
                      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <MapPin className="h-3.5 w-3.5" />
                        {event.location}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-[var(--border-color)]">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[var(--text-secondary)]" />
                      <span className="text-xs text-[var(--text-secondary)]">
                        {attendeeCount}{event.maxAttendees ? ` / ${event.maxAttendees}` : ''} spots filled
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openEdit(event)} className="p-1.5 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm(event.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors text-[var(--text-secondary)] hover:text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => resetForm()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[var(--text-primary)]">
                  {editingId ? 'Edit Event' : 'New Event'}
                </h2>
                <button onClick={resetForm} className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-secondary)]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Title"
                  placeholder="Event title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Description</label>
                  <textarea
                    placeholder="Describe the event..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Date"
                    type="date"
                    icon={Calendar}
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                  <Input
                    label="Time"
                    type="time"
                    icon={Clock}
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    required
                  />
                </div>
                <Input
                  label="Location"
                  icon={MapPin}
                  placeholder="Event location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
                <Input
                  label="Max Attendees"
                  type="number"
                  icon={Users}
                  placeholder="Leave empty for unlimited"
                  value={form.maxAttendees}
                  onChange={(e) => setForm({ ...form, maxAttendees: e.target.value })}
                  min="1"
                />
                <div className="flex gap-3 pt-2">
                  <GradientButton type="button" variant="secondary" className="flex-1" onClick={resetForm}>
                    Cancel
                  </GradientButton>
                  <GradientButton type="submit" variant="primary" className="flex-1" disabled={submitting}>
                    <Send className="inline h-4 w-4 mr-1" />
                    {submitting ? 'Saving...' : editingId ? 'Update' : 'Create'}
                  </GradientButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card w-full max-w-sm text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-7 w-7 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Delete Event?</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                This action cannot be undone. The event will be permanently removed.
              </p>
              <div className="flex gap-3">
                <GradientButton variant="secondary" className="flex-1" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </GradientButton>
                <GradientButton variant="danger" className="flex-1" onClick={() => handleDelete(deleteConfirm)}>
                  Delete
                </GradientButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
