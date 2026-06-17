import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { TrendingUp, Plus, X, Weight, Activity } from 'lucide-react';
import { GlassCard, GradientButton, Input, Badge } from '../../components/ui/UIComponents';
import { progressService } from '../../services/firestore';
import { calculateBMI, getBMICategory, formatDate } from '../../utils/helpers';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import toast from 'react-hot-toast';

export default function Progress() {
  const { currentUser } = useAuth();
  const [entries, setEntries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ weight: '', height: '', bodyFat: '', muscleMass: '' });

  useEffect(() => {
    if (!currentUser) return;
    const unsub = progressService.subscribeToProgress(currentUser.uid, (data) => {
      setEntries(data.sort((a, b) => new Date(a.date) - new Date(b.date)));
    });
    return () => unsub();
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const bmi = calculateBMI(parseFloat(form.weight), parseFloat(form.height));
    try {
      await progressService.addProgress({
        userId: currentUser.uid,
        date: new Date().toISOString(),
        weight: parseFloat(form.weight),
        height: parseFloat(form.height),
        bmi: parseFloat(bmi),
        bodyFat: form.bodyFat ? parseFloat(form.bodyFat) : null,
        muscleMass: form.muscleMass ? parseFloat(form.muscleMass) : null,
      });
      toast.success('Progress logged!');
      setShowForm(false);
      setForm({ weight: '', height: '', bodyFat: '', muscleMass: '' });
    } catch (error) {
      toast.error('Failed to log progress');
    }
  };

  const chartData = entries.map(e => ({
    date: formatDate(e.date, 'MM/dd'),
    weight: e.weight,
    bmi: e.bmi,
    bodyFat: e.bodyFat || 0,
    muscleMass: e.muscleMass || 0,
  }));

  const latestEntry = entries[entries.length - 1];
  const bmiCategory = latestEntry?.bmi ? getBMICategory(latestEntry.bmi) : null;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <TrendingUp className="inline h-8 w-8 mr-2 text-primary-500" />
            Body Progress
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">Track your body measurements over time</p>
        </div>
        <GradientButton onClick={() => setShowForm(true)}>
          <Plus className="inline h-4 w-4 mr-1" /> Log Entry
        </GradientButton>
      </motion.div>

      {latestEntry && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <GlassCard className="text-center">
            <p className="text-xs text-[var(--text-secondary)]">Weight</p>
            <p className="text-2xl font-bold gradient-text">{latestEntry.weight} kg</p>
          </GlassCard>
          <GlassCard className="text-center">
            <p className="text-xs text-[var(--text-secondary)]">Height</p>
            <p className="text-2xl font-bold gradient-text">{latestEntry.height} cm</p>
          </GlassCard>
          <GlassCard className="text-center">
            <p className="text-xs text-[var(--text-secondary)]">BMI</p>
            <p className="text-2xl font-bold gradient-text">{latestEntry.bmi}</p>
            {bmiCategory && <p className={`text-xs ${bmiCategory.color}`}>{bmiCategory.label}</p>}
          </GlassCard>
          <GlassCard className="text-center">
            <p className="text-xs text-[var(--text-secondary)]">Body Fat</p>
            <p className="text-2xl font-bold gradient-text">{latestEntry.bodyFat || '-'}%</p>
          </GlassCard>
          <GlassCard className="text-center">
            <p className="text-xs text-[var(--text-secondary)]">Muscle Mass</p>
            <p className="text-2xl font-bold gradient-text">{latestEntry.muscleMass || '-'} kg</p>
          </GlassCard>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">Weight & BMI Trend</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }} />
                <Legend />
                <Area type="monotone" dataKey="weight" stroke="#0ea5e9" fill="rgba(14,165,233,0.1)" strokeWidth={2} name="Weight (kg)" />
                <Area type="monotone" dataKey="bmi" stroke="#d946ef" fill="rgba(217,70,239,0.1)" strokeWidth={2} name="BMI" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-[var(--text-secondary)] py-12">Log your first entry to see charts</p>
          )}
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">Body Composition</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }} />
                <Legend />
                <Line type="monotone" dataKey="bodyFat" stroke="#f59e0b" strokeWidth={2} name="Body Fat %" dot={{ fill: '#f59e0b' }} />
                <Line type="monotone" dataKey="muscleMass" stroke="#10b981" strokeWidth={2} name="Muscle Mass (kg)" dot={{ fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-[var(--text-secondary)] py-12">Log body fat and muscle mass to see composition charts</p>
          )}
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="font-semibold text-[var(--text-primary)] mb-4">History</h3>
        {entries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Weight</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Height</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">BMI</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Body Fat</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[var(--text-secondary)]">Muscle</th>
                </tr>
              </thead>
              <tbody>
                {[...entries].reverse().map((entry) => (
                  <tr key={entry.id} className="border-b border-[var(--border-color)]">
                    <td className="py-3 px-4 text-sm">{formatDate(entry.date, 'MMM dd, yyyy')}</td>
                    <td className="py-3 px-4 text-sm">{entry.weight} kg</td>
                    <td className="py-3 px-4 text-sm">{entry.height} cm</td>
                    <td className="py-3 px-4 text-sm">{entry.bmi}</td>
                    <td className="py-3 px-4 text-sm">{entry.bodyFat || '-'}%</td>
                    <td className="py-3 px-4 text-sm">{entry.muscleMass || '-'} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-[var(--text-secondary)] py-8">No entries yet. Start tracking your progress!</p>
        )}
      </GlassCard>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md glass-card p-6"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-[var(--text-primary)]">Log Progress</h3>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-[var(--text-secondary)]" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Weight (kg)" type="number" step="0.1" placeholder="70" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} required />
              <Input label="Height (cm)" type="number" step="0.1" placeholder="175" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} required />
              <Input label="Body Fat %" type="number" step="0.1" placeholder="15" value={form.bodyFat} onChange={e => setForm({ ...form, bodyFat: e.target.value })} />
              <Input label="Muscle Mass (kg)" type="number" step="0.1" placeholder="35" value={form.muscleMass} onChange={e => setForm({ ...form, muscleMass: e.target.value })} />
              {form.weight && form.height && (
                <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                  <p className="text-sm text-[var(--text-secondary)]">Calculated BMI: <span className="font-bold gradient-text">{calculateBMI(form.weight, form.height)}</span></p>
                </div>
              )}
              <div className="flex gap-3">
                <GradientButton type="button" variant="secondary" className="flex-1" onClick={() => setShowForm(false)}>Cancel</GradientButton>
                <GradientButton type="submit" className="flex-1">Save Entry</GradientButton>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
