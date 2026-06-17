import { differenceInDays, format, parseISO, addDays } from 'date-fns';

export function calculateDaysRemaining(expiryDate) {
  if (!expiryDate) return 0;
  const expiry = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(0, differenceInDays(expiry, today));
}

export function getMembershipStatus(startDate, expiryDate) {
  if (!expiryDate) return 'inactive';
  const days = calculateDaysRemaining(expiryDate);
  if (days <= 0) return 'expired';
  if (days <= 7) return 'expiring-soon';
  return 'active';
}

export function formatDate(date, fmt = 'MMM dd, yyyy') {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function calculateExpiryDate(startDate, months) {
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
  return addDays(start, months * 30);
}

export const MEMBERSHIP_PLANS = [
  { id: '1month', name: '1 Month', months: 1, price: 2999, features: ['Full gym access', 'Basic workout plan', 'Locker room'] },
  { id: '3month', name: '3 Months', months: 3, price: 7499, features: ['Full gym access', 'Custom workout plan', 'Locker room', 'Body assessment'] },
  { id: '6month', name: '6 Months', months: 6, price: 12999, features: ['Full gym access', 'Personal trainer', 'Locker room', 'Body assessment', 'Diet plan'] },
  { id: '12month', name: '12 Months', months: 12, price: 22999, features: ['Full gym access', 'Personal trainer', 'Premium locker', 'Body assessment', 'Diet plan', 'Sauna access'] },
];

export function generateQRData(userId) {
  return JSON.stringify({ userId, timestamp: Date.now(), type: 'gym-checkin' });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export function calculateBMI(weight, heightCm) {
  if (!weight || !heightCm) return 0;
  const heightM = heightCm / 100;
  return (weight / (heightM * heightM)).toFixed(1);
}

export function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-500' };
  if (bmi < 25) return { label: 'Normal', color: 'text-green-500' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-500' };
  return { label: 'Obese', color: 'text-red-500' };
}
