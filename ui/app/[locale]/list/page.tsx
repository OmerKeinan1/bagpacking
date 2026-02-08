'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from '@/i18n/routing';
import { RotateCcw, Download, Share2 } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import type { PackingListResponse, PackingItem, PackingCategory, PreFlightTaskItem } from '@/lib/api/generated/types.gen';
import LoadingAnimation from '@/components/LoadingAnimation';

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
import PackingList from '@/components/PackingList';

// Use generated types from OpenAPI spec
type PackingListData = PackingListResponse;

interface TripData {
  destination: string[];
  startDate: string;
  endDate: string;
  activities: string[];
}

/**
 * Format packing list as shareable plain text
 */
function formatPackingListAsText(
  packingItems: PackingCategory[],
  tripData: TripData,
  t: any
): string {
  const lines: string[] = [];
  
  // Header - destination and dates
  const destination = tripData.destination.length > 1 
    ? `${tripData.destination[0]} +${tripData.destination.length - 1} more`
    : tripData.destination[0]?.replace(/_/g, ' ');
  
  lines.push(`My Packing List - ${destination}`);
  lines.push(formatDateRange(tripData.startDate, tripData.endDate, t));
  lines.push('');
  
  // Each category with items
  packingItems.forEach((category) => {
    if (category.items.length === 0) return;
    
    const itemCount = category.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    lines.push(`${category.category.toUpperCase()} (${itemCount} items)`);
    
    category.items.forEach((item) => {
      const emoji = item.emoji || '';
      const quantity = item.quantity && item.quantity > 1 ? ` x${item.quantity}` : '';
      lines.push(`[ ] ${emoji} ${item.name}${quantity}`);
    });
    
    lines.push('');
  });
  
  // Footer
  lines.push('Created with PackPartner');
  
  return lines.join('\n');
}

