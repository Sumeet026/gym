import { useState } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Calculator, Apple, Dumbbell, RotateCcw } from 'lucide-react';
import { GlassCard, GradientButton, Input, Select } from '../../components/ui/UIComponents';
import toast from 'react-hot-toast';

const DIET_PLANS = {
  'fat-loss': {
    male: {
      light: { calories: 1800, protein: 140, carbs: 180, fat: 55 },
      moderate: { calories: 2000, protein: 160, carbs: 200, fat: 60 },
      intense: { calories: 2200, protein: 180, carbs: 180, fat: 65 },
    },
    female: {
      light: { calories: 1400, protein: 110, carbs: 140, fat: 45 },
      moderate: { calories: 1600, protein: 130, carbs: 160, fat: 50 },
      intense: { calories: 1800, protein: 150, carbs: 150, fat: 55 },
    },
  },
  maintenance: {
    male: {
      light: { calories: 2200, protein: 130, carbs: 270, fat: 70 },
      moderate: { calories: 2500, protein: 150, carbs: 300, fat: 80 },
      intense: { calories: 2800, protein: 170, carbs: 320, fat: 90 },
    },
    female: {
      light: { calories: 1700, protein: 100, carbs: 210, fat: 55 },
      moderate: { calories: 2000, protein: 120, carbs: 240, fat: 65 },
      intense: { calories: 2200, protein: 140, carbs: 250, fat: 70 },
    },
  },
  'muscle-gain': {
    male: {
      light: { calories: 2800, protein: 170, carbs: 340, fat: 85 },
      moderate: { calories: 3000, protein: 190, carbs: 360, fat: 95 },
      intense: { calories: 3300, protein: 210, carbs: 380, fat: 105 },
    },
    female: {
      light: { calories: 2000, protein: 120, carbs: 250, fat: 60 },
      moderate: { calories: 2200, protein: 140, carbs: 270, fat: 70 },
      intense: { calories: 2500, protein: 160, carbs: 290, fat: 80 },
    },
  },
};

const MEAL_PLANS = {
  'fat-loss': {
    meals: [
      { time: '7:00 AM', name: 'Morning Detox', items: ['Warm lemon water', 'Green tea'] },
      { time: '8:00 AM', name: 'Breakfast', items: ['Oatmeal with berries', '2 boiled eggs', 'Black coffee'] },
      { time: '11:00 AM', name: 'Mid-Morning Snack', items: ['Greek yogurt', 'Handful of almonds'] },
      { time: '1:00 PM', name: 'Lunch', items: ['Grilled chicken breast', 'Brown rice (1 cup)', 'Mixed salad', 'Olive oil dressing'] },
      { time: '4:00 PM', name: 'Pre-Workout', items: ['Apple', '1 tbsp peanut butter'] },
      { time: '6:30 PM', name: 'Post-Workout', items: ['Protein shake', 'Banana'] },
      { time: '8:00 PM', name: 'Dinner', items: ['Grilled fish/salmon', 'Steamed vegetables', 'Sweet potato'] },
    ],
    exercises: [
      'Monday: Chest & Triceps (45 min)',
      'Tuesday: Back & Biceps (45 min)',
      'Wednesday: HIIT Cardio (30 min)',
      'Thursday: Shoulders & Abs (45 min)',
      'Friday: Legs (50 min)',
      'Saturday: Active Rest - Walking (30-45 min)',
      'Sunday: Complete Rest',
    ],
  },
  maintenance: {
    meals: [
      { time: '7:00 AM', name: 'Morning', items: ['Whole fruit', 'Glass of milk'] },
      { time: '8:00 AM', name: 'Breakfast', items: ['Whole wheat toast with avocado', '3 egg omelette', 'Orange juice'] },
      { time: '11:00 AM', name: 'Snack', items: ['Trail mix', 'Banana'] },
      { time: '1:00 PM', name: 'Lunch', items: ['Chicken/fish', 'Quinoa/rice', 'Roasted vegetables', 'Side salad'] },
      { time: '4:00 PM', name: 'Pre-Workout', items: ['Protein bar', 'Coffee'] },
      { time: '6:30 PM', name: 'Post-Workout', items: ['Protein shake with milk', 'Fruit'] },
      { time: '8:00 PM', name: 'Dinner', items: ['Lean protein', 'Pasta/brown rice', 'Steamed broccoli', 'Mixed salad'] },
    ],
    exercises: [
      'Monday: Chest & Triceps (60 min)',
      'Tuesday: Back & Biceps (60 min)',
      'Wednesday: Shoulders & Abs (50 min)',
      'Thursday: Legs (60 min)',
      'Friday: Full Body (50 min)',
      'Saturday: Cardio (30-45 min)',
      'Sunday: Rest or Light Yoga',
    ],
  },
  'muscle-gain': {
    meals: [
      { time: '7:00 AM', name: 'Breakfast', items: ['4 egg omelette with cheese', 'Whole wheat toast', 'Oatmeal with banana', 'Orange juice'] },
      { time: '10:00 AM', name: 'Mid-Morning', items: ['Protein shake with milk', 'Handful of mixed nuts', 'Apple'] },
      { time: '1:00 PM', name: 'Lunch', items: ['Double chicken breast', '2 cups brown rice', 'Mixed vegetables', 'Greek yogurt'] },
      { time: '4:00 PM', name: 'Pre-Workout', items: ['Banana', 'Peanut butter sandwich', 'Coffee'] },
      { time: '6:30 PM', name: 'Post-Workout', items: ['Whey protein shake', 'Creatine (5g)', 'Banana'] },
      { time: '8:00 PM', name: 'Dinner', items: ['Steak/salmon fillet', 'Sweet potato', 'Steamed broccoli', 'Side salad'] },
      { time: '10:00 PM', name: 'Before Bed', items: ['Casein protein or cottage cheese', 'Almonds'] },
    ],
    exercises: [
      'Monday: Heavy Chest & Triceps (75 min)',
      'Tuesday: Heavy Back & Biceps (75 min)',
      'Wednesday: Shoulders & Abs (60 min)',
      'Thursday: Heavy Legs (80 min)',
      'Friday: Arms & Weak Points (60 min)',
      'Saturday: Light Cardio (20-30 min)',
      'Sunday: Complete Rest',
    ],
  },
};

