'use client';

import { useState, useMemo, useCallback, useEffect, memo } from 'react';
import { format, addMonths, setMonth as setDateMonth, setYear as setDateYear, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isBefore, isWithinInterval, getMonth, getYear } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar, ArrowLeft, ArrowRight } from 'lucide-react';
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

interface DateRangePickerProps {
  onSelect: (startDate: string, endDate: string) => void;
  onBack: () => void;
  startDate: string;
  endDate: string;
}

function DateRangePicker({ onSelect, onBack, startDate, endDate }: DateRangePickerProps) {
  const t = useTranslations('dateRangePicker');
  const locale = useLocale();
  const isRTL = locale === 'he';
  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState<Date>(today);
  const [rangeStart, setRangeStart] = useState<Date | null>(() => 
    startDate ? new Date(startDate) : null
  );
  const [rangeEnd, setRangeEnd] = useState<Date | null>(() => 
    endDate ? new Date(endDate) : null
  );

  const monthNames = useMemo(() => [
    t('months.january'), t('months.february'), t('months.march'), t('months.april'),
    t('months.may'), t('months.june'), t('months.july'), t('months.august'),
    t('months.september'), t('months.october'), t('months.november'), t('months.december')
  ], [t]);

  const weekDayNames = useMemo(() => [
    t('weekDays.su'), t('weekDays.mo'), t('weekDays.tu'), t('weekDays.we'),
    t('weekDays.th'), t('weekDays.fr'), t('weekDays.sa')
  ], [t]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [month]);

  const handleDayClick = useCallback((day: Date) => {
    if (isBefore(day, today)) return;
    
    if (!rangeStart || (rangeStart && rangeEnd)) {
      // Start new selection
      setRangeStart(day);
      setRangeEnd(null);
    } else {
      // Complete selection
      if (isBefore(day, rangeStart)) {
        setRangeEnd(rangeStart);
        setRangeStart(day);
      } else {
        setRangeEnd(day);
      }
    }
  }, [rangeStart, rangeEnd, today]);

  const handleConfirm = useCallback(() => {
    if (rangeStart && rangeEnd) {
      const fromStr = format(rangeStart, 'yyyy-MM-dd');
      const toStr = format(rangeEnd, 'yyyy-MM-dd');
      onSelect(fromStr, toStr);
    }
  }, [rangeStart, rangeEnd, onSelect]);

  const isValid = rangeStart && rangeEnd;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && isValid) {
        handleConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isValid, handleConfirm]);

  const goToPreviousMonth = useCallback(() => {
    setMonth(prevMonth => addMonths(prevMonth, -1));
  }, []);

  const goToNextMonth = useCallback(() => {
    setMonth(prevMonth => addMonths(prevMonth, 1));
  }, []);

  const handleMonthChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setMonth(prev => setDateMonth(prev, parseInt(e.target.value)));
  }, []);

  const handleYearChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setMonth(prev => setDateYear(prev, parseInt(e.target.value)));
  }, []);

  const currentYear = today.getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => currentYear + i);

  const isInRange = (day: Date) => {
    if (!rangeStart || !rangeEnd) return false;
    return isWithinInterval(day, { start: rangeStart, end: rangeEnd });
  };

  const isRangeStart = (day: Date) => rangeStart && isSameDay(day, rangeStart);
  const isRangeEnd = (day: Date) => rangeEnd && isSameDay(day, rangeEnd);
  const isDisabled = (day: Date) => isBefore(day, today) && !isSameDay(day, today);
  const isToday = (day: Date) => isSameDay(day, today);

  return (
    <div className="flex flex-col max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-1 text-center">
        {t('heading')}
      </h2>
      <p className="text-sm text-gray-600 text-center mb-4">
        {t('subheading')}
      </p>

      {/* Date Summary */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div 
          className="p-3 rounded-xl border-2 transition-all"
          style={{
            borderColor: rangeStart ? COLORS.primaryBlue : '#e5e7eb',
            backgroundColor: rangeStart ? `${COLORS.primaryBlue}20` : '#ffffff'
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4" style={{color: COLORS.primaryBlue}} />
            <span className="text-xs font-semibold text-gray-600">{t('departureLabel')}</span>
          </div>
          <div className="text-lg font-bold text-gray-900">
            {rangeStart ? format(rangeStart, 'MMM d, yyyy') : t('selectDate')}
          </div>
        </div>
        <div 
          className="p-3 rounded-xl border-2 transition-all"
          style={{
            borderColor: rangeEnd ? COLORS.secondaryTeal : '#e5e7eb',
            backgroundColor: rangeEnd ? `${COLORS.secondaryTeal}20` : '#ffffff'
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4" style={{color: COLORS.secondaryTeal}} />
            <span className="text-xs font-semibold text-gray-600">{t('returnLabel')}</span>
          </div>
          <div className="text-lg font-bold text-gray-900">
            {rangeEnd ? format(rangeEnd, 'MMM d, yyyy') : t('selectDate')}
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-4 mb-4">
        {/* Month/Year Navigation with Dropdowns */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={goToPreviousMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Previous month"
          >
            {isRTL ? <ChevronRight className="w-5 h-5 text-gray-600" /> : <ChevronLeft className="w-5 h-5 text-gray-600" />}
          </button>
          <div className="flex items-center gap-2">
            <select
              value={getMonth(month)}
              onChange={handleMonthChange}
              className="font-bold text-gray-900 bg-transparent border-none focus:ring-0 cursor-pointer text-base"
            >
              {monthNames.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>
            <select
              value={getYear(month)}
              onChange={handleYearChange}
              className="font-bold text-gray-900 bg-transparent border-none focus:ring-0 cursor-pointer text-base"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <button
            onClick={goToNextMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Next month"
          >
            {isRTL ? <ChevronLeft className="w-5 h-5 text-gray-600" /> : <ChevronRight className="w-5 h-5 text-gray-600" />}
          </button>
        </div>

        {/* Week Days Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDayNames.map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => {
            const inCurrentMonth = isSameMonth(day, month);
            const disabled = isDisabled(day);
            const inRange = isInRange(day);
            const isStart = isRangeStart(day);
            const isEnd = isRangeEnd(day);
            const todayDate = isToday(day);

            return (
              <button
                key={index}
                onClick={() => !disabled && inCurrentMonth && handleDayClick(day)}
                disabled={disabled || !inCurrentMonth}
                className="relative h-10 w-full rounded-lg text-sm font-medium transition-all"
                style={{
                  backgroundColor: isStart || isEnd 
                    ? COLORS.primaryBlue 
                    : inRange 
                      ? `${COLORS.primaryBlue}30` 
                      : 'transparent',
                  color: isStart || isEnd 
                    ? '#ffffff' 
                    : disabled 
                      ? '#d1d5db' 
                      : !inCurrentMonth 
                        ? '#d1d5db' 
                        : todayDate 
                          ? COLORS.primaryBlue 
                          : '#111827',
                  cursor: disabled || !inCurrentMonth ? 'default' : 'pointer',
                  borderRadius: isStart && isEnd 
                    ? '0.5rem'
                    : isStart 
                      ? (isRTL ? '0 0.5rem 0.5rem 0' : '0.5rem 0 0 0.5rem')
                      : isEnd 
                        ? (isRTL ? '0.5rem 0 0 0.5rem' : '0 0.5rem 0.5rem 0')
                        : inRange 
                          ? '0' 
                          : '0.5rem',
                }}
              >
                {format(day, 'd')}
                {todayDate && !isStart && !isEnd && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full"
                    style={{backgroundColor: COLORS.primaryBlue}}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <button
        onClick={handleConfirm}
        disabled={!isValid}
        className="w-full py-3 px-6 font-bold rounded-xl text-base shadow-lg transform transition-all duration-200 hover:scale-[1.02] hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        style={{
          background: isValid ? `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)` : '#e5e7eb',
          color: isValid ? '#ffffff' : '#9ca3af'
        }}
      >
        {isValid ? t('generateButton') : t('selectDatesButton')}
      </button>

      {/* Back Button */}
      <button
        onClick={onBack}
        className={`w-full py-2.5 px-6 font-medium rounded-xl text-sm border-2 border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 mt-3 ${
          isRTL ? 'flex-row-reverse' : ''
        }`}
      >
        {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
        {t('backButton')}
      </button>
    </div>
  );
}

export default memo(DateRangePicker);
