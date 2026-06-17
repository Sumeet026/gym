import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Crown, Check, ArrowRight, CreditCard, Download, Calendar, Shield } from 'lucide-react';
import { GlassCard, GradientButton, Badge } from '../../components/ui/UIComponents';
import { membershipService, paymentService, notificationService } from '../../services/firestore';
import { MEMBERSHIP_PLANS, calculateExpiryDate, formatDate, calculateDaysRemaining, getMembershipStatus, formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Membership() {
  const { currentUser, userProfile } = useAuth();
  const [currentMembership, setCurrentMembership] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = membershipService.subscribeToUserMembership(currentUser.uid, (data) => {
      if (data?.length) setCurrentMembership(data[0]);
    });
    return () => unsub();
  }, [currentUser]);

  const daysRemaining = currentMembership?.expiryDate ? calculateDaysRemaining(currentMembership.expiryDate) : 0;
  const status = currentMembership ? getMembershipStatus(currentMembership.startDate, currentMembership.expiryDate) : 'inactive';

  const activateMembership = async (paymentId, method) => {
    const startDate = new Date().toISOString();
    const expiryDate = calculateExpiryDate(new Date(), selectedPlan.months).toISOString();

    await membershipService.createMembership({
      userId: currentUser.uid,
      userName: userProfile?.displayName || currentUser?.displayName,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      months: selectedPlan.months,
      price: selectedPlan.price,
      startDate,
      expiryDate,
      status: 'active',
      paymentId: paymentId || 'demo',
      paymentMethod: method || 'demo',
    });

    await paymentService.createPayment({
      userId: currentUser.uid,
      userName: userProfile?.displayName || currentUser?.displayName,
      amount: selectedPlan.price,
      planName: selectedPlan.name,
      method: method || 'Razorpay',
      status: 'completed',
      paymentId: paymentId || 'demo',
    });

    await notificationService.createNotification({
      userId: currentUser.uid,
      title: 'Membership Activated',
      message: `Your ${selectedPlan.name} membership has been activated!`,
      type: 'success',
    });

    toast.success('Membership activated successfully!');
    setShowPayment(false);
    setSelectedPlan(null);
  };

  const handleRazorpayPayment = async () => {
    if (!selectedPlan) return;
    setProcessing(true);

    try {
      const res = await loadRazorpayScript();
      if (!res) {
        toast.error('Failed to load payment gateway. Please try again.');
        setProcessing(false);
        return;
      }

      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKey || razorpayKey === 'rzp_test_YourKeyHere') {
        toast('Demo Mode: Payment simulated. Add your Razorpay key in .env for live payments.', { icon: 'ℹ️', duration: 4000 });
        await activateMembership('demo_' + Date.now(), 'Demo Payment');
        setProcessing(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: selectedPlan.price * 100,
        currency: 'INR',
        name: 'FitPro Gym',
        description: `${selectedPlan.name} Membership`,
        image: '/favicon.svg',
        prefill: {
          name: userProfile?.displayName || currentUser?.displayName || '',
          email: currentUser?.email || '',
          contact: userProfile?.phone || '',
        },
        theme: { color: '#0ea5e9' },
        handler: async function (response) {
          try {
            await activateMembership(response.razorpay_payment_id, 'Razorpay');
          } catch (err) {
            toast.error('Payment received but activation failed. Contact support.');
          }
        },
        modal: {
          ondismiss: function () {
            toast.error('Payment cancelled');
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setProcessing(false);
      });
      rzp.open();
    } catch (error) {
      toast.error('Payment initialization failed');
      setProcessing(false);
    }
  };

  const handleDemoPayment = async () => {
    if (!selectedPlan) return;
    setProcessing(true);
    try {
      await activateMembership('demo_' + Date.now(), 'Demo Payment');
    } catch (error) {
      toast.error('Failed to activate membership');
    }
    setProcessing(false);
  };

  const downloadInvoice = () => {
    const invoice = `
FITPRO GYM - INVOICE
=====================
Member: ${userProfile?.displayName || currentUser?.displayName}
Email: ${currentUser?.email}
Plan: ${currentMembership?.planName}
Amount: ${formatCurrency(currentMembership?.price || 0)}
Start Date: ${formatDate(currentMembership?.startDate)}
Expiry Date: ${formatDate(currentMembership?.expiryDate)}
Status: ${status.toUpperCase()}
Payment ID: ${currentMembership?.paymentId || 'N/A'}
=====================
Thank you for choosing FitPro Gym!
    `;
    const blob = new Blob([invoice], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FitPro-Invoice-${format(new Date(), 'yyyy-MM-dd')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Invoice downloaded!');
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
          <Crown className="inline h-8 w-8 mr-2 text-amber-500" />
          Membership Plans
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">Choose the plan that fits your fitness goals</p>
      </motion.div>

      {currentMembership && (
        <GlassCard>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center">
                <Crown className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[var(--text-primary)]">{currentMembership.planName}</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {formatDate(currentMembership.startDate)} - {formatDate(currentMembership.expiryDate)}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={status === 'active' ? 'success' : status === 'expiring-soon' ? 'warning' : 'danger'}>
                    {status === 'active' ? 'Active' : status === 'expiring-soon' ? `Expiring in ${daysRemaining} days` : 'Expired'}
                  </Badge>
                  {currentMembership.paymentId && (
                    <Badge variant="info">Paid</Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <GradientButton variant="secondary" size="sm" onClick={downloadInvoice}>
                <Download className="inline h-4 w-4 mr-1" /> Invoice
              </GradientButton>
              {(status === 'expired' || status === 'expiring-soon') && (
                <GradientButton size="sm" onClick={() => document.getElementById('plans').scrollIntoView({ behavior: 'smooth' })}>
                  Renew <ArrowRight className="inline h-4 w-4 ml-1" />
                </GradientButton>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <p className="text-2xl font-bold gradient-text">{daysRemaining}</p>
              <p className="text-xs text-[var(--text-secondary)]">Days Remaining</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <p className="text-2xl font-bold gradient-text">{formatCurrency(currentMembership.price)}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Paid</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <p className="text-2xl font-bold gradient-text">{currentMembership.months}</p>
              <p className="text-xs text-[var(--text-secondary)]">Months</p>
            </div>
          </div>
        </GlassCard>
      )}

      <div id="plans">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MEMBERSHIP_PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className={`glass-card p-6 cursor-pointer relative overflow-hidden ${selectedPlan?.id === plan.id ? 'ring-2 ring-primary-500' : ''} ${plan.id === '12month' ? 'border-2 border-amber-400' : ''}`}
              onClick={() => { setSelectedPlan(plan); setShowPayment(true); }}
            >
              {plan.id === '12month' && (
                <div className="absolute top-3 right-3">
                  <Badge variant="warning">Best Value</Badge>
                </div>
              )}
              <h3 className="font-bold text-lg text-[var(--text-primary)]">{plan.name}</h3>
              <div className="mt-2 mb-4">
                <span className="text-3xl font-bold gradient-text">{formatCurrency(plan.price)}</span>
                <span className="text-sm text-[var(--text-secondary)]">/{plan.months}mo</span>
              </div>
              <ul className="space-y-2">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <GradientButton className="w-full mt-4" variant={plan.id === '12month' ? 'primary' : 'secondary'}>
                Select Plan
              </GradientButton>
            </motion.div>
          ))}
        </div>
      </div>

      {showPayment && selectedPlan && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowPayment(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md glass-card p-6"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4">Confirm Purchase</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Plan</span>
                <span className="font-medium text-[var(--text-primary)]">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Price</span>
                <span className="font-medium text-[var(--text-primary)]">{formatCurrency(selectedPlan.price)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Duration</span>
                <span className="font-medium text-[var(--text-primary)]">{selectedPlan.months} months</span>
              </div>
              <div className="border-t border-[var(--border-color)] pt-3 flex justify-between">
                <span className="font-semibold text-[var(--text-primary)]">Total</span>
                <span className="font-bold text-lg gradient-text">{formatCurrency(selectedPlan.price)}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-medium text-[var(--text-primary)]">Secure Payment via Razorpay</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">Your payment is protected by Razorpay's secure checkout. We accept UPI, Cards, Netbanking & Wallets.</p>
            </div>

            <div className="flex gap-3">
              <GradientButton variant="secondary" className="flex-1" onClick={() => setShowPayment(false)}>
                Cancel
              </GradientButton>
              <GradientButton className="flex-1" onClick={handleRazorpayPayment} disabled={processing}>
                <CreditCard className="inline h-4 w-4 mr-1" />
                {processing ? 'Processing...' : `Pay ${formatCurrency(selectedPlan.price)}`}
              </GradientButton>
            </div>

            <button onClick={handleDemoPayment} disabled={processing} className="w-full mt-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline">
              Try Demo Payment (No real money)
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
