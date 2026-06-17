import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, Medal, Award, Crown, Star, Flame, Target, 
  Zap, Shield, Heart, TrendingUp, Users, CheckCircle 
} from 'lucide-react';
import { GlassCard, GradientButton, Badge } from '../../components/ui/UIComponents';
import { useAuth } from '../../contexts/AuthContext';

const leaderboardData = [
  { id: 1, name: 'Alex Johnson', streak: 45, workouts: 120, referrals: 12, avatar: 'AJ' },
  { id: 2, name: 'Sarah Williams', streak: 38, workouts: 98, referrals: 8, avatar: 'SW' },
  { id: 3, name: 'Mike Chen', streak: 32, workouts: 87, referrals: 15, avatar: 'MC' },
  { id: 4, name: 'Emily Davis', streak: 28, workouts: 76, referrals: 6, avatar: 'ED' },
  { id: 5, name: 'James Wilson', streak: 22, workouts: 65, referrals: 10, avatar: 'JW' },
  { id: 6, name: 'Lisa Anderson', streak: 18, workouts: 54, referrals: 4, avatar: 'LA' },
  { id: 7, name: 'David Brown', streak: 15, workouts: 48, referrals: 7, avatar: 'DB' },
  { id: 8, name: 'Emma Taylor', streak: 12, workouts: 42, referrals: 3, avatar: 'ET' },
];

