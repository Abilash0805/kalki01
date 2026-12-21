import { motion, useReducedMotion, type Variants } from 'motion/react';

/**
 * Gold blueprint-style line drawing of a site under construction: a tower crane
 * whose trolley picks a steel beam off the ground, carries it along the jib and
 * sets it on a building that has risen floor by floor. Decorative only.
 */

const GOLD = 'rgba(232,193,13,0.75)';
const GOLD_SOFT = 'rgba(232,193,13,0.35)';
const GOLD_FAINT = 'rgba(232,193,13,0.16)';
const EASE = [0.65, 0, 0.35, 1] as const;

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (d: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 1.6, delay: d, ease: EASE }, opacity: { duration: 0.2, delay: d } },
  }),
};

// Building: 6 floors on the right of the plot
const GROUND = 360;
const FLOOR_H = 32;
const FLOORS = 6;
const BX = 230;
const BW = 130;
const TOP = GROUND - FLOOR_H * FLOORS; // 168

// Crane geometry
const MAST_X = 120;
const MAST_W = 16;
const JIB_Y = 44;
const JIB_H = 12;
const JIB_L = 40; // counter-jib end
const JIB_R = 400;

// Lattice zig-zag between two vertical rails
function lattice(x1: number, x2: number, yTop: number, yBottom: number, step: number) {
  let d = `M${x1} ${yBottom}`;
  let left = true;
  for (let y = yBottom - step; y >= yTop; y -= step) {
    d += ` L${left ? x2 : x1} ${y}`;
    left = !left;
  }
  return d;
}
// Truss zig-zag between two horizontal chords
function truss(xStart: number, xEnd: number, yTop: number, yBottom: number, step: number) {
  let d = `M${xStart} ${yBottom}`;
  let top = true;
  for (let x = xStart + step; x <= xEnd; x += step) {
    d += ` L${x} ${top ? yTop : yBottom}`;
    top = !top;
  }
  return d;
}

// One pick-and-place cycle (seconds) and its keyframes
const CYCLE = 11;
const T = [0, 0.12, 0.14, 0.3, 0.52, 0.64, 0.66, 0.78, 1];
const PICK_X = 175;
const PLACE_X = BX + BW / 2; // 295
const trolleyX = [PICK_X, PICK_X, PICK_X, PICK_X, PLACE_X, PLACE_X, PLACE_X, PLACE_X, PICK_X];
const HOOK_UP = 40;
// Hook travel is measured so the beam's underside lands on the stack / top floor.
const HOOK_PICK = GROUND - (JIB_Y + JIB_H) - 31 - 21;
const HOOK_PLACE = TOP - (JIB_Y + JIB_H) - 31;
const hookLen = [HOOK_UP, HOOK_PICK, HOOK_PICK, HOOK_UP, HOOK_UP, HOOK_PLACE, HOOK_PLACE, HOOK_UP, HOOK_UP];
const beamOn = [0, 0, 1, 1, 1, 1, 0, 0, 0];

