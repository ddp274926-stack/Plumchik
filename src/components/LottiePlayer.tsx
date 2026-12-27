import React, { useEffect, useRef, useState } from 'react';

interface LottiePlayerProps {
  load?: () => Promise<{ default: unknown }>;
  srcUrl?: string;
  size?: number | string;
  loop?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}

export function LottiePlayer({
  load,
  srcUrl,
  size = 64,
  loop = true,
  className = '',
  fallback = null,
}: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let destroy: (() => void) | undefined;
    setFailed(false);

    async function mount() {
      try {
        const lottieMod = await import('lottie-web/build/player/lottie_light');
        let animationData: unknown;

        if (load) {
          const dataMod = await load();
          animationData = structuredClone(dataMod.default);
        } else if (srcUrl) {
          const res = await fetch(srcUrl);
          if (!res.ok) throw new Error('lottie fetch failed');
          animationData = await res.json();
        }

        if (disposed || !containerRef.current || !animationData) return;

        const anim = lottieMod.default.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop,
          autoplay: true,
          animationData,
        });
        destroy = () => anim.destroy();
      } catch {
        if (!disposed) setFailed(true);
      }
    }

    void mount();
    return () => {
      disposed = true;
      destroy?.();
    };
  }, [load, srcUrl, loop]);

  if (failed && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}
