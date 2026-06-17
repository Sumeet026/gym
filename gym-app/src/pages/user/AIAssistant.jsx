import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Bot, Send, User, Sparkles, Dumbbell, Apple, Heart, Zap } from 'lucide-react';
import { GlassCard, GradientButton } from '../../components/ui/UIComponents';
import { firestoreService, COLLECTIONS } from '../../services/firestore';
import toast from 'react-hot-toast';

const AI_RESPONSES = {
  diet: {
    keywords: ['diet', 'eat', 'food', 'meal', 'nutrition', 'calorie', 'protein', 'carb', 'fat loss'],
    response: `Here's a general diet guideline:

**For Fat Loss:**
- Calculate your TDEE (Total Daily Energy Expenditure) and subtract 300-500 calories
- Protein: 1.6-2.2g per kg of bodyweight
- Meals: 4-5 smaller meals throughout the day
- Focus on whole foods, lean proteins, vegetables
- Stay hydrated: 3-4 liters of water daily

**For Muscle Gain:**
- TDEE + 300-500 calorie surplus
- Protein: 1.8-2.4g per kg of bodyweight
- Carbs around workouts for energy
- Post-workout protein shake within 30 minutes

**Key Foods:** Chicken breast, eggs, brown rice, oats, sweet potato, broccoli, salmon, Greek yogurt, nuts, and fruits.`,
  },
  workout: {
    keywords: ['workout', 'exercise', 'train', 'routine', 'gym', 'sets', 'reps'],
    response: `Here's a solid workout routine:

**Push Day:**
- Bench Press: 4x8-10
- Overhead Press: 3x10-12
- Incline Dumbbell Press: 3x12
- Lateral Raises: 4x15
- Tricep Pushdowns: 3x12

**Pull Day:**
- Deadlifts: 4x6-8
- Barbell Rows: 4x8-10
- Pull-ups: 3x max
- Face Pulls: 4x15
- Barbell Curls: 3x12

**Leg Day:**
- Squats: 4x8-10
- Romanian Deadlifts: 3x10
- Leg Press: 3x12
- Leg Curls: 3x12
- Calf Raises: 4x15

Train 3-5 days/week with at least 1 rest day.`,
  },
  supplement: {
    keywords: ['supplement', 'vitamin', 'protein powder', 'whey', 'creatine', 'pre workout'],
    response: `Essential supplements:

1. **Whey Protein** - 20-30g post-workout for muscle recovery
2. **Creatine Monohydrate** - 5g daily for strength and muscle
3. **Fish Oil (Omega-3)** - 1-2g daily for joint health
4. **Multivitamin** - Daily for micronutrient coverage
5. **Vitamin D3** - 2000-4000 IU daily
6. **Caffeine/Pre-workout** - 200mg 30min before training

**Optional:**
- BCAAs (if training fasted)
- Magnesium (for sleep and recovery)
- Zinc (for testosterone support)

Always consult a healthcare professional before starting supplements.`,
  },
  fatloss: {
    keywords: ['fat loss', 'lose weight', 'burn fat', 'slim', 'shred'],
    response: `Fat loss strategy:

**Caloric Deficit is King:**
- Aim for 300-500 calorie deficit daily
- Track your food intake with an app
- Weigh yourself weekly, same time

**Exercise:**
- Strength training 3-5x/week (preserves muscle)
- Add 2-3 cardio sessions (walking, HIIT)
- Aim for 10,000 steps daily

**Nutrition Tips:**
- Eat protein with every meal (keeps you full)
- Fill half your plate with vegetables
- Reduce liquid calories (soda, juice, alcohol)
- Meal prep to avoid impulsive eating

**Lifestyle:**
- Sleep 7-9 hours (crucial for fat loss)
- Manage stress (cortisol promotes fat storage)
- Stay consistent - results take 8-12 weeks`,
  },
  musclegain: {
    keywords: ['muscle gain', 'build muscle', 'bulk', 'get bigger', 'strength'],
    response: `Muscle building fundamentals:

**Training:**
- Progressive overload (increase weight/reps weekly)
- Compound movements first (squat, bench, deadlift, OHP)
- 6-12 reps for hypertrophy
- Train each muscle 2x per week
- Rest 48-72 hours between same muscle groups

**Nutrition:**
- Caloric surplus: +300-500 above maintenance
- Protein: 1.6-2.2g per kg bodyweight
- Carbs: 4-7g per kg (fuel for training)
- Fats: 0.5-1g per kg

**Recovery:**
- Sleep 7-9 hours (growth hormone peaks during deep sleep)
- Deload every 4-6 weeks
- Manage stress levels
- Stay consistent for 6+ months minimum`,
  },
  default: {
    response: `I'm your AI Fitness Assistant! I can help you with:

- **Diet Plans** - What to eat for your goals
- **Workout Routines** - Exercise programs and form tips
- **Fat Loss** - Strategies to lose body fat
- **Muscle Gain** - How to build muscle effectively
- **Supplements** - What works and what doesn't
- **Health Tips** - General wellness advice

Ask me anything about fitness, nutrition, or health! 💪`
  }
};

function getAIResponse(message) {
  const lower = message.toLowerCase();
  for (const [key, data] of Object.entries(AI_RESPONSES)) {
    if (key === 'default') continue;
    if (data.keywords.some(kw => lower.includes(kw))) {
      return data.response;
    }
  }
  return AI_RESPONSES.default.response;
}

const quickQuestions = [
  { icon: Dumbbell, label: 'Workout Routine', question: 'Give me a good workout routine' },
  { icon: Apple, label: 'Diet Plan', question: 'What should I eat to lose fat?' },
  { icon: Heart, label: 'Supplements', question: 'What supplements should I take?' },
  { icon: Zap, label: 'Muscle Gain', question: 'How do I build muscle effectively?' },
];

export default function AIAssistant() {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your AI Fitness Assistant. Ask me anything about diet, workouts, supplements, or health tips! 💪" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const message = text || input;
    if (!message.trim()) return;

    const userMsg = { role: 'user', content: message };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      await firestoreService.createDocument(COLLECTIONS.AI_HISTORY, {
        userId: currentUser.uid,
        message,
        timestamp: new Date().toISOString(),
      });
    } catch (e) {}

    setTimeout(() => {
      const response = getAIResponse(message);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setLoading(false);
    }, 800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          <Bot className="inline h-8 w-8 mr-2 text-violet-500" />
          AI Fitness Assistant
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Get personalized fitness advice powered by AI</p>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickQuestions.map((q, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.03 }}
            onClick={() => sendMessage(q.question)}
            className="glass-card p-4 text-center hover:bg-primary-500/5 transition-colors"
          >
            <q.icon className="h-6 w-6 mx-auto mb-2 text-primary-500" />
            <p className="text-xs font-medium text-[var(--text-primary)]">{q.label}</p>
          </motion.button>
        ))}
      </div>

      <GlassCard className="h-[500px] flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 p-4">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              )}
              <div className={`max-w-[80%] p-4 rounded-2xl ${
                msg.role === 'user'
                  ? 'gradient-bg text-white rounded-br-sm'
                  : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-bl-sm'
              }`}>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 bg-[var(--border-color)] rounded-lg flex items-center justify-center shrink-0">
                  <User className="h-4 w-4 text-[var(--text-secondary)]" />
                </div>
              )}
            </motion.div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 rounded-2xl rounded-bl-sm">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-[var(--border-color)]">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about diet, workouts, supplements..."
              className="flex-1 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              disabled={loading}
            />
            <GradientButton type="submit" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
            </GradientButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
