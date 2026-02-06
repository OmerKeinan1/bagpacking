'use client';

import { memo, useRef, useEffect, useState } from 'react';
import { MapPin, Calendar, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';

// Unified travel app color palette
const COLORS = {
  // Primary (60%)
  primaryBlue: '#4A90E2',
  primaryDark: '#2E5C8A',
  
  // Secondary (30%)
  secondaryTeal: '#5FB3A1',
  softGray: '#F5F7FA',
  textDark: '#2C3E50',
  
  // Accent (10%)
  warmAccent: '#FFB4A2',
};

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

const stepConfigBase = [
  { key: 'profile', icon: MapPin, color: COLORS.primaryBlue, emoji: '👤', image: '/profile.png' },
  { key: 'destination', icon: MapPin, color: COLORS.primaryDark, emoji: '📍', image: '/destination.png' },
  { key: 'activities', icon: Sparkles, color: COLORS.warmAccent, emoji: '⚡', image: '/activities.png' },
  { key: 'when', icon: Calendar, color: COLORS.secondaryTeal, emoji: '📅', image: '/calendar.png' },
];

function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const t = useTranslations('progressBar.steps');
  const progress = ((currentStep - 1) / (totalSteps - 1)) * 100;
  const prevStepRef = useRef(currentStep);
  const [facingLeft, setFacingLeft] = useState(false);

  const stepConfig = stepConfigBase.map(step => ({
    ...step,
    label: t(step.key as any)
  }));

  useEffect(() => {
    if (currentStep < prevStepRef.current) {
      setFacingLeft(true);
    } else if (currentStep > prevStepRef.current) {
      setFacingLeft(false);
    }
    prevStepRef.current = currentStep;
  }, [currentStep]);

  // Calculate hiker position - to the left of current step icon
  const getHikerPosition = () => {
    if (currentStep === 1) return { x: '0%', y: '45%' };
    if (currentStep === 2) return { x: '27%', y: '45%' };
    if (currentStep === 3) return { x: '57%', y: '45%' };
    return { x: '83%', y: '45%' };
  };
  
  const hikerPosition = getHikerPosition();


  return (
    <div className="w-full overflow-visible">
      {/* Treasure Map Trail */}
      <div className="relative w-full h-32 mb-1 overflow-visible">
        {/* Static Winding Dotted Trail - Treasure Map Style */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 864 128" preserveAspectRatio="none">
          {/* Path 1: From Profile to Destination - smooth winding */}
          <path
            d="M 43,70 C 100,60 160,80 210,72 C 250,66 270,78 302,70"
            stroke="#000000"
            strokeWidth="2"
            strokeDasharray="2,4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          {/* Path 2: From Destination to Activities - smooth winding */}
          <path
            d="M 302,70 C 350,65 390,82 430,74 C 480,66 520,78 562,72"
            stroke="#000000"
            strokeWidth="2"
            strokeDasharray="2,4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          {/* Path 3: From Activities to When - smooth winding */}
          <path
            d="M 562,72 C 610,68 650,85 690,75 C 730,65 755,78 778,70"
            stroke="#000000"
            strokeWidth="2"
            strokeDasharray="2,4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>
        
        {/* Hiker - Positioned to the right of current step */}
        <div 
          className="absolute transition-all duration-1000 ease-in-out z-20"
          style={{
            left: hikerPosition.x,
            top: hikerPosition.y,
            transform: `translate(-50%, -50%) scaleX(${facingLeft ? -1 : 1})`,
          }}
        >
          <img 
            src="/hiker.png" 
            alt="Traveler" 
            className="w-12 h-12 object-contain"
            style={{
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.3))',
            }}
          />
        </div>
        
        {/* Step Icons */}
        {stepConfig.map((step, index) => {
          const isActive = currentStep >= index + 1;
          const isCurrent = currentStep === index + 1;
          
          // Positions matching actual pixel positions for 4 steps
          const positions = [
            { x: '5%', y: '15.8%' },     // Profile: aligned to left edge
            { x: '35%', y: '15.8%' },    // Destination: evenly spaced
            { x: '65%', y: '15.8%' },    // Activities: evenly spaced
            { x: '90%', y: '15.8%' },    // When: aligned to right edge
          ];
          const pos = positions[index];
          
          return (
            <div 
              key={step.label}
              className="absolute transition-all duration-300 z-10"
              style={{
                left: pos.x,
                top: pos.y,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {/* Step Icon */}
              <img 
                src={step.image} 
                alt={step.label}
                className="w-16 h-16 object-contain transition-all duration-300"
                style={{
                  filter: isActive ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.25))' : 'grayscale(100%) opacity(0.4)',
                  transform: isCurrent ? 'scale(1.3)' : 'scale(1)',
                }}
              />
              
              {/* Step Label */}
              <div className="absolute top-full mt-1.5 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                <span 
                  className="text-xs font-bold px-2 py-0.5 rounded-full shadow-sm"
                  style={{
                    color: isActive ? '#ffffff' : '#6b7280',
                    backgroundColor: isActive ? step.color : '#f3f4f6',
                  }}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default memo(ProgressBar);
