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
      <div className="relative w-48 h-48 mb-8">
        {/* Globe image (static) */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src="/loading-globe.png"
            alt="Loading"
            width={192}
            height={192}
            className="object-contain"
            priority
          />
        </div>
        
        {/* Rotating airplane orbit */}
        <div className="absolute inset-0 animate-spin-slow">
          <svg viewBox="0 0 192 192" className="w-full h-full">
            {/* Dotted orbit path - circular orbit around the globe */}
            <circle
              cx="96"
              cy="96"
              r="88"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="1.5"
              strokeDasharray="4,6"
              opacity="0.4"
            />
            {/* SVG Airplane icon at the top of the orbit */}
            <g transform="translate(96, 8) scale(2)">
              {/* Airplane body */}
              <path
                d="M0,-6 L-2,-2 L-6,2 L-3,2 L-3,6 L-1,6 L-1,2 L1,2 L1,6 L3,6 L3,2 L6,2 L2,-2 Z"
                fill="#4A90E2"
                stroke="#2E5C8A"
                strokeWidth="0.5"
              />
              {/* Airplane wings */}
              <ellipse
                cx="0"
                cy="-1"
                rx="7"
                ry="2"
                fill="#5FB3A1"
                opacity="0.9"
              />
              {/* Airplane tail */}
              <path
                d="M-1.5,4 L-1.5,7 L0,6 L1.5,7 L1.5,4 Z"
                fill="#4A90E2"
              />
            </g>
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
