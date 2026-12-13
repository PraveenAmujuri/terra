import type { InkTone } from '../weather/environmentMapper';

export type CityTransitionPhase = 'idle' | 'veiling' | 'revealing';

interface TransitionMistProps {
  phase: CityTransitionPhase;
  inkTone: InkTone;
  reducedMotion: boolean;
}

/**
 * Soft atmospheric mist & dimming veil rendered during city switches.
 * Uses compositor-only opacity and translate3d motion, and respects reduced-motion.
 */
export function TransitionMist({ phase, inkTone, reducedMotion }: TransitionMistProps) {
  const isVeiling = phase === 'veiling';
  const durationMs = reducedMotion ? 180 : isVeiling ? 340 : 600;

  const scrimColor =
    inkTone === 'light' ? 'rgba(6, 12, 24, 0.26)' : 'rgba(218, 232, 248, 0.24)';
  const mistCore =
    inkTone === 'light' ? 'rgba(176, 204, 238, 0.16)' : 'rgba(255, 255, 255, 0.38)';
  const mistEdge =
    inkTone === 'light' ? 'rgba(130, 162, 204, 0.08)' : 'rgba(232, 242, 252, 0.18)';

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{
        zIndex: 24,
        opacity: isVeiling ? 1 : 0,
        transition: `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
      aria-hidden="true"
    >
      {/* Subtle dimming scrim */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: scrimColor }}
      />

      {/* Soft drifting cloud / mist veils (static gentle wash under reduced-motion) */}
      <div
        className={reducedMotion ? '' : 'terra-transition-mist-a'}
        style={{
          position: 'absolute',
          inset: '-12% -25%',
          background: `radial-gradient(ellipse 46% 36% at 32% 46%, ${mistCore}, ${mistEdge} 52%, transparent 78%), radial-gradient(ellipse 42% 32% at 68% 58%, ${mistCore}, ${mistEdge} 50%, transparent 76%)`,
          filter: reducedMotion ? undefined : 'blur(26px)',
        }}
      />
      <div
        className={reducedMotion ? '' : 'terra-transition-mist-b'}
        style={{
          position: 'absolute',
          inset: '-12% -25%',
          background: `radial-gradient(ellipse 52% 34% at 54% 40%, ${mistCore}, ${mistEdge} 55%, transparent 80%)`,
          filter: reducedMotion ? undefined : 'blur(34px)',
          opacity: 0.78,
        }}
      />
    </div>
  );
}
