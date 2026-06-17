import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Search, Download, Filter, CheckCircle2, XCircle, DollarSign, TrendingUp, Users, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { paymentService } from '../../services/firestore';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { GlassCard, GradientButton, Badge, Input, StatCard } from '../../components/ui/UIComponents';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const unsub = paymentService.subscribeToPayments((data) => {
      setPayments(data.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime();
        const bTime = b.createdAt?.toDate?.() ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime();
        return bTime - aTime;
      }));
    });
    return () => unsub();
  }, []);

  const filteredPayments = payments.filter(p => {
    const matchesSearch = !search ||
      p.userName?.toLowerCase().includes(search.toLowerCase()) ||
      p.planName?.toLowerCase().includes(search.toLowerCase()) ||
      p.paymentId?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((s, p) => s + (p.amount || 0), 0);
  const completedCount = payments.filter(p => p.status === 'completed').length;
  const pendingCount = payments.filter(p => p.status === 'pending').length;
  const failedCount = payments.filter(p => p.status === 'failed').length;

  const revenueData = (() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = d.toLocaleString('default', { month: 'short' });
      const total = payments
        .filter(p => {
          if (p.status !== 'completed') return false;
          const pDate = p.createdAt?.toDate ? p.createdAt.toDate() : new Date(p.createdAt);
          return pDate.getMonth() === d.getMonth() && pDate.getFullYear() === d.getFullYear();
        })
        .reduce((s, p) => s + (p.amount || 0), 0);
      months.push({ month: monthName, revenue: total });
    }
    return months;
  })();

  const handleApprove = async (id) => {
    try {
      await paymentService.updatePayment(id, { status: 'completed' });
      toast.success('Payment approved');
    } catch (e) {
      toast.error('Failed to approve');
    }
  };

  const handleReject = async (id) => {
    try {
      await paymentService.updatePayment(id, { status: 'failed' });
      toast.success('Payment rejected');
    } catch (e) {
      toast.error('Failed to reject');
    }
  };

  const exportCSV = () => {
    const headers = ['Member', 'Plan', 'Amount', 'Status', 'Payment ID', 'Method', 'Date'];
    const rows = filteredPayments.map(p => [
      p.userName || 'N/A',
      p.planName || 'N/A',
      p.amount || 0,
      p.status,
      p.paymentId || 'N/A',
      p.method || 'N/A',
      p.createdAt?.toDate ? formatDate(p.createdAt.toDate()) : formatDate(p.createdAt),
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported!');
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <CreditCard className="inline h-8 w-8 mr-2 text-primary-500" />
            Payment Management
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Track all payments and revenue</p>
        </div>
        <GradientButton onClick={exportCSV}>
          <Download className="inline h-4 w-4 mr-1" /> Export CSV
        </GradientButton>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} title="Total Revenue" value={formatCurrency(totalRevenue)} subtitle="all time" color="from-emerald-500 to-teal-400" delay={0} />
        <StatCard icon={CheckCircle2} title="Completed" value={completedCount} subtitle={formatCurrency(totalRevenue)} color="from-blue-500 to-cyan-400" delay={0.1} />
        <StatCard icon={Clock} title="Pending" value={pendingCount} subtitle="awaiting" color="from-amber-500 to-orange-400" delay={0.2} />
        <StatCard icon={XCircle} title="Failed" value={failedCount} subtitle="payments" color="from-red-500 to-pink-400" delay={0.3} />
      </div>

      <GlassCard>
        <h3 className="font-semibold text-[var(--text-primary)] mb-4">Revenue Overview</h3>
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
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by member, plan, payment ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {['all', 'completed', 'pending', 'failed'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${statusFilter === s ? 'gradient-bg text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-color)]'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border-color)]">
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Member</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Plan</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Payment ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Method</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <motion.tr
                  key={payment.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-[var(--border-color)] hover:bg-[var(--border-color)]/30"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white text-xs font-bold">
                        {(payment.userName || 'U')[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-[var(--text-primary)]">{payment.userName || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-[var(--text-primary)]">{payment.planName || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm font-semibold gradient-text">{formatCurrency(payment.amount || 0)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={payment.status === 'completed' ? 'success' : payment.status === 'pending' ? 'warning' : 'danger'}>
                      {payment.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-secondary)] font-mono">{payment.paymentId || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm text-[var(--text-secondary)]">{payment.method || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm text-[var(--text-secondary)]">
                    {payment.createdAt?.toDate ? formatDate(payment.createdAt.toDate()) : formatDate(payment.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    {payment.status === 'pending' && (
                      <div className="flex gap-1">
                        <button onClick={() => handleApprove(payment.id)} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors">
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleReject(payment.id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors">
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    {payment.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    {payment.status === 'failed' && <XCircle className="h-4 w-4 text-red-500" />}
                  </td>
                </motion.tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[var(--text-secondary)]">
                    No payments found. Payments will appear here when members purchase memberships.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
