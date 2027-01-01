import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ClipboardList, AlertCircle, HelpCircle } from 'lucide-react';

const ROLL_NAMES = [
  'Student 01',
  'Student 02',
  'Student 03',
  'Student 04',
  'Student 05',
  'Student 06',
  'Student 07',
  'Student 08',
];

const CHALLENGES = [
  {
    num: '01',
    icon: ClipboardList,
    text: 'Faculty takes attendance manually.',
  },
  {
    num: '02',
    icon: Clock,
    text: "Calling every student's name consumes class time.",
  },
  {
    num: '03',
    icon: AlertCircle,
    text: 'It may lead to delays and attendance mistakes.',
  },
];

export function Slide02Problem() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % ROLL_NAMES.length);
    }, 1050);
    return () => window.clearInterval(id);
  }, []);

  const minuteAngle = (tick / ROLL_NAMES.length) * 180 + 25;
  const secondAngle = tick * 45;
  const progressPct = Math.round(((tick + 1) / ROLL_NAMES.length) * 100);

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="mb-6">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-[11px] tracking-[0.28em] text-sky-300 uppercase mb-2"
        >
          02 · The Problem
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-bold tracking-[-0.025em] text-white leading-[1.05]"
          style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.2rem)' }}
        >
          THE <span className="text-gradient-hero">PROBLEM.</span>
        </motion.h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Imaginative Classroom Manual Attendance Scene */}
        <motion.div
          initial={{ opacity: 0, x: -24, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.12 }}
          className="lg:col-span-7 relative rounded-3xl glass-panel border border-sky-400/20 p-5 md:p-6 overflow-hidden flex flex-col justify-between min-h-[340px]"
        >
          {/* Ambient glow inside classroom panel */}
          <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-amber-500/10 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-sky-500/12 blur-[70px]" />

          {/* Top Bar: Animated Clock + Status */}
          <div className="relative z-10 flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              {/* Animated Analog Clock SVG */}
              <div className="relative h-14 w-14 shrink-0 rounded-full glass-panel border border-amber-300/35 flex items-center justify-center shadow-[0_0_24px_rgba(251,191,36,0.18)]">
                <svg viewBox="0 0 60 60" className="w-12 h-12">
                  <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1.5" />
                  {[0, 90, 180, 270].map((a) => (
                    <line
                      key={a}
                      x1="30"
                      y1="7"
                      x2="30"
                      y2="11"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                      transform={`rotate(${a} 30 30)`}
                    />
                  ))}
                  <line
                    x1="30"
                    y1="30"
                    x2="30"
                    y2="15"
                    stroke="#f8fafc"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    style={{
                      transformOrigin: '30px 30px',
                      transform: `rotate(${minuteAngle}deg)`,
                      transition: 'transform 0.6s ease-out',
                    }}
                  />
                  <line
                    x1="30"
                    y1="30"
                    x2="30"
                    y2="11"
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    style={{
                      transformOrigin: '30px 30px',
                      transform: `rotate(${secondAngle}deg)`,
                      transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1)',
                    }}
                  />
                  <circle cx="30" cy="30" r="2.6" fill="#fbbf24" />
                </svg>
              </div>
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-amber-300 uppercase">
                  Roll Call In Progress
                </p>
                <p className="font-heading font-semibold text-base text-white">
                  One name at a time…
                </p>
              </div>
            </div>
            <div className="hidden sm:block text-right">
              <p className="font-mono text-[10px] tracking-[0.2em] text-slate-400">CLASSROOM STATE</p>
              <p className="font-mono text-xs text-amber-300">LECTURE DELAYED</p>
            </div>
          </div>

          {/* Middle: Stylized Faculty Podium + Attendance Register Sheet + Floating Name Cards */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center my-1">
            {/* Faculty silhouette & podium SVG */}
            <div className="sm:col-span-4 flex flex-col items-center justify-center py-2">
              <svg viewBox="0 0 180 185" className="w-36 h-36 md:w-40 md:h-40">
                <defs>
                  <linearGradient id="facGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.35" />
                  </linearGradient>
                  <linearGradient id="waveGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Floor ellipse */}
                <ellipse cx="90" cy="166" rx="68" ry="11" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.28)" strokeWidth="1" />
                {/* Faculty figure */}
                <circle cx="72" cy="48" r="17" fill="url(#facGrad)" />
                <path d="M44 128 C44 88 54 72 72 72 C90 72 100 88 100 128 Z" fill="url(#facGrad)" />
                {/* Raised hand holding register */}
                <path d="M92 86 L120 96 L114 106 L88 96 Z" fill="#38bdf8" opacity="0.6" />
                {/* Podium */}
                <path d="M96 108 L142 108 L136 164 L102 164 Z" fill="rgba(15,23,42,0.85)" stroke="rgba(56,189,248,0.4)" strokeWidth="1.4" />
                <rect x="92" y="102" width="54" height="8" rx="3" fill="rgba(56,189,248,0.3)" />
                {/* Sound waves representing calling names aloud */}
                {[0, 1, 2].map((w) => (
                  <motion.path
                    key={w}
                    d={`M ${98 + w * 12} ${38 - w * 6} Q ${108 + w * 12} 48 ${98 + w * 12} ${58 + w * 6}`}
                    fill="none"
                    stroke="url(#waveGrad)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    animate={{ opacity: [0.15, 0.9, 0.15], x: [0, 6, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, delay: w * 0.25 }}
                  />
                ))}
              </svg>
              <span className="font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase mt-1">
                Manual Call-Out
              </span>
            </div>

            {/* Animated Attendance Register Sheet */}
            <div className="sm:col-span-8 rounded-2xl bg-slate-950/70 border border-slate-700/60 p-3.5 shadow-inner">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <span className="font-mono text-[10px] tracking-[0.2em] text-slate-300 uppercase">
                  Attendance Register
                </span>
                <span className="font-mono text-[9.5px] text-amber-300/90">
                  Sequential Entry
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ROLL_NAMES.map((name, idx) => {
                  const done = idx < tick;
                  const active = idx === tick;
                  const flagMistake = idx === 3 && tick >= 3;
                  return (
                    <motion.div
                      key={name}
                      animate={{
                        scale: active ? 1.03 : 1,
                        borderColor: active
                          ? 'rgba(251,191,36,0.65)'
                          : flagMistake
                          ? 'rgba(251,113,133,0.45)'
                          : done
                          ? 'rgba(56,189,248,0.28)'
                          : 'rgba(51,65,85,0.45)',
                      }}
                      className={`rounded-lg px-2.5 py-1.5 border flex items-center justify-between text-[11px] transition-colors ${
                        active
                          ? 'bg-amber-400/12 text-amber-100'
                          : flagMistake
                          ? 'bg-rose-500/10 text-rose-200'
                          : done
                          ? 'bg-sky-500/10 text-slate-200'
                          : 'bg-slate-900/50 text-slate-500'
                      }`}
                    >
                      <span className="font-mono truncate">{name}</span>
                      <span className="font-mono text-[9.5px] font-semibold">
                        {active ? 'CALLING…' : flagMistake ? 'RETRY?' : done ? 'MARKED' : 'WAIT'}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom: Visual Time-Consumed Timeline Bar */}
          <div className="relative z-10 mt-4 pt-3 border-t border-slate-700/45">
            <div className="flex items-center justify-between mb-1.5 font-mono text-[10px] tracking-[0.18em]">
              <span className="text-slate-400 uppercase">Class Time Consumed</span>
              <span className="text-amber-300">Teaching Window Shrinking</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-900/90 border border-slate-700/60 overflow-hidden p-0.5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[9px] text-slate-500">
              <span>CLASS START</span>
              <span>MANUAL ROLL CALL</span>
              <span>ACTUAL LECTURE</span>
            </div>
          </div>
        </motion.div>

        {/* Right: Problem Statement Panels (no invented stats) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="flex flex-col gap-2.5">
            {CHALLENGES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.num}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.18 + idx * 0.1, duration: 0.55 }}
                  whileHover={{ x: 4, borderColor: 'rgba(56,189,248,0.45)' }}
                  className="glass-panel rounded-2xl p-3.5 border border-slate-700/50 flex items-start gap-3.5 transition-colors"
                >
                  <div className="relative p-2.5 rounded-xl bg-sky-500/12 border border-sky-400/25 text-sky-300 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.22em] text-slate-400 mb-0.5">
                      CHALLENGE {item.num}
                    </p>
                    <p className="font-body text-sm text-slate-100 leading-snug">
                      {item.text}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Key question callout */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.65 }}
            className="rounded-2xl glass-panel-cyan border border-cyan-400/40 p-4 flex items-center gap-3.5"
          >
            <div className="h-10 w-10 shrink-0 rounded-xl bg-cyan-400/20 border border-cyan-300/40 flex items-center justify-center text-cyan-200">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.24em] text-cyan-300 uppercase mb-0.5">
                What We Need
              </p>
              <p className="font-heading font-semibold text-sm md:text-[15px] text-white leading-snug">
                We need a faster and smarter solution.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
