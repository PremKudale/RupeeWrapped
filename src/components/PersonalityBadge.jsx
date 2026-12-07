import { motion, useReducedMotion } from 'framer-motion';

/**
 * Custom illustrated SVG badge per money personality archetype.
 */
export function PersonalityBadgeIllustration({ archetypeId, size = 128 }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      role="img"
      aria-label={`${archetypeId} badge illustration`}
      animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="64" cy="64" r="58" fill="#0B1E6B" stroke="#F2C14E" strokeWidth="2" />
      <circle
        cx="64"
        cy="64"
        r="50"
        fill="none"
        stroke="#7FA0FF"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="3 5"
      />

      {archetypeId === 'midnight-foodie' && (
        <>
          <path d="M84 30a16 16 0 1 0 14 23 13 13 0 1 1-14-23Z" fill="#F2C14E" />
          <circle cx="40" cy="36" r="2.2" fill="#7FA0FF" />
          <circle cx="52" cy="28" r="1.6" fill="#F7F3E6" />
          <path d="M34 68h60c0 16-12 28-30 28S34 84 34 68Z" fill="#F7F3E6" />
          <rect x="44" y="94" width="40" height="5" rx="2.5" fill="#F2C14E" />
          <path
            d="M52 58c0-5 5-5 5-10M65 58c0-5 5-5 5-10"
            stroke="#7FA0FF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M40 65l46-10M42 68l48-4" stroke="#F2C14E" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {archetypeId === 'chai-loyalist' && (
        <>
          <path
            d="M50 38c0-6 6-6 6-12M64 36c0-6 6-6 6-12M78 38c0-6 6-6 6-12"
            stroke="#F2C14E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M40 48h48l-7 44H47l-7-44Z" fill="#F7F3E6" />
          <path d="M43 60h42l-4 28H47l-4-28Z" fill="#F2C14E" opacity="0.85" />
          <ellipse cx="64" cy="48" rx="24" ry="5" fill="#D99B38" />
        </>
      )}

      {archetypeId === 'weekend-spender' && (
        <>
          <rect x="30" y="42" width="68" height="44" rx="10" fill="#7FA0FF" />
          <rect x="30" y="52" width="68" height="10" fill="#0A1B5E" />
          <circle cx="82" cy="73" r="6" fill="#F2C14E" />
          <path d="M42 73h20" stroke="#F7F3E6" strokeWidth="3" strokeLinecap="round" />
          <path d="M64 26l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" fill="#F2C14E" />
        </>
      )}

      {archetypeId === 'subscription-collector' && (
        <>
          <rect
            x="32"
            y="38"
            width="64"
            height="44"
            rx="10"
            fill="#1C3BB8"
            stroke="#7FA0FF"
            strokeWidth="2.5"
          />
          <polygon points="57,51 57,69 74,60" fill="#F2C14E" />
          <rect x="40" y="88" width="48" height="6" rx="3" fill="#F7F3E6" opacity="0.85" />
        </>
      )}

      {archetypeId === 'quiet-saver' && (
        <>
          <circle cx="64" cy="68" r="24" fill="#F2C14E" />
          <text
            x="64"
            y="77"
            textAnchor="middle"
            fill="#0A1B5E"
            fontSize="28"
            fontWeight="700"
            fontFamily="Space Grotesk, sans-serif"
          >
            ₹
          </text>
          <path
            d="M64 42V28M64 30c-8 0-12-4-12-10 8 0 12 4 12 10ZM64 34c8 0 12-4 12-10-8 0-12 4-12 10Z"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </motion.svg>
  );
}
