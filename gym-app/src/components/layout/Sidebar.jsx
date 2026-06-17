import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, CalendarCheck, CreditCard, Megaphone, Calendar,
  Settings, LogOut, Dumbbell, TrendingUp, Bot, Utensils, Trophy,
  MessageSquare, Crown, Menu, X, ChevronLeft, Sun, Moon, Globe,
  Activity, Bell, UserCheck
} from 'lucide-react';

const userMenuItems = [
  { icon: LayoutDashboard, path: '/dashboard', labelKey: 'nav.dashboard' },
  { icon: CalendarCheck, path: '/attendance', labelKey: 'nav.attendance' },
  { icon: Dumbbell, path: '/workouts', labelKey: 'nav.workouts' },
  { icon: TrendingUp, path: '/progress', labelKey: 'nav.progress' },
  { icon: Crown, path: '/membership', labelKey: 'nav.membership' },
  { icon: UserCheck, path: '/personal-training', label: 'Personal Training' },
  { icon: Bot, path: '/ai-assistant', labelKey: 'nav.aiAssistant' },
  { icon: Utensils, path: '/diet-planner', labelKey: 'nav.dietPlanner' },
  { icon: Trophy, path: '/leaderboard', labelKey: 'nav.leaderboard' },
  { icon: Megaphone, path: '/community', labelKey: 'nav.community' },
  { icon: Calendar, path: '/events', labelKey: 'nav.events' },
  { icon: MessageSquare, path: '/feedback', labelKey: 'nav.feedback' },
];

const adminMenuItems = [
  { icon: LayoutDashboard, path: '/admin', labelKey: 'nav.dashboard' },
  { icon: Users, path: '/admin/members', labelKey: 'nav.members' },
  { icon: UserCheck, path: '/admin/trainers', label: 'Trainers' },
  { icon: CalendarCheck, path: '/admin/attendance', labelKey: 'nav.attendance' },
  { icon: CreditCard, path: '/admin/payments', labelKey: 'nav.payments' },
  { icon: Megaphone, path: '/admin/announcements', labelKey: 'nav.announcements' },
  { icon: Calendar, path: '/admin/events', labelKey: 'nav.events' },
  { icon: TrendingUp, path: '/admin/reports', labelKey: 'nav.progress' },
  { icon: Bell, path: '/admin/notifications', labelKey: 'nav.notifications' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, userProfile, logout, isAdmin } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'es' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('gymAppLang', newLang);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-[var(--border-color)]`}>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center">
              <Dumbbell className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">{t('app.name')}</h1>
              <p className="text-[10px] text-[var(--text-secondary)]">{t('app.tagline')}</p>
            </div>
          </motion.div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block p-2 rounded-lg hover:bg-[var(--border-color)] text-[var(--text-secondary)]">
          <ChevronLeft className={`h-5 w-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard' || item.path === '/admin'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group ${isActive
                ? 'gradient-bg text-white shadow-lg shadow-blue-500/25'
                : 'text-[var(--text-secondary)] hover:bg-[var(--border-color)] hover:text-[var(--text-primary)]'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-medium truncate">
                {item.labelKey ? t(item.labelKey) : item.label}
              </motion.span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={`px-3 py-4 border-t border-[var(--border-color)] space-y-1`}>
        <button
          onClick={toggleTheme}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--border-color)] transition-all ${collapsed ? 'justify-center' : ''}`}
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {!collapsed && <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
        <button
          onClick={toggleLanguage}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--border-color)] transition-all ${collapsed ? 'justify-center' : ''}`}
        >
          <Globe className="h-5 w-5" />
          {!collapsed && <span className="text-sm font-medium">{i18n.language === 'en' ? 'Espanol' : 'English'}</span>}
        </button>
        <NavLink
          to="/settings"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${isActive ? 'bg-primary-500/10 text-primary-500' : 'text-[var(--text-secondary)] hover:bg-[var(--border-color)]'} ${collapsed ? 'justify-center' : ''}`
          }
        >
          <Settings className="h-5 w-5" />
          {!collapsed && <span className="text-sm font-medium">{t('nav.settings')}</span>}
        </NavLink>
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 transition-all ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span className="text-sm font-medium">{t('nav.logout')}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl glass-card"
      >
        <Menu className="h-6 w-6 text-[var(--text-primary)]" />
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="lg:hidden fixed left-0 top-0 bottom-0 w-[280px] z-50 bg-[var(--bg-secondary)] shadow-2xl"
          >
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 p-2 rounded-lg hover:bg-[var(--border-color)]">
              <X className="h-5 w-5 text-[var(--text-secondary)]" />
            </button>
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className={`hidden lg:block fixed left-0 top-0 bottom-0 ${collapsed ? 'w-[80px]' : 'w-[260px]'} bg-[var(--bg-secondary)] border-r border-[var(--border-color)] z-30 transition-all duration-300`}>
        <SidebarContent />
      </aside>
    </>
  );
}
