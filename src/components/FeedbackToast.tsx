import { motion, AnimatePresence } from 'framer-motion';
import { Mic, AudioLines, Sparkles, AlertTriangle } from 'lucide-react';
import type { FeedbackEvent } from '../types';

interface FeedbackToastProps {
  event: FeedbackEvent | null;
}

export function FeedbackToast({ event }: FeedbackToastProps) {
  return (
    <div className="pointer-events-none fixed top-6 left-1/2 -translate-x-1/2 z-50">
      <AnimatePresence mode="wait">
        {event && (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: -18, scale: 0.92, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, scale: 0.96, filter: 'blur(4px)' }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-cyan rounded-full px-5 py-2.5 flex items-center gap-3 border border-cyan-300/45 shadow-[0_0_32px_rgba(34,211,238,0.3)]"
          >
            <div className="relative flex h-6 w-6 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-200">
              {event.kind === 'voice' && <Mic className="w-3.5 h-3.5" />}
              {(event.kind === 'clap' || event.kind === 'double_clap') && (
                <AudioLines className="w-3.5 h-3.5" />
              )}
              {event.kind === 'info' && <Sparkles className="w-3.5 h-3.5" />}
              {event.kind === 'warning' && (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span className="absolute inset-0 rounded-full border border-cyan-300/70 animate-pulse-ring" />
            </div>
            <div className="leading-tight">
              <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-200 uppercase">
                {event.title}
              </p>
              <p className="font-heading font-semibold text-xs text-white tracking-wide">
                {event.subtitle}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
