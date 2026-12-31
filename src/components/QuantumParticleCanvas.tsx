import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  color: string;
  alpha: number;
  pulseSpeed: number;
  pulsePhase: number;
  isAtomCenter?: boolean;
  orbitAngle?: number;
  orbitRadius?: number;
  orbitSpeed?: number;
  orbitCenterIndex?: number;
}

export type QuantumParticleVariant =
  | 'default'
  | 'purple'
  | 'azure'
  | 'red'
  | 'orange'
  | 'green';

interface QuantumParticleCanvasProps {
  variant?: QuantumParticleVariant;
  fixed?: boolean;
}

const PARTICLE_THEMES: Record<
  QuantumParticleVariant,
  {
    colors: string[];
    ring1: string;
    ring2: string;
    bondAlpha: number;
  }
> = {
  default: {
    colors: [
      '#00f2ff', // Cyan / Quantum Primary
      '#7000ff', // Deep Ultraviolet / Quantum Secondary
      '#38bdf8', // Sky Blue / Electron Shell
      '#818cf8', // Indigo / Wavepacket
      '#00ffc8', // Quantum Mint
    ],
    ring1: 'rgba(0, 242, 255, 0.05)',
    ring2: 'rgba(112, 0, 255, 0.06)',
    bondAlpha: 0.22,
  },
  purple: {
    colors: [
      '#a855f7', // Vivid Purple
      '#c084fc', // Soft Violet
      '#9333ea', // Deep Purple
      '#e879f9', // Fuchsia Highlight
      '#7c3aed', // Electric Violet
    ],
    ring1: 'rgba(192, 132, 252, 0.14)',
    ring2: 'rgba(147, 51, 234, 0.16)',
    bondAlpha: 0.30,
  },
  azure: {
    colors: [
      '#38bdf8', // Sky Blue
      '#7dd3fc', // Light Azure
      '#0ea5e9', // Azure Primary
      '#bae6fd', // Soft Pale Blue
      '#67e8f9', // Ice Cyan
    ],
    ring1: 'rgba(125, 211, 252, 0.16)',
    ring2: 'rgba(56, 189, 248, 0.14)',
    bondAlpha: 0.30,
  },
  red: {
    colors: [
      '#ef4444', // Crimson Red
      '#f87171', // Soft Red
      '#dc2626', // Deep Red
      '#fb7185', // Rose Red Highlight
      '#fca5a5', // Light Red Glow
    ],
    ring1: 'rgba(248, 113, 113, 0.16)',
    ring2: 'rgba(220, 38, 38, 0.16)',
    bondAlpha: 0.30,
  },
  orange: {
    colors: [
      '#f97316', // Vivid Orange
      '#fb923c', // Warm Orange
      '#f59e0b', // Amber Orange
      '#fdba74', // Soft Peach Orange
      '#ea580c', // Deep Burnt Orange
    ],
    ring1: 'rgba(251, 146, 60, 0.16)',
    ring2: 'rgba(245, 158, 11, 0.15)',
    bondAlpha: 0.30,
  },
  green: {
    colors: [
      '#10b981', // Emerald Green
      '#34d399', // Mint Green
      '#22c55e', // Bright Green
      '#6ee7b7', // Soft Pale Emerald
      '#059669', // Deep Emerald
    ],
    ring1: 'rgba(52, 211, 153, 0.16)',
    ring2: 'rgba(16, 185, 129, 0.16)',
    bondAlpha: 0.30,
  },
};

