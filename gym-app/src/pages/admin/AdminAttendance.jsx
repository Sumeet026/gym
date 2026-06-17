import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarCheck, Search, Download, Filter, Users, Clock,
  CheckCircle2, XCircle, UserCheck, TrendingUp
} from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input } from '../../components/ui/UIComponents';
import { StatCard } from '../../components/ui/UIComponents';
import { attendanceService } from '../../services/firestore';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    const unsub = attendanceService.subscribeToAttendance((data) => {
      setAttendance(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const today = new Date().toISOString().split('T')[0];

  const getWeekStart = () => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().split('T')[0];
  };

  const getMonthStart = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  };

  const filteredAttendance = useMemo(() => {
    let result = [...attendance];

    if (dateFilter) {
      result = result.filter(a => a.date === dateFilter);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        (a.userName || '').toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      if (dateB !== dateA) return dateB.localeCompare(dateA);
      const timeA = a.checkIn || '';
      const timeB = b.checkIn || '';
      return timeB.localeCompare(timeA);
    });

    return result;
  }, [attendance, searchQuery, dateFilter]);

  const todayRecords = useMemo(() => attendance.filter(a => a.date === today), [attendance]);
  const weekRecords = useMemo(() => {
    const weekStart = getWeekStart();
    return attendance.filter(a => a.date >= weekStart);
  }, [attendance]);
  const monthRecords = useMemo(() => {
    const monthStart = getMonthStart();
    return attendance.filter(a => a.date >= monthStart);
  }, [attendance]);

  const todayCheckedIn = todayRecords.length;
  const todayCheckedOut = todayRecords.filter(a => a.status === 'checked-out').length;
  const weekTotal = weekRecords.length;
  const monthTotal = monthRecords.length;

  const exportCSV = () => {
    if (filteredAttendance.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Date', 'Member Name', 'Check In', 'Check Out', 'Status'];
    const rows = filteredAttendance.map(a => [
      a.date,
      a.userName || 'Unknown',
      a.checkIn ? formatDate(a.checkIn, 'HH:mm') : '-',
      a.checkOut ? formatDate(a.checkOut, 'HH:mm') : '-',
      a.status || '-',
    ]);

    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-${today}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Attendance exported successfully');
  };

  const getDuration = (checkIn, checkOut) => {
    if (!checkIn) return '-';
    const start = new Date(checkIn);
    const end = checkOut ? new Date(checkOut) : new Date();
    const diffMs = end - start;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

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
            Attendance <span className="gradient-text">Management</span>
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            {todayCheckedIn} check-ins today
          </p>
        </div>
        <GradientButton onClick={exportCSV}>
          <Download className="inline h-4 w-4 mr-1" /> Export CSV
        </GradientButton>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={Users}
          title="Today"
          value={todayCheckedIn}
          subtitle={`${todayCheckedOut} checked out`}
          color="from-blue-500 to-cyan-400"
          delay={0}
        />
        <StatCard
          icon={TrendingUp}
          title="This Week"
          value={weekTotal}
          subtitle="total check-ins"
          color="from-emerald-500 to-teal-400"
          delay={0.1}
        />
        <StatCard
          icon={CalendarCheck}
          title="This Month"
          value={monthTotal}
          subtitle="total check-ins"
          color="from-purple-500 to-pink-400"
          delay={0.2}
        />
      </div>

      <GlassCard className="!p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by member name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="w-48">
              <Input
                icon={Filter}
                type="date"
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
              />
            </div>
            {dateFilter && (
              <GradientButton variant="ghost" onClick={() => setDateFilter('')}>
                <XCircle className="inline h-4 w-4 mr-1" /> Clear
              </GradientButton>
            )}
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[var(--text-primary)]">
            Today's Check-ins
          </h3>
          <Badge variant="info">{todayRecords.length} total</Badge>
        </div>
        {todayRecords.length > 0 ? (
          <div className="space-y-3">
            {todayRecords.map((record, i) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-sm font-bold">
                    {(record.userName || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {record.userName || 'Unknown'}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Checked in at {formatDate(record.checkIn, 'HH:mm')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {getDuration(record.checkIn, record.checkOut)}
                  </span>
                  <Badge variant={record.status === 'checked-out' ? 'success' : 'info'}>
                    {record.status === 'checked-out' ? 'Completed' : 'In Progress'}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <UserCheck className="h-12 w-12 mx-auto text-[var(--text-secondary)] opacity-50" />
            <p className="mt-2 text-sm text-[var(--text-secondary)]">No check-ins today yet</p>
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[var(--text-primary)]">
            All Attendance Records
          </h3>
          <Badge variant="info">{filteredAttendance.length} records</Badge>
        </div>
        {filteredAttendance.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider hidden md:table-cell">
                    Check Out
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider hidden lg:table-cell">
                    Duration
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record, i) => (
                  <motion.tr
                    key={record.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-[var(--text-primary)]">
                      {formatDate(record.date, 'MMM dd, yyyy')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {(record.userName || 'U')[0].toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {record.userName || 'Unknown'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--text-primary)]">
                      {record.checkIn ? formatDate(record.checkIn, 'HH:mm') : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--text-primary)] hidden md:table-cell">
                      {record.checkOut ? formatDate(record.checkOut, 'HH:mm') : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--text-secondary)] hidden lg:table-cell">
                      {getDuration(record.checkIn, record.checkOut)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={record.status === 'checked-out' ? 'success' : 'info'}>
                        {record.status === 'checked-out' ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Completed
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> In Progress
                          </span>
                        )}
                      </Badge>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <CalendarCheck className="h-16 w-16 mx-auto text-[var(--text-secondary)] opacity-50" />
            <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">No Records Found</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {searchQuery || dateFilter
                ? 'Try adjusting your search or filter criteria'
                : 'No attendance records available'}
            </p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
