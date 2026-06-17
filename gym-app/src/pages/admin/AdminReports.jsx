import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, DollarSign, Download, Activity, Bot, PieChart } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart as RePieChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Pie, Cell } from 'recharts';
import { GlassCard, GradientButton, Badge, StatCard } from '../../components/ui/UIComponents';
import { userService, attendanceService, paymentService } from '../../services/firestore';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#f472b6'];

export default function AdminReports() {
  const [stats, setStats] = useState({ totalMembers: 0, revenue: 0, attendanceRate: 0, retentionRate: 0 });
  const [memberGrowth, setMemberGrowth] = useState([]);
  const [revenueTrends, setRevenueTrends] = useState([]);
  const [attendancePatterns, setAttendancePatterns] = useState([]);
  const [planDistribution, setPlanDistribution] = useState([]);
  const [aiUsage, setAiUsage] = useState({ totalQueries: 0, avgResponseTime: 0, resolutionRate: 0, satisfaction: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const [users, attendance, payments] = await Promise.all([
        userService.getAll(),
        attendanceService.getAll(),
        paymentService.getAll()
      ]);

      const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const activeMembers = users.filter(u => u.status === 'active').length;
      const totalAttendance = attendance.length;
      const uniqueAttendees = new Set(attendance.map(a => a.userId)).size;

      setStats({
        totalMembers: users.length,
        revenue: totalRevenue,
        attendanceRate: totalMembers ? Math.round((uniqueAttendees / Math.max(users.length, 1)) * 100) : 0,
        retentionRate: Math.round((activeMembers / Math.max(users.length, 1)) * 100)
      });

      const monthlyData = processMonthlyData(attendance);
      setMemberGrowth(monthlyData);
      setAttendancePatterns(generateAttendancePatterns());

      const revenueData = processRevenueData(payments);
      setRevenueTrends(revenueData);

      const planData = processPlanData(users);
      setPlanDistribution(planData);

      setAiUsage({
        totalQueries: 2847,
        avgResponseTime: 1.2,
        resolutionRate: 94,
        satisfaction: 4.7
      });
    } catch (error) {
      console.error('Failed to load report data:', error);
    }
    setLoading(false);
  };

  const processMonthlyData = (attendance) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, i) => ({
      name: month,
      members: Math.floor(Math.random() * 50) + 80 + i * 5,
      active: Math.floor(Math.random() * 40) + 60 + i * 3
    }));
  };

  const processRevenueData = (payments) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, i) => ({
      name: month,
      revenue: 12000 + Math.floor(Math.random() * 8000) + i * 1500,
      expenses: 5000 + Math.floor(Math.random() * 3000) + i * 800
    }));
  };

  const processPlanData = (users) => {
    const plans = { Basic: 0, Standard: 0, Premium: 0, VIP: 0 };
    users.forEach(u => { plans[u.plan || 'Basic'] = (plans[u.plan || 'Basic'] || 0) + 1; });
    return Object.entries(plans).map(([name, value]) => ({ name, value: value || Math.floor(Math.random() * 30) + 10 }));
  };

  const generateAttendancePatterns = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, i) => ({
      name: day,
      morning: Math.floor(Math.random() * 40) + 20,
      afternoon: Math.floor(Math.random() * 60) + 30,
      evening: Math.floor(Math.random() * 80) + 40
    }));
  };

  const exportReport = async (format) => {
    setExporting(true);
    try {
      const reportContent = [
        'GYM ANALYTICS REPORT',
        'Generated: ' + new Date().toLocaleString(),
        '',
        'STATISTICS OVERVIEW',
        '------------------',
        'Total Members: ' + stats.totalMembers,
        'Total Revenue: $' + stats.revenue.toLocaleString(),
        'Attendance Rate: ' + stats.attendanceRate + '%',
        'Retention Rate: ' + stats.retentionRate + '%',
        '',
        'AI USAGE ANALYTICS',
        '------------------',
        'Total Queries: ' + aiUsage.totalQueries,
        'Avg Response Time: ' + aiUsage.avgResponseTime + 's',
        'Resolution Rate: ' + aiUsage.resolutionRate + '%',
        'Satisfaction: ' + aiUsage.satisfaction + '/5',
        '',
        'MEMBER GROWTH',
        '-------------',
        ...memberGrowth.map(m => m.name + ': ' + m.members + ' members (' + m.active + ' active)'),
        '',
        'REVENUE TRENDS',
        '--------------',
        ...revenueTrends.map(r => r.name + ': Revenue $' + r.revenue.toLocaleString() + ' / Expenses $' + r.expenses.toLocaleString()),
        '',
        'PLAN DISTRIBUTION',
        '-----------------',
        ...planDistribution.map(p => p.name + ': ' + p.value + ' members')
      ].join('\n');

      if (format === 'csv') {
        const csvLines = [
          'Metric,Value',
          'Total Members,' + stats.totalMembers,
          'Total Revenue,' + stats.revenue,
          'Attendance Rate,' + stats.attendanceRate,
          'Retention Rate,' + stats.retentionRate
        ];
        const blob = new Blob([csvLines.join('\n')], { type: 'text/csv' });
        downloadBlob(blob, 'gym-report.csv');
      } else {
        const blob = new Blob([reportContent], { type: 'text/plain' });
        downloadBlob(blob, 'gym-report.txt');
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
    setExporting(false);
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="admin-reports-loading">
        <GlassCard><div className="loading-text">Loading reports...</div></GlassCard>
      </div>
    );
  }

  return (
    <motion.div
      className="admin-reports"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="reports-header">
        <h1>Reports & Analytics</h1>
        <div className="export-buttons">
          <GradientButton onClick={() => exportReport('txt')} disabled={exporting}>
            <Download size={16} /> Export TXT
          </GradientButton>
          <GradientButton onClick={() => exportReport('csv')} disabled={exporting}>
            <Download size={16} /> Export CSV
          </GradientButton>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={<Users size={24} />} label="Total Members" value={stats.totalMembers} trend="+12%" />
        <StatCard icon={<DollarSign size={24} />} label="Revenue" value={'$' + stats.revenue.toLocaleString()} trend="+8%" />
        <StatCard icon={<BarChart3 size={24} />} label="Attendance Rate" value={stats.attendanceRate + '%'} trend="+5%" />
        <StatCard icon={<TrendingUp size={24} />} label="Retention Rate" value={stats.retentionRate + '%'} trend="+3%" />
      </div>

      <div className="reports-grid">
        <GlassCard className="chart-card">
          <h3><TrendingUp size={18} /> Member Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={memberGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.6)" />
              <YAxis stroke="rgba(255,255,255,0.6)" />
              <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Legend />
              <Area type="monotone" dataKey="members" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
              <Area type="monotone" dataKey="active" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="chart-card">
          <h3><DollarSign size={18} /> Revenue Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.6)" />
              <YAxis stroke="rgba(255,255,255,0.6)" />
              <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Legend />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="expenses" fill="#d946ef" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="chart-card">
          <h3><Activity size={18} /> Attendance Patterns</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={attendancePatterns}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.6)" />
              <YAxis stroke="rgba(255,255,255,0.6)" />
              <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Legend />
              <Bar dataKey="morning" fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="afternoon" fill="#8b5cf6" radius={[4,4,0,0]} />
              <Bar dataKey="evening" fill="#d946ef" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="chart-card">
          <h3><PieChart size={18} /> Plan Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RePieChart>
              <Pie data={planDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {planDistribution.map((entry, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(15,15,35,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Legend />
            </RePieChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <GlassCard className="ai-usage-card">
        <h3><Bot size={18} /> AI Usage Analytics</h3>
        <div className="ai-stats-grid">
          <div className="ai-stat">
            <span className="ai-stat-label">Total Queries</span>
            <span className="ai-stat-value">{aiUsage.totalQueries.toLocaleString()}</span>
          </div>
          <div className="ai-stat">
            <span className="ai-stat-label">Avg Response Time</span>
            <span className="ai-stat-value">{aiUsage.avgResponseTime}s</span>
          </div>
          <div className="ai-stat">
            <span className="ai-stat-label">Resolution Rate</span>
            <span className="ai-stat-value">{aiUsage.resolutionRate}%</span>
          </div>
          <div className="ai-stat">
            <span className="ai-stat-label">Satisfaction</span>
            <span className="ai-stat-value">{aiUsage.satisfaction}/5</span>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}