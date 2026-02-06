'use client';

import { useState } from 'react';
import { useRouter } from '@/i18n/routing';
import { AlertCircle } from 'lucide-react';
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
import TravelerProfile from '@/components/TravelerProfile';
import DestinationPicker from '@/components/DestinationPicker';
import DateRangePicker from '@/components/DateRangePicker';
import ActivityChips from '@/components/ActivityChips';
import ProgressBar from '@/components/ProgressBar';
import LoadingAnimation from '@/components/LoadingAnimation';

export interface TripData {
  gender: string;
  age: number;
  packingStyle: string;
  destination: string[];
  startDate: string;
  endDate: string;
  activities: string[];
  customNotes: string;
}

export default function WizardPage() {
  const t = useTranslations('wizard');
  const locale = useLocale();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [tripData, setTripData] = useState<TripData>({
    gender: '',
    age: 25,
    packingStyle: '',
    destination: [],
    startDate: '',
    endDate: '',
    activities: [],
    customNotes: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = 4;

  const handleProfileComplete = (gender: string, age: number, packingStyle: string) => {
    setTripData((prev) => ({ ...prev, gender, age, packingStyle }));
    setStep(2);
  };

  const handleDestinationSelect = (destinations: string[]) => {
    setTripData((prev) => ({ ...prev, destination: destinations }));
    setStep(3);
  };

  const handleActivitiesComplete = (activities: string[], customNotes: string) => {
    setTripData((prev) => ({ ...prev, activities, customNotes }));
    setStep(4);
  };

  const handleDurationSelect = (startDate: string, endDate: string) => {
    setTripData((prev) => ({ ...prev, startDate, endDate }));
    generateList({ ...tripData, startDate, endDate });
  };

  const generateList = async (data: TripData, retryCount = 0) => {
    const maxRetries = 2;
    setIsLoading(true);
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, locale }),
      });

      if (!response.ok) {
        // Parse server error response
        let errorMessage = t('errorMessage');
        let shouldRetry = false;
        
        try {
          const errorData = await response.json();
          console.error('Server error:', errorData);
          
          // Handle specific error types
          if (response.status === 429) {
            errorMessage = 'Rate limit exceeded. Please wait a moment and try again.';
          } else if (response.status >= 500) {
            errorMessage = `Server error (${response.status}). ${retryCount < maxRetries ? 'Retrying...' : 'Please try again later.'}`;
            shouldRetry = retryCount < maxRetries;
          } else if (response.status === 400) {
            errorMessage = errorData.message || 'Invalid request. Please check your trip details.';
          } else {
            errorMessage = errorData.message || errorMessage;
          }
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError);
          // If server error (5xx) and we haven't exhausted retries
          if (response.status >= 500 && retryCount < maxRetries) {
            shouldRetry = true;
            errorMessage = `Server error (${response.status}). Retrying... (Attempt ${retryCount + 1}/${maxRetries})`;
          }
        }
        
        // Retry for transient errors
        if (shouldRetry) {
          console.log(`Retrying request (attempt ${retryCount + 1}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1))); // Exponential backoff
          return generateList(data, retryCount + 1);
        }
        
        throw new Error(errorMessage);
      }

      const packingList = await response.json();
      
      // Store in sessionStorage and navigate to list page
      sessionStorage.setItem('packingList', JSON.stringify(packingList));
      sessionStorage.setItem('tripData', JSON.stringify(data));
      router.push('/list');
    } catch (error) {
      console.error('Error generating list:', error);
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        if (retryCount < maxRetries) {
          console.log(`Network error, retrying... (attempt ${retryCount + 1}/${maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return generateList(data, retryCount + 1);
        }
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(error instanceof Error ? error.message : t('errorMessage'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else router.push('/');
  };

  if (isLoading) {
    return <LoadingAnimation />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md bg-white rounded-xl shadow-lg p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-gray-900 font-semibold mb-4">{error}</p>
          <button 
            onClick={() => setError(null)} 
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('tryAgainButton')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="max-w-4xl w-full mx-auto px-4 py-3 flex-shrink-0 overflow-visible">
        <ProgressBar currentStep={step} totalSteps={totalSteps} />
      </div>

      {/* Content - scrollable area */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm p-6 border border-gray-200">
          {step === 1 && (
            <TravelerProfile
              onComplete={handleProfileComplete}
              onBack={goBack}
              selectedGender={tripData.gender}
              selectedAge={tripData.age}
              selectedPackingStyle={tripData.packingStyle}
            />
          )}
          {step === 2 && (
            <DestinationPicker
              onSelect={handleDestinationSelect}
              onBack={goBack}
              selected={tripData.destination}
            />
          )}
          {step === 3 && (
            <ActivityChips
              onComplete={handleActivitiesComplete}
              onBack={goBack}
              selectedActivities={tripData.activities}
              customNotes={tripData.customNotes}
            />
          )}
          {step === 4 && (
            <DateRangePicker
              onSelect={handleDurationSelect}
              onBack={goBack}
              startDate={tripData.startDate}
              endDate={tripData.endDate}
            />
          )}
        </div>
      </div>
    </div>
  );
}