export default function DietPlanner() {
  const [formData, setFormData] = useState({ age: '', height: '', weight: '', gender: 'male', goal: 'maintenance', activityLevel: 'moderate' });
  const [plan, setPlan] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const generatePlan = (e) => {
    e.preventDefault();
    const age = parseInt(formData.age);
    const height = parseInt(formData.height);
    const weight = parseInt(formData.weight);

    if (age < 14 || age > 80) return toast.error('Age must be between 14-80');
    if (height < 100 || height > 250) return toast.error('Enter valid height');
    if (weight < 30 || weight > 300) return toast.error('Enter valid weight');

    const bmr = formData.gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

    const activityMultipliers = { light: 1.375, moderate: 1.55, intense: 1.725 };
    const tdee = Math.round(bmr * activityMultipliers[formData.activityLevel]);

    const macros = DIET_PLANS[formData.goal][formData.gender][formData.activityLevel];
    const meals = MEAL_PLANS[formData.goal];

    setPlan({
      bmr: Math.round(bmr),
      tdee,
      macros,
      meals: meals.meals,
      exercises: meals.exercises,
      goal: formData.goal,
    });
    setShowResults(true);
    toast.success('Diet plan generated!');
  };

  const resetForm = () => {
    setFormData({ age: '', height: '', weight: '', gender: 'male', goal: 'maintenance', activityLevel: 'moderate' });
    setPlan(null);
    setShowResults(false);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          <Utensils className="inline h-8 w-8 mr-2 text-emerald-500" />
          AI Diet Planner
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Get a personalized diet and exercise plan</p>
      </motion.div>

      {!showResults ? (
        <GlassCard>
          <div className="flex items-center gap-3 mb-6">
            <Calculator className="h-6 w-6 text-primary-500" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Enter Your Details</h2>
          </div>
          <form onSubmit={generatePlan} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Age" name="age" type="number" placeholder="25" value={formData.age} onChange={handleChange} required />
              <Input label="Height (cm)" name="height" type="number" placeholder="175" value={formData.height} onChange={handleChange} required />
              <Input label="Weight (kg)" name="weight" type="number" placeholder="70" value={formData.weight} onChange={handleChange} required />
              <Select
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                options={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                ]}
              />
              <Select
                label="Goal"
                name="goal"
                value={formData.goal}
                onChange={handleChange}
                options={[
                  { value: 'fat-loss', label: 'Fat Loss' },
                  { value: 'maintenance', label: 'Maintenance' },
                  { value: 'muscle-gain', label: 'Muscle Gain' },
                ]}
              />
              <Select
                label="Activity Level"
                name="activityLevel"
                value={formData.activityLevel}
                onChange={handleChange}
                options={[
                  { value: 'light', label: 'Light (1-3 days/week)' },
                  { value: 'moderate', label: 'Moderate (3-5 days/week)' },
                  { value: 'intense', label: 'Intense (6-7 days/week)' },
                ]}
              />
            </div>
            <GradientButton type="submit" className="w-full sm:w-auto">
              <Calculator className="inline h-4 w-4 mr-2" /> Generate Plan
            </GradientButton>
          </form>
        </GlassCard>
      ) : plan && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[var(--text-primary)] capitalize">{plan.goal.replace('-', ' ')} Plan</h2>
            <GradientButton variant="secondary" onClick={resetForm}>
              <RotateCcw className="inline h-4 w-4 mr-1" /> New Plan
            </GradientButton>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <GlassCard className="text-center">
              <p className="text-xs text-[var(--text-secondary)]">BMR</p>
              <p className="text-2xl font-bold gradient-text">{plan.bmr}</p>
              <p className="text-xs text-[var(--text-secondary)]">cal/day</p>
            </GlassCard>
            <GlassCard className="text-center">
              <p className="text-xs text-[var(--text-secondary)]">TDEE</p>
              <p className="text-2xl font-bold gradient-text">{plan.tdee}</p>
              <p className="text-xs text-[var(--text-secondary)]">cal/day</p>
            </GlassCard>
            <GlassCard className="text-center">
              <p className="text-xs text-[var(--text-secondary)]">Target Calories</p>
              <p className="text-2xl font-bold gradient-text">{plan.macros.calories}</p>
              <p className="text-xs text-[var(--text-secondary)]">cal/day</p>
            </GlassCard>
            <GlassCard className="text-center">
              <p className="text-xs text-[var(--text-secondary)]">Protein</p>
              <p className="text-2xl font-bold gradient-text">{plan.macros.protein}g</p>
              <p className="text-xs text-[var(--text-secondary)]">{Math.round(plan.macros.protein * 4)} cal</p>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <div className="flex items-center gap-2 mb-4">
                <Apple className="h-5 w-5 text-emerald-500" />
                <h3 className="font-semibold text-[var(--text-primary)]">Meal Plan</h3>
              </div>
              <div className="space-y-3">
                {plan.meals.map((meal, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{meal.name}</span>
                      <span className="text-xs text-primary-500">{meal.time}</span>
                    </div>
                    <ul className="text-xs text-[var(--text-secondary)] space-y-0.5">
                      {meal.items.map((item, j) => <li key={j}>• {item}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="flex items-center gap-2 mb-4">
                <Dumbbell className="h-5 w-5 text-blue-500" />
                <h3 className="font-semibold text-[var(--text-primary)]">Workout Schedule</h3>
              </div>
              <div className="space-y-2">
                {plan.exercises.map((exercise, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                    <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {i + 1}
                    </div>
                    <span className="text-sm text-[var(--text-primary)]">{exercise}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-xl gradient-bg-subtle border border-primary-500/20">
                <h4 className="font-semibold text-[var(--text-primary)] mb-2">Macro Breakdown</h4>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-lg font-bold text-blue-500">{plan.macros.protein}g</p>
                    <p className="text-xs text-[var(--text-secondary)]">Protein ({Math.round(plan.macros.protein * 4 / plan.macros.calories * 100)}%)</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-emerald-500">{plan.macros.carbs}g</p>
                    <p className="text-xs text-[var(--text-secondary)]">Carbs ({Math.round(plan.macros.carbs * 4 / plan.macros.calories * 100)}%)</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-amber-500">{plan.macros.fat}g</p>
                    <p className="text-xs text-[var(--text-secondary)]">Fat ({Math.round(plan.macros.fat * 9 / plan.macros.calories * 100)}%)</p>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
