'use client';

import { useState, useCallback, useMemo, useEffect, memo } from 'react';
import { 
  Waves, 
  Mountain, 
  Briefcase, 
  Camera, 
  UtensilsCrossed, 
  ShoppingBag,
  Music,
  Snowflake,
  Activity,
  Sparkles,
  Dumbbell,
  TreePine,
  CornerDownLeft,
  ArrowLeft,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';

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

interface ActivityChipsProps {
  onComplete: (activities: string[], customNotes: string) => void;
  onBack: () => void;
  selectedActivities: string[];
  customNotes: string;
}

interface ActivityOption {
  id: string;
  icon: LucideIcon;
  background: string;
  label?: string;  // Added by useMemo from translations
}

const activitiesBase: ActivityOption[] = [
  { id: 'skiing', icon: Snowflake, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'beach', icon: Waves, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { id: 'hiking', icon: Mountain, background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { id: 'business', icon: Briefcase, background: 'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)' },
  { id: 'sightseeing', icon: Camera, background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { id: 'dining', icon: UtensilsCrossed, background: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)' },
  { id: 'shopping', icon: ShoppingBag, background: 'linear-gradient(135deg, #ee9ca7 0%, #ffdde1 100%)' },
  { id: 'nightlife', icon: Music, background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' },
  { id: 'adventure', icon: Activity, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { id: 'wellness', icon: Sparkles, background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' },
  { id: 'camping', icon: TreePine, background: 'linear-gradient(135deg, #96fbc4 0%, #f9f586 100%)' },
  { id: 'fitness', icon: Dumbbell, background: 'linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)' },
];

// Memoized activity card component
const ActivityCard = memo(({ 
  activity, 
  label,
  isSelected, 
  onToggle 
}: { 
  activity: ActivityOption;
  label: string;
  isSelected: boolean; 
  onToggle: (id: string) => void;
}) => {
  const Icon = activity.icon;
  
  return (
      <button
        onClick={() => onToggle(activity.id)}
        className="group relative rounded-xl border-2 transition-all duration-200 transform hover:scale-105 hover:-translate-y-1 overflow-hidden"
        style={{
          borderColor: isSelected ? COLORS.primaryBlue : 'transparent',
          boxShadow: isSelected ? `0 4px 14px ${COLORS.primaryBlue}40` : '0 2px 8px rgba(0,0,0,0.1)',
          height: '120px',
        }}
      >
        {/* Background Image/Gradient */}
        <div 
          className="absolute inset-0 transition-all duration-200"
          style={{
            background: activity.background,
            opacity: isSelected ? 0.9 : 0.7,
          }}
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        
        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-center text-center p-3">
          <Icon className="w-8 h-8 text-white mb-2 drop-shadow-lg" />
          <span className="font-bold text-xs text-white drop-shadow-md leading-tight">
            {label}
          </span>
        </div>
        
        {isSelected && (
          <div 
            className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center shadow-lg"
            style={{backgroundColor: COLORS.primaryBlue}}
          >
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </button>
  );
});
ActivityCard.displayName = 'ActivityCard';

function ActivityChips({
  onComplete,
  onBack,
  selectedActivities: initialActivities,
  customNotes: initialNotes,
}: ActivityChipsProps) {
  const t = useTranslations('activityChips');
  const locale = useLocale();
  const [selected, setSelected] = useState<string[]>(initialActivities);
  const [notes, setNotes] = useState(initialNotes);

  const activities = useMemo(() => 
    activitiesBase.map(act => ({
      ...act,
      label: t(`activities.${act.id}` as any)
    })),
    [t]
  );

  const toggleActivity = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }, []);

  const handleContinue = useCallback(() => {
    onComplete(selected, notes);
  }, [selected, notes, onComplete]);

  const handleNotesChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  }, []);

  const handleNotesKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleContinue();
    }
  }, [handleContinue]);

  const selectedCount = useMemo(() => selected.length, [selected.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target instanceof HTMLTextAreaElement)) {
        handleContinue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleContinue]);

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-2xl font-bold text-gray-900 mb-1 text-center">
        {t('heading')}
      </h2>
      <p className="text-sm text-gray-600 text-center mb-4">
        {t('subheading')}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mb-4">
        {activities.map((activity) => {
          const Icon = activity.icon;
          const isSelected = selected.includes(activity.id);

          return (
            <button
              key={activity.id}
              onClick={() => toggleActivity(activity.id)}
              className={`group relative p-4 rounded-lg border transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-gray-200 bg-white hover:border-indigo-300'
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <div className={`mb-2 p-2 rounded-lg transition-colors ${
                  isSelected ? 'bg-white' : 'bg-gray-50'
                }`}>
                  <Icon className={`w-7 h-7 ${isSelected ? 'text-indigo-600' : 'text-gray-600'}`} />
                </div>
                <span className={`font-medium text-sm ${isSelected ? 'text-gray-900' : 'text-gray-700'}`}>
                  {activity.label || activity.id}
                </span>
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Additional Notes */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-900 mb-1.5">
          {t('optionalLabel')}
        </label>
        <div className="relative">
          <textarea
            value={notes}
            onChange={handleNotesChange}
            onKeyDown={handleNotesKeyDown}
            placeholder={t('optionalPlaceholder')}
            className="w-full px-3 py-2 pr-10 text-sm bg-white rounded-lg border-2 border-gray-200 focus:ring-2 focus:outline-none resize-none transition-all"
            style={{'--tw-ring-color': COLORS.primaryBlue} as React.CSSProperties}
            onFocus={(e) => e.currentTarget.style.borderColor = COLORS.primaryBlue}
            onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
            rows={2}
          />
          <div className="absolute bottom-2 right-2 flex items-center gap-1 text-xs text-gray-400">
            <CornerDownLeft className="w-3 h-3" />
            <span>to continue</span>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="mt-auto">
          <button
            onClick={handleContinue}
            className="w-full py-3 text-white font-bold rounded-lg text-base shadow-lg transform transition-all duration-200 hover:scale-105 hover:shadow-xl active:scale-95 mb-2"
            style={{background: `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)`}}
          >
            {t('continueButton')}
          </button>
        <p className="text-center text-xs text-gray-500 mb-3">
          {t('skipButton')}
        </p>
        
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
    </div>
  );
}

export default memo(ActivityChips);
