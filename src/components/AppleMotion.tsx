import React, { useEffect, useRef, useState } from 'react';

function isMinimalMotion(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.getAttribute('data-motion') === 'minimal' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Full-screen Apple Keynote opening splash curtain with glowing monogram & light beam.
 */
export const KeynoteIntroCurtain: React.FC<{
  monogram: string;
  name: string;
  tagline: string;
}> = ({ monogram, name, tagline }) => {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>(() =>
    isMinimalMotion() ? 'done' : 'visible'
  );

  useEffect(() => {
    if (phase === 'done') return;
    const t1 = setTimeout(() => setPhase('exiting'), 1050);
    const t2 = setTimeout(() => setPhase('done'), 1850);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--text)] text-[var(--bg)] transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        phase === 'exiting'
          ? '-translate-y-full rounded-b-[48px] opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* Glowing radial backdrop */}
      <div
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full opacity-35 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
        }}
      />

      <div
        className="relative flex flex-col items-center px-6 text-center"
        style={{
          animation: 'appleCurtainPop 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}
      >
        <div className="apple-breath-glow flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-white/10 font-serif-display text-4xl tracking-tight backdrop-blur-xl">
          {monogram || 'RS'}
        </div>
        <p className="mt-5 font-serif-display text-4xl tracking-tight sm:text-5xl">
          {name}
        </p>
        <p className="mt-2 font-mono-meta text-[11px] uppercase tracking-[0.2em] opacity-70">
          {tagline}
        </p>

        {/* Expanding Keynote Horizon Light Beam */}
        <div className="mt-7 h-[2px] w-64 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full w-full origin-center bg-[var(--accent)] shadow-[0_0_20px_var(--accent)]"
            style={{
              animation:
                'appleCurtainBeam 1.05s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Top-of-viewport Apple keynote scroll progress bar with glowing accent beam.
 */
export const ScrollProgressBar: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3.5px] bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full origin-left bg-[var(--accent)] shadow-[0_0_18px_var(--accent)] transition-transform duration-100 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
};

/**
 * Heavy luminous Apple-style atmospheric aurora orbs reacting to scroll.
 */
export const AmbientAurora: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          raf = 0;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="apple-aurora-a absolute -left-[12%] -top-[12%] h-[580px] w-[580px] rounded-full opacity-[0.22] blur-[110px] sm:h-[760px] sm:w-[760px]"
        style={{
          background:
            'radial-gradient(circle, var(--accent) 0%, transparent 68%)',
          transform: `translate3d(0, ${Math.min(scrollY * 0.14, 240)}px, 0)`,
        }}
      />
      <div
        className="apple-aurora-b absolute -right-[14%] top-[24%] h-[540px] w-[540px] rounded-full opacity-[0.18] blur-[120px] sm:h-[720px] sm:w-[720px]"
        style={{
          background:
            'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
          transform: `translate3d(0, ${-Math.min(scrollY * 0.11, 260)}px, 0)`,
        }}
      />
      <div
        className="apple-aurora-a absolute bottom-[-16%] left-[22%] h-[480px] w-[660px] rounded-full opacity-[0.14] blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: 'up' | 'scale' | 'left' | 'right';
  delay?: number;
  className?: string;
  threshold?: number;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'up',
  delay = 0,
  className = '',
  threshold = 0.08,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (isMinimalMotion() || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const hiddenClass =
    variant === 'scale'
      ? 'apple-reveal-hidden-scale'
      : variant === 'left'
        ? 'apple-reveal-hidden-left'
        : variant === 'right'
          ? 'apple-reveal-hidden-right'
          : 'apple-reveal-hidden-up';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      className={`apple-reveal ${
        visible ? 'apple-reveal-visible' : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const Scroll3DStage: React.FC<{
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}> = ({ children, className = '', intensity = 1 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (isMinimalMotion()) return;
    let raf = 0;

    const update = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const raw = (rect.top + rect.height / 2 - vh * 0.52) / (vh * 0.72);
        const clamped = Math.max(-1, Math.min(1, raw));
        const dist = Math.abs(clamped);

        const rotateX = clamped * 11 * intensity;
        const scale = 1 - dist * 0.08 * intensity;
        const translateY = clamped * 26 * intensity;
        const opacity = 1 - Math.max(0, dist - 0.55) * 0.55;

        setStyle({
          transform: `perspective(1350px) translate3d(0, ${translateY.toFixed(1)}px, 0) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
          opacity: Number(Math.max(0.45, opacity).toFixed(2)),
        });
      }
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [intensity]);

  return (
    <div
      ref={ref}
      style={style}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
};

