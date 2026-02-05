'use client';

import { memo } from 'react';
import { MapPin, Calendar, Sparkles } from 'lucide-react';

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

const stepConfig = [
  { label: 'Profile', icon: MapPin, color: COLORS.primaryBlue, emoji: '👤', image: '/profile.png' },
  { label: 'Destination', icon: MapPin, color: COLORS.primaryDark, emoji: '📍', image: '/destination.png' },
  { label: 'Activities', icon: Sparkles, color: COLORS.warmAccent, emoji: '⚡', image: '/activities.png' },
  { label: 'When', icon: Calendar, color: COLORS.secondaryTeal, emoji: '📅', image: '/calendar.png' },
];

function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progress = ((currentStep - 1) / (totalSteps - 1)) * 100;

  // Calculate hiker position - above the trail so it doesn't cover it
  const getHikerPosition = () => {
    if (currentStep === 1) return { x: '8%', y: '45%' }; // Right of Profile, above trail
    if (currentStep === 2) return { x: '35%', y: '45%' }; // Right of Destination, above trail
    if (currentStep === 3) return { x: '62%', y: '45%' }; // Right of Activities, above trail
    return { x: '85%', y: '45%' }; // Left of When, above trail
  };
  
  const hikerPosition = getHikerPosition();


  return (
    <div className="w-full">
      {/* Treasure Map Trail */}
      <div className="relative w-full h-32 mb-2">
        {/* Static Winding Dotted Trail - Treasure Map Style */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 864 128" preserveAspectRatio="none">
          {/* Path 1: From Profile to Destination - smooth winding */}
          <path
            d="M 50,70 C 80,60 100,80 140,72 C 180,64 200,78 240,70"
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
            d="M 280,70 C 320,65 340,82 380,74 C 420,66 440,78 480,72"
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
            d="M 520,72 C 560,68 580,85 620,75 C 660,65 690,78 730,70"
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
            transform: 'translate(-50%, -50%)',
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
            { x: '5.8%', y: '15.8%' },   // Profile: 50px / 864px, 20px / 128px
            { x: '32.4%', y: '15.8%' },  // Destination: 280px / 864px, 20px / 128px
            { x: '60.2%', y: '15.8%' },  // Activities: 520px / 864px, 20px / 128px
            { x: '84.5%', y: '15.8%' },  // When: 730px / 864px, 20px / 128px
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
                className="w-11 h-11 object-contain transition-all duration-300"
                style={{
                  filter: isActive ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.25))' : 'grayscale(100%) opacity(0.4)',
                  transform: isCurrent ? 'scale(1.15)' : 'scale(1)',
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
