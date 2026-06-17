import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Send, Plus, X, Users, Calendar, AlertTriangle,
  CheckCircle2, Clock, Search, ChevronDown, ChevronUp,
  Mail, MessageSquare, Trash2
} from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { notificationService, userService, firestoreService, COLLECTIONS } from '../../services/firestore';
import toast from 'react-hot-toast';

const NOTIFICATION_TYPES = [
  { value: 'general', label: 'General' },
  { value: 'membership-expiry', label: 'Membership Expiry' },
  { value: 'payment', label: 'Payment' },
  { value: 'event', label: 'Event' },
  { value: 'announcement', label: 'Announcement' },
];

const typeBadgeVariant = {
  general: 'info',
  'membership-expiry': 'warning',
  payment: 'accent',
  event: 'success',
  announcement: 'primary',
};

const typeIcons = {
  general: Bell,
  'membership-expiry': AlertTriangle,
  payment: CheckCircle2,
  event: Calendar,
  announcement: MessageSquare,
};

const emptyForm = {
  title: '',
  message: '',
  type: 'general',
  recipientType: 'all',
  scheduledDate: '',
  scheduledTime: '',
};

export default function AdminNotifications() {
  const { userProfile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    const unsubNotifs = firestoreService.subscribeToCollection(
      COLLECTIONS.NOTIFICATIONS,
      (data) => {
        setNotifications(data.sort((a, b) =>
          (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        ));
        setLoading(false);
      },
      []
    );

    const unsubUsers = userService.subscribeToAllUsers((data) => {
      setUsers(data.filter(u => u.role !== 'admin'));
    });

    return () => {
      unsubNotifs && unsubNotifs();
      unsubUsers && unsubUsers();
    };
  }, []);

  const filtered = notifications.filter(n => {
    const matchesSearch =
      n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.message?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || n.type === filterType;
    return matchesSearch && matchesType;
  });

  const filteredUsers = users.filter(u =>
    u.displayName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const resetForm = () => {
    setForm(emptyForm);
    setSelectedUsers([]);
    setShowForm(false);
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const selectAllUsers = () => {
    setSelectedUsers(users.map(u => u.uid || u.id));
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Title and message are required');
      return;
    }
    if (form.recipientType === 'specific' && selectedUsers.length === 0) {
      toast.error('Select at least one recipient');
      return;
    }

    setSubmitting(true);
    try {
      const isScheduled = form.scheduledDate && form.scheduledTime;
      const scheduledAt = isScheduled
        ? new Date(`${form.scheduledDate}T${form.scheduledTime}`).toISOString()
        : null;

      const recipientIds = form.recipientType === 'all'
        ? users.map(u => u.uid || u.id)
        : selectedUsers;

      for (const userId of recipientIds) {
        await notificationService.createNotification({
          userId,
          title: form.title.trim(),
          message: form.message.trim(),
          type: form.type,
          senderId: userProfile?.uid || userProfile?.id,
          senderName: userProfile?.displayName || 'Admin',
          recipientType: form.recipientType,
          scheduled: isScheduled,
          scheduledAt,
          sentAt: isScheduled ? null : new Date().toISOString(),
        });
      }

      toast.success(
        isScheduled
          ? `Notification scheduled for ${form.scheduledDate} ${form.scheduledTime}`
          : `Notification sent to ${recipientIds.length} member(s)`
      );
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Failed to send notification');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await firestoreService.deleteDocument(COLLECTIONS.NOTIFICATIONS, id);
      toast.success('Notification deleted');
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete notification');
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const getScheduledCount = () =>
    notifications.filter(n => n.scheduled && !n.sentAt).length;

  const getSentCount = () =>
    notifications.filter(n => !n.scheduled || n.sentAt).length;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <span className="gradient-text">Notifications</span> Management
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Send and manage member notifications</p>
        </div>
        <GradientButton onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="inline h-4 w-4 mr-1" /> New Notification
        </GradientButton>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <GlassCard className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-3 rounded-xl">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total Sent</p>
              <p className="text-2xl font-bold gradient-text">{getSentCount()}</p>
            </div>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <GlassCard className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-amber-500 to-orange-400 p-3 rounded-xl">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Scheduled</p>
              <p className="text-2xl font-bold gradient-text">{getScheduledCount()}</p>
            </div>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <GlassCard className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-400 p-3 rounded-xl">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Total Members</p>
              <p className="text-2xl font-bold gradient-text">{users.length}</p>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select
          options={[
            { value: 'all', label: 'All Types' },
            ...NOTIFICATION_TYPES,
          ]}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="sm:w-48"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-4 bg-[var(--border-color)] rounded w-1/4 mb-3" />
              <div className="h-6 bg-[var(--border-color)] rounded w-1/2 mb-2" />
              <div className="h-4 bg-[var(--border-color)] rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard>
          <div className="text-center py-12">
            <Bell className="h-16 w-16 mx-auto text-[var(--text-secondary)] opacity-50" />
            <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
              {searchQuery || filterType !== 'all' ? 'No matching notifications' : 'No notifications yet'}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {searchQuery || filterType !== 'all'
                ? 'Try a different search or filter'
                : 'Send your first notification to get started'}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((n, i) => {
              const TypeIcon = typeIcons[n.type] || Bell;
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.03 }}
                  layout
                  className="glass-card p-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className={`p-3 rounded-xl flex-shrink-0 ${
                      n.scheduled && !n.sentAt
                        ? 'bg-amber-500/10'
                        : 'bg-gradient-to-br from-blue-500 to-cyan-400'
                    }`}>
                      <TypeIcon className={`h-5 w-5 ${
                        n.scheduled && !n.sentAt ? 'text-amber-500' : 'text-white'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Badge variant={typeBadgeVariant[n.type] || 'info'}>{n.type}</Badge>
                        {n.scheduled && !n.sentAt && (
                          <Badge variant="warning">
                            <Clock className="inline h-3 w-3 mr-1" /> Scheduled
                          </Badge>
                        )}
                        {n.recipientType === 'all' ? (
                          <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                            <Users className="h-3 w-3" /> All Members
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                            <Mail className="h-3 w-3" /> Specific
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-[var(--text-primary)] mb-1">{n.title}</h3>
                      <p className="text-sm text-[var(--text-secondary)] line-clamp-2">{n.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-[var(--text-secondary)]">
                        <span>By {n.senderName || 'Admin'}</span>
                        {n.scheduled && n.scheduledAt ? (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(n.scheduledAt)}
                          </span>
                        ) : n.sentAt ? (
                          <span>{formatDate(n.sentAt)}</span>
                        ) : n.createdAt ? (
                          <span>{formatDate(n.createdAt)}</span>
                        ) : null}
                      </div>
                    </div>
                    <button
                      onClick={() => setDeleteConfirm(n.id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-[var(--text-secondary)] hover:text-red-500 flex-shrink-0 self-start"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
                  Send Notification
                </h2>
                <button onClick={resetForm} className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-secondary)]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSendNotification} className="space-y-4">
                <Input
                  label="Title"
                  placeholder="Notification title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Message</label>
                  <textarea
                    placeholder="Write your notification message..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 resize-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="Type"
                    options={NOTIFICATION_TYPES}
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  />
                  <Select
                    label="Recipients"
                    options={[
                      { value: 'all', label: 'All Members' },
                      { value: 'specific', label: 'Specific Members' },
                    ]}
                    value={form.recipientType}
                    onChange={(e) => {
                      setForm({ ...form, recipientType: e.target.value });
                      setSelectedUsers([]);
                    }}
                  />
                </div>

                {form.recipientType === 'specific' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-[var(--text-secondary)]">
                        Select Members ({selectedUsers.length} selected)
                      </label>
                      <button
                        type="button"
                        onClick={selectAllUsers}
                        className="text-xs text-primary-500 hover:text-primary-400 transition-colors"
                      >
                        Select All
                      </button>
                    </div>
                    <Input
                      icon={Search}
                      placeholder="Search members..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                    <div className="max-h-40 overflow-y-auto rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                      {filteredUsers.length === 0 ? (
                        <p className="p-3 text-sm text-[var(--text-secondary)] text-center">No members found</p>
                      ) : (
                        filteredUsers.map((u) => (
                          <label
                            key={u.uid || u.id}
                            className="flex items-center gap-3 px-3 py-2 hover:bg-[var(--border-color)] transition-colors cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedUsers.includes(u.uid || u.id)}
                              onChange={() => toggleUserSelection(u.uid || u.id)}
                              className="rounded border-[var(--border-color)] text-primary-500 focus:ring-primary-500"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[var(--text-primary)] truncate">{u.displayName || 'Unnamed'}</p>
                              <p className="text-xs text-[var(--text-secondary)] truncate">{u.email}</p>
                            </div>
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Schedule (Optional)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      value={form.scheduledDate}
                      onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                    />
                    <input
                      type="time"
                      value={form.scheduledTime}
                      onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  {form.scheduledDate && form.scheduledTime && (
                    <p className="text-xs text-amber-500 flex items-center gap-1 mt-1">
                      <Clock className="h-3 w-3" />
                      Will be sent on {new Date(`${form.scheduledDate}T${form.scheduledTime}`).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <GradientButton type="button" variant="secondary" className="flex-1" onClick={resetForm}>
                    Cancel
                  </GradientButton>
                  <GradientButton type="submit" variant="primary" className="flex-1" disabled={submitting}>
                    <Send className="inline h-4 w-4 mr-1" />
                    {submitting
                      ? 'Sending...'
                      : form.scheduledDate && form.scheduledTime
                        ? 'Schedule'
                        : 'Send Now'}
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
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Delete Notification?</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                This action cannot be undone. The notification will be permanently removed.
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
