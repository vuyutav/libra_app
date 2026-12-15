// components/SummaryCounters.tsx - Stage 4 summary counters

import { useEffect, useState } from 'react';
import { motion, cubicBezier } from 'framer-motion';
import { useTranslation } from '../lib/i18n';
import { useReducedMotion } from '../lib/useReducedMotion';

const easeOut = cubicBezier(0.25, 0.46, 0.45, 0.94);

interface SummaryCountersProps {
  filledCount: number;
  emptyCount: number;
}

export function SummaryCounters({ filledCount, emptyCount }: SummaryCountersProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  
  const [animatedFilled, setAnimatedFilled] = useState(0);
  const [animatedEmpty, setAnimatedEmpty] = useState(0);
  
  useEffect(() => {
    if (reducedMotion) {
      setAnimatedFilled(filledCount);
      setAnimatedEmpty(emptyCount);
      return;
    }
    
    const duration = 600;
    const start = performance.now();
    const startFilled = 0;
    const startEmpty = 0;
    
    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const smoothProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      setAnimatedFilled(Math.round(startFilled + (filledCount - startFilled) * smoothProgress));
      setAnimatedEmpty(Math.round(startEmpty + (emptyCount - startEmpty) * smoothProgress));
      
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    };
    
    const id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [filledCount, emptyCount, reducedMotion]);
  
  return (
    <div className="flex gap-4" aria-live="polite">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: easeOut }}
        className="flex items-center gap-2 bg-surface-2 border border-border rounded-md px-3 py-2"
      >
        <div className="w-1.5 h-1.5 rounded-full bg-success" />
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-text-primary">{animatedFilled}</span>
          <span className="text-xs text-text-muted">{t('badgeFilled', { n: filledCount })}</span>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: easeOut, delay: reducedMotion ? 0 : 0.1 }}
        className="flex items-center gap-2 bg-surface-2 border border-border rounded-md px-3 py-2"
      >
        <div className="w-1.5 h-1.5 rounded-full bg-warning" />
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-text-primary">{animatedEmpty}</span>
          <span className="text-xs text-text-muted">{t('badgeEmpty', { n: emptyCount })}</span>
        </div>
      </motion.div>
    </div>
  );
}