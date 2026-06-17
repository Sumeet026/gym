import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Search, Plus, Edit, Trash2, Eye, X, Filter,
  Mail, Phone, Crown, Calendar, ChevronDown, ChevronUp,
  AlertTriangle, CheckCircle2, Clock
} from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input, Select } from '../../components/ui/UIComponents';
import { userService, membershipService } from '../../services/firestore';
import {
  MEMBERSHIP_PLANS, formatDate, calculateDaysRemaining,
  getMembershipStatus, formatCurrency
} from '../../utils/helpers';
import toast from 'react-hot-toast';

const emptyMember = {
  displayName: '',
  email: '',
  phone: '',
  planId: '',
  trainer: '',
};

const trainers = [
  { value: '', label: 'No Trainer Assigned' },
  { value: 'Rahul Sharma', label: 'Rahul Sharma' },
  { value: 'Priya Patel', label: 'Priya Patel' },
  { value: 'Amit Kumar', label: 'Amit Kumar' },
  { value: 'Neha Gupta', label: 'Neha Gupta' },
];

const statusFilterOptions = [
  { value: 'all', label: 'All Members' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'expiring-soon', label: 'Expiring Soon' },
  { value: 'inactive', label: 'Inactive' },
];

const viewOptions = [
  { value: 'table', label: 'Table View' },
  { value: 'card', label: 'Card View' },
];

function getStatusBadgeVariant(status) {
  switch (status) {
    case 'active': return 'success';
    case 'expired': return 'danger';
    case 'expiring-soon': return 'warning';
    default: return 'info';
  }
}

function getStatusIcon(status) {
  switch (status) {
    case 'active': return <CheckCircle2 className="h-4 w-4" />;
    case 'expired': return <AlertTriangle className="h-4 w-4" />;
    case 'expiring-soon': return <Clock className="h-4 w-4" />;
    default: return <AlertTriangle className="h-4 w-4" />;
  }
}

