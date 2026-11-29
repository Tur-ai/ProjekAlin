'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const testimonials = [
  {
    id: 1,
    quote: 'This changed everything for me.',
    author: 'Sarah Chen',
    role: 'Designer at Figma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
  },
  {
    id: 2,
    quote: 'Simply brilliant. Nothing else compares.',
    author: 'Marcus Johnson',
    role: 'Engineer at Vercel',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
  },
  {
    id: 3,
    quote: 'The attention to detail is unmatched.',
    author: 'Elena Rodriguez',
    role: 'Founder at Craft',
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=120&h=120&q=80',
  },
];

export function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayedQuote, setDisplayedQuote] = useState(testimonials[0].quote);
  const [displayedRole, setDisplayedRole] = useState(testimonials[0].role);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
  }, []);

  const handleSelect = (index: number) => {
    if (index === activeIndex || isAnimating) return;
    setIsAnimating(true);

    timers.current.push(setTimeout(() => {
      setDisplayedQuote(testimonials[index].quote);
      setDisplayedRole(testimonials[index].role);
      setActiveIndex(index);
      timers.current.push(setTimeout(() => setIsAnimating(false), 400));
    }, 200));
  };

  return (
    <div className="flex flex-col items-center gap-8 py-8 md:py-10">
      <div className="relative px-8">
        <span aria-hidden="true" className="pointer-events-none absolute -left-2 -top-6 select-none font-serif text-7xl text-foreground/[0.06]">
          &ldquo;
        </span>

        <p
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            'mx-auto max-w-lg text-center text-2xl font-light leading-relaxed text-foreground transition-all duration-300 ease-out md:text-3xl',
            isAnimating ? 'scale-[0.98] opacity-0 blur-sm' : 'scale-100 opacity-100 blur-0',
          )}
        >
          {displayedQuote}
        </p>

        <span aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-2 select-none font-serif text-7xl text-foreground/[0.06]">
          &rdquo;
        </span>
      </div>

      <div className="mt-2 flex flex-col items-center gap-6">
        <p
          className={cn(
            'text-center text-xs uppercase tracking-[0.2em] text-muted-foreground transition-all duration-500 ease-out',
            isAnimating ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100',
          )}
        >
          {displayedRole}
        </p>

        <div className="flex items-center justify-center gap-2" role="group" aria-label="Pilih testimoni">
          {testimonials.map((testimonial, index) => {
            const isActive = activeIndex === index;
            const isHovered = hoveredIndex === index && !isActive;
            const showName = isActive || isHovered;

            return (
              <button
                key={testimonial.id}
                type="button"
                aria-label={`Tampilkan testimoni ${testimonial.author}`}
                aria-pressed={isActive}
                onClick={() => handleSelect(index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex(null)}
                className={cn(
                  'relative flex cursor-pointer items-center gap-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
                  isActive ? 'bg-background text-[#3b2b24] shadow-lg' : 'bg-transparent text-foreground hover:bg-muted/80',
                  showName ? 'py-2 pl-2 pr-4' : 'p-0.5',
                )}
              >
                <span className="relative shrink-0">
                  <img
                    src={testimonial.avatar}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      'h-8 w-8 rounded-full object-cover transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
                      isActive ? 'ring-2 ring-background/30' : 'ring-0',
                      !isActive && 'hover:scale-105',
                    )}
                  />
                </span>

                <span
                  className={cn(
                    'grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
                    showName ? 'ml-2 grid-cols-[1fr] opacity-100' : 'ml-0 grid-cols-[0fr] opacity-0',
                  )}
                >
                  <span className="overflow-hidden">
                    <span
                      className={cn(
                        'block whitespace-nowrap text-sm font-medium transition-colors duration-300',
                        isActive ? 'text-[#3b2b24]' : 'text-foreground',
                      )}
                    >
                      {testimonial.author}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
