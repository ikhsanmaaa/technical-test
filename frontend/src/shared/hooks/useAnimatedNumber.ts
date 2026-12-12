import { useEffect, useRef, useState } from 'react';

export function useAnimatedNumber(
  targetValue: number,
  durationMilliseconds = 550,
): number {
  const [displayedValue, setDisplayedValue] = useState<number>(targetValue);
  const previousValueReference = useRef<number>(targetValue);

  useEffect(() => {
    const startValue = previousValueReference.current;
    previousValueReference.current = targetValue;

    if (startValue === targetValue) {
      setDisplayedValue(targetValue);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMilliseconds <= 0) {
      setDisplayedValue(targetValue);
      return;
    }

    let animationFrameIdentifier = 0;
    const startTimestamp = performance.now();

    const stepAnimation = (currentTimestamp: number): void => {
      const elapsedMilliseconds = currentTimestamp - startTimestamp;
      const progressRatio = Math.min(
        elapsedMilliseconds / durationMilliseconds,
        1,
      );
      const easedProgress = 1 - Math.pow(1 - progressRatio, 3);
      const nextValue = Math.round(
        startValue + (targetValue - startValue) * easedProgress,
      );

      setDisplayedValue(nextValue);

      if (progressRatio < 1) {
        animationFrameIdentifier = window.requestAnimationFrame(stepAnimation);
      }
    };

    animationFrameIdentifier = window.requestAnimationFrame(stepAnimation);

    return () => {
      window.cancelAnimationFrame(animationFrameIdentifier);
    };
  }, [targetValue, durationMilliseconds]);

  return displayedValue;
}
