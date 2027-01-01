import { motion } from 'framer-motion';
import { Camera, Database, CheckCircle2, MonitorCheck, Info, Zap } from 'lucide-react';

const STEPS = [
  {
    code: '01',
    icon: Camera,
    text: "Classroom cameras scan students' faces.",
  },
  {
    code: '02',
    icon: Database,
    text: 'FaceAI checks faces against the student database.',
  },
  {
    code: '03',
    icon: CheckCircle2,
    text: 'Recognized students are automatically marked present.',
  },
  {
    code: '04',
    icon: MonitorCheck,
    text: 'Faculty can view attendance records.',
  },
];

export function Slide03SmartIdea() {
  const students = [
    { x: 112, y: 185, label: 'ID · A', delay: 0.2 },
    { x: 196, y: 162, label: 'ID · B', delay: 0.5 },
    { x: 280, y: 185, label: 'ID · C', delay: 0.8 },
    { x: 154, y: 238, label: 'ID · D', delay: 1.1 },
    { x: 238, y: 238, label: 'ID · E', delay: 1.4 },
  ];

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header + Important Distinction Badge */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-[11px] tracking-[0.28em] text-cyan-300 uppercase mb-2"
          >
            03 · Our Idea · Smart Attendance
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-bold tracking-[-0.025em] text-white leading-[1.06]"
            style={{ fontSize: 'clamp(1.7rem, 3.3vw, 2.85rem)' }}
          >
            Imagine walking into{' '}
            <span className="text-gradient-hero">your classroom!</span>
          </motion.h1>
        </div>

        {/* Clear Future Concept Distinction */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 max-w-xs shrink-0"
        >
          <Info className="w-4 h-4 text-amber-300 shrink-0" />
          <p className="text-[11px] leading-snug text-amber-100/95">
            <span className="font-semibold">This is our proposed future application.</span>
          </p>
        </motion.div>
      </div>

      {/* Main Split: Futuristic Smart Classroom Visualization + Concept Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Futuristic Smart Classroom Diagram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.14 }}
          className="lg:col-span-7 relative rounded-3xl glass-panel border border-cyan-400/22 p-4 md:p-5 overflow-hidden"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] tracking-[0.22em] text-cyan-300 uppercase">
              Smart Classroom · Concept Visualization
            </span>
            <span className="font-mono text-[9.5px] px-2.5 py-0.5 rounded-full border border-cyan-400/35 bg-cyan-400/10 text-cyan-200">
              ILLUSTRATIVE WORKFLOW
            </span>
          </div>

          <svg viewBox="0 0 640 310" className="w-full h-auto max-h-[320px]">
            <defs>
              <linearGradient id="camCone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.34" />
                <stop offset="70%" stopColor="#2563eb" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="streamCyan" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#818cf8" stopOpacity="0.85" />
              </linearGradient>
            </defs>

            {/* Perspective classroom floor grid */}
            <path
              d="M28 290 L130 140 L318 140 L368 290 Z"
              fill="rgba(8,28,58,0.4)"
              stroke="rgba(56,189,248,0.18)"
              strokeWidth="1"
            />
            {[178, 214, 252].map((y) => (
              <line key={y} x1="40" y1={y} x2="356" y2={y} stroke="rgba(56,189,248,0.1)" strokeDasharray="4 6" />
            ))}

            {/* Volumetric camera scan cone */}
            <motion.polygon
              points="196,42 54,268 338,268"
              fill="url(#camCone)"
              animate={{ opacity: [0.55, 0.9, 0.55] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Ceiling camera unit */}
            <g transform="translate(196, 30)">
              <line x1="0" y1="-22" x2="0" y2="0" stroke="#64748b" strokeWidth="3" />
              <rect x="-24" y="0" width="48" height="20" rx="6" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.6" />
              <circle cx="0" cy="10" r="5" fill="#22d3ee" />
              <circle cx="0" cy="10" r="9" fill="none" stroke="#67e8f9" strokeOpacity="0.45" />
              <text x="34" y="13" fill="#67e8f9" fontSize="9.5" fontFamily="JetBrains Mono" letterSpacing="1.6">
                SMART CAM
              </text>
            </g>

            {/* Abstract student silhouettes with tracking reticles */}
            {students.map((st, i) => (
              <g key={st.label} transform={`translate(${st.x}, ${st.y})`}>
                {/* Body */}
                <path
                  d="M-16 32 C-16 14 -9 8 0 8 C9 8 16 14 16 32 Z"
                  fill="rgba(30,64,175,0.45)"
                  stroke="rgba(103,232,249,0.45)"
                  strokeWidth="1"
                />
                {/* Head */}
                <circle cx="0" cy="-6" r="10.5" fill="rgba(56,189,248,0.28)" stroke="#67e8f9" strokeWidth="1.2" />
                {/* Animated Lock-on Frame */}
                <motion.rect
                  x="-17"
                  y="-22"
                  width="34"
                  height="32"
                  rx="4"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="1.4"
                  strokeDasharray="6 4"
                  animate={{ opacity: [0.35, 1, 0.35], scale: [0.96, 1.04, 0.96] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: st.delay }}
                />
                {/* Tiny status badge */}
                <rect x="-15" y="-34" width="30" height="10" rx="3" fill="rgba(6,78,59,0.85)" stroke="#34d399" strokeWidth="0.7" />
                <text x="0" y="-26.5" textAnchor="middle" fill="#a7f3d0" fontSize="6.5" fontFamily="JetBrains Mono">
                  MATCH
                </text>

                {/* Animated data curve streaming from student to database */}
                <path
                  d={`M ${17} -6 C ${120 - i * 18} ${-40 + i * 8}, 320 ${75 + i * 20}, ${428 - st.x} ${138 - st.y}`}
                  fill="none"
                  stroke="url(#streamCyan)"
                  strokeWidth="1.25"
                  strokeDasharray="6 6"
                  opacity="0.65"
                  className="animate-dash-flow"
                />
              </g>
            ))}

            {/* Digital Student Database Node */}
            <g transform="translate(428, 108)">
              <rect x="0" y="0" width="90" height="84" rx="14" fill="rgba(9,19,41,0.88)" stroke="rgba(129,140,248,0.6)" strokeWidth="1.6" />
              {[22, 42, 62].map((cy, idx) => (
                <g key={cy} transform={`translate(45, ${cy})`}>
                  <ellipse cx="0" cy="0" rx="24" ry="7" fill="rgba(99,102,241,0.22)" stroke="#818cf8" strokeWidth="1.2" />
                  <motion.circle
                    cx="-12"
                    cy="0"
                    r="2"
                    fill="#22d3ee"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: idx * 0.25 }}
                  />
                </g>
              ))}
              <text x="45" y="102" textAnchor="middle" fill="#c7d2fe" fontSize="9.5" fontFamily="JetBrains Mono" letterSpacing="1.2">
                STUDENT DB
              </text>
            </g>

            {/* Arrow from DB to Floating Attendance UI */}
            <path
              d="M518 150 L542 150"
              stroke="#22d3ee"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="animate-dash-flow"
            />

            {/* Floating Attendance Dashboard Card */}
            <g transform="translate(542, 96)">
              <rect x="0" y="0" width="84" height="108" rx="12" fill="rgba(6,24,44,0.9)" stroke="#22d3ee" strokeWidth="1.5" />
              <rect x="10" y="12" width="44" height="6" rx="3" fill="#22d3ee" opacity="0.8" />
              {[32, 48, 64, 80].map((y, idx) => (
                <g key={y}>
                  <rect x="10" y={y} width="46" height="8" rx="3" fill="rgba(148,163,184,0.25)" />
                  <motion.circle
                    cx="68"
                    cy={y + 4}
                    r="4"
                    fill="#34d399"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.3 }}
                  />
                </g>
              ))}
              <text x="42" y="126" textAnchor="middle" fill="#a5f3fc" fontSize="9" fontFamily="JetBrains Mono" letterSpacing="1.1">
                ATTENDANCE
              </text>
            </g>
          </svg>
        </motion.div>

        {/* Right: Four steps + Highlight Banner */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.code}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22 + i * 0.09, duration: 0.55 }}
                whileHover={{ x: 4, borderColor: 'rgba(34,211,238,0.5)' }}
                className="glass-panel rounded-2xl px-4 py-3 border border-slate-700/50 flex items-center gap-3.5 transition-colors"
              >
                <div className="h-10 w-10 rounded-xl bg-cyan-400/14 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-mono text-[9.5px] tracking-[0.22em] text-cyan-300/90">
                    STEP {step.code}
                  </span>
                  <p className="font-body text-sm text-slate-100 leading-snug">
                    {step.text}
                  </p>
                </div>
              </motion.div>
            );
          })}

          {/* Hero Highlight Strip */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.65, duration: 0.55 }}
            className="mt-1 rounded-2xl bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-blue-600/20 border border-cyan-300/45 p-4 flex items-center gap-3 shadow-[0_0_32px_rgba(34,211,238,0.18)]"
          >
            <Zap className="w-6 h-6 text-cyan-300 shrink-0" />
            <p className="font-display font-bold text-sm md:text-[15px] tracking-[0.04em] text-white">
              No need to call every student&apos;s name!
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
