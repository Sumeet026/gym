import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dumbbell, Clock, CheckCircle, Plus, X, User, Calendar, Flame, Target, Weight
} from 'lucide-react';
import { GlassCard, GradientButton, Badge } from '../../components/ui/UIComponents';

const WORKOUT_SCHEDULE = {
  Monday: {
    name: 'Chest Day',
    color: 'from-blue-500 to-cyan-400',
    icon: '💪',
    trainer: 'Coach Mike',
    exercises: [
      { id: 1, name: 'Barbell Bench Press', sets: 4, reps: 10, weight: 80 },
      { id: 2, name: 'Incline Dumbbell Press', sets: 3, reps: 12, weight: 30 },
      { id: 3, name: 'Cable Flyes', sets: 3, reps: 15, weight: 15 },
      { id: 4, name: 'Chest Dips', sets: 3, reps: 12, weight: 0 },
      { id: 5, name: 'Push-ups', sets: 3, reps: 20, weight: 0 },
    ],
  },
  Tuesday: {
    name: 'Back Day',
    color: 'from-emerald-500 to-teal-400',
    icon: '🏋️',
    trainer: 'Coach Sarah',
    exercises: [
      { id: 6, name: 'Deadlifts', sets: 4, reps: 8, weight: 120 },
      { id: 7, name: 'Pull-ups', sets: 4, reps: 10, weight: 0 },
      { id: 8, name: 'Barbell Rows', sets: 4, reps: 10, weight: 70 },
      { id: 9, name: 'Lat Pulldowns', sets: 3, reps: 12, weight: 50 },
      { id: 10, name: 'Seated Cable Rows', sets: 3, reps: 12, weight: 45 },
    ],
  },
  Wednesday: {
    name: 'Legs Day',
    color: 'from-purple-500 to-pink-400',
    icon: '🦵',
    trainer: 'Coach Mike',
    exercises: [
      { id: 11, name: 'Barbell Squats', sets: 4, reps: 10, weight: 100 },
      { id: 12, name: 'Leg Press', sets: 4, reps: 12, weight: 150 },
      { id: 13, name: 'Romanian Deadlifts', sets: 3, reps: 10, weight: 80 },
      { id: 14, name: 'Leg Extensions', sets: 3, reps: 15, weight: 40 },
      { id: 15, name: 'Leg Curls', sets: 3, reps: 15, weight: 35 },
      { id: 16, name: 'Calf Raises', sets: 4, reps: 20, weight: 60 },
    ],
  },
  Thursday: {
    name: 'Shoulders Day',
    color: 'from-amber-500 to-orange-400',
    icon: '🎯',
    trainer: 'Coach Sarah',
    exercises: [
      { id: 17, name: 'Overhead Press', sets: 4, reps: 10, weight: 50 },
      { id: 18, name: 'Lateral Raises', sets: 3, reps: 15, weight: 12 },
      { id: 19, name: 'Front Raises', sets: 3, reps: 12, weight: 10 },
      { id: 20, name: 'Face Pulls', sets: 3, reps: 15, weight: 20 },
      { id: 21, name: 'Shrugs', sets: 3, reps: 12, weight: 40 },
    ],
  },
  Friday: {
    name: 'Arms Day',
    color: 'from-rose-500 to-pink-400',
    icon: '💪',
    trainer: 'Coach Mike',
    exercises: [
      { id: 22, name: 'Barbell Curls', sets: 3, reps: 12, weight: 30 },
      { id: 23, name: 'Tricep Pushdowns', sets: 3, reps: 12, weight: 25 },
      { id: 24, name: 'Hammer Curls', sets: 3, reps: 12, weight: 16 },
      { id: 25, name: 'Skull Crushers', sets: 3, reps: 10, weight: 25 },
      { id: 26, name: 'Preacher Curls', sets: 3, reps: 12, weight: 20 },
    ],
  },
  Saturday: {
    name: 'Core & Cardio',
    color: 'from-cyan-500 to-blue-400',
    icon: '🔥',
    trainer: 'Coach Sarah',
    exercises: [
      { id: 27, name: 'Plank', sets: 3, reps: 60, weight: 0 },
      { id: 28, name: 'Russian Twists', sets: 3, reps: 20, weight: 10 },
      { id: 29, name: 'Leg Raises', sets: 3, reps: 15, weight: 0 },
      { id: 30, name: 'Bicycle Crunches', sets: 3, reps: 20, weight: 0 },
      { id: 31, name: 'Treadmill Run', sets: 1, reps: 30, weight: 0 },
    ],
  },
  Sunday: {
    name: 'Rest Day',
    color: 'from-gray-500 to-gray-400',
    icon: '😴',
    trainer: 'Rest',
    exercises: [],
  },
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function Workouts() {
  const { userProfile } = useAuth();
  const { t } = useTranslation();
  const [selectedDay, setSelectedDay] = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]);
  const [completedExercises, setCompletedExercises] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [customExercises, setCustomExercises] = useState({});
  const [newExercise, setNewExercise] = useState({ name: '', sets: 3, reps: 10, weight: 0 });

  const currentWorkout = WORKOUT_SCHEDULE[selectedDay];
  const allExercises = [...(currentWorkout.exercises || []), ...(customExercises[selectedDay] || [])];

  const toggleExercise = (exerciseId) => {
    setCompletedExercises(prev => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        [exerciseId]: !prev[selectedDay]?.[exerciseId],
      },
    }));
  };

  const addCustomExercise = () => {
    if (!newExercise.name.trim()) return;
    const customExercise = {
      ...newExercise,
      id: Date.now(),
      custom: true,
    };
    setCustomExercises(prev => ({
      ...prev,
      [selectedDay]: [...(prev[selectedDay] || []), customExercise],
    }));
    setNewExercise({ name: '', sets: 3, reps: 10, weight: 0 });
    setShowAddModal(false);
  };

  const removeCustomExercise = (exerciseId) => {
    setCustomExercises(prev => ({
      ...prev,
      [selectedDay]: (prev[selectedDay] || []).filter(e => e.id !== exerciseId),
    }));
  };

  const completedCount = allExercises.filter(e => completedExercises[selectedDay]?.[e.id]).length;
  const totalCount = allExercises.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getTodayKey = () => DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          <Dumbbell className="inline h-8 w-8 mr-2 text-blue-500" />
          {t('workouts.title', 'Workouts')}
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">{t('workouts.subtitle', 'Track your daily workout routine')}</p>
      </motion.div>

      {/* Day Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {DAYS.map((day, i) => (
          <motion.button
            key={day}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedDay(day)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              selectedDay === day
                ? 'gradient-bg text-white shadow-lg shadow-blue-500/25'
                : day === getTodayKey()
                ? 'bg-blue-500/10 text-blue-500 border border-blue-500/30'
                : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:bg-[var(--border-color)]'
            }`}
          >
            <Calendar className="inline h-4 w-4 mr-1" />
            {day.slice(0, 3)}
          </motion.button>
        ))}
      </div>

      {/* Workout Header */}
      <GlassCard>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <motion.div
              key={selectedDay}
              initial={{ rotate: -180, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              className={`w-16 h-16 bg-gradient-to-br ${currentWorkout.color} rounded-2xl flex items-center justify-center text-3xl`}
            >
              {currentWorkout.icon}
            </motion.div>
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{currentWorkout.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <Badge variant={selectedDay === 'Sunday' ? 'warning' : 'info'}>
                  <Clock className="inline h-3 w-3 mr-1" />
                  {selectedDay === 'Sunday' ? 'Full Rest' : `${allExercises.length} exercises`}
                </Badge>
                {completionPercentage > 0 && (
                  <Badge variant="success">
                    <CheckCircle className="inline h-3 w-3 mr-1" />
                    {completionPercentage}% done
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <User className="h-4 w-4 text-primary-500" />
              <span className="text-sm text-[var(--text-secondary)]">Trainer:</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">{currentWorkout.trainer}</span>
            </div>
            {selectedDay !== 'Sunday' && (
              <GradientButton onClick={() => setShowAddModal(true)} size="sm">
                <Plus className="inline h-4 w-4 mr-1" /> Add Exercise
              </GradientButton>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {totalCount > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-[var(--text-secondary)]">Progress</span>
              <span className="text-[var(--text-primary)] font-medium">{completedCount}/{totalCount} exercises</span>
            </div>
            <div className="w-full bg-[var(--border-color)] rounded-full h-2.5">
              <motion.div
                className="h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500"
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </GlassCard>

      {/* Exercise List */}
      {selectedDay === 'Sunday' ? (
        <GlassCard className="text-center py-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="text-6xl mb-4"
          >
            😴
          </motion.div>
          <h3 className="text-xl font-bold text-[var(--text-primary)]">Rest Day</h3>
          <p className="text-[var(--text-secondary)] mt-2">Take a day to recover and recharge!</p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {allExercises.map((exercise, index) => (
              <motion.div
                key={exercise.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className={`glass-card p-4 transition-all duration-300 ${
                  completedExercises[selectedDay]?.[exercise.id]
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleExercise(exercise.id)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                      completedExercises[selectedDay]?.[exercise.id]
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-emerald-500'
                    }`}
                  >
                    <CheckCircle className="h-5 w-5" />
                  </motion.button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-semibold ${
                        completedExercises[selectedDay]?.[exercise.id]
                          ? 'text-emerald-500 line-through'
                          : 'text-[var(--text-primary)]'
                      }`}>
                        {exercise.name}
                      </h4>
                      {exercise.custom && (
                        <Badge variant="accent">Custom</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Target className="h-3.5 w-3.5" />
                        {exercise.sets} sets
                      </span>
                      <span className="flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5" />
                        {exercise.reps} reps
                      </span>
                      {exercise.weight > 0 && (
                        <span className="flex items-center gap-1">
                          <Weight className="h-3.5 w-3.5" />
                          {exercise.weight}kg
                        </span>
                      )}
                    </div>
                  </div>

                  {exercise.custom && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => removeCustomExercise(exercise.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Weekly Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="text-center">
          <Dumbbell className="h-6 w-6 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-bold gradient-text">
            {Object.values(completedExercises).reduce((acc, day) => acc + Object.values(day).filter(Boolean).length, 0)}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Exercises Completed</p>
        </GlassCard>
        <GlassCard className="text-center">
          <Flame className="h-6 w-6 text-orange-500 mx-auto mb-2" />
          <p className="text-2xl font-bold gradient-text">
            {Object.values(completedExercises).filter(day => Object.values(day).some(Boolean)).length}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Days Active</p>
        </GlassCard>
        <GlassCard className="text-center">
          <Clock className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
          <p className="text-2xl font-bold gradient-text">
            {Object.values(completedExercises).filter(day => Object.values(day).every(Boolean) && Object.keys(day).length > 0).length}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Workouts Finished</p>
        </GlassCard>
        <GlassCard className="text-center">
          <Target className="h-6 w-6 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl font-bold gradient-text">
            {Object.keys(completedExercises).length > 0
              ? Math.round(
                  Object.values(completedExercises).reduce((acc, day) => {
                    const total = Object.keys(day).length;
                    const done = Object.values(day).filter(Boolean).length;
                    return acc + (total > 0 ? done / total : 0);
                  }, 0) / Math.max(Object.keys(completedExercises).length, 1) * 100
                )
              : 0}%
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Weekly Progress</p>
        </GlassCard>
      </div>

      {/* Add Exercise Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-card p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  <Plus className="inline h-5 w-5 mr-2 text-primary-500" />
                  Add Custom Exercise
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors"
                >
                  <X className="h-5 w-5 text-[var(--text-secondary)]" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Exercise Name</label>
                  <input
                    type="text"
                    value={newExercise.name}
                    onChange={e => setNewExercise(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Cable Crossovers"
                    className="w-full mt-1 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium text-[var(--text-secondary)]">Sets</label>
                    <input
                      type="number"
                      value={newExercise.sets}
                      onChange={e => setNewExercise(prev => ({ ...prev, sets: parseInt(e.target.value) || 0 }))}
                      min="1"
                      className="w-full mt-1 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[var(--text-secondary)]">Reps</label>
                    <input
                      type="number"
                      value={newExercise.reps}
                      onChange={e => setNewExercise(prev => ({ ...prev, reps: parseInt(e.target.value) || 0 }))}
                      min="1"
                      className="w-full mt-1 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[var(--text-secondary)]">Weight (kg)</label>
                    <input
                      type="number"
                      value={newExercise.weight}
                      onChange={e => setNewExercise(prev => ({ ...prev, weight: parseInt(e.target.value) || 0 }))}
                      min="0"
                      className="w-full mt-1 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <GradientButton variant="secondary" className="flex-1" onClick={() => setShowAddModal(false)}>
                  Cancel
                </GradientButton>
                <GradientButton className="flex-1" onClick={addCustomExercise}>
                  <Plus className="inline h-4 w-4 mr-1" /> Add Exercise
                </GradientButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
