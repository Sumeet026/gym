import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, CalendarCheck, CreditCard, TrendingUp, Megaphone, Crown,
  ArrowRight, Activity, UserPlus, DollarSign, BarChart3, Eye,
  Clock, AlertTriangle, CheckCircle2, Bot
} from 'lucide-react';
import { StatCard, GlassCard, Badge, GradientButton } from '../../components/ui/UIComponents';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { userService, attendanceService, paymentService, membershipService, announcementService } from '../../services/firestore';
import { formatDate, calculateDaysRemaining } from '../../utils/helpers';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const { userProfile } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payments, setPayments] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubs = [
      userService.subscribeToAllUsers(setUsers),
      attendanceService.subscribeToAttendance(setAttendance),
      paymentService.subscribeToPayments(setPayments),
      announcementService.subscribeToAnnouncements(setAnnouncements),
    ];
    const loadData = async () => {
      try {
        const m = await membershipService.getAllMembers ? await membershipService.getAllMembers() : [];
        setMemberships(m);
      } catch (e) {}
      setLoading(false);
    };
    loadData();
    return () => unsubs.forEach(unsub => unsub && unsub());
  }, []);

  const totalMembers = users.filter(u => u.role === 'user').length;
  const activeMembers = memberships.filter(m => {
    return m.status === 'active' && m.expiryDate && calculateDaysRemaining(m.expiryDate) > 0;
  }).length;
  const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const todayAttendance = attendance.filter(a => a.date === new Date().toISOString().split('T')[0]).length;
  const pendingApprovals = payments.filter(p => p.status === 'pending').length;
  const expiringMemberships = memberships.filter(m => {
    const days = calculateDaysRemaining(m.expiryDate);
    return days > 0 && days <= 7;
  }).length;

  const revenueData = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 67000 },
  ];

  const memberGrowth = [
    { month: 'Jan', members: 45 },
    { month: 'Feb', members: 52 },
    { month: 'Mar', members: 48 },
    { month: 'Apr', members: 61 },
    { month: 'May', members: 73 },
    { month: 'Jun', members: 85 },
  ];

  const attendanceData = [
    { day: 'Mon', count: 42 },
    { day: 'Tue', count: 38 },
    { day: 'Wed', count: 45 },
    { day: 'Thu', count: 40 },
    { day: 'Fri', count: 52 },
    { day: 'Sat', count: 55 },
    { day: 'Sun', count: 20 },
  ];

  const planDistribution = [
    { name: '1 Month', value: 30, color: '#0ea5e9' },
    { name: '3 Months', value: 25, color: '#d946ef' },
    { name: '6 Months', value: 25, color: '#10b981' },
    { name: '12 Months', value: 20, color: '#f59e0b' },
  ];

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"><LoadingSkeleton type="stat" count={4} /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            Admin <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Welcome back, {userProfile?.displayName || 'Admin'}</p>
        </div>
        <Link to="/admin/members">
          <GradientButton>
            <UserPlus className="inline h-4 w-4 mr-1" /> Add Member
          </GradientButton>
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} title={t('admin.totalMembers')} value={totalMembers} subtitle={`${activeMembers} active`} color="from-blue-500 to-cyan-400" delay={0} />
        <StatCard icon={DollarSign} title={t('admin.totalRevenue')} value={`₹${totalRevenue.toLocaleString()}`} subtitle="this period" color="from-emerald-500 to-teal-400" delay={0.1} />
        <StatCard icon={CalendarCheck} title={"Today's Attendance"} value={todayAttendance} subtitle="checked in" color="from-purple-500 to-pink-400" delay={0.2} />
        <StatCard icon={AlertTriangle} title="Expiring Soon" value={expiringMemberships} subtitle="memberships" color="from-amber-500 to-orange-400" delay={0.3} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Member Management', path: '/admin/members', color: 'from-blue-500 to-cyan-400' },
          { icon: CalendarCheck, label: 'Attendance', path: '/admin/attendance', color: 'from-emerald-500 to-teal-400' },
          { icon: CreditCard, label: 'Payments', path: '/admin/payments', color: 'from-purple-500 to-pink-400' },
          { icon: Megaphone, label: 'Announcements', path: '/admin/announcements', color: 'from-amber-500 to-orange-400' },
        ].map((item, i) => (
          <Link key={item.path} to={item.path}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} whileHover={{ scale: 1.03, y: -4 }} className="glass-card p-4 text-center cursor-pointer">
              <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <item.icon className="h-6 w-6 text-white" />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Revenue Overview</h3>
            <Badge variant="success">+12%</Badge>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="rgba(16,185,129,0.1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Member Growth</h3>
            <Badge variant="info">+8%</Badge>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={memberGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="members" stroke="#0ea5e9" fill="rgba(14,165,233,0.1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Weekly Attendance</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Plan Distribution</h3>
          </div>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={planDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                  {planDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {planDistribution.map((plan, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.color }} />
                  <span className="text-sm text-[var(--text-secondary)]">{plan.name}</span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{plan.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Recent Payments</h3>
            <Link to="/admin/payments" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {payments.slice(0, 5).map(payment => (
              <div key={payment.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{payment.userName || 'Member'}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{payment.planName} - {formatDate(payment.createdAt?.toDate?.() || payment.createdAt, 'MMM dd')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold gradient-text">₹{(payment.amount || 0).toLocaleString()}</p>
                  <Badge variant={payment.status === 'completed' ? 'success' : 'warning'}>{payment.status}</Badge>
                </div>
              </div>
            ))}
            {payments.length === 0 && <p className="text-center text-[var(--text-secondary)] py-4 text-sm">No payments yet</p>}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Recent Members</h3>
            <Link to="/admin/members" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {users.filter(u => u.role === 'user').slice(0, 5).map(user => (
              <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-sm font-bold">
                  {(user.displayName || 'U')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{user.displayName}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{user.email}</p>
                </div>
                <Badge variant="info">Member</Badge>
              </div>
            ))}
            {users.filter(u => u.role === 'user').length === 0 && <p className="text-center text-[var(--text-secondary)] py-4 text-sm">No members yet</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
