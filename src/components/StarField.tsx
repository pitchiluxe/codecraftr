'use client';

// Deterministic placement — no hydration mismatch
const STARS = Array.from({ length: 120 }, (_, i) => ({
  id:       i,
  x:        ((i * 137.508) % 100).toFixed(3),
  y:        ((i * 97.31)   % 100).toFixed(3),
  size:     i % 5 === 0 ? 2.5 : i % 3 === 0 ? 1.5 : 1,
  duration: (2 + (i % 4)).toFixed(1),
  delay:    ((i * 0.37) % 5).toFixed(2),
  opacity:  (0.3 + (i % 5) * 0.1).toFixed(2),
}));

// 5 dropping stars, staggered 10 s apart → one fires every 10 s
// Each cycles at 50 s total; delay = index * 10 positions them evenly
const DROPS = [
  { id: 0, left:  6, height: 70,  delay:  0 },
  { id: 1, left: 14, height: 90,  delay: 10 },
  { id: 2, left:  3, height: 60,  delay: 20 },
  { id: 3, left: 20, height: 80,  delay: 30 },
  { id: 4, left: 10, height: 100, delay: 40 },
];

export default function StarField() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">

      {/* Twinkling background stars */}
      {STARS.map(s => (
        <span
          key={s.id}
          className="star"
          style={{
            left:   `${s.x}%`,
            top:    `${s.y}%`,
            width:  `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
            '--duration': `${s.duration}s`,
            '--delay':    `${s.delay}s`,
          } as React.CSSProperties}
        />
      ))}

      {/* Dropping stars — top-left origin, fall to bottom */}
      {DROPS.map(d => (
        <span
          key={d.id}
          className="dropping-star"
          style={{
            left:   `${d.left}%`,
            top:    0,
            height: `${d.height}px`,
            '--drop-delay': `${d.delay}s`,
          } as React.CSSProperties}
        />
      ))}

    </div>
  );
}
