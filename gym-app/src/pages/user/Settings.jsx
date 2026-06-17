import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, User, Mail, Phone, Camera, Globe,
  Sun, Moon, Bell, Shield, Download, Save
} from 'lucide-react';
import { GlassCard, GradientButton, Input, Select, Badge } from '../../components/ui/UIComponents';
import { toast } from 'react-hot-toast';

export default function Settings() {
  const { updateUserProfile, currentUser, userProfile } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();

  const [displayName, setDisplayName] = useState(userProfile?.displayName || currentUser?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [email] = useState(currentUser?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notifications, setNotifications] = useState({
    email: userProfile?.notifications?.email ?? true,
    push: userProfile?.notifications?.push ?? true,
    workoutReminders: userProfile?.notifications?.workoutReminders ?? true,
    eventUpdates: userProfile?.notifications?.eventUpdates ?? true,
  });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async () => {
    if (!displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile({
        displayName: displayName.trim(),
        phone: phone.trim(),
        notifications,
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword) {
      toast.error('Please fill in all password fields');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    toast.success('Password change requested (demo)');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    toast.success(`Language switched to ${lang === 'en' ? 'English' : 'Español'}`);
  };

  const handleNotificationToggle = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePhotoUpload = () => {
    toast.success('Photo upload coming soon');
  };

  const downloadMembershipCard = () => {
    const cardContent = [
      '╔══════════════════════════════════╗',
      '║        GYM WEeBSIDE MEMBERSHIP   ║',
      '╠══════════════════════════════════╣',
      `║  Name:  ${(userProfile?.displayName || currentUser?.displayName || 'N/A').padEnd(21)}║`,
      `║  Email: ${email.padEnd(21)}║`,
      `║  Phone: ${(phone || 'N/A').padEnd(21)}║`,
      `║  Plan:  ${(userProfile?.planName || 'N/A').padEnd(21)}║`,
      `║  Valid: ${(userProfile?.expiryDate ? new Date(userProfile.expiryDate).toLocaleDateString() : 'N/A').padEnd(21)}║`,
      '╚══════════════════════════════════╝',
    ].join('\n');

    const blob = new Blob([cardContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'membership-card.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Membership card downloaded');
  };

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
  ];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] flex items-center gap-3">
          <SettingsIcon className="h-8 w-8 text-primary-500" />
          {t('settings.title', 'Settings')}
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Manage your profile and preferences</p>
      </motion.div>

      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <User className="h-5 w-5 text-primary-500" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Profile</h2>
          <Badge variant="info">Edit</Badge>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold">
              {displayName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <button
              onClick={handlePhotoUpload}
              className="absolute bottom-0 right-0 p-1.5 rounded-full gradient-bg text-white hover:scale-110 transition-transform"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div>
            <p className="font-medium text-[var(--text-primary)]">{displayName || 'User'}</p>
            <p className="text-sm text-[var(--text-secondary)]">{email}</p>
          </div>
        </div>

        <div className="space-y-4">
          <Input
            label="Display Name"
            icon={User}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your display name"
          />
          <Input
            label="Email"
            icon={Mail}
            value={email}
            readOnly
            className="opacity-60"
          />
          <Input
            label="Phone"
            icon={Phone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
          />
        </div>

        <GradientButton onClick={handleProfileSave} disabled={saving} className="mt-4 w-full sm:w-auto">
          <Save className="inline h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Profile'}
        </GradientButton>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <Shield className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Change Password</h2>
          <Badge variant="warning">Security</Badge>
        </div>

        <div className="space-y-4">
          <Input
            label="Current Password"
            icon={Shield}
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
          <Input
            label="New Password"
            icon={Shield}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
          />
          <Input
            label="Confirm New Password"
            icon={Shield}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
          />
        </div>

        <GradientButton onClick={handlePasswordChange} variant="secondary" className="mt-4 w-full sm:w-auto">
          <Shield className="inline h-4 w-4 mr-2" />
          Update Password
        </GradientButton>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <Globe className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Preferences</h2>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="h-5 w-5 text-indigo-400" /> : <Sun className="h-5 w-5 text-amber-500" />}
              <div>
                <p className="font-medium text-[var(--text-primary)]">Dark Mode</p>
                <p className="text-sm text-[var(--text-secondary)]">Toggle dark/light theme</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                darkMode ? 'bg-primary-500' : 'bg-[var(--border-color)]'
              }`}
            >
              <motion.div
                layout
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md ${
                  darkMode ? 'left-6.5' : 'left-0.5'
                }`}
                style={{ left: darkMode ? '26px' : '2px' }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium text-[var(--text-primary)]">Language</p>
                <p className="text-sm text-[var(--text-secondary)]">Select your preferred language</p>
              </div>
            </div>
            <Select
              options={languageOptions}
              value={i18n.language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="w-40"
            />
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <Bell className="h-5 w-5 text-pink-500" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Notifications</h2>
        </div>

        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
            { key: 'push', label: 'Push Notifications', desc: 'Receive push notifications' },
            { key: 'workoutReminders', label: 'Workout Reminders', desc: 'Daily workout reminders' },
            { key: 'eventUpdates', label: 'Event Updates', desc: 'Notifications about events' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-[var(--text-primary)]">{label}</p>
                <p className="text-sm text-[var(--text-secondary)]">{desc}</p>
              </div>
              <button
                onClick={() => handleNotificationToggle(key)}
                className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                  notifications[key] ? 'bg-primary-500' : 'bg-[var(--border-color)]'
                }`}
              >
                <motion.div
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                  style={{ left: notifications[key] ? '26px' : '2px' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <Download className="h-5 w-5 text-emerald-500" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Membership Card</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Download your membership card as a text file for your records.
        </p>
        <GradientButton onClick={downloadMembershipCard} variant="success" className="w-full sm:w-auto">
          <Download className="inline h-4 w-4 mr-2" />
          Download Membership Card
        </GradientButton>
      </GlassCard>
    </div>
  );
}
