'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { useState, useRef, useEffect, useCallback } from 'react';

interface LanguageToggleProps {
  variant?: 'default' | 'slider';
}

export default function LanguageToggle({ variant = 'default' }: LanguageToggleProps) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [sliderPosition, setSliderPosition] = useState('6px');
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleLocale = () => {
    const nextLocale = locale === 'en' ? 'he' : 'en';
    router.replace(pathname, { locale: nextLocale });
  };

  const COLORS = {
    primaryBlue: '#4A90E2',
    secondaryTeal: '#5FB3A1',
  };

  const handleDragStart = useCallback((clientX: number, e: React.MouseEvent | React.TouchEvent) => {
    if (variant !== 'slider') return;
    e.stopPropagation();
    setIsDragging(true);
  }, [variant]);

  const handleDragMove = useCallback((clientX: number) => {
    if (variant !== 'slider') return;
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const halfWidth = rect.width / 2;
    const padding = 6; // matches p-1.5
    
    // Calculate offset relative to current position
    const currentPos = locale === 'en' ? padding : halfWidth;
    let newOffset = relativeX - halfWidth / 2 - currentPos;
    
    // Clamp the offset more tightly to prevent leaving container
    const maxDragDistance = halfWidth - padding * 2;
    newOffset = Math.max(-maxDragDistance, Math.min(maxDragDistance, newOffset));
    setDragOffset(newOffset);
  }, [variant, isDragging, locale]);

  const handleDragEnd = useCallback(() => {
    if (variant !== 'slider') return;
    if (!isDragging) return;
    
    // Determine if we should switch based on drag distance
    const threshold = 30; // pixels
    const shouldSwitch = (locale === 'en' && dragOffset > threshold) || 
                        (locale === 'he' && dragOffset < -threshold);
    
    setIsDragging(false);
    setDragOffset(0);
    
    // Switch after resetting state to avoid click conflicts
    if (shouldSwitch) {
      setTimeout(() => toggleLocale(), 50);
    }
  }, [variant, isDragging, dragOffset, locale, toggleLocale]);

  // Update slider position whenever locale or dragOffset changes
  useEffect(() => {
    if (variant !== 'slider') return;

    const padding = 6;
    
    if (!containerRef.current) {
      setSliderPosition(locale === 'en' ? `${padding}px` : 'calc(50% + 0px)');
      return;
    }
    
    const containerWidth = containerRef.current.offsetWidth;
    const halfWidth = containerWidth / 2;
    const basePos = locale === 'en' ? padding : halfWidth;
    
    if (isDragging) {
      const newPos = basePos + dragOffset;
      // Clamp to ensure slider stays within container bounds
      const minLeft = padding;
      const maxLeft = halfWidth;
      const clamped = Math.max(minLeft, Math.min(maxLeft, newPos));
      setSliderPosition(`${clamped}px`);
    } else {
      setSliderPosition(locale === 'en' ? `${padding}px` : `${halfWidth}px`);
    }
  }, [variant, locale, isDragging, dragOffset]);

  useEffect(() => {
    if (variant !== 'slider') return;

    const handleMouseMove = (e: MouseEvent) => handleDragMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => handleDragMove(e.touches[0].clientX);
    const handleEnd = () => handleDragEnd();

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [variant, isDragging, handleDragMove, handleDragEnd]);

  if (variant === 'slider') {
    return (
      <div 
        ref={containerRef}
        dir="ltr"
        className="relative inline-flex bg-white rounded-full p-1.5 shadow-md border border-gray-300 select-none"
      >
        {/* Sliding background indicator */}
        <div
          className={`absolute top-1.5 h-[calc(100%-12px)] rounded-full shadow-lg pointer-events-none ${
            isDragging ? '' : 'transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
          }`}
          style={{
            width: 'calc(50% - 6px)',
            left: sliderPosition,
            backgroundColor: COLORS.primaryBlue,
          }}
        />
        
        {/* EN Button Area - Full clickable area */}
        <button
          onClick={() => {
            if (!isDragging && locale !== 'en') {
              toggleLocale();
            }
          }}
          onMouseDown={(e) => handleDragStart(e.clientX, e)}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientX, e)}
          className={`relative z-10 px-8 py-2.5 text-sm font-bold rounded-full transition-all duration-300 ${
            locale === 'en' 
              ? 'text-white cursor-default' 
              : 'text-gray-700 hover:text-gray-900 cursor-pointer'
          }`}
          aria-label="Switch to English"
        >
          EN
        </button>
        
        {/* HE Button Area - Full clickable area */}
        <button
          onClick={() => {
            if (!isDragging && locale !== 'he') {
              toggleLocale();
            }
          }}
          onMouseDown={(e) => handleDragStart(e.clientX, e)}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientX, e)}
          className={`relative z-10 px-8 py-2.5 text-sm font-bold rounded-full transition-all duration-300 ${
            locale === 'he' 
              ? 'text-white cursor-default' 
              : 'text-gray-700 hover:text-gray-900 cursor-pointer'
          }`}
          aria-label="Switch to Hebrew"
        >
          עב
        </button>
      </div>
    );
  }

  // Default small button variant for footer
  return (
    <button
      onClick={toggleLocale}
      className="px-3 py-1 text-sm font-semibold rounded-md hover:bg-gray-100 transition-colors"
      aria-label={`Switch to ${locale === 'en' ? 'Hebrew' : 'English'}`}
    >
      {locale === 'en' ? 'עב' : 'EN'}
    </button>
  );
}
