import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Crown, CalendarCheck, Dumbbell, TrendingUp, Bell, Calendar,
  Droplets, Flame, Footprints, Bot, ArrowRight, Clock, Award,
  ChevronRight, Zap, Heart
} from 'lucide-react';
import { StatCard, GlassCard, ProgressRing, GradientButton, Badge } from '../../components/ui/UIComponents';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { calculateDaysRemaining, getMembershipStatus, formatDate } from '../../utils/helpers';
import { membershipService, attendanceService, progressService, eventService } from '../../services/firestore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function UserDashboard() {
  const { userProfile, currentUser } = useAuth();
  const { t } = useTranslation();
  const [membership, setMembership] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [progressData, setProgressData] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [waterIntake, setWaterIntake] = useState(0);
  const [calories, setCalories] = useState(0);
  const [steps, setSteps] = useState(0);

  const targetWater = 8;
  const targetCalories = 2000;
  const targetSteps = 10000;

  useEffect(() => {
    if (!currentUser) return;
    const unsubMembers = membershipService.subscribeToUserMembership(currentUser.uid, (data) => {
      if (data?.length) setMembership(data[0]);
    });
    const today = new Date().toISOString().split('T')[0];
    const unsubAttendance = attendanceService.subscribeToAttendance((data) => {
      setTodayAttendance(data.length ? data[0] : null);
    }, [
      { field: 'userId', operator: '==', value: currentUser.uid },
      { field: 'date', operator: '==', value: today },
    ]);
    const unsubProgress = progressService.subscribeToProgress(currentUser.uid, (data) => {
      setProgressData(data.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-7));
    });
    const unsubEvents = eventService.subscribeToEvents((data) => {
      setEvents(data.filter(e => new Date(e.date) >= new Date()).slice(0, 3));
    });
    setLoading(false);
    return () => { unsubMembers(); unsubAttendance(); unsubProgress(); unsubEvents(); };
  }, [currentUser]);

  const daysRemaining = membership?.expiryDate ? calculateDaysRemaining(membership.expiryDate) : 0;
  const status = membership ? getMembershipStatus(membership.startDate, membership.expiryDate) : 'inactive';
  const membershipPercentage = membership ? Math.max(0, Math.min(100, ((30 - daysRemaining) / 30) * 100)) : 0;

  const chartData = progressData.map(p => ({
    date: formatDate(p.date, 'MM/dd'),
    weight: p.weight || 0,
    bmi: p.bmi || 0,
  }));

  const motivationalQuotes = [
    "The only bad workout is the one that didn't happen.",
    "Your body can stand almost anything. It's your mind you have to convince.",
    "Success isn't always about greatness. It's about consistency.",
  ];
  const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"><LoadingSkeleton type="stat" count={4} /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          {t('dashboard.welcome')}, <span className="gradient-text">{userProfile?.displayName || currentUser?.displayName}</span>!
        </h1>
        <p className="text-[var(--text-secondary)] mt-1 italic">"{quote}"</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Crown} title={t('dashboard.membershipStatus')} value={status === 'active' ? 'Active' : status === 'expiring-soon' ? 'Expiring' : 'Inactive'} subtitle={membership?.planName || 'No plan'} color="from-amber-500 to-orange-400" delay={0} />
        <StatCard icon={Clock} title={t('dashboard.daysRemaining')} value={daysRemaining} subtitle="days left" color="from-blue-500 to-cyan-400" delay={0.1} />
        <StatCard icon={CalendarCheck} title="Today's Check-in" value={todayAttendance ? 'Done' : 'Pending'} subtitle={todayAttendance ? formatDate(todayAttendance.checkIn, 'HH:mm') : 'Not checked in'} color="from-emerald-500 to-teal-400" delay={0.2} />
        <StatCard icon={TrendingUp} title={t('dashboard.progressOverview')} value={`${progressData.length}`} subtitle="entries logged" color="from-purple-500 to-pink-400" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Membership Progress</h3>
            <Badge variant={status === 'active' ? 'success' : status === 'expiring-soon' ? 'warning' : 'danger'}>
              {status}
            </Badge>
          </div>
          <div className="flex items-center gap-6">
            <ProgressRing percentage={Math.round(membershipPercentage)} size={120} strokeWidth={10} color={status === 'active' ? '#10b981' : '#f59e0b'} />
            <div className="flex-1 space-y-3">
              <div>
                <p className="text-sm text-[var(--text-secondary)]">Plan</p>
                <p className="font-semibold text-[var(--text-primary)]">{membership?.planName || 'No active plan'}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-secondary)]">Start Date</p>
                <p className="font-semibold text-[var(--text-primary)]">{membership?.startDate ? formatDate(membership.startDate) : '-'}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-secondary)]">Expiry Date</p>
                <p className="font-semibold text-[var(--text-primary)]">{membership?.expiryDate ? formatDate(membership.expiryDate) : '-'}</p>
              </div>
            </div>
          </div>
          {!membership && (
            <Link to="/membership">
              <GradientButton className="w-full mt-4">
                Get Membership <ArrowRight className="inline h-4 w-4 ml-1" />
              </GradientButton>
            </Link>
          )}
          {status === 'expiring-soon' && (
            <Link to="/membership">
              <GradientButton className="w-full mt-4">
                Renew Now <ArrowRight className="inline h-4 w-4 ml-1" />
              </GradientButton>
            </Link>
          )}
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">Daily Tracking</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">Water Intake</span>
                </div>
                <span className="text-sm text-[var(--text-secondary)]">{waterIntake}/{targetWater} glasses</span>
              </div>
              <div className="w-full bg-[var(--border-color)] rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (waterIntake / targetWater) * 100)}%` }} />
              </div>
              <button onClick={() => setWaterIntake(prev => Math.min(targetWater, prev + 1))} className="mt-1 text-xs text-blue-500 hover:text-blue-600">+ Add glass</button>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">Calories</span>
                </div>
                <span className="text-sm text-[var(--text-secondary)]">{calories}/{targetCalories} kcal</span>
              </div>
              <div className="w-full bg-[var(--border-color)] rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (calories / targetCalories) * 100)}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Footprints className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">Steps</span>
                </div>
                <span className="text-sm text-[var(--text-secondary)]">{steps.toLocaleString()}/{targetSteps.toLocaleString()}</span>
              </div>
              <div className="w-full bg-[var(--border-color)] rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (steps / targetSteps) * 100)}%` }} />
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">Weight Progress</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="weight" stroke="#0ea5e9" fill="rgba(14,165,233,0.1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-60 text-[var(--text-secondary)]">
              <TrendingUp className="h-12 w-12 opacity-50 mb-2" />
              <p className="text-sm">No progress data yet</p>
              <Link to="/progress" className="text-primary-500 text-sm mt-1 hover:underline">Log your first entry</Link>
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Upcoming Events</h3>
            <Link to="/events" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {events.length > 0 ? (
            <div className="space-y-3">
              {events.map(event => (
                <div key={event.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                  <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center shrink-0">
                    <Calendar className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">{event.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{formatDate(event.date, 'MMM dd, yyyy - HH:mm')}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-[var(--text-secondary)]">
              <Calendar className="h-10 w-10 opacity-50 mb-2" />
              <p className="text-sm">No upcoming events</p>
            </div>
          )}
        </GlassCard>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Bot, label: 'AI Assistant', path: '/ai-assistant', color: 'from-violet-500 to-purple-400' },
          { icon: Dumbbell, label: 'Workouts', path: '/workouts', color: 'from-blue-500 to-cyan-400' },
          { icon: Award, label: 'Leaderboard', path: '/leaderboard', color: 'from-amber-500 to-orange-400' },
          { icon: Heart, label: 'Community', path: '/community', color: 'from-pink-500 to-rose-400' },
        ].map((item, i) => (
          <Link key={item.path} to={item.path}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="glass-card p-4 text-center cursor-pointer"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <item.icon className="h-6 w-6 text-white" />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
}
