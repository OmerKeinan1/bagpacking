'use client';

import { memo, useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

const COLORS = {
  primaryBlue: '#4A90E2',
  secondaryTeal: '#5FB3A1',
  warmAccent: '#FFB4A2',
};

function LoadingAnimation() {
  const t = useTranslations('loading');
  const [messageIndex, setMessageIndex] = useState(0);

  const loadingMessages = useMemo(() => [
    t('messages.weather'),
    t('messages.packing'),
    t('messages.adding'),
    t('messages.organizing'),
    t('messages.ready'),
  ], [t]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [loadingMessages.length]);

  return (
    <div className="h-screen overflow-hidden bg-gray-50 flex flex-col items-center justify-center px-6">
      {/* Globe with rotating plane animation */}
      <div className="relative w-40 h-40 mb-8">
        {/* Globe image */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src="/loading-globe.png"
            alt="Loading"
            width={160}
            height={160}
            className="object-contain opacity-90"
            priority
          />
        </div>
        
        {/* Rotating plane path */}
        <div className="absolute inset-0 animate-spin-slow">
          <svg viewBox="0 0 160 160" className="w-full h-full">
            {/* Dotted orbit path */}
            <ellipse
              cx="80"
              cy="80"
              rx="75"
              ry="30"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="1.5"
              strokeDasharray="4,4"
              opacity="0.5"
            />
            {/* Plane emoji on the path */}
            <text x="155" y="85" fontSize="20" className="animate-none">
              ✈️
            </text>
          </svg>
        </div>
      </div>

      {/* Loading text */}
      <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">
        {t('heading')}
      </h2>
      
      {/* Animated loading message */}
      <p 
        className="text-base text-gray-600 text-center transition-opacity duration-500 min-h-[1.5rem]"
        key={messageIndex}
      >
        {loadingMessages[messageIndex]}
      </p>

      {/* Progress dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full animate-bounce"
            style={{
              backgroundColor: i === 0 ? COLORS.primaryBlue : i === 1 ? COLORS.secondaryTeal : COLORS.warmAccent,
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default memo(LoadingAnimation);
