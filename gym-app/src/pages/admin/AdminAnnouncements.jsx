import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone, Plus, Edit, Trash2, X, Send, Image, FileText,
  Video, AlertTriangle, Grid, List, Search, Calendar, Tag
} from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { announcementService } from '../../services/firestore';
import toast from 'react-hot-toast';

const ANNOUNCEMENT_TYPES = [
  { value: 'general', label: 'General' },
  { value: 'important', label: 'Important' },
  { value: 'schedule', label: 'Schedule' },
  { value: 'event', label: 'Event' },
  { value: 'rules', label: 'Rules' },
];

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const typeColors = {
  general: 'info',
  important: 'warning',
  schedule: 'accent',
  event: 'success',
  rules: 'danger',
};

const priorityColors = {
  low: 'bg-blue-500/10 text-blue-500',
  medium: 'bg-amber-500/10 text-amber-500',
  high: 'bg-orange-500/10 text-orange-500',
  urgent: 'bg-red-500/10 text-red-500',
};

const mediaIcons = {
  image: Image,
  pdf: FileText,
  video: Video,
};

const emptyForm = {
  title: '',
  content: '',
  type: 'general',
  priority: 'medium',
  mediaUrl: '',
  mediaType: 'image',
};

export default function AdminAnnouncements() {
  const { userProfile } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsub = announcementService.subscribeToAnnouncements((data) => {
      setAnnouncements(data.sort((a, b) => {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        const pA = priorityOrder[a.priority] ?? 2;
        const pB = priorityOrder[b.priority] ?? 2;
        if (pA !== pB) return pA - pB;
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
      }));
      setLoading(false);
    });
    return () => unsub && unsub();
  }, []);

  const filtered = announcements.filter(a =>
    a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (announcement) => {
    setForm({
      title: announcement.title || '',
      content: announcement.content || '',
      type: announcement.type || 'general',
      priority: announcement.priority || 'medium',
      mediaUrl: announcement.mediaUrl || '',
      mediaType: announcement.mediaType || 'image',
    });
    setEditingId(announcement.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setSubmitting(true);
    try {
      const data = {
        ...form,
        mediaUrl: form.mediaUrl.trim() || null,
        authorName: userProfile?.displayName || 'Admin',
        authorId: userProfile?.uid || userProfile?.id,
      };
      if (editingId) {
        await announcementService.updateAnnouncement(editingId, data);
        toast.success('Announcement updated');
      } else {
        await announcementService.createAnnouncement(data);
        toast.success('Announcement published');
      }
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Failed to save announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await announcementService.deleteAnnouncement(id);
      toast.success('Announcement deleted');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getMediaLabel = (type) => {
    const labels = { image: 'Image', pdf: 'PDF', video: 'Video' };
    return labels[type] || 'Media';
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <span className="gradient-text">Announcements</span> Management
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Create and manage gym announcements</p>
        </div>
        <GradientButton onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="inline h-4 w-4 mr-1" /> New Announcement
        </GradientButton>
      </motion.div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search announcements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('grid')}
            className={`p-2.5 rounded-xl border transition-all ${view === 'grid' ? 'gradient-bg text-white' : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-secondary)]'}`}
          >
            <Grid className="h-5 w-5" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2.5 rounded-xl border transition-all ${view === 'list' ? 'gradient-bg text-white' : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-secondary)]'}`}
          >
            <List className="h-5 w-5" />
          </button>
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
            <Megaphone className="h-16 w-16 mx-auto text-[var(--text-secondary)] opacity-50" />
            <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
              {searchQuery ? 'No matching announcements' : 'No announcements yet'}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {searchQuery ? 'Try a different search term' : 'Create your first announcement to get started'}
            </p>
          </div>
        </GlassCard>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                layout
                className="glass-card p-5 flex flex-col"
              >
                {a.mediaUrl && a.mediaType === 'image' && (
                  <div className="mb-3 rounded-xl overflow-hidden">
                    <img src={a.mediaUrl} alt={a.title} className="w-full h-32 object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                  </div>
                )}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge variant={typeColors[a.type] || 'info'}>{a.type}</Badge>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityColors[a.priority] || ''}`}>
                    {a.priority}
                  </span>
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-1 line-clamp-2">{a.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] line-clamp-3 flex-1">{a.content}</p>
                {a.mediaUrl && a.mediaType !== 'image' && (
                  <div className="flex items-center gap-2 mt-3 text-xs text-[var(--text-secondary)]">
                    {(() => {
                      const Icon = mediaIcons[a.mediaType] || FileText;
                      return <Icon className="h-3.5 w-3.5" />;
                    })()}
                    <span>{getMediaLabel(a.mediaType)} attached</span>
                  </div>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border-color)]">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(a.createdAt)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => setDeleteConfirm(a.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors text-[var(--text-secondary)] hover:text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.03 }}
                layout
                className="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                {a.mediaUrl && a.mediaType === 'image' && (
                  <img src={a.mediaUrl} alt={a.title} className="w-full sm:w-20 h-20 rounded-xl object-cover flex-shrink-0" onError={(e) => { e.target.style.display = 'none'; }} />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={typeColors[a.type] || 'info'}>{a.type}</Badge>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityColors[a.priority] || ''}`}>
                      {a.priority}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">{formatDate(a.createdAt)}</span>
                  </div>
                  <h3 className="font-semibold text-[var(--text-primary)] truncate">{a.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] truncate">{a.content}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => openEdit(a)} className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => setDeleteConfirm(a.id)} className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-[var(--text-secondary)] hover:text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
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
                  {editingId ? 'Edit Announcement' : 'New Announcement'}
                </h2>
                <button onClick={resetForm} className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-secondary)]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Title"
                  placeholder="Announcement title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Content</label>
                  <textarea
                    placeholder="Write your announcement content..."
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 resize-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="Type"
                    options={ANNOUNCEMENT_TYPES}
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  />
                  <Select
                    label="Priority"
                    options={PRIORITY_LEVELS}
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="Media Type"
                    options={[
                      { value: 'image', label: 'Image' },
                      { value: 'pdf', label: 'PDF' },
                      { value: 'video', label: 'Video' },
                    ]}
                    value={form.mediaType}
                    onChange={(e) => setForm({ ...form, mediaType: e.target.value })}
                  />
                  <Input
                    label="Media URL"
                    placeholder="https://..."
                    value={form.mediaUrl}
                    onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
                  />
                </div>
                {form.mediaUrl && (
                  <div className="rounded-xl overflow-hidden border border-[var(--border-color)]">
                    {form.mediaType === 'image' ? (
                      <img src={form.mediaUrl} alt="Preview" className="w-full h-32 object-cover" onError={(e) => { e.target.src = ''; e.target.alt = 'Invalid image URL'; }} />
                    ) : form.mediaType === 'video' ? (
                      <div className="w-full h-32 flex items-center justify-center bg-[var(--bg-secondary)]">
                        <Video className="h-8 w-8 text-[var(--text-secondary)]" />
                        <span className="ml-2 text-sm text-[var(--text-secondary)]">Video URL set</span>
                      </div>
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center bg-[var(--bg-secondary)]">
                        <FileText className="h-8 w-8 text-[var(--text-secondary)]" />
                        <span className="ml-2 text-sm text-[var(--text-secondary)]">PDF URL set</span>
                      </div>
                    )}
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  <GradientButton type="button" variant="secondary" className="flex-1" onClick={resetForm}>
                    Cancel
                  </GradientButton>
                  <GradientButton type="submit" variant="primary" className="flex-1" disabled={submitting}>
                    <Send className="inline h-4 w-4 mr-1" />
                    {submitting ? 'Publishing...' : editingId ? 'Update' : 'Publish'}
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
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Delete Announcement?</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                This action cannot be undone. The announcement will be permanently removed.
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
