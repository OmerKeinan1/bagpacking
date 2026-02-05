'use client';

import { useRouter } from 'next/navigation';
import { Zap, ClipboardCheck, Sun } from 'lucide-react';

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

export default function Home() {
  const router = useRouter();

  return (
    <div 
      className="h-screen overflow-hidden"
      style={{background: `linear-gradient(135deg, #ffffff 0%, ${COLORS.primaryBlue}30 30%, ${COLORS.warmAccent}20 70%, ${COLORS.secondaryTeal}15 100%)`}}
    >
      <div className="h-screen flex flex-col items-center justify-center px-6">
        <main className="flex flex-col items-center text-center max-w-md w-full animate-fadeIn">
          {/* Logo */}
          <div className="mb-2">
            <img 
              src="/icons/icon.svg" 
              alt="Pack Pals" 
              className="w-56 h-56 mx-auto"
            />
          </div>

          {/* App Name with gradient */}
          <h1 
            className="text-5xl font-extrabold mb-4 bg-clip-text text-transparent"
            style={{backgroundImage: `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)`}}
          >
            Pack Pals
          </h1>

          {/* Main Question */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Where are we flying to today?
          </h2>
          <p className="text-lg text-gray-600 mb-10">
            Let&apos;s create the perfect packing list for your trip
          </p>

          {/* CTA Button - Vibrant with hover effect */}
          <button
            onClick={() => router.push('/wizard')}
            className="w-full py-4 px-8 text-white font-bold rounded-xl text-lg shadow-2xl transform transition-all duration-200 hover:scale-105 hover:shadow-2xl active:scale-95"
            style={{background: `linear-gradient(135deg, ${COLORS.secondaryTeal}cc 0%, ${COLORS.secondaryTeal}cc 100%)`}}
          >
            Start Packing
          </button>

          {/* Features with vibrant colors */}
          <div className="mt-16 grid grid-cols-3 gap-6 text-center w-full">
            <div className="flex flex-col items-center group">
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-3 shadow-md transform transition-all duration-200 group-hover:scale-110 group-hover:-translate-y-1"
                style={{backgroundColor: `${COLORS.primaryBlue}cc`}}
              >
                <Zap className="h-7 w-7 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700">Smart Lists</span>
            </div>
            <div className="flex flex-col items-center group">
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-3 shadow-md transform transition-all duration-200 group-hover:scale-110 group-hover:-translate-y-1"
                style={{backgroundColor: `${COLORS.secondaryTeal}cc`}}
              >
                <ClipboardCheck className="h-7 w-7 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700">Easy Checklist</span>
            </div>
            <div className="flex flex-col items-center group">
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-3 shadow-md transform transition-all duration-200 group-hover:scale-110 group-hover:-translate-y-1"
                style={{backgroundColor: `${COLORS.secondaryTeal}cc`}}
              >
                <Sun className="h-7 w-7 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-700">Weather Ready</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
