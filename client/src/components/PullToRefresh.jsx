import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
const THRESHOLD = 64;
const MAX_PULL = 110;

export default function PullToRefresh({ scrollRef, onRefresh }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);
  const pulling = useRef(false);
  const distanceRef = useRef(0);
  const refreshingRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const getY = (event) =>
      event.touches?.[0]?.clientY ?? event.changedTouches?.[0]?.clientY ?? 0;

    const reset = () => {
      pulling.current = false;
      startY.current = null;
      distanceRef.current = 0;
      setPull(0);
    };

    const handleStart = (event) => {
      if (refreshingRef.current || el.scrollTop > 0) return;
      startY.current = getY(event);
      pulling.current = true;
    };

    const handleMove = (event) => {
      if (!pulling.current || startY.current === null) return;

      if (el.scrollTop > 0) {
        reset();
        return;
      }

      const delta = getY(event) - startY.current;

      if (delta <= 0) {
        distanceRef.current = 0;
        setPull(0);
        return;
      }

      /* Resistance makes the pull feel like a native app */
      const distance = Math.min(MAX_PULL, delta * 0.5);
      distanceRef.current = distance;
      setPull(distance);

      if (distance > 4 && event.cancelable) {
        event.preventDefault();
      }
    };

    const handleEnd = () => {
      if (!pulling.current) return;

      const distance = distanceRef.current;
      reset();

      if (distance >= THRESHOLD && !refreshingRef.current) {
        refreshingRef.current = true;
        setRefreshing(true);

        Promise.resolve(onRefresh?.()).finally(() => {
          timerRef.current = setTimeout(() => {
            refreshingRef.current = false;
            setRefreshing(false);
          }, 700);
        });
      }
    };

    el.addEventListener('touchstart', handleStart, { passive: true });
    el.addEventListener('touchmove', handleMove, { passive: false });
    el.addEventListener('touchend', handleEnd);
    el.addEventListener('touchcancel', handleEnd);

    return () => {
      el.removeEventListener('touchstart', handleStart);
      el.removeEventListener('touchmove', handleMove);
      el.removeEventListener('touchend', handleEnd);
      el.removeEventListener('touchcancel', handleEnd);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [scrollRef, onRefresh]);

  if (pull <= 0 && !refreshing) return null;

  const ready = pull >= THRESHOLD;

  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 top-20 z-50 pointer-events-none"
      style={{ opacity: Math.min(1, pull / THRESHOLD + 0.2) }}
    >
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white shadow-lg border border-sky-100 text-xs font-semibold text-sky-600">
        <RefreshCw
          className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
          style={{
            transform: refreshing ? undefined : `rotate(${pull * 3}deg)`,
          }}
        />
        {refreshing
          ? 'Refreshing...'
          : ready
          ? 'Release to refresh'
          : 'Pull to refresh'}
      </div>
    </div>
  );
}
