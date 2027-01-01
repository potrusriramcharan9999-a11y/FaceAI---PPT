import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ScanFace } from 'lucide-react';
import { SLIDES } from './data/presentationData';
import type { ControlMode, FeedbackEvent, FeedbackKind, SlideMeta } from './types';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { LaunchScreen } from './components/LaunchScreen';
import { SlideOverview } from './components/SlideOverview';
import { ControlCenter } from './components/ControlCenter';
import { FeedbackToast } from './components/FeedbackToast';
import { useVoiceControl } from './hooks/useVoiceControl';
import { useClapDetector } from './hooks/useClapDetector';
import { Slide01Intro } from './slides/Slide01Intro';
import { Slide02Problem } from './slides/Slide02Problem';
import { Slide03SmartIdea } from './slides/Slide03SmartIdea';
import { Slide04Workflow } from './slides/Slide04Workflow';
import { Slide05SVD } from './slides/Slide05SVD';
import { Slide06SVDReconstruction } from './slides/Slide06SVDReconstruction';
import { Slide07ArcFace } from './slides/Slide07ArcFace';
import { Slide08CosineSimilarity } from './slides/Slide08CosineSimilarity';
import { Slide09LiveDemo } from './slides/Slide09LiveDemo';
import { Slide10FutureScope } from './slides/Slide10FutureScope';

const SLIDE_COMPONENTS = [
  Slide01Intro,
  Slide02Problem,
  Slide03SmartIdea,
  Slide04Workflow,
  Slide05SVD,
  Slide06SVDReconstruction,
  Slide07ArcFace,
  Slide08CosineSimilarity,
  Slide09LiveDemo,
  Slide10FutureScope,
];

function getSlideVariants(style: SlideMeta['transitionStyle'], direction: number) {
  const dir = direction >= 0 ? 1 : -1;
  switch (style) {
    case 'aperture':
      return {
        initial: { opacity: 0, scale: 0.9, filter: 'blur(14px)' },
        animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 1.08, filter: 'blur(10px)' },
      };
    case 'glide':
      return {
        initial: { opacity: 0, x: 78 * dir, filter: 'blur(4px)' },
        animate: { opacity: 1, x: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, x: -78 * dir, filter: 'blur(4px)' },
      };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 1.12, y: 20, filter: 'blur(8px)' },
        animate: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 0.92, y: -20, filter: 'blur(6px)' },
      };
    case 'cascade':
      return {
        initial: { opacity: 0, y: 54 * dir, filter: 'blur(6px)' },
        animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, y: -44 * dir, filter: 'blur(6px)' },
      };
    case 'matrix':
      return {
        initial: { opacity: 0, scale: 0.94, rotateX: 10, filter: 'blur(10px)' },
        animate: { opacity: 1, scale: 1, rotateX: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 0.95, rotateX: -8, filter: 'blur(8px)' },
      };
    case 'split':
      return {
        initial: { opacity: 0, x: -64 * dir, scale: 0.97, filter: 'blur(6px)' },
        animate: { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, x: 64 * dir, scale: 0.97, filter: 'blur(6px)' },
      };
    case 'radial':
      return {
        initial: { opacity: 0, scale: 0.86, filter: 'blur(12px)' },
        animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 1.06, filter: 'blur(10px)' },
      };
    case 'vector':
      return {
        initial: { opacity: 0, x: 68 * dir, y: -18 * dir, filter: 'blur(6px)' },
        animate: { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, x: -68 * dir, y: 18 * dir, filter: 'blur(6px)' },
      };
    case 'perspective':
      return {
        initial: { opacity: 0, rotateY: 14 * dir, x: 56 * dir, filter: 'blur(8px)' },
        animate: { opacity: 1, rotateY: 0, x: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, rotateY: -12 * dir, x: -56 * dir, filter: 'blur(8px)' },
      };
    case 'finale':
    default:
      return {
        initial: { opacity: 0, scale: 0.9, y: 28, filter: 'blur(14px)' },
        animate: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 1.05, filter: 'blur(10px)' },
      };
  }
}

