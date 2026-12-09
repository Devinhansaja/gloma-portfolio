'use client'

/**
 * The Gloma bot: an original, hand-drawn SVG robot for the landing hero. Its eyes follow the
 * pointer, it blinks and floats, and a click (or tap) makes it wave and say something new.
 * Gold and ceramic to match the site; the chest carries the Gloma "G".
 */

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

const GOLD = '#B98A42'

const LINES = [
  "Hi, I'm the Gloma bot.",
  'Need a website, a store or an app?',
  'We build AI chatbots like me, too.',
  'Ads, content, automation: ask away.',
  'Click “Start a project” to say hi.'
]

const CSS = `
.gbot { position: relative; width: 100%; max-width: 540px; margin-inline: auto; aspect-ratio: 10 / 11; user-select: none; -webkit-tap-highlight-color: transparent; }
.gbot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.gbot-hit { position: absolute; left: 24%; top: 12%; width: 52%; height: 74%; border: 0; padding: 0; background: transparent; border-radius: 40%; cursor: pointer; }
.gbot-hit:focus-visible { outline: 2px solid ${GOLD}; outline-offset: 6px; }
.gbot-float { animation: gbot-float 5.5s ease-in-out infinite alternate; }
.gbot-shadow { animation: gbot-shadow 5.5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
.gbot-tip { animation: gbot-pulse 2.4s ease-in-out infinite; }
.gbot-thrust { animation: gbot-thrust 1.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0; }
@keyframes gbot-float { from { transform: translateY(0); } to { transform: translateY(-14px); } }
@keyframes gbot-shadow { from { transform: scale(1); opacity: .5; } to { transform: scale(.82); opacity: .3; } }
@keyframes gbot-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes gbot-thrust { from { transform: scaleY(.75); opacity: .55; } to { transform: scaleY(1.1); opacity: .9; } }
.gbot-arm { transform-box: fill-box; transform-origin: 50% 8%; }
.gbot-wave { animation: gbot-wave 1.6s ease-in-out; }
@keyframes gbot-wave { 0% { rotate: 0deg; } 25% { rotate: -150deg; } 45% { rotate: -118deg; } 65% { rotate: -150deg; } 82% { rotate: -118deg; } 100% { rotate: 0deg; } }
@media (prefers-reduced-motion: reduce) { .gbot-float, .gbot-shadow, .gbot-tip, .gbot-thrust, .gbot-wave { animation: none; } }

.gbot-bubble {
  position: absolute; left: 50%; top: -7%; z-index: 2; translate: -50% 0;
  max-width: min(19rem, 86%); padding: .7rem 1rem; border-radius: 1.1rem;
  background: var(--color-n3-card, #fff); color: var(--color-n3-ink, #14202B);
  border: 1px solid rgb(185 138 66 / .35);
  box-shadow: 0 16px 36px -18px rgb(90 70 40 / .45);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  font-size: 15px; line-height: 1.35; font-weight: 500; text-align: center; white-space: normal;
}
.gbot-bubble::after { content: ""; position: absolute; left: 50%; bottom: -7px; width: 12px; height: 12px; translate: -50% 0; rotate: 45deg;
  background: inherit; border-right: 1px solid rgb(185 138 66 / .35); border-bottom: 1px solid rgb(185 138 66 / .35); }
.gbot-hint { position: absolute; left: 50%; bottom: 1%; translate: -50% 0; font-size: 12.5px; color: var(--color-n3-grey, #6f6b64); white-space: nowrap; }
`