export default function QuantumParticleCanvas({
  variant = 'default',
  fixed = false,
}: QuantumParticleCanvasProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = PARTICLE_THEMES[variant];

    let animationFrameId: number;
    const parent = canvas.parentElement;
    const getDimensions = () =>
      fixed
        ? { w: window.innerWidth, h: window.innerHeight }
        : {
            w: parent?.clientWidth || window.innerWidth,
            h: parent?.clientHeight || window.innerHeight,
          };
    const initial = getDimensions();
    let width = (canvas.width = initial.w);
    let height = (canvas.height = initial.h);

    const handleResize = () => {
      if (!canvas) return;
      const dims = getDimensions();
      width = canvas.width = dims.w;
      height = canvas.height = dims.h;
    };

    window.addEventListener('resize', handleResize);
    const resizeObserver =
      !fixed && typeof ResizeObserver !== 'undefined' && parent
        ? new ResizeObserver(() => handleResize())
        : null;
    if (resizeObserver && parent) {
      resizeObserver.observe(parent);
    }

    // Color palette inspired by quantum energy levels and atomic shells
    const colors = theme.colors;

    // Generate Atomic Nuclei and Surrounding Quantum Particles
    const particleCount = Math.min(Math.floor((width * height) / 14000), 75);
    const particles: Particle[] = [];

    // Create 4-6 primary Atomic Nuclei centers
    const atomCentersCount = Math.max(3, Math.min(6, Math.floor(width / 320)));
    const atomCenters: { x: number; y: number; vx: number; vy: number }[] = [];

    for (let i = 0; i < atomCentersCount; i++) {
      atomCenters.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
      });
    }

    // Populate particles
    for (let i = 0; i < particleCount; i++) {
      const isAtomCenter = i < atomCentersCount;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const baseRadius = isAtomCenter ? Math.random() * 2.5 + 3.5 : Math.random() * 1.5 + 1.2;

      // Assign some particles as orbiting electrons around an atom nucleus
      const hasOrbit = !isAtomCenter && Math.random() > 0.45;
      const orbitCenterIndex = Math.floor(Math.random() * atomCentersCount);

      particles.push({
        x: isAtomCenter ? atomCenters[i].x : Math.random() * width,
        y: isAtomCenter ? atomCenters[i].y : Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: baseRadius,
        baseRadius,
        color,
        alpha: Math.random() * 0.5 + 0.3,
        pulseSpeed: Math.random() * 0.03 + 0.01,
        pulsePhase: Math.random() * Math.PI * 2,
        isAtomCenter,
        orbitAngle: Math.random() * Math.PI * 2,
        orbitRadius: hasOrbit ? Math.random() * 90 + 35 : undefined,
        orbitSpeed: (Math.random() - 0.5) * 0.02,
        orbitCenterIndex: hasOrbit ? orbitCenterIndex : undefined,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Update and draw atom centers
      atomCenters.forEach((center) => {
        center.x += center.vx;
        center.y += center.vy;

        if (center.x < 50 || center.x > width - 50) center.vx *= -1;
        if (center.y < 50 || center.y > height - 50) center.vy *= -1;
      });

      // Draw quantum probability wave ripples / orbital rings
      atomCenters.forEach((center, idx) => {
        const pulse = Math.sin(time * 1.5 + idx) * 10;

        // Orbital Ring 1
        ctx.beginPath();
        ctx.arc(center.x, center.y, 50 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = theme.ring1;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();

        // Orbital Ring 2 (Elliptical inclined simulation)
        ctx.beginPath();
        ctx.ellipse(center.x, center.y, 90 + pulse * 0.5, 45 + pulse * 0.2, (time * 0.2) + idx, 0, Math.PI * 2);
        ctx.strokeStyle = theme.ring2;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Update particle positions
      particles.forEach((p, index) => {
        p.pulsePhase += p.pulseSpeed;
        const scale = 1 + Math.sin(p.pulsePhase) * 0.3;
        p.radius = p.baseRadius * scale;

        if (p.orbitRadius !== undefined && p.orbitCenterIndex !== undefined) {
          const center = atomCenters[p.orbitCenterIndex];
          if (center) {
            p.orbitAngle! += p.orbitSpeed!;
            p.x = center.x + Math.cos(p.orbitAngle!) * p.orbitRadius;
            p.y = center.y + Math.sin(p.orbitAngle!) * (p.orbitRadius * 0.65);
          }
        } else {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          else if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          else if (p.y > height) p.y = 0;
        }

        // Draw particle (Quantum Node / Molecule Atom)
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = p.isAtomCenter ? 18 : 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        // Draw molecular/entanglement connection bonds between nearby particles
        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const maxDist = p.isAtomCenter || p2.isAtomCenter ? 140 : 100;

          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * theme.bondAlpha;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);

            // Subtle gradient bond
            const grad = ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
            grad.addColorStop(0, p.color);
            grad.addColorStop(1, p2.color);

            ctx.strokeStyle = grad;
            ctx.globalAlpha = lineAlpha;
            ctx.lineWidth = p.isAtomCenter || p2.isAtomCenter ? 1.2 : 0.8;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [variant, fixed]);

  return (
    <canvas
      ref={canvasRef}
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 pointer-events-none z-0 opacity-75`}
    />
  );
}

export type QuantumBackdropVariant = Exclude<QuantumParticleVariant, 'default'>;

const BACKDROP_STYLES: Record<
  QuantumBackdropVariant,
  { wash: string; orbTop: string; orbRight: string; orbLeft: string }
> = {
  purple: {
    wash: 'bg-[radial-gradient(ellipse_at_top,rgba(147,51,234,0.22)_0%,rgba(88,28,135,0.14)_45%,rgba(12,7,20,0.45)_100%)]',
    orbTop: 'bg-purple-500/20',
    orbRight: 'bg-fuchsia-500/15',
    orbLeft: 'bg-violet-600/15',
  },
  azure: {
    wash: 'bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.24)_0%,rgba(14,165,233,0.14)_45%,rgba(7,22,38,0.42)_100%)]',
    orbTop: 'bg-sky-300/20',
    orbRight: 'bg-cyan-300/15',
    orbLeft: 'bg-sky-400/15',
  },
  red: {
    wash: 'bg-[radial-gradient(ellipse_at_top,rgba(239,68,68,0.26)_0%,rgba(153,27,27,0.16)_45%,rgba(24,6,10,0.50)_100%)]',
    orbTop: 'bg-red-500/22',
    orbRight: 'bg-rose-500/18',
    orbLeft: 'bg-red-700/18',
  },
  orange: {
    wash: 'bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.26)_0%,rgba(180,83,9,0.16)_45%,rgba(26,12,4,0.50)_100%)]',
    orbTop: 'bg-orange-500/22',
    orbRight: 'bg-amber-500/18',
    orbLeft: 'bg-orange-600/18',
  },
  green: {
    wash: 'bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.26)_0%,rgba(6,95,70,0.16)_45%,rgba(4,20,16,0.50)_100%)]',
    orbTop: 'bg-emerald-400/22',
    orbRight: 'bg-green-400/18',
    orbLeft: 'bg-emerald-600/18',
  },
};

export function QuantumAnimatedBackdrop({
  variant,
}: {
  variant: QuantumBackdropVariant;
}) {
  const style = BACKDROP_STYLES[variant];
  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className={`absolute inset-0 ${style.wash}`} />
      <div className={`absolute top-[-18%] left-1/2 -translate-x-1/2 w-[720px] h-[460px] ${style.orbTop} blur-[140px] rounded-full`} />
      <div className={`absolute bottom-[-15%] right-[-8%] w-[520px] h-[520px] ${style.orbRight} blur-[135px] rounded-full`} />
      <div className={`absolute top-[38%] left-[-10%] w-[460px] h-[460px] ${style.orbLeft} blur-[130px] rounded-full`} />
      <QuantumParticleCanvas variant={variant} fixed />
    </div>
  );
}