export default function MemberManagement() {
  const { userProfile } = useAuth();
  const [members, setMembers] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('table');
  const [sortField, setSortField] = useState('displayName');
  const [sortDir, setSortDir] = useState('asc');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState(emptyMember);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsubs = [
      userService.subscribeToAllUsers((users) => {
        setMembers(users.filter(u => u.role === 'user'));
        setLoading(false);
      }),
    ];

    const loadMemberships = async () => {
      try {
        const allUsers = await userService.getAllUsers();
        const userIds = allUsers.filter(u => u.role === 'user').map(u => u.id);
        const allMemberships = [];
        for (const uid of userIds) {
          const m = await membershipService.getMembershipByUser(uid);
          if (m) allMemberships.push(m);
        }
        setMemberships(allMemberships);
      } catch (e) {
        // silent
      }
    };
    loadMemberships();

    return () => unsubs.forEach(unsub => unsub && unsub());
  }, []);

  const getMemberMembership = (userId) => {
    return memberships.find(m => m.userId === userId) || null;
  };

  const enrichedMembers = useMemo(() => {
    return members.map(m => {
      const membership = getMemberMembership(m.id);
      const status = membership
        ? getMembershipStatus(membership.startDate, membership.expiryDate)
        : 'inactive';
      const daysRemaining = membership ? calculateDaysRemaining(membership.expiryDate) : 0;
      const plan = membership
        ? MEMBERSHIP_PLANS.find(p => p.id === membership.planId)
        : null;
      return { ...m, membership, status, daysRemaining, plan };
    });
  }, [members, memberships]);

  const filteredMembers = useMemo(() => {
    let result = enrichedMembers;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m =>
        (m.displayName || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(m => m.status === statusFilter);
    }

    result.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [enrichedMembers, searchQuery, statusFilter, sortField, sortDir]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.displayName.trim()) errors.displayName = 'Name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (!formData.planId) errors.planId = 'Plan is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddMember = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const userId = `member_${Date.now()}`;
      await userService.createUser(userId, {
        uid: userId,
        displayName: formData.displayName,
        email: formData.email,
        phone: formData.phone,
        trainer: formData.trainer,
        role: 'user',
        photoURL: null,
        joinedAt: new Date().toISOString(),
      });

      const plan = MEMBERSHIP_PLANS.find(p => p.id === formData.planId);
      const startDate = new Date().toISOString();
      const expiryDate = new Date(Date.now() + (plan.months * 30 * 24 * 60 * 60 * 1000)).toISOString();

      await membershipService.createMembership({
        userId,
        planId: formData.planId,
        planName: plan.name,
        amount: plan.price,
        startDate,
        expiryDate,
        status: 'active',
        paymentStatus: 'completed',
      });

      toast.success('Member added successfully');
      setShowAddModal(false);
      setFormData(emptyMember);
    } catch (error) {
      toast.error('Failed to add member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditMember = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      await userService.updateUser(selectedMember.id, {
        displayName: formData.displayName,
        email: formData.email,
        phone: formData.phone,
        trainer: formData.trainer,
      });

      if (formData.planId && selectedMember.plan?.id !== formData.planId) {
        const plan = MEMBERSHIP_PLANS.find(p => p.id === formData.planId);
        const startDate = new Date().toISOString();
        const expiryDate = new Date(Date.now() + (plan.months * 30 * 24 * 60 * 60 * 1000)).toISOString();

        if (selectedMember.membership) {
          await membershipService.updateMembership(selectedMember.membership.id, {
            planId: formData.planId,
            planName: plan.name,
            amount: plan.price,
            startDate,
            expiryDate,
            status: 'active',
          });
        } else {
          await membershipService.createMembership({
            userId: selectedMember.id,
            planId: formData.planId,
            planName: plan.name,
            amount: plan.price,
            startDate,
            expiryDate,
            status: 'active',
            paymentStatus: 'completed',
          });
        }
      }

      toast.success('Member updated successfully');
      setShowEditModal(false);
      setSelectedMember(null);
      setFormData(emptyMember);
    } catch (error) {
      toast.error('Failed to update member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMember = async () => {
    setSubmitting(true);
    try {
      await userService.updateUser(selectedMember.id, { role: 'deleted' });
      toast.success('Member deleted successfully');
      setShowDeleteConfirm(false);
      setSelectedMember(null);
    } catch (error) {
      toast.error('Failed to delete member');
    } finally {
      setSubmitting(false);
    }
  };

  const openAddModal = () => {
    setFormData(emptyMember);
    setFormErrors({});
    setShowAddModal(true);
  };

  const openEditModal = (member) => {
    setSelectedMember(member);
    setFormData({
      displayName: member.displayName || '',
      email: member.email || '',
      phone: member.phone || '',
      planId: member.plan?.id || '',
      trainer: member.trainer || '',
    });
    setFormErrors({});
    setShowEditModal(true);
  };

  const openViewModal = (member) => {
    setSelectedMember(member);
    setShowViewModal(true);
  };

  const openDeleteConfirm = (member) => {
    setSelectedMember(member);
    setShowDeleteConfirm(true);
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="h-3 w-3 opacity-30" />;
    return sortDir === 'asc'
      ? <ChevronUp className="h-3 w-3" />
      : <ChevronDown className="h-3 w-3" />;
  };

  const renderModal = (isOpen, onClose, title, children) => (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{title}</h2>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-[var(--border-color)] transition-colors">
                <X className="h-5 w-5 text-[var(--text-secondary)]" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderForm = (isEdit = false) => (
    <div className="space-y-4">
      <Input
        label="Full Name"
        placeholder="Enter member name"
        value={formData.displayName}
        onChange={e => setFormData(p => ({ ...p, displayName: e.target.value }))}
        error={formErrors.displayName}
      />
      <Input
        label="Email"
        type="email"
        icon={Mail}
        placeholder="member@example.com"
        value={formData.email}
        onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
        error={formErrors.email}
      />
      <Input
        label="Phone"
        icon={Phone}
        placeholder="+91 XXXXX XXXXX"
        value={formData.phone}
        onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
      />
      <Select
        label="Membership Plan"
        options={[
          { value: '', label: 'Select a plan' },
          ...MEMBERSHIP_PLANS.map(p => ({ value: p.id, label: `${p.name} - ${formatCurrency(p.price)}` })),
        ]}
        value={formData.planId}
        onChange={e => setFormData(p => ({ ...p, planId: e.target.value }))}
        error={formErrors.planId}
      />
      <Select
        label="Assign Trainer"
        options={trainers}
        value={formData.trainer}
        onChange={e => setFormData(p => ({ ...p, trainer: e.target.value }))}
      />
      <div className="flex gap-3 pt-2">
        <GradientButton
          variant="secondary"
          className="flex-1"
          onClick={() => isEdit ? setShowEditModal(false) : setShowAddModal(false)}
        >
          Cancel
        </GradientButton>
        <GradientButton
          className="flex-1"
          onClick={isEdit ? handleEditMember : handleAddMember}
          disabled={submitting}
        >
          {submitting ? 'Saving...' : isEdit ? 'Update Member' : 'Add Member'}
        </GradientButton>
      </div>
    </div>
  );

  const renderMemberRow = (member, index) => (
    <motion.tr
      key={member.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="border-b border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/50 transition-colors"
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0">
            {(member.displayName || 'U')[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">{member.displayName}</p>
            <p className="text-xs text-[var(--text-secondary)] truncate">{member.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-[var(--text-secondary)] hidden md:table-cell">
        {member.phone || '-'}
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        <p className="text-sm text-[var(--text-primary)]">{member.plan?.name || 'No Plan'}</p>
        <p className="text-xs text-[var(--text-secondary)]">{member.plan ? formatCurrency(member.plan.price) : '-'}</p>
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        <p className="text-sm text-[var(--text-primary)]">{member.trainer || 'Unassigned'}</p>
      </td>
      <td className="px-4 py-3">
        <Badge variant={getStatusBadgeVariant(member.status)}>
          <span className="flex items-center gap-1">
            {getStatusIcon(member.status)}
            {member.status.replace('-', ' ')}
          </span>
        </Badge>
        {member.daysRemaining > 0 && (
          <p className="text-xs text-[var(--text-secondary)] mt-1">{member.daysRemaining} days left</p>
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => openViewModal(member)}
            className="p-1.5 rounded-lg hover:bg-[var(--border-color)] transition-colors"
            title="View Details"
          >
            <Eye className="h-4 w-4 text-[var(--text-secondary)]" />
          </button>
          <button
            onClick={() => openEditModal(member)}
            className="p-1.5 rounded-lg hover:bg-[var(--border-color)] transition-colors"
            title="Edit Member"
          >
            <Edit className="h-4 w-4 text-[var(--text-secondary)]" />
          </button>
          <button
            onClick={() => openDeleteConfirm(member)}
            className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
            title="Delete Member"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </button>
        </div>
      </td>
    </motion.tr>
  );

  const renderMemberCard = (member, index) => (
    <motion.div
      key={member.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card p-4 hover:scale-[1.02] transition-transform duration-300"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center text-white text-lg font-bold">
            {(member.displayName || 'U')[0].toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-[var(--text-primary)]">{member.displayName}</p>
            <p className="text-sm text-[var(--text-secondary)]">{member.email}</p>
          </div>
        </div>
        <Badge variant={getStatusBadgeVariant(member.status)}>
          {member.status.replace('-', ' ')}
        </Badge>
      </div>

      <div className="space-y-2 mb-4">
        {member.phone && (
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Phone className="h-4 w-4 shrink-0" />
            <span>{member.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Crown className="h-4 w-4 shrink-0" />
          <span>{member.plan?.name || 'No Plan'} {member.plan ? `- ${formatCurrency(member.plan.price)}` : ''}</span>
        </div>
        {member.trainer && (
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Users className="h-4 w-4 shrink-0" />
            <span>Trainer: {member.trainer}</span>
          </div>
        )}
        {member.membership?.expiryDate && (
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>Expires: {formatDate(member.membership.expiryDate)}</span>
            {member.daysRemaining > 0 && (
              <span className="text-xs">({member.daysRemaining}d left)</span>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <GradientButton variant="ghost" size="sm" className="flex-1" onClick={() => openViewModal(member)}>
          <Eye className="h-4 w-4 mr-1 inline" /> View
        </GradientButton>
        <GradientButton variant="ghost" size="sm" className="flex-1" onClick={() => openEditModal(member)}>
          <Edit className="h-4 w-4 mr-1 inline" /> Edit
        </GradientButton>
        <GradientButton variant="ghost" size="sm" onClick={() => openDeleteConfirm(member)}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </GradientButton>
      </div>
    </motion.div>
  );

  const totalActive = enrichedMembers.filter(m => m.status === 'active').length;
  const totalExpired = enrichedMembers.filter(m => m.status === 'expired').length;
  const totalExpiring = enrichedMembers.filter(m => m.status === 'expiring-soon').length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-[var(--bg-secondary)] rounded-xl animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6 h-24 animate-pulse" />
          ))}
        </div>
        <div className="glass-card p-6 h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            Member <span className="gradient-text">Management</span>
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">{enrichedMembers.length} total members</p>
        </div>
        <GradientButton onClick={openAddModal}>
          <Plus className="inline h-4 w-4 mr-1" /> Add Member
        </GradientButton>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }} className="glass-card p-4 flex items-center gap-4">
          <div className="bg-emerald-500/10 p-3 rounded-xl">
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{totalActive}</p>
            <p className="text-sm text-[var(--text-secondary)]">Active Members</p>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4 flex items-center gap-4">
          <div className="bg-amber-500/10 p-3 rounded-xl">
            <Clock className="h-6 w-6 text-amber-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{totalExpiring}</p>
            <p className="text-sm text-[var(--text-secondary)]">Expiring Soon</p>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-4 flex items-center gap-4">
          <div className="bg-red-500/10 p-3 rounded-xl">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{totalExpired}</p>
            <p className="text-sm text-[var(--text-secondary)]">Expired Memberships</p>
          </div>
        </motion.div>
      </div>

      <GlassCard className="!p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="w-48">
              <Select
                options={statusFilterOptions}
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              />
            </div>
            <div className="w-40">
              <Select
                options={viewOptions}
                value={viewMode}
                onChange={e => setViewMode(e.target.value)}
              />
            </div>
          </div>
        </div>
      </GlassCard>

      {filteredMembers.length === 0 ? (
        <GlassCard>
          <div className="text-center py-12">
            <Users className="h-16 w-16 mx-auto text-[var(--text-secondary)] opacity-50" />
            <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">No Members Found</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Add your first member to get started'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <GradientButton className="mt-4" onClick={openAddModal}>
                <Plus className="inline h-4 w-4 mr-1" /> Add First Member
              </GradientButton>
            )}
          </div>
        </GlassCard>
      ) : viewMode === 'table' ? (
        <GlassCard className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/50">
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider cursor-pointer hover:text-[var(--text-primary)] transition-colors"
                    onClick={() => handleSort('displayName')}
                  >
                    <span className="flex items-center gap-1">Member <SortIcon field="displayName" /></span>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider hidden md:table-cell">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider hidden lg:table-cell">
                    Plan
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider hidden lg:table-cell">
                    Trainer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member, i) => renderMemberRow(member, i))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member, i) => renderMemberCard(member, i))}
        </div>
      )}

      {renderModal(showAddModal, () => setShowAddModal(false), 'Add New Member', renderForm(false))}
      {renderModal(showEditModal, () => setShowEditModal(false), 'Edit Member', renderForm(true))}

      {renderModal(showViewModal, () => setShowViewModal(false), 'Member Details', selectedMember && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
              {(selectedMember.displayName || 'U')[0].toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{selectedMember.displayName}</h3>
              <p className="text-sm text-[var(--text-secondary)]">{selectedMember.email}</p>
              <Badge variant={getStatusBadgeVariant(selectedMember.status)} className="mt-1">
                {selectedMember.status.replace('-', ' ')}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
                <Phone className="h-4 w-4" />
                <span className="text-sm font-medium">Phone</span>
              </div>
              <p className="text-[var(--text-primary)]">{selectedMember.phone || 'Not provided'}</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
                <Mail className="h-4 w-4" />
                <span className="text-sm font-medium">Email</span>
              </div>
              <p className="text-[var(--text-primary)]">{selectedMember.email}</p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
                <Crown className="h-4 w-4" />
                <span className="text-sm font-medium">Plan</span>
              </div>
              <p className="text-[var(--text-primary)]">{selectedMember.plan?.name || 'No Plan'}</p>
              {selectedMember.plan && (
                <p className="text-xs text-[var(--text-secondary)]">{formatCurrency(selectedMember.plan.price)}</p>
              )}
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
                <Users className="h-4 w-4" />
                <span className="text-sm font-medium">Trainer</span>
              </div>
              <p className="text-[var(--text-primary)]">{selectedMember.trainer || 'Unassigned'}</p>
            </div>
          </div>

          {selectedMember.membership && (
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-3">
                <Calendar className="h-4 w-4" />
                <span className="text-sm font-medium">Membership Details</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-[var(--text-secondary)]">Start Date</p>
                  <p className="text-[var(--text-primary)] font-medium">
                    {formatDate(selectedMember.membership.startDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-secondary)]">Expiry Date</p>
                  <p className="text-[var(--text-primary)] font-medium">
                    {formatDate(selectedMember.membership.expiryDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-secondary)]">Days Remaining</p>
                  <p className="text-[var(--text-primary)] font-medium">
                    {selectedMember.daysRemaining} days
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-secondary)]">Amount Paid</p>
                  <p className="text-[var(--text-primary)] font-medium">
                    {formatCurrency(selectedMember.membership.amount || 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-secondary)]">Payment Status</p>
                  <Badge variant={selectedMember.membership.paymentStatus === 'completed' ? 'success' : 'warning'}>
                    {selectedMember.membership.paymentStatus || 'pending'}
                  </Badge>
                </div>
                <div>
                  <p className="text-[var(--text-secondary)]">Joined</p>
                  <p className="text-[var(--text-primary)] font-medium">
                    {formatDate(selectedMember.joinedAt)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <GradientButton variant="secondary" className="flex-1" onClick={() => { setShowViewModal(false); openEditModal(selectedMember); }}>
              <Edit className="inline h-4 w-4 mr-1" /> Edit Member
            </GradientButton>
            <GradientButton variant="secondary" onClick={() => setShowViewModal(false)}>
              Close
            </GradientButton>
          </div>
        </div>
      ))}

      {renderModal(showDeleteConfirm, () => setShowDeleteConfirm(false), 'Delete Member', selectedMember && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="h-8 w-8 text-red-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Are you sure you want to delete <span className="font-bold">{selectedMember.displayName}</span>?
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                This action cannot be undone. The member data will be archived.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <GradientButton variant="secondary" className="flex-1" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </GradientButton>
            <GradientButton variant="danger" className="flex-1" onClick={handleDeleteMember} disabled={submitting}>
              {submitting ? 'Deleting...' : 'Delete Member'}
            </GradientButton>
          </div>
        </div>
      ))}
    </div>
  );
}
