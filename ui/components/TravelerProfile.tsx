'use client';

import { useState, useCallback, useEffect, memo } from 'react';
import { User, Calendar, ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';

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

interface TravelerProfileProps {
  onComplete: (gender: string, age: number, packingStyle: string) => void;
  onBack: () => void;
  selectedGender?: string;
  selectedAge?: number;
  selectedPackingStyle?: string;
}

const genderOptionsBase = [
  { id: 'male', emoji: '♂' },
  { id: 'female', emoji: '♀' },
  { id: 'other', emoji: '⚥' },
];

const packingStyleOptionsBase = [
  { id: 'backpack', image: '/icons/backpack.png' },
  { id: 'trolley', image: '/icons/trolley.png' },
  { id: 'hikingpack', image: '/icons/hikingpack.png' },
  { id: 'suitcase', image: '/icons/suitcase.png' },
];

function TravelerProfile({ onComplete, onBack, selectedGender = '', selectedAge = 25, selectedPackingStyle = '' }: TravelerProfileProps) {
  const t = useTranslations('travelerProfile');
  const locale = useLocale();
  const [gender, setGender] = useState(selectedGender);
  const [age, setAge] = useState(selectedAge);
  const [packingStyle, setPackingStyle] = useState(selectedPackingStyle);

  const genderOptions = genderOptionsBase.map(opt => ({
    ...opt,
    label: t(`genderOptions.${opt.id}` as any)
  }));

  const packingStyleOptions = packingStyleOptionsBase.map(opt => ({
    ...opt,
    label: t(`packingStyleOptions.${opt.id}` as any),
    description: t(`packingStyleOptions.${opt.id}Desc` as any)
  }));

  const handleContinue = useCallback(() => {
    if (gender && age && packingStyle) {
      onComplete(gender, age, packingStyle);
    }
  }, [gender, age, packingStyle, onComplete]);

  const handleAgeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setAge(Number(e.target.value));
  }, []);

  const isValid = gender && age > 0 && packingStyle;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && isValid) {
        handleContinue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isValid, handleContinue]);

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-1 text-center">
        {t('heading')}
      </h2>
      <p className="text-sm text-gray-600 text-center mb-6">
        {t('subheading')}
      </p>

      {/* Gender Selection */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-3">
          <User className="w-4 h-4" style={{color: COLORS.primaryBlue}} />
          {t('genderLabel')}
        </label>
        <div className="grid grid-cols-3 gap-3">
          {genderOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setGender(option.id)}
              className={`p-4 rounded-xl border-2 transition-all text-center ${
                gender === option.id
                  ? 'border-transparent shadow-lg'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              style={{
                background: gender === option.id 
                  ? `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)`
                  : 'white'
              }}
            >
              <div className="text-3xl mb-2">{option.emoji}</div>
              <div className={`text-sm font-semibold ${
                gender === option.id ? 'text-white' : 'text-gray-900'
              }`}>
                {option.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Age Slider */}
      <div className="mb-6">
        <label className="flex items-center justify-between text-sm font-semibold text-gray-900 mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" style={{color: COLORS.primaryBlue}} />
            {t('ageLabel')}
          </div>
          <span className="text-2xl font-bold" style={{color: COLORS.primaryBlue}}>
            {age}
          </span>
        </label>
        <div className="relative" dir="ltr">
          <input
            type="range"
            min="1"
            max="100"
            value={age}
            onChange={handleAgeChange}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, ${COLORS.primaryBlue} 0%, ${COLORS.primaryBlue} ${age}%, #e5e7eb ${age}%, #e5e7eb 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>1</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* Packing Style Selection */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-3">
          {t('packingStyleLabel')}
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {packingStyleOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setPackingStyle(option.id)}
                className={`p-3 rounded-xl border-2 transition-all text-center ${
                  packingStyle === option.id
                    ? 'border-blue-500 shadow-lg bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src={option.image}
                    alt={option.label}
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                  <div>
                    <div className={`text-sm font-semibold ${
                      packingStyle === option.id ? 'text-blue-700' : 'text-gray-900'
                    }`}>
                      {option.label}
                    </div>
                    <div className={`text-xs ${
                      packingStyle === option.id ? 'text-blue-500' : 'text-gray-500'
                    }`}>
                      {option.description}
                    </div>
                  </div>
                </div>
              </button>
          ))}
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        disabled={!isValid}
        className="w-full py-3 px-6 font-bold rounded-xl text-base shadow-lg transform transition-all duration-200 hover:scale-[1.02] hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mb-3"
        style={{
          background: isValid ? `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)` : '#e5e7eb',
          color: isValid ? '#ffffff' : '#9ca3af'
        }}
      >
        {isValid ? t('continueButton') : t('completeProfile')}
      </button>

      {/* Back Button */}
      <button
        onClick={onBack}
        className={`w-full py-2.5 px-6 font-medium rounded-xl text-sm border-2 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 ${
          locale === 'he' ? 'flex-row-reverse' : ''
        }`}
      >
        {locale === 'he' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
        {t('backButton')}
      </button>
    </div>
  );
}

export default memo(TravelerProfile);
