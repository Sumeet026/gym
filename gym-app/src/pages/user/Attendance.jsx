import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { CalendarCheck, LogIn, LogOut, Clock, Download, CheckCircle2 } from 'lucide-react';
import { GlassCard, GradientButton, Badge, StatCard } from '../../components/ui/UIComponents';
import { attendanceService } from '../../services/firestore';
import { formatDate, generateQRData } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Attendance() {
  const { currentUser, userProfile } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const today = new Date().toISOString().split('T')[0];
    const unsub = attendanceService.subscribeToAttendance((data) => {
      setTodayAttendance(data.length ? data[0] : null);
    }, [
      { field: 'userId', operator: '==', value: currentUser.uid },
      { field: 'date', operator: '==', value: today },
    ]);

    const loadHistory = async () => {
      const allAttendance = await attendanceService.getAllAttendance();
      setHistory(allAttendance.filter(a => a.userId === currentUser.uid).slice(0, 30));
    };
    loadHistory();

    return () => unsub();
  }, [currentUser]);

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      await attendanceService.checkIn(currentUser.uid, userProfile?.displayName || currentUser?.displayName);
      toast.success('Checked in successfully!');
    } catch (error) {
      toast.error('Failed to check in');
    }
    setLoading(false);
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) return;
    setLoading(true);
    try {
      await attendanceService.checkOut(todayAttendance.id);
      toast.success('Checked out successfully!');
    } catch (error) {
      toast.error('Failed to check out');
    }
    setLoading(false);
  };

  const qrData = generateQRData(currentUser?.uid || 'unknown');

  const totalDays = history.length;
  const thisWeek = history.filter(a => {
    const d = new Date(a.date);
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    return d >= weekStart;
  }).length;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          <CalendarCheck className="inline h-8 w-8 mr-2 text-primary-500" />
          Attendance Tracking
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Check in and out with QR code</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={CheckCircle2} title="Total Check-ins" value={totalDays} subtitle="all time" color="from-emerald-500 to-teal-400" />
        <StatCard icon={Clock} title="This Week" value={thisWeek} subtitle="days" color="from-blue-500 to-cyan-400" />
        <StatCard icon={CalendarCheck} title="Today" value={todayAttendance ? (todayAttendance.status === 'checked-out' ? 'Completed' : 'Checked In') : 'Not Started'} subtitle={todayAttendance?.checkIn ? formatDate(todayAttendance.checkIn, 'HH:mm') : '-'} color="from-purple-500 to-pink-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 text-center">Your QR Code</h3>
          <div className="flex flex-col items-center gap-4">
            <div className="bg-white p-4 rounded-2xl shadow-lg">
              <QRCodeSVG value={qrData} size={200} level="H" includeMargin />
            </div>
            <p className="text-xs text-[var(--text-secondary)] text-center">Show this QR code at the gym entrance</p>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">Quick Check-In/Out</h3>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Status</p>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {todayAttendance
                      ? todayAttendance.status === 'checked-out'
                        ? 'You have completed today\'s session'
                        : 'You are currently checked in'
                      : 'Not checked in yet today'}
                  </p>
                </div>
                <Badge variant={todayAttendance ? (todayAttendance.status === 'checked-out' ? 'success' : 'info') : 'warning'}>
                  {todayAttendance ? todayAttendance.status.replace('-', ' ') : 'pending'}
                </Badge>
              </div>
            </div>

            {!todayAttendance && (
              <GradientButton onClick={handleCheckIn} className="w-full" disabled={loading}>
                <LogIn className="inline h-5 w-5 mr-2" />
                {loading ? 'Processing...' : 'Check In Now'}
              </GradientButton>
            )}

            {todayAttendance && todayAttendance.status === 'checked-in' && (
              <GradientButton onClick={handleCheckOut} variant="danger" className="w-full" disabled={loading}>
                <LogOut className="inline h-5 w-5 mr-2" />
                {loading ? 'Processing...' : 'Check Out'}
              </GradientButton>
            )}

            {todayAttendance && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center">
                  <p className="text-xs text-[var(--text-secondary)]">Check In</p>
                  <p className="font-bold text-[var(--text-primary)]">{formatDate(todayAttendance.checkIn, 'HH:mm')}</p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center">
                  <p className="text-xs text-[var(--text-secondary)]">Check Out</p>
                  <p className="font-bold text-[var(--text-primary)]">{todayAttendance.checkOut ? formatDate(todayAttendance.checkOut, 'HH:mm') : '-'}</p>
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="font-semibold text-[var(--text-primary)] mb-4">Recent Attendance History</h3>
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Check In</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Check Out</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.id} className="border-b border-[var(--border-color)] hover:bg-[var(--border-color)]/50">
                    <td className="py-3 px-4 text-sm text-[var(--text-primary)]">{formatDate(record.date, 'MMM dd, yyyy')}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-primary)]">{formatDate(record.checkIn, 'HH:mm')}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-primary)]">{record.checkOut ? formatDate(record.checkOut, 'HH:mm') : '-'}</td>
                    <td className="py-3 px-4">
                      <Badge variant={record.status === 'checked-out' ? 'success' : 'info'}>
                        {record.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-[var(--text-secondary)] py-8">No attendance records yet</p>
        )}
      </GlassCard>
    </div>
  );
}
