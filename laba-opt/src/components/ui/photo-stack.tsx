'use client';

import * as React from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface PhotoStackItem {
  src: string;
  name: string;
  imagePosition?: string;
}

export interface InteractivePhotoStackProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  items: PhotoStackItem[];
  title: React.ReactNode;
  onItemActivate?: (item: PhotoStackItem) => void;
}

interface SpreadPosition {
  x: number;
  y: number;
  rotation: number;
}

const baseRotations = [2, -2, 4, -4, 6];

const generateBalancedPositions = (count: number, containerWidth: number): SpreadPosition[] => {
  if (count === 0 || containerWidth <= 0) return [];

  const cardWidth = Math.min(256, containerWidth * 0.48);
  const maxStep = count > 1 ? (containerWidth - cardWidth) / (count - 1) : 0;
  const step = Math.min(cardWidth + 24, maxStep);
  const center = (count - 1) / 2;

  return Array.from({ length: count }, (_, index) => ({
    x: (index - center) * step,
    y: index === center ? 0 : index < center ? -8 : 8,
    rotation: (index - center) * 5,
  }));
};

const InteractivePhotoStack = React.forwardRef<HTMLDivElement, InteractivePhotoStackProps>(
  ({ items, title, className, onItemActivate, ...props }, ref) => {
    const shouldReduceMotion = useReducedMotion();
    const [topCardIndex, setTopCardIndex] = React.useState(0);
    const [isGroupHovered, setIsGroupHovered] = React.useState(false);
    const [clickedIndex, setClickedIndex] = React.useState<number | null>(null);
    const [spreadPositions, setSpreadPositions] = React.useState<SpreadPosition[]>([]);
    const stageRef = React.useRef<HTMLDivElement>(null);
    const transitionTimer = React.useRef<number | null>(null);
    const displayedItems = items.slice(0, 5);
    const currentTopIndex = Math.min(topCardIndex, Math.max(displayedItems.length - 1, 0));
    const activeItem = displayedItems[currentTopIndex];

    React.useEffect(() => () => {
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
    }, []);

    const handleMouseEnter = () => {
      setSpreadPositions(
        generateBalancedPositions(displayedItems.length, stageRef.current?.clientWidth ?? 0),
      );
      setIsGroupHovered(true);
    };

    const handleMouseLeave = () => {
      if (clickedIndex === null) setIsGroupHovered(false);
    };

    const handleCardClick = (index: number) => {
      if (!isGroupHovered) {
        setTopCardIndex(
          index === currentTopIndex && displayedItems.length > 0
            ? (index + 1) % displayedItems.length
            : index,
        );
        return;
      }

      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      setClickedIndex(index);
      transitionTimer.current = window.setTimeout(() => {
        setIsGroupHovered(false);
        setTopCardIndex(index);
        setClickedIndex(null);
        transitionTimer.current = null;
      }, shouldReduceMotion ? 0 : 650);
    };

    return (
      <div ref={ref} className={cn('gd-photo-stack', className)} {...props}>
        <div
          ref={stageRef}
          className="gd-photo-stack-stage"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {displayedItems.map((item, index) => {
            const isTopCard = index === currentTopIndex;
            const count = displayedItems.length;
            const stackPosition = (index - currentTopIndex + count) % count;
            const spreadPosition = spreadPositions[index];
            const rotation = isTopCard ? 0 : baseRotations[stackPosition] ?? 0;
            const transform = isGroupHovered && spreadPosition
              ? `translate(-50%, -50%) rotate(${spreadPosition.rotation}deg)`
              : `translate(-50%, calc(-50% + ${stackPosition * 10}px)) scale(${1 - stackPosition * 0.045}) rotate(${rotation}deg)`;

            return (
              <button
                key={item.name}
                type="button"
                className={cn('gd-photo-stack-card', clickedIndex === index && 'is-flipping')}
                aria-label={`Pilih foto ${item.name}`}
                aria-pressed={isTopCard}
                onClick={() => handleCardClick(index)}
                style={{
                  left: isGroupHovered && spreadPosition ? `calc(50% + ${spreadPosition.x}px)` : '50%',
                  top: isGroupHovered && spreadPosition ? `calc(50% + ${spreadPosition.y}px)` : '50%',
                  transform,
                  zIndex: clickedIndex === index ? 200 : isGroupHovered ? 100 + index : count - stackPosition,
                }}
              >
                <span className="gd-photo-stack-image">
                  <Image
                    className="gd-photo-stack-photo"
                    src={item.src}
                    alt=""
                    width={520}
                    height={620}
                    sizes="(max-width: 600px) 42vw, 256px"
                    style={{ objectPosition: item.imagePosition ?? 'center' }}
                  />
                </span>
                <span className="gd-photo-stack-name">{item.name}</span>
              </button>
            );
          })}
        </div>
        <div className="gd-photo-stack-caption">
          <h3>{title}</h3>
          {activeItem && onItemActivate && (
            <button
              className="gd-photo-stack-profile"
              type="button"
              onClick={() => onItemActivate(activeItem)}
            >
              Lihat profil {activeItem.name}
            </button>
          )}
        </div>
      </div>
    );
  },
);

InteractivePhotoStack.displayName = 'InteractivePhotoStack';

export { InteractivePhotoStack };