export default function ListPage() {
  const t = useTranslations('listPage');
  const locale = useLocale();
  const router = useRouter();
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(new Set());
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [packingItems, setPackingItems] = useState<PackingCategory[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showCopiedToast, setShowCopiedToast] = useState(false);

  // Load data from sessionStorage on mount
  const { packingList, tripData } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { packingList: null, tripData: null };
    }
    const storedList = sessionStorage.getItem('packingList');
    const storedTrip = sessionStorage.getItem('tripData');
    
    if (storedList && storedTrip) {
      return {
        packingList: JSON.parse(storedList) as PackingListData,
        tripData: JSON.parse(storedTrip) as TripData,
      };
    }
    return { packingList: null, tripData: null };
  }, []);

  useEffect(() => {
    if (!packingList || !tripData) {
      router.push('/wizard');
    } else {
      setPackingItems(packingList.packingItems);
      setIsLoaded(true);
    }
  }, [packingList, tripData, router]);

  // Sync packingItems changes back to sessionStorage
  const syncToStorage = useCallback((items: PackingCategory[]) => {
    const storedList = sessionStorage.getItem('packingList');
    if (storedList) {
      const list = JSON.parse(storedList) as PackingListData;
      list.packingItems = items;
      sessionStorage.setItem('packingList', JSON.stringify(list));
    }
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setPackingItems((prev) => {
      const next = prev.map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => item.id !== itemId),
      })).filter((cat) => cat.items.length > 0);
      syncToStorage(next);
      return next;
    });
    // Also remove from checked if it was checked
    setCheckedItems((prev) => {
      const next = new Set(prev);
      next.delete(itemId);
      return next;
    });
  }, [syncToStorage]);

  const addItem = useCallback((category: string, itemName: string) => {
    const newItem: PackingItem = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: itemName.trim(),
      category,
      essential: false,
      quantity: 1,
    };
    setPackingItems((prev) => {
      const next = prev.map((cat) =>
        cat.category === category
          ? { ...cat, items: [...cat.items, newItem] }
          : cat
      );
      syncToStorage(next);
      return next;
    });
  }, [syncToStorage]);

  const updateQuantity = useCallback((itemId: string, delta: number) => {
    setPackingItems((prev) => {
      const next = prev.map((cat) => ({
        ...cat,
        items: cat.items.map((item) =>
          item.id === itemId
            ? { ...item, quantity: Math.max(1, (item.quantity || 1) + delta) }
            : item
        ),
      }));
      syncToStorage(next);
      return next;
    });
  }, [syncToStorage]);

  const toggleTask = useCallback((id: string) => {
    setCheckedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleItem = useCallback((id: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const startOver = useCallback(() => {
    sessionStorage.removeItem('packingList');
    sessionStorage.removeItem('tripData');
    router.push('/');
  }, [router]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleShare = useCallback(async () => {
    if (!packingList || !tripData) return;
    
    const text = formatPackingListAsText(packingItems, tripData, t);
    const destination = tripData.destination.length > 1 
      ? `${tripData.destination[0]} +${tripData.destination.length - 1} more`
      : tripData.destination[0]?.replace(/_/g, ' ');
    const title = `My Packing List - ${destination}`;
    
    try {
      if (navigator.share) {
        // Mobile: native share sheet (Notes, WhatsApp, Email, etc.)
        await navigator.share({ title, text });
      } else if (navigator.clipboard) {
        // Desktop: copy to clipboard
        await navigator.clipboard.writeText(text);
        setShowCopiedToast(true);
        setTimeout(() => setShowCopiedToast(false), 2000);
      }
    } catch (error) {
      // User cancelled share or clipboard failed - silently ignore
      console.log('Share cancelled or failed', error);
    }
  }, [packingList, packingItems, tripData, t]);

  const handleHome = useCallback(() => {
    router.push('/');
  }, [router]);

  if (!isLoaded || !packingList || !tripData) {
    return <LoadingAnimation />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 px-4 pt-4 pb-4 sm:px-6 sm:pt-6 sm:pb-6 border-b border-gray-200">
        <div className="max-w-4xl mx-auto">
          {/* Trip Summary */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="text-3xl">
                {getDestinationEmoji(tripData.destination)}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-lg text-gray-900 capitalize mb-1">
                  {tripData.destination.length > 1 
                    ? `${tripData.destination[0]} +${tripData.destination.length - 1} more`
                    : tripData.destination[0]?.replace(/_/g, ' ')}
                </p>
                <p className="text-sm text-gray-600">
                  {formatDateRange(tripData.startDate, tripData.endDate, t)}
                </p>
                {tripData.activities.length > 0 && (
                  <p className="text-xs font-medium mt-1" style={{color: COLORS.primaryBlue}}>
                    {tripData.activities.length} {tripData.activities.length === 1 ? t('activity') : t('activities')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-4 sm:px-6 sm:py-6">
        <PackingList
          preFlightTasks={packingList.preFlightTasks}
          packingItems={packingItems}
          checkedTasks={checkedTasks}
          checkedItems={checkedItems}
          onToggleTask={toggleTask}
          onToggleItem={toggleItem}
          onRemoveItem={removeItem}
          onAddItem={addItem}
          onUpdateQuantity={updateQuantity}
        />

        {/* Action Buttons - hidden when printing */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 print:hidden">
          <button
            onClick={startOver}
            className="flex-1 py-4 border border-gray-300 bg-white text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            {t('planAnotherTrip')}
          </button>
          <button
            onClick={handleShare}
            className="flex-1 py-4 text-white rounded-xl font-semibold transition-opacity hover:opacity-90 flex items-center justify-center gap-2"
            style={{background: `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)`}}
          >
            <Share2 className="w-5 h-5" />
            {t('shareList')}
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-4 border border-gray-300 bg-white text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            {t('printList')}
          </button>
        </div>

        {/* Copied to Clipboard Toast */}
        {showCopiedToast && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
            {t('copiedToClipboard')}
          </div>
        )}
      </div>
    </div>
  );
}

function getDestinationEmoji(destinations: string[]): string {
  // Return generic travel emoji for multiple or city destinations
  if (destinations.length > 1) {
    return '🌍';
  }
  
  const destination = destinations[0] || '';
  
  if (destination.includes(',')) {
    return '🌍';
  }
  
  const emojis: Record<string, string> = {
    beach: '🏖️',
    city: '🏙️',
    mountains: '⛰️',
    business: '💼',
    camping: '🏕️',
    road_trip: '🚗',
  };
  return emojis[destination] || '✈️';
}

function formatDateRange(startDate: string, endDate: string, t: any): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const startFormatted = start.toLocaleDateString('en-US', formatOptions);
  const endFormatted = end.toLocaleDateString('en-US', formatOptions);
  
  // Calculate days
  const durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  return `${startFormatted} - ${endFormatted} (${durationDays} ${durationDays === 1 ? t('day') : t('days')})`;
}