export function App() {
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [controlPanelOpen, setControlPanelOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Control center state
  const [launchMode, setLaunchMode] = useState<ControlMode>('keyboard');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sensitivity, setSensitivity] = useState(0.55);
  const [testMicActive, setTestMicActive] = useState(false);

  // Feedback toast
  const [feedback, setFeedback] = useState<FeedbackEvent | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const feedbackIdRef = useRef(0);
  const suppressClapUntilRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  const showFeedback = useCallback((kind: FeedbackKind, title: string, subtitle: string, duration = 1900) => {
    feedbackIdRef.current += 1;
    setFeedback({ id: feedbackIdRef.current, kind, title, subtitle });
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, duration);
  }, []);

  // Derive active control mode label
  const controlMode: ControlMode =
    voiceEnabled && soundEnabled
      ? 'both'
      : voiceEnabled
      ? 'voice'
      : soundEnabled
      ? 'sound'
      : 'keyboard';

  const applyControlMode = useCallback((mode: ControlMode) => {
    setVoiceEnabled(mode === 'voice' || mode === 'both');
    setSoundEnabled(mode === 'sound' || mode === 'both');
    if (mode === 'keyboard') setTestMicActive(false);
  }, []);

  // Slide navigation helpers
  const goToIndex = useCallback((target: number) => {
    setCurrentIndex((prev) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, target));
      if (clamped !== prev) {
        setDirection(clamped > prev ? 1 : -1);
      }
      return clamped;
    });
  }, []);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
  }, []);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Voice Control (Web Speech API)
  const voice = useVoiceControl({
    enabled: started && voiceEnabled,
    onNext: () => {
      suppressClapUntilRef.current = Date.now() + 900;
      nextSlide();
    },
    onPrev: () => {
      suppressClapUntilRef.current = Date.now() + 900;
      prevSlide();
    },
    onGoTo: (slideOneBased) => {
      suppressClapUntilRef.current = Date.now() + 900;
      goToIndex(slideOneBased - 1);
    },
    onDisableSelf: () => setVoiceEnabled(false),
    onCommandDetected: (label) => {
      showFeedback('voice', 'VOICE DETECTED', label);
    },
  });

  // Sound / Clap Sensor (Web Audio API)
  const clap = useClapDetector({
    enabled: started && soundEnabled,
    sensitivity,
    suppressUntilRef: suppressClapUntilRef,
    testMode: testMicActive,
    onSingleClap: () => {
      nextSlide();
      showFeedback('clap', 'CLAP DETECTED', 'NEXT SLIDE');
    },
    onDoubleClap: () => {
      prevSlide();
      showFeedback('double_clap', 'DOUBLE CLAP DETECTED', 'PREVIOUS SLIDE');
    },
  });

  // Launch screen start action — activates ONLY the chosen mode
  const handleStart = useCallback(() => {
    applyControlMode(launchMode);
    setStarted(true);
    setCurrentIndex(0);
    setDirection(1);
    const hint =
      launchMode === 'both'
        ? 'Voice + Clap active · Arrow keys ready'
        : launchMode === 'voice'
        ? 'Say "Next slide" or "Previous slide"'
        : launchMode === 'sound'
        ? '1 clap: Next · 2 claps: Previous'
        : 'Use Arrow keys, Space, O (Overview) or F (Fullscreen)';
    window.setTimeout(() => {
      showFeedback('info', 'PRESENTATION READY', hint, 3200);
    }, 550);
  }, [applyControlMode, launchMode, showFeedback]);

  // Keyboard navigation
  useEffect(() => {
    if (!started) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (target.getAttribute('type') === 'range') return;
      }

      if (e.key === 'Escape') {
        if (overviewOpen) setOverviewOpen(false);
        else if (controlPanelOpen) setControlPanelOpen(false);
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setOverviewOpen((v) => !v);
        return;
      }

      if (overviewOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (e.shiftKey) prevSlide();
        else nextSlide();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToIndex(SLIDES.length - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, overviewOpen, controlPanelOpen, nextSlide, prevSlide, goToIndex, toggleFullscreen]);

  // Touch swipe navigation
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || !started || overviewOpen) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 58) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const currentMeta = SLIDES[currentIndex];
  const SlideComponent = SLIDE_COMPONENTS[currentIndex];
  const variants = getSlideVariants(currentMeta.transitionStyle, direction);
  const progressPct = ((currentIndex + 1) / SLIDES.length) * 100;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative w-screen h-screen overflow-hidden bg-[#03050a] text-slate-100 select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Layered Animated Obsidian & Atmospheric Particle Stage */}
        <AmbientBackdrop accentColor={currentMeta.accent} slideIndex={currentIndex} />

        {/* Launch Screen Overlay */}
        <AnimatePresence>
          {!started && (
            <LaunchScreen
              selectedMode={launchMode}
              onSelectMode={setLaunchMode}
              onStart={handleStart}
              voiceSupported={voice.isSupported}
              soundSupported={clap.isSupported}
            />
          )}
        </AnimatePresence>

        {/* Active Full-Screen Keynote Stage */}
        {started && (
          <>
            {/* Top Animated Keynote Progress Bar */}
            <div className="fixed top-0 inset-x-0 z-30 h-[3px] bg-slate-900/70">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-400 shadow-[0_0_16px_rgba(34,211,238,0.8)]"
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* Subtle Top Brand & Slide Label */}
            <div className="fixed top-4 inset-x-0 z-20 flex items-center justify-between px-5 md:px-8 pointer-events-none">
              <div className="flex items-center gap-2 opacity-80">
                <ScanFace className="w-4 h-4 text-cyan-300" />
                <span className="font-display font-bold text-xs tracking-[0.22em] text-white">
                  FACEAI
                </span>
              </div>
              <div className="flex items-center gap-2.5 opacity-80">
                <span className="hidden sm:inline font-mono text-[10px] tracking-[0.22em] text-slate-400 uppercase">
                  {currentMeta.eyebrow}
                </span>
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: currentMeta.accent, boxShadow: `0 0 10px ${currentMeta.accent}` }}
                />
                <span className="font-mono text-[11px] font-semibold text-cyan-200 tracking-[0.16em]">
                  {currentMeta.code}
                </span>
              </div>
            </div>

            {/* Active Slide Container (Strictly ONE slide visible at a time) */}
            <main
              className="relative z-10 w-full h-full overflow-hidden flex items-center justify-center"
              style={{ perspective: '1400px' }}
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.section
                  key={currentMeta.code}
                  variants={variants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <SlideComponent />
                </motion.section>
              </AnimatePresence>
            </main>

            {/* Command Detection Feedback Banner */}
            <FeedbackToast event={feedback} />

            {/* Compact Floating Navigation & Voice/Sound Control Center */}
            <ControlCenter
              currentIndex={currentIndex}
              totalSlides={SLIDES.length}
              isFullscreen={isFullscreen}
              panelOpen={controlPanelOpen}
              onTogglePanel={() => setControlPanelOpen((p) => !p)}
              onPrev={prevSlide}
              onNext={nextSlide}
              onOpenOverview={() => setOverviewOpen(true)}
              onToggleFullscreen={toggleFullscreen}
              controlMode={controlMode}
              onSetControlMode={applyControlMode}
              voiceEnabled={voiceEnabled}
              soundEnabled={soundEnabled}
              onToggleVoice={() => setVoiceEnabled((v) => !v)}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              voiceStatus={voice.status}
              voiceSupported={voice.isSupported}
              lastVoiceCommand={voice.lastCommand}
              soundStatus={clap.status}
              soundSupported={clap.isSupported}
              sensitivity={sensitivity}
              onSensitivityChange={setSensitivity}
              waveform={clap.waveform}
              peakLevel={clap.peakLevel}
              testMicActive={testMicActive}
              onToggleTestMic={() => setTestMicActive((t) => !t)}
              testDetected={clap.testDetected}
            />

            {/* Slide Overview Menu */}
            <SlideOverview
              open={overviewOpen}
              currentIndex={currentIndex}
              onSelect={goToIndex}
              onClose={() => setOverviewOpen(false)}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