export const ScrollScrubText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (isMinimalMotion()) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.88;
        const end = vh * 0.25;
        const pct = (start - rect.top) / (start - end + rect.height * 0.45);
        setProgress(Math.max(0.08, Math.min(1, pct)));
      }
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        const wordStart = i / words.length;
        const wordOpacity = Math.max(
          0.22,
          Math.min(1, (progress - wordStart * 0.85) * 6.5)
        );
        return (
          <span
            key={i}
            style={{
              opacity: wordOpacity,
              transition: 'opacity 0.18s ease-out',
            }}
          >
            {word}{' '}
          </span>
        );
      })}
    </p>
  );
};

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  glowBorder?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  tabIndex?: number;
  role?: string;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 9,
  glare = true,
  glowBorder = true,
  onClick,
  onKeyDown,
  tabIndex,
  role,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    'perspective(1050px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
  );
  const [spot, setSpot] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMinimalMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;
    setTransform(
      `perspective(1050px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.028, 1.028, 1.028)`
    );
    setSpot({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleLeave = () => {
    setTransform(
      'perspective(1050px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    );
    setSpot((s) => ({ ...s, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      onKeyDown={onKeyDown}
      tabIndex={tabIndex}
      role={role}
      style={{
        transform,
        transition:
          spot.opacity > 0
            ? 'transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.75s cubic-bezier(0.34, 1.38, 0.64, 1)',
        transformStyle: 'preserve-3d',
      }}
      className={`relative will-change-transform ${
        glowBorder ? 'apple-glow-border' : ''
      } ${className}`}
    >
      {children}
      {glare && (
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: spot.opacity,
            background: `radial-gradient(560px circle at ${spot.x}% ${spot.y}%, color-mix(in srgb, var(--accent) 26%, rgba(255,255,255,0.34)), transparent 58%)`,
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export const Magnetic: React.FC<{
  children: React.ReactNode;
  strength?: number;
  className?: string;
}> = ({ children, strength = 0.32, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, active: false });
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(
    null
  );

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMinimalMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy, active: true });
  };

  const onLeave = () => setOffset({ x: 0, y: 0, active: false });

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMinimalMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setRipple({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      key: Date.now(),
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onMouseDown={onMouseDown}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0) scale(${offset.active ? 1.04 : 1})`,
        transition: offset.active
          ? 'transform 0.14s ease-out'
          : 'transform 0.65s cubic-bezier(0.34, 1.38, 0.64, 1)',
      }}
      className={`relative inline-block ${className}`}
    >
      {children}
      {ripple && (
        <span
          key={ripple.key}
          style={{
            left: ripple.x,
            top: ripple.y,
            animation: 'appleRippleExpand 0.65s ease-out forwards',
          }}
          className="pointer-events-none absolute h-16 w-16 rounded-full bg-[var(--accent)]/40"
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export const ParallaxImageBox: React.FC<{
  children: React.ReactNode;
  speed?: number;
  className?: string;
}> = ({ children, speed = 42, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    if (isMinimalMotion()) return;
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        setShift(clamped * speed);
      }
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div
        className="h-full w-full will-change-transform"
        style={{
          transform: `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.16)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const AnimatedMetric: React.FC<{
  value: string;
  className?: string;
}> = ({ value, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    setDisplay(value);
    hasAnimated.current = false;
  }, [value]);

  useEffect(() => {
    const el = ref.current;
    if (!el || isMinimalMotion()) return;

    const match = value.match(/^([^0-9.-]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    const decimals = (numStr.split('.')[1] || '').length;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1250;
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
            const current = target * eased;
            setDisplay(`${prefix}${current.toFixed(decimals)}${suffix}`);
            if (t < 1) requestAnimationFrame(tick);
            else setDisplay(value);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};