export default function ConstructionScene({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const loop = reduce
    ? { duration: 0 }
    : { duration: CYCLE, times: T, ease: 'easeInOut' as const, repeat: Infinity, delay: 2.4 };

  const jibBottom = JIB_Y + JIB_H;

  return (
    <motion.svg
      viewBox="0 0 420 380"
      fill="none"
      className={className}
      initial="hidden"
      animate="visible"
      aria-hidden
      focusable="false"
    >
      {/* Blueprint ground line + dimension marks */}
      <motion.path d={`M0 ${GROUND} H420`} stroke={GOLD} strokeWidth={1.5} variants={draw} custom={0} />
      {Array.from({ length: 15 }, (_, i) => (
        <motion.path key={i} d={`M${i * 30} ${GROUND} l-8 10`} stroke={GOLD_SOFT} strokeWidth={1} variants={draw} custom={0.1 + i * 0.03} />
      ))}
      <motion.path
        d={`M${BX + BW + 22} ${GROUND} V${TOP} M${BX + BW + 16} ${GROUND} h12 M${BX + BW + 16} ${TOP} h12`}
        stroke={GOLD_SOFT}
        strokeWidth={1}
        strokeDasharray="3 4"
        variants={draw}
        custom={1.4}
      />
      <motion.text
        x={BX + BW + 30}
        y={(GROUND + TOP) / 2}
        fill={GOLD_SOFT}
        fontSize={9}
        letterSpacing={2}
        style={{ fontFamily: 'var(--font-sans)' }}
        transform={`rotate(-90 ${BX + BW + 30} ${(GROUND + TOP) / 2})`}
        textAnchor="middle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6, duration: 0.8 }}
      >
        G + 5 FLOORS
      </motion.text>

      {/* Building rising floor by floor */}
      {Array.from({ length: FLOORS }, (_, i) => {
        const y = GROUND - FLOOR_H * (i + 1);
        return (
          <motion.g
            key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 + i * 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <rect x={BX} y={y} width={BW} height={FLOOR_H} stroke={GOLD} strokeWidth={1.2} fill="rgba(232,193,13,0.03)" />
            {Array.from({ length: 4 }, (_, w) => (
              <motion.rect
                key={w}
                x={BX + 12 + w * 30}
                y={y + 9}
                width={16}
                height={14}
                stroke={GOLD_SOFT}
                strokeWidth={1}
                fill="rgba(245,223,31,0.5)"
                initial={{ fillOpacity: 0 }}
                animate={reduce ? { fillOpacity: (i + w) % 3 === 0 ? 0.5 : 0 } : { fillOpacity: (i * 4 + w) % 5 === 0 ? [0, 0.55, 0.55, 0] : 0 }}
                transition={{ duration: 6, delay: 2 + ((i * 7 + w * 3) % 9) * 0.6, repeat: Infinity, repeatDelay: 3 + (w % 3) }}
              />
            ))}
          </motion.g>
        );
      })}
      {/* Scaffolding on the open top floor */}
      <motion.path
        d={`M${BX} ${TOP} V${TOP - 26} M${BX + BW} ${TOP} V${TOP - 26} M${BX} ${TOP - 26} H${BX + BW} M${BX} ${TOP - 13} H${BX + BW} M${BX} ${TOP} L${BX + 26} ${TOP - 26} M${BX + BW} ${TOP} L${BX + BW - 26} ${TOP - 26}`}
        stroke={GOLD_FAINT}
        strokeWidth={1}
        variants={draw}
        custom={2}
      />

      {/* Stack of beams waiting on the ground */}
      {[0, 1, 2].map((k) => (
        <motion.rect
          key={k}
          x={PICK_X - 22 + k * 2}
          y={GROUND - 7 - k * 7}
          width={44}
          height={6}
          stroke={GOLD}
          strokeWidth={1}
          fill="rgba(232,193,13,0.12)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 + k * 0.1 }}
        />
      ))}

      {/* Tower crane: mast, apex, jib, counter-jib, ties, counterweight */}
      <motion.path d={`M${MAST_X} ${GROUND} V${jibBottom} M${MAST_X + MAST_W} ${GROUND} V${jibBottom}`} stroke={GOLD} strokeWidth={1.5} variants={draw} custom={0.2} />
      <motion.path d={lattice(MAST_X, MAST_X + MAST_W, jibBottom, GROUND, 16)} stroke={GOLD_SOFT} strokeWidth={1} variants={draw} custom={0.4} />
      <motion.path d={`M${MAST_X} ${JIB_Y} L${MAST_X + MAST_W / 2} 8 L${MAST_X + MAST_W} ${JIB_Y}`} stroke={GOLD} strokeWidth={1.5} variants={draw} custom={0.9} />
      <motion.path d={`M${JIB_L} ${JIB_Y} H${JIB_R} M${JIB_L} ${jibBottom} H${JIB_R} M${JIB_R} ${JIB_Y} V${jibBottom}`} stroke={GOLD} strokeWidth={1.5} variants={draw} custom={1} />
      <motion.path d={truss(JIB_L, JIB_R, JIB_Y, jibBottom, 12)} stroke={GOLD_SOFT} strokeWidth={1} variants={draw} custom={1.2} />
      <motion.path d={`M${MAST_X + MAST_W / 2} 8 L${JIB_R - 60} ${JIB_Y} M${MAST_X + MAST_W / 2} 8 L${JIB_L + 6} ${JIB_Y}`} stroke={GOLD_SOFT} strokeWidth={1} variants={draw} custom={1.4} />
      <motion.rect x={JIB_L + 4} y={jibBottom} width={30} height={20} stroke={GOLD} strokeWidth={1.2} fill="rgba(232,193,13,0.1)" variants={draw} custom={1.5} />
      <motion.rect x={MAST_X + MAST_W} y={jibBottom} width={14} height={14} stroke={GOLD} strokeWidth={1.2} variants={draw} custom={1.5} />

      {/* Trolley + cable + hook + beam, running the pick-and-place cycle */}
      <motion.g
        initial={{ x: PICK_X, opacity: 0 }}
        animate={{ x: reduce ? PICK_X : trolleyX, opacity: 1 }}
        transition={{ x: loop, opacity: { delay: 2, duration: 0.6 } }}
      >
        <rect x={-8} y={jibBottom} width={16} height={6} stroke={GOLD} strokeWidth={1.2} fill="rgba(232,193,13,0.2)" />
        <motion.line
          x1={0}
          y1={jibBottom + 6}
          x2={0}
          stroke={GOLD}
          strokeWidth={1}
          initial={{ y2: jibBottom + 6 + HOOK_UP }}
          animate={{ y2: reduce ? jibBottom + 6 + HOOK_UP : hookLen.map((l) => jibBottom + 6 + l) }}
          transition={loop}
        />
        <motion.g initial={{ y: HOOK_UP }} animate={{ y: reduce ? HOOK_UP : hookLen }} transition={loop}>
          <path d={`M-4 ${jibBottom + 6} h8 l-1 6 a3 3 0 1 1 -3 3`} stroke={GOLD} strokeWidth={1.4} />
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: reduce ? 0 : beamOn }} transition={{ ...loop, ease: 'linear' }}>
            <path d={`M0 ${jibBottom + 14} L-18 ${jibBottom + 24} M0 ${jibBottom + 14} L18 ${jibBottom + 24}`} stroke={GOLD_SOFT} strokeWidth={1} />
            <rect x={-24} y={jibBottom + 24} width={48} height={7} stroke={GOLD} strokeWidth={1.2} fill="rgba(232,193,13,0.2)" />
          </motion.g>
        </motion.g>
      </motion.g>

      {/* Warning light on the apex */}
      <motion.circle
        cx={MAST_X + MAST_W / 2}
        cy={6}
        r={2.5}
        fill="#f5df1f"
        initial={{ opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 1.6, repeat: Infinity, delay: 2 }}
      />
    </motion.svg>
  );
}
