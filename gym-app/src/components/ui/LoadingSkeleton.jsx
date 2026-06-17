import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export function LoadingSkeleton({ type = 'card', count = 1 }) {
  const skeletons = Array.from({ length: count });

  if (type === 'card') {
    return skeletons.map((_, i) => (
      <div key={i} className="glass-card p-6 space-y-4">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-8 w-1/2" />
        <div className="skeleton h-3 w-2/3" />
        <div className="skeleton h-20 w-full" />
      </div>
    ));
  }

  if (type === 'table') {
    return (
      <div className="space-y-3">
        {skeletons.map((_, i) => (
          <div key={i} className="glass-card p-4 flex items-center gap-4">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-1/4" />
              <div className="skeleton h-3 w-1/3" />
            </div>
            <div className="skeleton h-8 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="glass-card p-6 space-y-4">
        <div className="skeleton h-4 w-1/4" />
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  if (type === 'stat') {
    return (
      <div className="glass-card p-6 space-y-3">
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-10 w-1/3" />
        <div className="skeleton h-3 w-2/3" />
      </div>
    );
  }

  return null;
}

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--bg-primary)] z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <Loader2 className="h-12 w-12 animate-spin gradient-text mx-auto" />
        <p className="mt-4 text-[var(--text-secondary)] font-medium">Loading...</p>
      </motion.div>
    </div>
  );
}
