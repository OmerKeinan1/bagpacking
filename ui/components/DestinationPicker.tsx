'use client';

import { useState, useMemo, useCallback, memo, useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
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
  he: string;
  emoji: string;
}

const DESTINATIONS_BY_REGION = {
  'North America': [
    { name: 'New York, USA', he: 'ניו יורק, ארה"ב', emoji: '🗽' },
    { name: 'Los Angeles, USA', he: 'לוס אנג\'לס, ארה"ב', emoji: '🌴' },
    { name: 'Chicago, USA', he: 'שיקגו, ארה"ב', emoji: '🏙️' },
    { name: 'Miami, USA', he: 'מיאמי, ארה"ב', emoji: '🏖️' },
    { name: 'San Francisco, USA', he: 'סן פרנסיסקו, ארה"ב', emoji: '🌉' },
    { name: 'Las Vegas, USA', he: 'לאס וגאס, ארה"ב', emoji: '🎰' },
    { name: 'Seattle, USA', he: 'סיאטל, ארה"ב', emoji: '☕' },
    { name: 'Boston, USA', he: 'בוסטון, ארה"ב', emoji: '🎓' },
    { name: 'Washington DC, USA', he: 'וושינגטון די.סי, ארה"ב', emoji: '🏛️' },
    { name: 'Toronto, Canada', he: 'טורונטו, קנדה', emoji: '🍁' },
    { name: 'Vancouver, Canada', he: 'ונקובר, קנדה', emoji: '🏔️' },
    { name: 'Montreal, Canada', he: 'מונטריאול, קנדה', emoji: '🇨🇦' },
    { name: 'Mexico City, Mexico', he: 'מקסיקו סיטי, מקסיקו', emoji: '🇲🇽' },
    { name: 'Cancun, Mexico', he: 'קנקון, מקסיקו', emoji: '🏖️' },
    { name: 'Playa del Carmen, Mexico', he: 'פלאיה דל כרמן, מקסיקו', emoji: '🌊' },
  ],
  'Europe': [
    { name: 'London, UK', he: 'לונדון, בריטניה', emoji: '🇬🇧' },
    { name: 'Paris, France', he: 'פריז, צרפת', emoji: '🗼' },
    { name: 'Rome, Italy', he: 'רומא, איטליה', emoji: '🇮🇹' },
    { name: 'Barcelona, Spain', he: 'ברצלונה, ספרד', emoji: '🇪🇸' },
    { name: 'Madrid, Spain', he: 'מדריד, ספרד', emoji: '🇪🇸' },
    { name: 'Amsterdam, Netherlands', he: 'אמסטרדם, הולנד', emoji: '🚲' },
    { name: 'Berlin, Germany', he: 'ברלין, גרמניה', emoji: '🇩🇪' },
    { name: 'Munich, Germany', he: 'מינכן, גרמניה', emoji: '🍺' },
    { name: 'Vienna, Austria', he: 'וינה, אוסטריה', emoji: '🎻' },
    { name: 'Prague, Czech Republic', he: 'פראג, צ\'כיה', emoji: '🏰' },
    { name: 'Budapest, Hungary', he: 'בודפשט, הונגריה', emoji: '🇭🇺' },
    { name: 'Lisbon, Portugal', he: 'ליסבון, פורטוגל', emoji: '🇵🇹' },
    { name: 'Athens, Greece', he: 'אתונה, יוון', emoji: '🏛️' },
    { name: 'Santorini, Greece', he: 'סנטוריני, יוון', emoji: '🌅' },
    { name: 'Dublin, Ireland', he: 'דבלין, אירלנד', emoji: '🇮🇪' },
    { name: 'Edinburgh, Scotland', he: 'אדינבורו, סקוטלנד', emoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿' },
    { name: 'Copenhagen, Denmark', he: 'קופנהגן, דנמרק', emoji: '🇩🇰' },
    { name: 'Stockholm, Sweden', he: 'שטוקהולם, שוודיה', emoji: '🇸🇪' },
    { name: 'Oslo, Norway', he: 'אוסלו, נורבגיה', emoji: '🇳🇴' },
    { name: 'Reykjavik, Iceland', he: 'רייקיאוויק, איסלנד', emoji: '🇮🇸' },
    { name: 'Warsaw, Poland', he: 'ורשה, פולין', emoji: '🇵🇱' },
    { name: 'Krakow, Poland', he: 'קרקוב, פולין', emoji: '🏰' },
    { name: 'Brussels, Belgium', he: 'בריסל, בלגיה', emoji: '🇧🇪' },
    { name: 'Zurich, Switzerland', he: 'ציריך, שוויץ', emoji: '🇨🇭' },
    { name: 'Geneva, Switzerland', he: 'ג\'נבה, שוויץ', emoji: '⛰️' },
    { name: 'Venice, Italy', he: 'ונציה, איטליה', emoji: '🚤' },
    { name: 'Florence, Italy', he: 'פירנצה, איטליה', emoji: '🎨' },
    { name: 'Milan, Italy', he: 'מילאנו, איטליה', emoji: '👗' },
    { name: 'Bratislava, Slovakia', he: 'ברטיסלבה, סלובקיה', emoji: '🇸🇰' },
    { name: 'Ljubljana, Slovenia', he: 'לובליאנה, סלובניה', emoji: '🇸🇮' },
    { name: 'Zagreb, Croatia', he: 'זאגרב, קרואטיה', emoji: '🇭🇷' },
    { name: 'Dubrovnik, Croatia', he: 'דוברובניק, קרואטיה', emoji: '🏰' },
    { name: 'Split, Croatia', he: 'ספליט, קרואטיה', emoji: '⛵' },
    { name: 'Bucharest, Romania', he: 'בוקרשט, רומניה', emoji: '🇷🇴' },
    { name: 'Sofia, Bulgaria', he: 'סופיה, בולגריה', emoji: '🇧🇬' },
    { name: 'Helsinki, Finland', he: 'הלסינקי, פינלנד', emoji: '🇫🇮' },
    { name: 'Tallinn, Estonia', he: 'טאלין, אסטוניה', emoji: '🇪🇪' },
    { name: 'Riga, Latvia', he: 'ריגה, לטביה', emoji: '🇱🇻' },
    { name: 'Vilnius, Lithuania', he: 'וילנה, ליטא', emoji: '🇱🇹' },
    { name: 'Belgrade, Serbia', he: 'בלגרד, סרביה', emoji: '🇷🇸' },
    { name: 'Podgorica, Montenegro', he: 'פודגוריצה, מונטנגרו', emoji: '🇲🇪' },
    { name: 'Tirana, Albania', he: 'טירנה, אלבניה', emoji: '🇦🇱' },
    { name: 'Skopje, North Macedonia', he: 'סקופיה, מקדוניה הצפונית', emoji: '🇲🇰' },
    { name: 'Nicosia, Cyprus', he: 'ניקוסיה, קפריסין', emoji: '🇨🇾' },
    { name: 'Limassol, Cyprus', he: 'לימסול, קפריסין', emoji: '🏖️' },
    { name: 'Paphos, Cyprus', he: 'פאפוס, קפריסין', emoji: '🏛️' },
    { name: 'Larnaca, Cyprus', he: 'לרנקה, קפריסין', emoji: '🌴' },
    { name: 'Ayia Napa, Cyprus', he: 'איה נאפה, קפריסין', emoji: '🎉' },
    { name: 'Malta', he: 'מלטה', emoji: '🇲🇹' },
    { name: 'Luxembourg', he: 'לוקסמבורג', emoji: '🇱🇺' },
    { name: 'Monaco', he: 'מונקו', emoji: '🇲🇨' },
  ],
  'Asia': [
    { name: 'Tokyo, Japan', he: 'טוקיו, יפן', emoji: '🇯🇵' },
    { name: 'Osaka, Japan', he: 'אוסקה, יפן', emoji: '🍜' },
    { name: 'Kyoto, Japan', he: 'קיוטו, יפן', emoji: '⛩️' },
    { name: 'Seoul, South Korea', he: 'סיאול, דרום קוריאה', emoji: '🇰🇷' },
    { name: 'Bangkok, Thailand', he: 'בנגקוק, תאילנד', emoji: '🇹🇭' },
    { name: 'Phuket, Thailand', he: 'פוקט, תאילנד', emoji: '🏝️' },
    { name: 'Chiang Mai, Thailand', he: 'צ\'יאנג מאי, תאילנד', emoji: '🏔️' },
    { name: 'Singapore', he: 'סינגפור', emoji: '🇸🇬' },
    { name: 'Hong Kong', he: 'הונג קונג', emoji: '🇭🇰' },
    { name: 'Dubai, UAE', he: 'דובאי, איחוד האמירויות', emoji: '🇦🇪' },
    { name: 'Abu Dhabi, UAE', he: 'אבו דאבי, איחוד האמירויות', emoji: '🕌' },
    { name: 'Bali, Indonesia', he: 'באלי, אינדונזיה', emoji: '🌺' },
    { name: 'Jakarta, Indonesia', he: 'ג\'קרטה, אינדונזיה', emoji: '🇮🇩' },
    { name: 'Kuala Lumpur, Malaysia', he: 'קואלה לומפור, מלזיה', emoji: '🇲🇾' },
    { name: 'Manila, Philippines', he: 'מנילה, פיליפינים', emoji: '🇵🇭' },
    { name: 'Hanoi, Vietnam', he: 'האנוי, וייטנאם', emoji: '🇻🇳' },
    { name: 'Ho Chi Minh City, Vietnam', he: 'הו צ\'י מין, וייטנאם', emoji: '🏙️' },
    { name: 'Beijing, China', he: 'בייג\'ינג, סין', emoji: '🇨🇳' },
    { name: 'Shanghai, China', he: 'שנחאי, סין', emoji: '🏙️' },
    { name: 'Mumbai, India', he: 'מומבאי, הודו', emoji: '🇮🇳' },
    { name: 'Delhi, India', he: 'דלהי, הודו', emoji: '🕌' },
    { name: 'Jaipur, India', he: 'ג\'איפור, הודו', emoji: '🏰' },
    { name: 'Istanbul, Turkey', he: 'איסטנבול, טורקיה', emoji: '🇹🇷' },
    { name: 'Tel Aviv, Israel', he: 'תל אביב, ישראל', emoji: '🇮🇱' },
    { name: 'Jerusalem, Israel', he: 'ירושלים, ישראל', emoji: '🕍' },
  ],
  'Oceania': [
    { name: 'Sydney, Australia', he: 'סידני, אוסטרליה', emoji: '🦘' },
    { name: 'Melbourne, Australia', he: 'מלבורן, אוסטרליה', emoji: '🇦🇺' },
    { name: 'Brisbane, Australia', he: 'בריסביין, אוסטרליה', emoji: '☀️' },
    { name: 'Perth, Australia', he: 'פרת\', אוסטרליה', emoji: '🏖️' },
    { name: 'Gold Coast, Australia', he: 'גולד קוסט, אוסטרליה', emoji: '🏄' },
    { name: 'Auckland, New Zealand', he: 'אוקלנד, ניו זילנד', emoji: '🇳🇿' },
    { name: 'Wellington, New Zealand', he: 'וולינגטון, ניו זילנד', emoji: '🌊' },
    { name: 'Queenstown, New Zealand', he: 'קווינסטאון, ניו זילנד', emoji: '⛰️' },
    { name: 'Fiji', he: 'פיג\'י', emoji: '🏝️' },
  ],
  'South America': [
    { name: 'South America', he: 'דרום אמריקה', emoji: '🌎' },
    { name: 'Rio de Janeiro, Brazil', he: 'ריו דה ז\'נרו, ברזיל', emoji: '🇧🇷' },
    { name: 'São Paulo, Brazil', he: 'סאו פאולו, ברזיל', emoji: '🏙️' },
    { name: 'Florianópolis, Brazil', he: 'פלוריאנופוליס, ברזיל', emoji: '🏝️' },
    { name: 'Salvador, Brazil', he: 'סלבדור, ברזיל', emoji: '🎭' },
    { name: 'Buenos Aires, Argentina', he: 'בואנוס איירס, ארגנטינה', emoji: '🇦🇷' },
    { name: 'Bariloche, Argentina', he: 'ברילוצ\'ה, ארגנטינה', emoji: '🏔️' },
    { name: 'Mendoza, Argentina', he: 'מנדוזה, ארגנטינה', emoji: '🍷' },
    { name: 'El Calafate, Argentina', he: 'אל קלפטה, ארגנטינה', emoji: '🧊' },
    { name: 'Lima, Peru', he: 'לימה, פרו', emoji: '🇵🇪' },
    { name: 'Cusco, Peru', he: 'קוסקו, פרו', emoji: '⛰️' },
    { name: 'Huaraz, Peru', he: 'ואראס, פרו', emoji: '🏔️' },
    { name: 'Santiago, Chile', he: 'סנטיאגו, צ\'ילה', emoji: '🇨🇱' },
    { name: 'Valparaíso, Chile', he: 'ולפראיסו, צ\'ילה', emoji: '🎨' },
    { name: 'Torres del Paine, Chile', he: 'טורס דל פיינה, צ\'ילה', emoji: '🏔️' },
    { name: 'Bogotá, Colombia', he: 'בוגוטה, קולומביה', emoji: '🇨🇴' },
    { name: 'Medellín, Colombia', he: 'מדיין, קולומביה', emoji: '🌺' },
    { name: 'Cartagena, Colombia', he: 'קרטחנה, קולומביה', emoji: '🏖️' },
    { name: 'Quito, Ecuador', he: 'קיטו, אקוודור', emoji: '🇪🇨' },
    { name: 'La Paz, Bolivia', he: 'לה פאס, בוליביה', emoji: '🇧🇴' },
    { name: 'Uyuni, Bolivia', he: 'אויוני, בוליביה', emoji: '🪞' },
    { name: 'Montevideo, Uruguay', he: 'מונטווידאו, אורוגוואי', emoji: '🇺🇾' },
    { name: 'Asunción, Paraguay', he: 'אסונסיון, פרגוואי', emoji: '🇵🇾' },
  ],
  'Africa': [
    { name: 'Cape Town, South Africa', he: 'קייפטאון, דרום אפריקה', emoji: '🇿🇦' },
    { name: 'Johannesburg, South Africa', he: 'יוהנסבורג, דרום אפריקה', emoji: '🏙️' },
    { name: 'Marrakech, Morocco', he: 'מרקש, מרוקו', emoji: '🇲🇦' },
    { name: 'Cairo, Egypt', he: 'קהיר, מצרים', emoji: '🇪🇬' },
    { name: 'Nairobi, Kenya', he: 'ניירובי, קניה', emoji: '🇰🇪' },
    { name: 'Lagos, Nigeria', he: 'לאגוס, ניגריה', emoji: '🇳🇬' },
    { name: 'Casablanca, Morocco', he: 'קזבלנקה, מרוקו', emoji: '🕌' },
    { name: 'Tunis, Tunisia', he: 'תוניס, תוניסיה', emoji: '🇹🇳' },
    { name: 'Zanzibar, Tanzania', he: 'זנזיבר, טנזניה', emoji: '🏝️' },
  ],
  'Middle East': [
    { name: 'Dubai, UAE', he: 'דובאי, איחוד האמירויות', emoji: '🇦🇪' },
    { name: 'Abu Dhabi, UAE', he: 'אבו דאבי, איחוד האמירויות', emoji: '🕌' },
    { name: 'Doha, Qatar', he: 'דוחא, קטאר', emoji: '🇶🇦' },
    { name: 'Riyadh, Saudi Arabia', he: 'ריאד, ערב הסעודית', emoji: '🇸🇦' },
    { name: 'Muscat, Oman', he: 'מוסקט, עומאן', emoji: '🇴🇲' },
    { name: 'Beirut, Lebanon', he: 'ביירות, לבנון', emoji: '🇱🇧' },
    { name: 'Amman, Jordan', he: 'עמאן, ירדן', emoji: '🇯🇴' },
  ],
  'Central America & Caribbean': [
    { name: 'San José, Costa Rica', he: 'סן חוזה, קוסטה ריקה', emoji: '🇨🇷' },
    { name: 'Panama City, Panama', he: 'פנמה סיטי, פנמה', emoji: '🇵🇦' },
    { name: 'Havana, Cuba', he: 'הוואנה, קובה', emoji: '🇨🇺' },
    { name: 'Kingston, Jamaica', he: 'קינגסטון, ג\'מייקה', emoji: '🇯🇲' },
    { name: 'Nassau, Bahamas', he: 'נסאו, איי בהאמה', emoji: '🇧🇸' },
    { name: 'Punta Cana, Dominican Republic', he: 'פונטה קאנה, הרפובליקה הדומיניקנית', emoji: '🇩🇴' },
    { name: 'Barbados', he: 'ברבדוס', emoji: '🇧🇧' },
    { name: 'Aruba', he: 'ארובה', emoji: '🏝️' },
  ],
};


function DestinationPicker({ onSelect, onBack, selected }: DestinationPickerProps) {
  const t = useTranslations('destinationPicker');
  const locale = useLocale();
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
  
  // Helper to get display name based on locale
  const getDisplayName = useCallback((dest: Destination) => {
    return locale === 'he' ? dest.he : dest.name;
  }, [locale]);
  
  const filteredDestinations = useMemo(() => {
    if (!inputValue.trim()) return [];
    const lowerSearch = inputValue.toLowerCase();
    return allDestinations
      .filter((dest) => 
        // Search in both English and Hebrew names
        (dest.name.toLowerCase().includes(lowerSearch) || 
         dest.he.toLowerCase().includes(lowerSearch)) && 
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
            className="absolute start-4 top-1/2 transform -translate-y-1/2 w-5 h-5" 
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
            className="w-full ps-12 pe-4 py-4 text-base border-2 rounded-xl focus:ring-2 focus:outline-none transition-all shadow-sm"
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
                <span className="text-sm font-medium text-gray-900">{getDisplayName(dest)}</span>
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
            {selectedDestinations.map((destName) => {
              const dest = allDestinations.find(d => d.name === destName);
              const displayText = dest ? getDisplayName(dest) : destName;
              return (
                <div
                  key={destName}
                  className="inline-flex items-center gap-2 pl-4 pr-3 py-2 rounded-full text-sm font-medium shadow-sm"
                  style={{
                    backgroundColor: `${COLORS.primaryBlue}30`,
                    border: `2px solid ${COLORS.primaryBlue}`,
                  }}
                >
                  <span className="text-gray-900">{displayText}</span>
                  <button
                    onClick={() => handleRemove(destName)}
                    className="p-0.5 rounded-full hover:bg-white/50 transition-colors"
                  >
                    <X className="w-4 h-4" style={{color: COLORS.primaryBlue}} />
                  </button>
                </div>
              );
            })}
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
        {t('backButton')}
      </button>
    </div>
  );
}

export default memo(DestinationPicker);
