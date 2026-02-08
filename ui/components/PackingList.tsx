'use client';

import { useState, useMemo, useCallback, memo } from 'react';
import Image from 'next/image';
import { 
  Shirt, 
  Droplet, 
  Smartphone, 
  FileText, 
  Backpack,
  ChevronDown,
  Check,
  Pill,
  Sparkles,
  X,
  Plus,
  Minus,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { PackingItem, PreFlightTaskItem, PackingCategory } from '@/lib/api/generated/types.gen';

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

// Custom icon mapping - returns image path or null for emoji fallback
const getItemIcon = (itemName: string): string | null => {
  const name = itemName.toLowerCase();
  
  // Custom icons (with Hebrew support)
  if (name.includes('underwear') || name.includes('panties') || name.includes('bras') || 
      name.includes('תחתונים') || name.includes('חזיות')) return '/icons/underwear.png';
  if (name.includes('shampoo') || name.includes('conditioner') || 
      name.includes('שמפו') || name.includes('מרכך')) return '/icons/shampoo.png';
  if (name.includes('deodorant') || name.includes('דאודורנט')) return '/icons/deodorant.png';
  if (name.includes('face wash') || name.includes('cleanser')) return '/icons/facewash.png';
  if (name.includes('hairbrush') || name.includes('hair brush') || name.includes('comb') || 
      name.includes('מברשת שיער')) return '/icons/hairbrush.png';
  
  return null;
};

// Get emoji for specific item names (fallback when no custom icon or server emoji)
const getItemEmoji = (itemName: string, category: string): string => {
  // Normalize text by stripping invisible Unicode characters (BiDi marks, zero-width chars)
  const normalize = (s: string) => s.replace(/[\u200B-\u200F\u202A-\u202E\uFEFF\u00AD]/g, '').trim();
  const name = normalize(itemName.toLowerCase());
  
  // Documents - Check specific patterns BEFORE generic ones
  if (name.includes('credit') || name.includes('אשראי') || name.includes('מזומן') || name.includes('cash')) return '💳';
  if (name.includes('business card') || name.includes('כרטיסי ביקור')) return '💼';
  if (name.includes('ticket') || name.includes('boarding') || name.includes('כרטיס')) return '🎫';
  if (name.includes('passport') || name.includes('דרכון')) return '🛂';
  if (name.includes('visa')) return '📋';
  if (name.includes('id') || name.includes('license') || name.includes('תעודת זהות')) return '🪪';
  if (name.includes('playing card') || name.includes('cards/game') || name.includes('קלפ')) return '🃏';
  if (name.includes('insurance') || name.includes('ביטוח')) return '📄';
  if (name.includes('itinerary') || name.includes('reservation') || name.includes('hotel') || name.includes('הזמנ')) return '📝';
  
  // Electronics - Check specific patterns BEFORE generic ones
  if (name.includes('portable charger') || name.includes('power bank') || name.includes('מטען נייד')) return '🔋';
  if (name.includes('headlamp') || name.includes('flashlight') || name.includes('פנס')) return '🔦';
  if (name.includes('speaker') || name.includes('רמקול')) return '🔊';
  if (name.includes('phone') || name.includes('טלפון')) return '📱';
  if (name.includes('laptop') || name.includes('computer') || name.includes('מחשב')) return '💻';
  if (name.includes('charger') || name.includes('cable') || name.includes('adapter') || name.includes('מטען') || name.includes('מתאם')) return '🔌';
  if (name.includes('camera')) return '📷';
  if (name.includes('headphone') || name.includes('earphone') || name.includes('airpod') || name.includes('אוזני')) return '🎧';
  if (name.includes('tablet') || name.includes('ipad')) return '📱';
  if (name.includes('watch')) return '⌚';
  
  // Clothing - Check specific patterns BEFORE generic ones
  if (name.includes('evening clothes') || name.includes('בגדי ערב')) return '👔';
  if (name.includes('t-shirt') || name === 't-shirts' || name.includes('טי שירט')) return '👕';
  if (name.includes('going out') || name.includes('dress shirt') || name.includes('evening') || name.includes('formal shirt') || 
      name.includes('יציאה') || name.includes('רשמי')) return '👔';
  if (name.includes('casual shirt') || name.includes('button') || name.includes('קז\'ואל') && !name.includes('ערב')) return '🎽';
  if (name.includes('polo')) return '🏌️';
  if (name.includes('blouse')) return '👚';
  if (name.includes('sweater') || name.includes('hoodie') || name.includes('pullover')) return '🧶';
  if (name.includes('shirt') || name.includes('top') || name.includes('חולצ')) return '👕';
  // Pants
  if (name.includes('jeans') || name.includes('denim') || name.includes('ג\'ינס')) return '👖';
  if (name.includes('casual pants') || name.includes('chinos') || name.includes('khaki') || name.includes('slacks') || 
      name.includes('מכנסיים קז\'ואל')) return '🥋';
  if (name.includes('pants') || name.includes('trousers') || name.includes('מכנסי')) return '👖';
  if (name.includes('dress')) return '👗';
  if (name.includes('shorts') || name.includes('קצרים')) return '🩳';
  if (name.includes('jacket') || name.includes('coat') || name.includes('ג\'קט') || name.includes('מעיל')) return '🧥';
  if (name.includes('shoe') || name.includes('sneaker') || name.includes('walking') || name.includes('נעל')) return '👟';
  if (name.includes('boot') || name.includes('מגפ')) return '🥾';
  if (name.includes('sandal') || name.includes('flip-flop') || name.includes('כפכפ')) return '🩴';
  if (name.includes('hat') || name.includes('cap') || name.includes('כובע')) return '🧢';
  if (name.includes('socks') || name.includes('גרב')) return '🧦';
  if (name.includes('pajama') || name.includes('פיג\'מ')) return '🛏️';
  if (name.includes('swimsuit') || name.includes('bikini') || name.includes('trunks') || name.includes('בגד ים')) return '🩱';
  if (name.includes('tie') || name.includes('עניב')) return '👔';
  if (name.includes('scarf') || name.includes('צעיף')) return '🧣';
  if (name.includes('gloves') || name.includes('כפפ')) return '🧤';
  if (name.includes('suit') || name.includes('formal') || name.includes('רשמי')) return '🤵';
  // Ski/Winter specific
  if (name.includes('goggles') || name.includes('משקפי סקי')) return '🥽';
  if (name.includes('helmet') || name.includes('קסדה')) return '⛑️';
  if (name.includes('fleece') || name.includes('פליס')) return '🧶';
  if (name.includes('thermal') || name.includes('שכבות תרמיות') || name.includes('תרמי')) return '👕';
  if (name.includes('balaclava') || name.includes('face mask') || name.includes('מסיכת פנים')) return '😷';
  if (name.includes('sleeping bag') || name.includes('sleep liner') || name.includes('שק שינה') || name.includes('ציפה')) return '🛏️';
  if (name.includes('rain cover') || name.includes('כיסוי תרמיל') || name.includes('כיסוי גשם')) return '🌧️';
  
  // Toiletries
  if (name.includes('toothbrush') || name.includes('toothpaste') || name.includes('מברשת שיניים') || name.includes('משחת שיניים')) return '🪥';
  if (name.includes('soap') || name.includes('body wash') || name.includes('shower') || name.includes('סבון')) return '🧼';
  if (name.includes('razor') || name.includes('shave') || name.includes('גילוח')) return '🪒';
  if (name.includes('makeup') || name.includes('lipstick') || name.includes('cosmetic') || name.includes('איפור')) return '💄';
  if (name.includes('perfume') || name.includes('cologne')) return '💐';
  if (name.includes('sunscreen') || name.includes('sunblock') || name.includes('הגנה')) return '🧴';
  if (name.includes('moisturizer') || name.includes('lotion') || name.includes('לחות')) return '🧴';
  if (name.includes('towel') || name.includes('מגבת')) return '🏖️';
  if (name.includes('feminine') || name.includes('hygiene') || name.includes('היגיינה נשי')) return '🩹';
  if (name.includes('insect') || name.includes('repellent') || name.includes('bug spray') || name.includes('יתושים') || name.includes('דוחה')) return '🦟';
  
  // Medications
  if (name.includes('medicine') || name.includes('medication') || name.includes('pill') || name.includes('prescription') || 
      name.includes('תרופ') || name.includes('מרשם')) return '💊';
  if (name.includes('first aid') || name.includes('bandage') || name.includes('band-aid') || 
      name.includes('עזרה ראשונה') || name.includes('תחבושת') || name === 'kit' || name.includes('ערכה')) return '🩹';
  if (name.includes('pain') || name.includes('reliever') || name.includes('כאב')) return '💊';
  
  // Accessories & Others
  if (name.includes('hiking pole') || name.includes('מקלות הליכה')) return '🥍';
  if (name.includes('sunglasses') || name.includes('glasses') || name.includes('משקפי שמש')) return '🕶️';
  if (name.includes('padlock') || name.includes('lock') || name.includes('מנעול') || name.includes('אבטח')) return '🔒';
  if (name.includes('knife') || name.includes('multi-tool') || name.includes('אולר')) return '🔪';
  if (name.includes('laundry') || name.includes('כביסה')) return '🧺';
  if (name.includes('bag') || name.includes('backpack') || name.includes('luggage') || name.includes('תיק') || name.includes('תרמיל') || name.includes('מוצילה')) return '🎒';
  if (name.includes('umbrella')) return '☂️';
  if (name.includes('water bottle') || name.includes('bottle') || name.includes('בקבוק')) return '🥤';
  if (name.includes('book') || name.includes('ספר')) return '📚';
  if (name.includes('pen') || name.includes('pencil')) return '✏️';
  if (name.includes('notebook') || name.includes('journal')) return '📓';
  if (name.includes('key')) return '🔑';
  if (name.includes('wallet') || name.includes('purse')) return '👛';
  if (name.includes('snack') || name.includes('food') || name.includes('חטיפ')) return '🍿';
  if (name.includes('tissue') || name.includes('ממחט')) return '🤧';
  if (name.includes('hair tie') || name.includes('גומי')) return '💇';
  
  // Category fallbacks
  if (category === 'Clothing') return '👕';
  if (category === 'Toiletries') return '🧴';
  if (category === 'Electronics') return '🔌';
  if (category === 'Documents') return '📄';
  if (category === 'Medications') return '💊';
  if (category === 'Accessories') return '🎒';
  
  return '📦';
};

// Use generated types from OpenAPI spec
interface PackingListProps {
  preFlightTasks: PreFlightTaskItem[];
  packingItems: PackingCategory[];
  checkedTasks: Set<string>;
  checkedItems: Set<string>;
  onToggleTask: (id: string) => void;
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (category: string, name: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
}

const getCategoryIcon = (category: string): LucideIcon => {
  switch (category) {
    case 'Clothing':
      return Shirt;
    case 'Accessories':
      return Backpack;
    case 'Toiletries':
      return Droplet;
    case 'Electronics':
      return Smartphone;
    case 'Documents':
      return FileText;
    case 'Medications':
      return Pill;
    case 'Entertainment':
      return Sparkles;
    default:
      return Backpack;
  }
};

// Memoized sub-components
const PreFlightTaskItem = memo(({ 
  task, 
  isChecked, 
  isLast, 
  onToggle 
}: { 
  task: PreFlightTaskItem; 
  isChecked: boolean; 
  isLast: boolean; 
  onToggle: (id: string) => void;
}) => (
  <label
    className={`w-full flex items-start gap-4 p-4 cursor-pointer transition-colors ${
      !isLast ? 'border-b border-gray-100' : ''
    } ${isChecked ? 'bg-gray-50' : 'hover:bg-gray-50'}`}
  >
    <div className="relative flex-shrink-0 mt-0.5">
      <input
        type="checkbox"
        checked={isChecked}
        onChange={() => onToggle(task.id)}
        className="peer sr-only"
      />
      <div 
        className="w-5 h-5 rounded-md border-2 border-gray-300 flex items-center justify-center transition-all peer-checked:border-transparent peer-checked:bg-gradient-to-br cursor-pointer"
        style={{
          background: isChecked ? `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)` : 'white'
        }}
        onClick={(e) => {
          e.preventDefault();
          onToggle(task.id);
        }}
      >
        {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p
        className={`font-medium text-sm ${
          isChecked ? 'text-gray-400 line-through' : 'text-gray-900'
        }`}
      >
        {task.name}
      </p>
      {task.description && (
        <p className="text-xs text-gray-500 mt-1">{task.description}</p>
      )}
    </div>
  </label>
));
PreFlightTaskItem.displayName = 'PreFlightTaskItem';

const PackingItemRow = memo(({ 
  item, 
  isChecked, 
  onToggle,
  onRemove,
  onUpdateQuantity,
}: { 
  item: PackingItem; 
  isChecked: boolean; 
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
}) => {
  const customIcon = getItemIcon(item.name);
  // Use server-provided emoji first, fallback to client-side matching
  const emoji = item.emoji || getItemEmoji(item.name, item.category);
  const quantity = item.quantity || 1;
  
  return (
    <div className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors group">
      <label className="relative flex-shrink-0 cursor-pointer">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={() => onToggle(item.id)}
          className="peer sr-only"
        />
        <div 
          className="w-5 h-5 rounded-md border-2 border-gray-300 flex items-center justify-center transition-all peer-checked:border-transparent peer-checked:bg-gradient-to-br cursor-pointer"
          style={{
            background: isChecked ? `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)` : 'white'
          }}
          onClick={(e) => {
            e.preventDefault();
            onToggle(item.id);
          }}
        >
          {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
        </div>
      </label>
      {customIcon ? (
        <div className="w-6 h-6 flex-shrink-0 relative">
          <Image
            src={customIcon}
            alt={item.name}
            width={24}
            height={24}
            className={`object-contain ${isChecked ? 'opacity-50' : ''}`}
          />
        </div>
      ) : (
        <span className={`text-lg flex-shrink-0 ${isChecked ? 'opacity-50' : ''}`}>{emoji}</span>
      )}
      <span className={`font-medium text-sm flex-1 min-w-0 ${isChecked ? 'line-through text-gray-400' : 'text-gray-900'}`}>
        {item.name}
      </span>
      {/* Quantity stepper */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={() => onUpdateQuantity(item.id, -1)}
          disabled={quantity <= 1}
          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Decrease quantity"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className={`text-sm font-semibold w-6 text-center ${isChecked ? 'text-gray-400' : 'text-gray-700'}`}>
          {quantity}
        </span>
        <button
          onClick={() => onUpdateQuantity(item.id, 1)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          aria-label="Increase quantity"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      {/* Remove button */}
      <button
        onClick={() => onRemove(item.id)}
        className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        aria-label="Remove item"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
});
PackingItemRow.displayName = 'PackingItemRow';

const AddItemRow = memo(({ 
  category, 
  onAddItem,
  t,
}: { 
  category: string; 
  onAddItem: (category: string, name: string) => void;
  t: ReturnType<typeof useTranslations>;
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = () => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      onAddItem(category, trimmed);
      setInputValue('');
      // Keep input open for adding more items
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setInputValue('');
    }
  };

  if (!isAdding) {
    return (
      <button
        onClick={() => setIsAdding(true)}
        className="w-full flex items-center gap-2 px-5 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
        style={{ color: COLORS.primaryBlue }}
      >
        <Plus className="w-4 h-4" />
        {t('addItem')}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 px-5 py-2.5">
      <Plus className="w-4 h-4 flex-shrink-0 text-gray-400" />
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t('addItemPlaceholder')}
        autoFocus
        className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent"
      />
      <button
        onClick={handleSubmit}
        disabled={!inputValue.trim()}
        className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white transition-colors disabled:opacity-40"
        style={{ background: inputValue.trim() ? COLORS.primaryBlue : '#d1d5db' }}
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        onClick={() => { setIsAdding(false); setInputValue(''); }}
        className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
});
AddItemRow.displayName = 'AddItemRow';

function PackingList({
  preFlightTasks,
  packingItems,
  checkedTasks,
  checkedItems,
  onToggleTask,
  onToggleItem,
  onRemoveItem,
  onAddItem,
  onUpdateQuantity,
}: PackingListProps) {
  const t = useTranslations('packingList');
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());

  const categoryTranslations = useMemo(() => ({
    'Clothing': t('categories.clothing'),
    'Accessories': t('categories.accessories'),
    'Toiletries': t('categories.toiletries'),
    'Electronics': t('categories.electronics'),
    'Documents': t('categories.documents'),
    'Medications': t('categories.medications'),
    'Entertainment': t('categories.entertainment'),
  }), [t]);

  const toggleCategory = useCallback((category: string) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }, []);

  // Memoize progress calculations
  const { totalItems, completedItems, progress } = useMemo(() => {
    const total = packingItems.reduce((sum, cat) => sum + cat.items.length, 0);
    const completed = checkedItems.size;
    const prog = total > 0 ? (completed / total) * 100 : 0;
    return { totalItems: total, completedItems: completed, progress: prog };
  }, [packingItems, checkedItems.size]);

  return (
    <div className="space-y-5">
      {/* Packing Items Section */}
      <section>

        <div className="space-y-3">
          {packingItems.map((category) => {
            const checked = category.items.filter((item) => checkedItems.has(item.id)).length;
            const total = category.items.length;
            const isCollapsed = collapsedCategories.has(category.category);
            const Icon = getCategoryIcon(category.category);

            return (
              <div
                key={category.category}
                className="rounded-lg overflow-hidden border border-gray-200 bg-white"
              >
                {/* Category Header */}
                <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                  <button
                    onClick={() => toggleCategory(category.category)}
                    className="w-full flex items-center gap-3 no-print-btn"
                  >
                    <Icon className="w-5 h-5 text-gray-600" />
                    <h3 className="font-semibold text-base text-gray-900 flex-1 text-start">{categoryTranslations[category.category as keyof typeof categoryTranslations] || category.category}</h3>
                    <div className="bg-gray-100 px-3 py-1 rounded-md">
                      <span className="text-sm font-semibold text-gray-700">
                        {t('progress', { checked, total })}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-400 transition-transform print:hidden ${
                        isCollapsed ? '-rotate-90' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Category Items */}
                <div className={`bg-white divide-y divide-gray-100 ${isCollapsed ? 'hidden print:block' : ''}`}>
                  {category.items.map((item) => (
                    <PackingItemRow
                      key={item.id}
                      item={item}
                      isChecked={checkedItems.has(item.id)}
                      onToggle={onToggleItem}
                      onRemove={onRemoveItem}
                      onUpdateQuantity={onUpdateQuantity}
                    />
                  ))}
                  <div className="print:hidden">
                    <AddItemRow
                      category={category.category}
                      onAddItem={onAddItem}
                      t={t}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Completion */}
        {progress === 100 && (
          <div
            className="p-6 rounded-xl text-center shadow-lg"
            style={{background: `linear-gradient(135deg, ${COLORS.primaryBlue} 0%, ${COLORS.secondaryTeal} 100%)`}}
          >
            <p className="text-2xl font-bold text-white">
              {t('completion.title')}
            </p>
            <p className="text-white text-opacity-90 mt-1">{t('completion.subtitle')}</p>
          </div>
        )}
    </div>
  );
}

export default memo(PackingList);