const achievements = [
  { 
    id: 1, 
    name: 'First Visit', 
    icon: Star, 
    description: 'Completed your first gym visit', 
    tier: 'bronze',
    earned: true,
    date: '2024-01-15'
  },
  { 
    id: 2, 
    name: '7-Day Streak', 
    icon: Flame, 
    description: 'Maintained a 7-day attendance streak', 
    tier: 'silver',
    earned: true,
    date: '2024-02-01'
  },
  { 
    id: 3, 
    name: '30-Day Streak', 
    icon: Flame, 
    description: 'Maintained a 30-day attendance streak', 
    tier: 'gold',
    earned: false,
    progress: 22,
    target: 30
  },
  { 
    id: 4, 
    name: 'Century Club', 
    icon: Trophy, 
    description: 'Completed 100 gym visits', 
    tier: 'platinum',
    earned: false,
    progress: 67,
    target: 100
  },
  { 
    id: 5, 
    name: 'Weight Warrior', 
    icon: Shield, 
    description: 'Completed 50 strength training sessions', 
    tier: 'gold',
    earned: true,
    date: '2024-03-10'
  },
  { 
    id: 6, 
    name: 'Protein Pro', 
    icon: Zap, 
    description: 'Logged protein intake for 30 consecutive days', 
    tier: 'silver',
    earned: false,
    progress: 18,
    target: 30
  },
  { 
    id: 7, 
    name: 'Hydration Hero', 
    icon: Heart, 
    description: 'Met hydration goals for 21 days', 
    tier: 'bronze',
    earned: true,
    date: '2024-02-20'
  },
  { 
    id: 8, 
    name: 'Early Bird', 
    icon: Target, 
    description: 'Completed 20 workouts before 7 AM', 
    tier: 'silver',
    earned: false,
    progress: 12,
    target: 20
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const tierColors = {
  bronze: { bg: 'rgba(205, 127, 50, 0.2)', border: '#CD7F32', text: '#CD7F32' },
  silver: { bg: 'rgba(192, 192, 192, 0.2)', border: '#C0C0C0', text: '#C0C0C0' },
  gold: { bg: 'rgba(255, 215, 0, 0.2)', border: '#FFD700', text: '#FFD700' },
  platinum: { bg: 'rgba(229, 228, 226, 0.2)', border: '#E5E4E2', text: '#E5E4E2' },
};

const rankIcons = {
  1: { icon: Crown, color: '#FFD700', label: 'Gold' },
  2: { icon: Medal, color: '#C0C0C0', label: 'Silver' },
  3: { icon: Award, color: '#CD7F32', label: 'Bronze' },
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('leaderboard');
  const [sortBy, setSortBy] = useState('streak');

  const sortedData = [...leaderboardData].sort((a, b) => b[sortBy] - a[sortBy]);

  const getRankStyle = (index) => {
    if (index === 0) return { borderColor: '#FFD700', background: 'rgba(255, 215, 0, 0.1)' };
    if (index === 1) return { borderColor: '#C0C0C0', background: 'rgba(192, 192, 192, 0.1)' };
    if (index === 2) return { borderColor: '#CD7F32', background: 'rgba(205, 127, 50, 0.1)' };
    return {};
  };

  return (
    <div className="leaderboard-page" style={{ minHeight: '100vh', padding: '2rem' }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <GlassCard style={{ padding: '2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <Trophy size={32} style={{ color: 'var(--accent-primary)' }} />
            <h1 style={{ 
              fontSize: '2rem', 
              fontWeight: '700',
              color: 'var(--text-primary)',
              margin: 0 
            }}>
              Leaderboard & Achievements
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <GradientButton
              onClick={() => setActiveTab('leaderboard')}
              style={{
                opacity: activeTab === 'leaderboard' ? 1 : 0.6,
                transform: activeTab === 'leaderboard' ? 'scale(1.05)' : 'scale(1)'
              }}
            >
              <TrendingUp size={18} style={{ marginRight: '0.5rem' }} />
              Leaderboard
            </GradientButton>
            <GradientButton
              onClick={() => setActiveTab('achievements')}
              style={{
                opacity: activeTab === 'achievements' ? 1 : 0.6,
                transform: activeTab === 'achievements' ? 'scale(1.05)' : 'scale(1)'
              }}
            >
              <Award size={18} style={{ marginRight: '0.5rem' }} />
              Achievements
            </GradientButton>
          </div>
        </GlassCard>
      </motion.div>

      <AnimatePresence mode="wait">
        {activeTab === 'leaderboard' ? (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Sort By
              </h3>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {[
                  { key: 'streak', label: 'Attendance Streak', icon: Flame },
                  { key: 'workouts', label: 'Workouts Completed', icon: Target },
                  { key: 'referrals', label: 'Referrals', icon: Users }
                ].map(({ key, label, icon: Icon }) => (
                  <Badge
                    key={key}
                    onClick={() => setSortBy(key)}
                    style={{
                      cursor: 'pointer',
                      padding: '0.5rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: sortBy === key ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                      color: sortBy === key ? 'white' : 'var(--text-primary)',
                      border: `1px solid ${sortBy === key ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Icon size={16} />
                    {label}
                  </Badge>
                ))}
              </div>
            </GlassCard>

            <motion.div variants={container} initial="hidden" animate="show">
              {sortedData.map((person, index) => (
                <motion.div key={person.id} variants={item}>
                  <GlassCard
                    style={{
                      padding: '1.25rem',
                      marginBottom: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      border: `2px solid ${getRankStyle(index).borderColor || 'var(--border-color)'}`,
                      background: getRankStyle(index).background || 'var(--bg-secondary)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{
                      minWidth: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '700',
                      fontSize: '1.1rem',
                      background: index < 3 ? rankIcons[index + 1].color : 'var(--bg-tertiary)',
                      color: index < 3 ? 'white' : 'var(--text-primary)'
                    }}>
                      {index < 3 ? (
                        (() => {
                          const RankIcon = rankIcons[index + 1].icon;
                          return <RankIcon size={20} />;
                        })()
                      ) : (
                        index + 1
                      )}
                    </div>

                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: '600',
                      fontSize: '0.9rem'
                    }}>
                      {person.avatar}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        marginBottom: '0.25rem'
                      }}>
                        <span style={{ 
                          fontWeight: '600', 
                          color: 'var(--text-primary)',
                          fontSize: '1.05rem'
                        }}>
                          {person.name}
                        </span>
                        {index < 3 && (
                          <Badge style={{
                            background: rankIcons[index + 1].color,
                            color: 'white',
                            padding: '0.15rem 0.5rem',
                            fontSize: '0.7rem'
                          }}>
                            {rankIcons[index + 1].label}
                          </Badge>
                        )}
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        gap: '1.5rem', 
                        color: 'var(--text-secondary)',
                        fontSize: '0.85rem'
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Flame size={14} style={{ color: '#FF6B35' }} />
                          {person.streak} days
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Target size={14} style={{ color: 'var(--accent-primary)' }} />
                          {person.workouts} workouts
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Users size={14} style={{ color: 'var(--accent-secondary)' }} />
                          {person.referrals} referrals
                        </span>
                      </div>
                    </div>

                    <div style={{
                      fontSize: '1.5rem',
                      fontWeight: '700',
                      color: index < 3 ? rankIcons[index + 1].color : 'var(--text-primary)'
                    }}>
                      #{index + 1}
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: '12px',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Trophy size={20} style={{ color: '#FFD700' }} />
                  <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                    {achievements.filter(a => a.earned).length} / {achievements.length} Earned
                  </span>
                </div>
              </div>
            </GlassCard>

            <motion.div 
              variants={container} 
              initial="hidden" 
              animate="show"
              style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1rem'
              }}
            >
              {achievements.map((achievement) => {
                const Icon = achievement.icon;
                const tier = tierColors[achievement.tier];
                
                return (
                  <motion.div key={achievement.id} variants={item}>
                    <GlassCard
                      style={{
                        padding: '1.5rem',
                        height: '100%',
                        border: `2px solid ${achievement.earned ? tier.border : 'var(--border-color)'}`,
                        opacity: achievement.earned ? 1 : 0.7,
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      {achievement.earned && (
                        <div style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          background: tier.bg,
                          padding: '0.25rem 0.5rem',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          <CheckCircle size={12} style={{ color: tier.text }} />
                          <span style={{ color: tier.text, fontSize: '0.75rem', fontWeight: '600' }}>
                            Earned
                          </span>
                        </div>
                      )}

                      <div style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '16px',
                        background: achievement.earned ? tier.bg : 'var(--bg-tertiary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '1rem',
                        border: `2px solid ${achievement.earned ? tier.border : 'var(--border-color)'}`
                      }}>
                        <Icon 
                          size={28} 
                          style={{ 
                            color: achievement.earned ? tier.text : 'var(--text-secondary)' 
                          }} 
                        />
                      </div>

                      <h3 style={{ 
                        color: 'var(--text-primary)', 
                        marginBottom: '0.5rem',
                        fontSize: '1.1rem',
                        fontWeight: '600'
                      }}>
                        {achievement.name}
                      </h3>

                      <p style={{ 
                        color: 'var(--text-secondary)', 
                        marginBottom: '1rem',
                        fontSize: '0.9rem',
                        lineHeight: '1.5'
                      }}>
                        {achievement.description}
                      </p>

                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        marginBottom: '0.5rem'
                      }}>
                        <Badge style={{
                          background: tier.bg,
                          color: tier.text,
                          border: `1px solid ${tier.border}`,
                          padding: '0.25rem 0.75rem'
                        }}>
                          {achievement.tier.charAt(0).toUpperCase() + achievement.tier.slice(1)}
                        </Badge>
                      </div>

                      {!achievement.earned && achievement.progress !== undefined && (
                        <div style={{ marginTop: '0.75rem' }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            marginBottom: '0.5rem',
                            fontSize: '0.85rem'
                          }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
                            <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                              {achievement.progress} / {achievement.target}
                            </span>
                          </div>
                          <div style={{
                            height: '8px',
                            background: 'var(--bg-tertiary)',
                            borderRadius: '4px',
                            overflow: 'hidden'
                          }}>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                              transition={{ duration: 1, delay: 0.3 }}
                              style={{
                                height: '100%',
                                background: `linear-gradient(90deg, ${tier.border}, ${tier.text})`,
                                borderRadius: '4px'
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {achievement.earned && achievement.date && (
                        <p style={{ 
                          color: 'var(--text-secondary)', 
                          fontSize: '0.8rem',
                          marginTop: '0.5rem'
                        }}>
                          Earned on {new Date(achievement.date).toLocaleDateString()}
                        </p>
                      )}
                    </GlassCard>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .leaderboard-page {
          background: var(--bg-primary);
        }
        
        .leaderboard-page h1 {
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>
    </div>
  );
}
