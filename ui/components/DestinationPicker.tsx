'use client';

import { useState, useMemo, useCallback, memo, useRef, useEffect } from 'react';
import { MapPin, X, ArrowLeft } from 'lucide-react';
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
  
  // Semantic colors
  primary: '#4A90E2',
  primaryLight: '#4A90E2',
  warning: '#FFB4A2',
};

interface DestinationPickerProps {
  onSelect: (destinations: string[]) => void;
  onBack: () => void;
  selected: string[];
}

interface Destination {
  name: string;
  emoji: string;
}

const DESTINATIONS_BY_REGION = {
  'North America': [
    { name: 'New York, USA', emoji: '🗽' },
    { name: 'Los Angeles, USA', emoji: '🌴' },
    { name: 'Chicago, USA', emoji: '🏙️' },
    { name: 'Miami, USA', emoji: '🏖️' },
    { name: 'San Francisco, USA', emoji: '🌉' },
    { name: 'Las Vegas, USA', emoji: '🎰' },
    { name: 'Seattle, USA', emoji: '☕' },
    { name: 'Boston, USA', emoji: '🎓' },
    { name: 'Washington DC, USA', emoji: '🏛️' },
    { name: 'Toronto, Canada', emoji: '🍁' },
    { name: 'Vancouver, Canada', emoji: '🏔️' },
    { name: 'Montreal, Canada', emoji: '🇨🇦' },
    { name: 'Mexico City, Mexico', emoji: '🇲🇽' },
    { name: 'Cancun, Mexico', emoji: '🏖️' },
    { name: 'Playa del Carmen, Mexico', emoji: '🌊' },
  ],
  'Europe': [
    { name: 'London, UK', emoji: '🇬🇧' },
    { name: 'Paris, France', emoji: '🗼' },
    { name: 'Rome, Italy', emoji: '🇮🇹' },
    { name: 'Barcelona, Spain', emoji: '🇪🇸' },
    { name: 'Madrid, Spain', emoji: '🇪🇸' },
    { name: 'Amsterdam, Netherlands', emoji: '🚲' },
    { name: 'Berlin, Germany', emoji: '🇩🇪' },
    { name: 'Munich, Germany', emoji: '🍺' },
    { name: 'Vienna, Austria', emoji: '🎻' },
    { name: 'Prague, Czech Republic', emoji: '🏰' },
    { name: 'Budapest, Hungary', emoji: '🇭🇺' },
    { name: 'Lisbon, Portugal', emoji: '🇵🇹' },
    { name: 'Athens, Greece', emoji: '🏛️' },
    { name: 'Santorini, Greece', emoji: '🌅' },
    { name: 'Dublin, Ireland', emoji: '🇮🇪' },
    { name: 'Edinburgh, Scotland', emoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿' },
    { name: 'Copenhagen, Denmark', emoji: '🇩🇰' },
    { name: 'Stockholm, Sweden', emoji: '🇸🇪' },
    { name: 'Oslo, Norway', emoji: '🇳🇴' },
    { name: 'Reykjavik, Iceland', emoji: '🇮🇸' },
    { name: 'Warsaw, Poland', emoji: '🇵🇱' },
    { name: 'Krakow, Poland', emoji: '🏰' },
    { name: 'Brussels, Belgium', emoji: '🇧🇪' },
    { name: 'Zurich, Switzerland', emoji: '🇨🇭' },
    { name: 'Geneva, Switzerland', emoji: '⛰️' },
    { name: 'Venice, Italy', emoji: '🚤' },
    { name: 'Florence, Italy', emoji: '🎨' },
    { name: 'Milan, Italy', emoji: '👗' },
  ],
  'Asia': [
    { name: 'Tokyo, Japan', emoji: '🇯🇵' },
    { name: 'Osaka, Japan', emoji: '🍜' },
    { name: 'Kyoto, Japan', emoji: '⛩️' },
    { name: 'Seoul, South Korea', emoji: '🇰🇷' },
    { name: 'Bangkok, Thailand', emoji: '🇹🇭' },
    { name: 'Phuket, Thailand', emoji: '🏝️' },
    { name: 'Chiang Mai, Thailand', emoji: '🏔️' },
    { name: 'Singapore', emoji: '🇸🇬' },
    { name: 'Hong Kong', emoji: '🇭🇰' },
    { name: 'Dubai, UAE', emoji: '🇦🇪' },
    { name: 'Abu Dhabi, UAE', emoji: '🕌' },
    { name: 'Bali, Indonesia', emoji: '🌺' },
    { name: 'Jakarta, Indonesia', emoji: '🇮🇩' },
    { name: 'Kuala Lumpur, Malaysia', emoji: '🇲🇾' },
    { name: 'Manila, Philippines', emoji: '🇵🇭' },
    { name: 'Hanoi, Vietnam', emoji: '🇻🇳' },
    { name: 'Ho Chi Minh City, Vietnam', emoji: '🏙️' },
    { name: 'Beijing, China', emoji: '🇨🇳' },
    { name: 'Shanghai, China', emoji: '🏙️' },
    { name: 'Mumbai, India', emoji: '🇮🇳' },
    { name: 'Delhi, India', emoji: '🕌' },
    { name: 'Jaipur, India', emoji: '🏰' },
    { name: 'Istanbul, Turkey', emoji: '🇹🇷' },
    { name: 'Tel Aviv, Israel', emoji: '🇮🇱' },
    { name: 'Jerusalem, Israel', emoji: '🕍' },
  ],
  'Oceania': [
    { name: 'Sydney, Australia', emoji: '🦘' },
    { name: 'Melbourne, Australia', emoji: '🇦🇺' },
    { name: 'Brisbane, Australia', emoji: '☀️' },
    { name: 'Perth, Australia', emoji: '🏖️' },
    { name: 'Gold Coast, Australia', emoji: '🏄' },
    { name: 'Auckland, New Zealand', emoji: '🇳🇿' },
    { name: 'Wellington, New Zealand', emoji: '🌊' },
    { name: 'Queenstown, New Zealand', emoji: '⛰️' },
    { name: 'Fiji', emoji: '🏝️' },
  ],
  'South America': [
    { name: 'Rio de Janeiro, Brazil', emoji: '🇧🇷' },
    { name: 'São Paulo, Brazil', emoji: '🏙️' },
    { name: 'Buenos Aires, Argentina', emoji: '🇦🇷' },
    { name: 'Lima, Peru', emoji: '🇵🇪' },
    { name: 'Cusco, Peru', emoji: '⛰️' },
    { name: 'Santiago, Chile', emoji: '🇨🇱' },
    { name: 'Bogotá, Colombia', emoji: '🇨🇴' },
    { name: 'Cartagena, Colombia', emoji: '🏖️' },
    { name: 'Quito, Ecuador', emoji: '🇪🇨' },
    { name: 'Montevideo, Uruguay', emoji: '🇺🇾' },
  ],
  'Africa': [
    { name: 'Cape Town, South Africa', emoji: '🇿🇦' },
    { name: 'Johannesburg, South Africa', emoji: '🏙️' },
    { name: 'Marrakech, Morocco', emoji: '🇲🇦' },
    { name: 'Cairo, Egypt', emoji: '🇪🇬' },
    { name: 'Nairobi, Kenya', emoji: '🇰🇪' },
    { name: 'Lagos, Nigeria', emoji: '🇳🇬' },
    { name: 'Casablanca, Morocco', emoji: '🕌' },
    { name: 'Tunis, Tunisia', emoji: '🇹🇳' },
    { name: 'Zanzibar, Tanzania', emoji: '🏝️' },
  ],
  'Middle East': [
    { name: 'Dubai, UAE', emoji: '🇦🇪' },
    { name: 'Abu Dhabi, UAE', emoji: '🕌' },
    { name: 'Doha, Qatar', emoji: '🇶🇦' },
    { name: 'Riyadh, Saudi Arabia', emoji: '🇸🇦' },
    { name: 'Muscat, Oman', emoji: '🇴🇲' },
    { name: 'Beirut, Lebanon', emoji: '🇱🇧' },
    { name: 'Amman, Jordan', emoji: '🇯🇴' },
  ],
  'Central America & Caribbean': [
    { name: 'San José, Costa Rica', emoji: '🇨🇷' },
    { name: 'Panama City, Panama', emoji: '🇵🇦' },
    { name: 'Havana, Cuba', emoji: '🇨🇺' },
    { name: 'Kingston, Jamaica', emoji: '🇯🇲' },
    { name: 'Nassau, Bahamas', emoji: '🇧🇸' },
    { name: 'Punta Cana, Dominican Republic', emoji: '🇩🇴' },
    { name: 'Barbados', emoji: '🇧🇧' },
    { name: 'Aruba', emoji: '🏝️' },
  ],
};


function DestinationPicker({ onSelect, onBack, selected }: DestinationPickerProps) {
  const t = useTranslations('destinationPicker');
  const [inputValue, setInputValue] = useState('');
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>(selected);
  const [showDropdown, setShowDropdown] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const allDestinations = useMemo(() => 
    Object.values(DESTINATIONS_BY_REGION).flat(), 
    []
  );
  
  const filteredDestinations = useMemo(() => {
    if (!inputValue.trim()) return [];
    const lowerSearch = inputValue.toLowerCase();
    return allDestinations
      .filter((dest) => 
        dest.name.toLowerCase().includes(lowerSearch) && 
        !selectedDestinations.includes(dest.name)
      )
      .slice(0, 8); // Limit to 8 results
  }, [inputValue, allDestinations, selectedDestinations]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = useCallback((destinationName: string) => {
    setSelectedDestinations(prev => [...prev, destinationName]);
    setInputValue('');
    setShowDropdown(false);
    setFocusedIndex(-1);
    inputRef.current?.focus();
  }, []);

  const handleRemove = useCallback((destination: string) => {
    setSelectedDestinations(prev => prev.filter(d => d !== destination));
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setShowDropdown(value.trim().length > 0);
    setFocusedIndex(-1);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => 
        prev < filteredDestinations.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex >= 0 && filteredDestinations[focusedIndex]) {
        handleSelect(filteredDestinations[focusedIndex].name);
      } else if (inputValue.trim() && filteredDestinations.length === 0) {
        // Allow custom destination if no matches
        handleSelect(inputValue.trim());
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setFocusedIndex(-1);
    }
  }, [focusedIndex, filteredDestinations, inputValue, handleSelect]);

  const handleContinue = useCallback(() => {
    if (selectedDestinations.length > 0) {
      onSelect(selectedDestinations);
    }
  }, [selectedDestinations, onSelect]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && selectedDestinations.length > 0 && !showDropdown) {
        handleContinue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDestinations.length, showDropdown, handleContinue]);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {t('heading')}
        </h2>
        <p className="text-sm text-gray-600">
          {t('subheading')}
        </p>
      </div>

      {/* Search Input with Dropdown */}
      <div className="relative mb-6">
        <div className="relative">
          <MapPin 
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" 
            style={{color: COLORS.primary}} 
          />
          <input
            ref={inputRef}
            type="text"
            placeholder={t('placeholder')}
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => inputValue.trim() && setShowDropdown(true)}
            className="w-full pl-12 pr-4 py-4 text-base border-2 rounded-xl focus:ring-2 focus:outline-none transition-all shadow-sm"
            style={{
              borderColor: showDropdown ? COLORS.primary : '#d1d5db',
              '--tw-ring-color': COLORS.primary
            } as React.CSSProperties}
          />
        </div>

        {/* Dropdown */}
        {showDropdown && filteredDestinations.length > 0 && (
          <div 
            ref={dropdownRef}
            className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-2xl border-2 overflow-hidden"
            style={{borderColor: COLORS.primary}}
          >
            {filteredDestinations.map((dest, index) => (
              <button
                key={dest.name}
                onClick={() => handleSelect(dest.name)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-start border-b last:border-b-0"
                style={{
                  backgroundColor: index === focusedIndex ? `${COLORS.primaryBlue}20` : 'transparent',
                }}
              >
                <span className="text-2xl">{dest.emoji}</span>
                <span className="text-sm font-medium text-gray-900">{dest.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* No results message */}
        {showDropdown && inputValue.trim() && filteredDestinations.length === 0 && (
          <div 
            ref={dropdownRef}
            className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-2xl border-2 p-4"
            style={{borderColor: COLORS.primary}}
          >
            <p className="text-sm text-gray-600 text-center">
              {t('noMatches', { value: inputValue })}
            </p>
          </div>
        )}
      </div>

      {/* Selected Destinations as Chips */}
      {selectedDestinations.length > 0 && (
        <div className="mb-6">
          <p className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
            {t('selectedDestinations', { count: selectedDestinations.length })}
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedDestinations.map((dest) => (
              <div
                key={dest}
                className="inline-flex items-center gap-2 pl-4 pr-3 py-2 rounded-full text-sm font-medium shadow-sm"
                style={{
                  backgroundColor: `${COLORS.primaryBlue}30`,
                  border: `2px solid ${COLORS.primaryBlue}`,
                }}
              >
                <span className="text-gray-900">{dest}</span>
                <button
                  onClick={() => handleRemove(dest)}
                  className="p-0.5 rounded-full hover:bg-white/50 transition-colors"
                >
                  <X className="w-4 h-4" style={{color: COLORS.primaryBlue}} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Continue Button */}
      {selectedDestinations.length > 0 && (
        <button
          onClick={handleContinue}
          className="w-full py-4 text-white font-bold rounded-xl text-base shadow-lg transform transition-all duration-200 hover:scale-[1.02] hover:shadow-xl active:scale-95 mb-3"
          style={{background: `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)`}}
        >
          {t('continueButton')}
        </button>
      )}

      {/* Back Button */}
      <button
        onClick={onBack}
        className="w-full py-2.5 px-6 font-medium rounded-xl text-sm border-2 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('backButton')}
      </button>
    </div>
  );
}

export default memo(DestinationPicker);
