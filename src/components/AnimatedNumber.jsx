import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

/**
 * Smoothly animates a numeric value from 0 (or `from`) to `value`.
 * Respects `prefers-reduced-motion` by jumping straight to the target value.
 */
export function AnimatedNumber({
  value,
  from = 0,
  duration = 1.25,
  delay = 0.15,
  formatter = (n) => Math.round(n).toLocaleString('en-IN'),
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => (shouldReduceMotion ? value : from));

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return undefined;
    }

    setDisplay(from);
    const controls = animate(from, value, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });

    return () => controls.stop();
  }, [value, from, duration, delay, shouldReduceMotion]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
}