// The Gloma "G": open ring plus crossbar, centred on 0,0, about 44 units across.
const G_RING = 'M15.56 -15.56A22 22 0 1 0 22 0L12 0A12 12 0 1 1 8.49 -8.49Z'
const G_BAR = 'M1 -1H22V8H1Z'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function GlomaRobot() {
  const reduce = useReducedMotion() ?? false
  const root = useRef<HTMLDivElement>(null)
  const [line, setLine] = useState(0)
  const [wave, setWave] = useState(0)
  const [blink, setBlink] = useState(false)
  const [happy, setHappy] = useState(false)

  // where the eyes look: -1..1 on each axis, smoothed
  const lx = useMotionValue(0)
  const ly = useMotionValue(0)
  const sx = useSpring(lx, { stiffness: 120, damping: 16 })
  const sy = useSpring(ly, { stiffness: 120, damping: 16 })
  const eyeX = useTransform(sx, (v) => v * 13)
  const eyeY = useTransform(sy, (v) => v * 9)
  const headTilt = useTransform(sx, (v) => v * 5)
  const headX = useTransform(sx, (v) => v * 4)
  const bodyTilt = useTransform(sx, (v) => v * 1.5)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const look = (cx: number, cy: number) => {
      const box = el.getBoundingClientRect()
      const hx = box.left + box.width / 2
      const hy = box.top + box.height * 0.32
      lx.set(clamp((cx - hx) / (window.innerWidth * 0.35), -1, 1))
      ly.set(clamp((cy - hy) / (window.innerHeight * 0.35), -1, 1))
    }
    const onMove = (e: PointerEvent) => look(e.clientX, e.clientY)
    const onLeave = () => { lx.set(0); ly.set(0) }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [lx, ly])

  // blink every few seconds; new line every few seconds
  useEffect(() => {
    if (reduce) return
    let t: ReturnType<typeof setTimeout>
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true)
        setTimeout(() => setBlink(false), 140)
        loop()
      }, 2600 + Math.random() * 2600)
    }
    loop()
    return () => clearTimeout(t)
  }, [reduce])

  useEffect(() => {
    const id = setInterval(() => setLine((n) => (n + 1) % LINES.length), 4800)
    return () => clearInterval(id)
  }, [line])

  const poke = () => {
    setLine((n) => (n + 1) % LINES.length)
    setWave((n) => n + 1)
  }

  return (
    <div ref={root} className='gbot' onPointerEnter={() => setHappy(true)} onPointerLeave={() => setHappy(false)}>
      <style>{CSS}</style>

      <AnimatePresence mode='wait'>
        <motion.p
          key={line}
          className='gbot-bubble'
          aria-live='polite'
          initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {LINES[line]}
        </motion.p>
      </AnimatePresence>

      <svg viewBox='0 0 400 440' aria-hidden>
        <defs>
          <linearGradient id='gb-shell' x1='0' y1='0' x2='1' y2='1'>
            <stop offset='0' stopColor='#FFFFFF' />
            <stop offset='.55' stopColor='#F1EEE7' />
            <stop offset='1' stopColor='#DCD6CA' />
          </linearGradient>
          <linearGradient id='gb-shell-shade' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='.55' stopColor='#7C7566' stopOpacity='0' />
            <stop offset='1' stopColor='#7C7566' stopOpacity='.18' />
          </linearGradient>
          <linearGradient id='gb-visor' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0' stopColor='#26313C' />
            <stop offset='1' stopColor='#0E151C' />
          </linearGradient>
          <linearGradient id='gb-gold' x1='0' y1='0' x2='1' y2='1'>
            <stop offset='0' stopColor='#F2D7A2' />
            <stop offset='.55' stopColor='#D2A55C' />
            <stop offset='1' stopColor={GOLD} />
          </linearGradient>
          <radialGradient id='gb-eye' cx='.5' cy='.4' r='.6'>
            <stop offset='0' stopColor='#FFF4DD' />
            <stop offset='.6' stopColor='#F2D7A2' />
            <stop offset='1' stopColor={GOLD} />
          </radialGradient>
          <radialGradient id='gb-flame' cx='.5' cy='0' r='1'>
            <stop offset='0' stopColor='#F2D7A2' stopOpacity='.95' />
            <stop offset='.5' stopColor={GOLD} stopOpacity='.5' />
            <stop offset='1' stopColor={GOLD} stopOpacity='0' />
          </radialGradient>
          <filter id='gb-glow' x='-60%' y='-60%' width='220%' height='220%'>
            <feGaussianBlur stdDeviation='5' />
          </filter>
          <filter id='gb-soft' x='-40%' y='-40%' width='180%' height='180%'>
            <feGaussianBlur stdDeviation='10' />
          </filter>
        </defs>

        {/* floor shadow */}
        <ellipse className='gbot-shadow' cx='200' cy='420' rx='92' ry='13' fill='#5D574D' opacity='.45' filter='url(#gb-soft)' />

        <g className='gbot-float'>
          {/* hover thruster */}
          <ellipse className='gbot-thrust' cx='200' cy='360' rx='26' ry='34' fill='url(#gb-flame)' filter='url(#gb-glow)' />

          <motion.g style={{ rotate: bodyTilt, originX: '200px', originY: '300px' }}>
            {/* left arm */}
            <g>
              <rect x='86' y='236' width='30' height='92' rx='15' fill='url(#gb-shell)' stroke='#D3CDC1' />
              <rect x='86' y='236' width='30' height='92' rx='15' fill='url(#gb-shell-shade)' />
              <circle cx='101' cy='332' r='13' fill='url(#gb-gold)' />
            </g>
            {/* right arm: waves */}
            <g key={wave} className={wave ? 'gbot-arm gbot-wave' : 'gbot-arm'}>
              <rect x='284' y='236' width='30' height='92' rx='15' fill='url(#gb-shell)' stroke='#D3CDC1' />
              <rect x='284' y='236' width='30' height='92' rx='15' fill='url(#gb-shell-shade)' />
              <circle cx='299' cy='332' r='13' fill='url(#gb-gold)' />
            </g>

            {/* body */}
            <rect x='122' y='222' width='156' height='132' rx='50' fill='url(#gb-shell)' stroke='#D3CDC1' />
            <rect x='122' y='222' width='156' height='132' rx='50' fill='url(#gb-shell-shade)' />
            <path d='M150 236 Q200 226 250 236' fill='none' stroke='#fff' strokeWidth='3' strokeLinecap='round' opacity='.9' />
            {/* chest badge with the G */}
            <g className='gbot-tip'><circle cx='200' cy='286' r='42' fill={GOLD} opacity='.3' filter='url(#gb-glow)' /></g>
            <circle cx='200' cy='286' r='34' fill='url(#gb-visor)' />
            <circle cx='200' cy='286' r='34' fill='none' stroke={GOLD} strokeWidth='1.5' opacity='.7' />
            <g transform='translate(200 286) scale(.9)'>
              <path d={G_RING} fill='url(#gb-gold)' />
              <path d={G_BAR} fill='url(#gb-gold)' />
            </g>

            {/* neck */}
            <rect x='180' y='204' width='40' height='24' rx='8' fill='#CFC8BB' />
            <rect x='176' y='214' width='48' height='5' rx='2.5' fill={GOLD} opacity='.8' />

            {/* head */}
            <motion.g style={{ rotate: headTilt, x: headX, originX: '200px', originY: '210px' }}>
              {/* antenna */}
              <line x1='200' y1='72' x2='200' y2='42' stroke='#BDB6A8' strokeWidth='5' strokeLinecap='round' />
              <circle className='gbot-tip' cx='200' cy='36' r='14' fill={GOLD} opacity='.6' filter='url(#gb-glow)' />
              <circle cx='200' cy='36' r='8.5' fill='url(#gb-gold)' />
              {/* ears */}
              <rect x='94' y='118' width='22' height='58' rx='11' fill='url(#gb-gold)' />
              <rect x='284' y='118' width='22' height='58' rx='11' fill='url(#gb-gold)' />
              {/* skull */}
              <rect x='106' y='70' width='188' height='142' rx='58' fill='url(#gb-shell)' stroke='#D3CDC1' />
              <rect x='106' y='70' width='188' height='142' rx='58' fill='url(#gb-shell-shade)' />
              <path d='M146 84 Q200 72 254 84' fill='none' stroke='#fff' strokeWidth='4' strokeLinecap='round' />
              {/* visor */}
              <rect x='128' y='100' width='144' height='86' rx='38' fill='url(#gb-visor)' />
              <rect x='128' y='100' width='144' height='86' rx='38' fill='none' stroke='#3A4652' strokeWidth='2' />
              <path d='M146 112 Q170 104 196 106' fill='none' stroke='#fff' strokeWidth='3' strokeLinecap='round' opacity='.18' />
              {/* eyes */}
              <motion.g style={{ x: eyeX, y: eyeY }}>
                {[172, 228].map((cx) => (
                  <g key={cx}>
                    <ellipse cx={cx} cy='140' rx='16' ry='19' fill={GOLD} opacity='.55' filter='url(#gb-glow)' />
                    <motion.rect
                      x={cx - 11}
                      y='125'
                      width='22'
                      height='30'
                      rx='11'
                      fill='url(#gb-eye)'
                      style={{ originX: `${cx}px`, originY: '140px' }}
                      animate={{ scaleY: blink ? 0.1 : happy ? 0.55 : 1 }}
                      transition={{ duration: blink ? 0.07 : 0.25 }}
                    />
                  </g>
                ))}
                {/* smile, when the pointer is on the robot */}
                <motion.path
                  d='M184 166 Q200 176 216 166'
                  fill='none'
                  stroke='#F2D7A2'
                  strokeWidth='4'
                  strokeLinecap='round'
                  initial={false}
                  animate={{ opacity: happy ? 1 : 0, pathLength: happy ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.g>
            </motion.g>
          </motion.g>
        </g>
      </svg>

      <button type='button' className='gbot-hit' onClick={poke} aria-label='Say hi to the Gloma bot' />
      <p className='gbot-hint' aria-hidden>
        <span className='[@media(hover:none)]:hidden'>Click the robot to say hi</span>
        <span className='hidden [@media(hover:none)]:inline'>Tap the robot to say hi</span>
      </p>
    </div>
  )
}
