// Bilingual AR/EN Arcade Catalog (v2.1.0):
// - 3,000 Progressive Stages (Smart Challenge -> Easy Fun Breather Rhythm + Bosses every 10th)
// - 4 Core In-Game Power-ups (Clear Bottom Row, Double Balls, Square Bomb, Laser Cannon)
// - 5-Tab Full-Screen Arcade Store (Daily, Deals, Items, Gold, Balls)
// - 16 Custom-Rendered Ball Skins (Basketball, Fireball, Starball, Featured Neon Pro, Stage Unlocks & VIP)

import { MONETIZATION_CONFIG } from '../monetization-config';

const { productIds } = MONETIZATION_CONFIG.googlePlayBilling;

export const TOTAL_STAGES = 3000;

// ============================================================================
// 4 CORE IN-GAME POWER-UPS (Unified across Gameplay Bar & Store "العنصر" Tab)
// ============================================================================
export const POWERUPS_CATALOG = [
  {
    key: 'clearRow',
    nameAr: 'تكسير الصف السفلي',
    shortAr: 'تكسير الطوب',
    nameEn: 'Smash Bottom Row',
    shortEn: 'Row Smash',
    descAr: 'يدمّر الصف الأقرب للقاع فوراً لإنقاذك قبل الخسارة!',
    descEn: 'Instantly smashes the lowest row of bricks to save you!',
    packQty: 3,
    packPriceGold: 200,
    singlePriceGold: 70,
    accent: '#FF922B',
    btnStyle: 'btn-3d-orange',
    glow: 'rgba(255, 146, 43, 0.65)',
  },
  {
    key: 'doubleBalls',
    nameAr: 'مضاعفة الكور ×2',
    shortAr: 'مضاعفة الكور',
    nameEn: 'Double Balls ×2',
    shortEn: '2x Balls',
    descAr: 'يضاعف عدد الكور ويزيد قوة الضربة في الطلقة الحالية!',
    descEn: 'Doubles your balls & boosts hit power for the current shot!',
    packQty: 3,
    packPriceGold: 200,
    singlePriceGold: 70,
    accent: '#39FF88',
    btnStyle: 'btn-3d-green',
    glow: 'rgba(57, 255, 136, 0.65)',
  },
  {
    key: 'squareBomb',
    nameAr: 'القنبلة المربعة',
    shortAr: 'قنبلة مربعة',
    nameEn: 'Square Mega Bomb',
    shortEn: 'Mega Bomb',
    descAr: 'تفجّر وتقلل نقاط جميع الطوب في مساحة واسعة بانفجار مزلزل!',
    descEn: 'Blasts a wide area of bricks with massive shockwave damage!',
    packQty: 3,
    packPriceGold: 200,
    singlePriceGold: 70,
    accent: '#FF4E88',
    btnStyle: 'btn-3d-pink',
    glow: 'rgba(255, 78, 136, 0.68)',
  },
  {
    key: 'crossLaser',
    nameAr: 'مدفع الليزر',
    shortAr: 'مدفع الليزر',
    nameEn: 'Laser Cannon',
    shortEn: 'Laser Gun',
    descAr: 'يطلق أشعة ليزر فائقة تخترق صفوف وأعمدة الطوب وتدمّرها فوراً!',
    descEn: 'Fires twin high-energy laser cannons piercing bricks instantly!',
    packQty: 3,
    packPriceGold: 180,
    originalPriceGold: 200,
    singlePriceGold: 65,
    badgeAr: 'الأفضل',
    badgeEn: 'BEST',
    accent: '#A855F7',
    btnStyle: 'btn-3d-purple',
    glow: 'rgba(168, 85, 247, 0.7)',
  },
];

// ============================================================================
// STORE TAB 2: "صفقة" (3 OFFICIAL DEALS PACKS)
// ============================================================================
export const STORE_DEAL_PACKS = [
  {
    sku: productIds.dealBasic,
    type: 'deal',
    badgeAr: 'صفقة',
    badgeEn: 'DEAL',
    titleAr: 'الحزمة الأساسية',
    titleEn: 'Starter Bundle',
    descAr: '2,500 ذهب + 10 تكسير طوب + 10 قنبلة مربعة',
    descEn: '2,500 Gold + 10 Row Smash + 10 Mega Bomb',
    priceAr: '7.99 ر.س',
    priceDisplay: '$1.99',
    gradient: 'from-[#2563EB] via-[#1D4ED8] to-[#0F172A]',
    border: 'border-[#7CE8FF]',
    reward: {
      coins: 2500,
      boosters: { clearRow: 10, squareBomb: 10 },
    },
    itemsPreview: [
      { key: 'gold', qty: '2,500', labelAr: 'ذهب', labelEn: 'Gold' },
      { key: 'clearRow', qty: '×10', labelAr: 'تكسير', labelEn: 'Smash' },
      { key: 'squareBomb', qty: '×10', labelAr: 'قنبلة', labelEn: 'Bomb' },
    ],
  },
  {
    sku: productIds.dealExpert,
    type: 'deal',
    badgeAr: 'صفقة',
    badgeEn: 'DEAL',
    titleAr: 'حزمة الخبراء',
    titleEn: 'Pro Expert Pack',
    descAr: '4,500 ذهب + 20 مضاعفة كور + 20 قنبلة مربعة + 20 ليزر',
    descEn: '4,500 Gold + 20 Double Balls + 20 Bombs + 20 Lasers',
    priceAr: '14.99 ر.س',
    priceDisplay: '$3.99',
    gradient: 'from-[#EA580C] via-[#C2410C] to-[#1E1B4B]',
    border: 'border-[#FFE854]',
    reward: {
      coins: 4500,
      boosters: { doubleBalls: 20, squareBomb: 20, crossLaser: 20 },
    },
    itemsPreview: [
      { key: 'gold', qty: '4,500', labelAr: 'ذهب', labelEn: 'Gold' },
      { key: 'doubleBalls', qty: '×20', labelAr: 'مضاعفة', labelEn: '2x' },
      { key: 'squareBomb', qty: '×20', labelAr: 'قنبلة', labelEn: 'Bomb' },
      { key: 'crossLaser', qty: '×20', labelAr: 'ليزر', labelEn: 'Laser' },
    ],
  },
  {
    sku: productIds.dealSpecial,
    type: 'deal',
    badgeAr: 'الأفضل',
    badgeEn: 'BEST',
    isBest: true,
    titleAr: 'حزمة خاصة',
    titleEn: 'Ultimate Special Pack',
    descAr: '8,000 ذهب + 40 تكسير طوب + 40 مضاعفة كور + 40 مدفع ليزر',
    descEn: '8,000 Gold + 40 Row Smash + 40 Double Balls + 40 Lasers',
    priceAr: '24.99 ر.س',
    priceDisplay: '$6.99',
    gradient: 'from-[#DB2777] via-[#9333EA] to-[#1E1B4B]',
    border: 'border-[#FFE854]',
    reward: {
      coins: 8000,
      boosters: { clearRow: 40, doubleBalls: 40, crossLaser: 40 },
    },
    itemsPreview: [
      { key: 'gold', qty: '8,000', labelAr: 'ذهب', labelEn: 'Gold' },
      { key: 'clearRow', qty: '×40', labelAr: 'تكسير', labelEn: 'Smash' },
      { key: 'doubleBalls', qty: '×40', labelAr: 'مضاعفة', labelEn: '2x' },
      { key: 'crossLaser', qty: '×40', labelAr: 'ليزر', labelEn: 'Laser' },
    ],
  },
];

// ============================================================================
// STORE TAB 4: "ذهب" (5 OFFICIAL GOLD TIERS WITH +10%..+50% BONUS BADGES)
// ============================================================================
export const STORE_GOLD_PACKS = [
  {
    sku: productIds.gold200,
    type: 'coins',
    amount: 200,
    titleAr: '200 عملة ذهبية',
    titleEn: '200 Gold Coins',
    priceAr: '3.99 ر.س',
    priceDisplay: '$0.99',
    tierIcon: '🪙',
    reward: { coins: 200 },
  },
  {
    sku: productIds.gold550,
    type: 'coins',
    amount: 550,
    badgeAr: '+10%',
    badgeEn: '+10%',
    titleAr: '550 عملة ذهبية',
    titleEn: '550 Gold Coins',
    priceAr: '7.99 ر.س',
    priceDisplay: '$1.99',
    tierIcon: '💰',
    reward: { coins: 550 },
  },
  {
    sku: productIds.gold1200,
    type: 'coins',
    amount: 1200,
    badgeAr: '+20%',
    badgeEn: '+20%',
    titleAr: '1,200 عملة ذهبية',
    titleEn: '1,200 Gold Coins',
    priceAr: '14.99 ر.س',
    priceDisplay: '$3.99',
    tierIcon: '🏺',
    reward: { coins: 1200 },
  },
  {
    sku: productIds.gold3900,
    type: 'coins',
    amount: 3900,
    badgeAr: '+30%',
    badgeEn: '+30%',
    titleAr: '3,900 عملة ذهبية',
    titleEn: '3,900 Gold Coins',
    priceAr: '36.99 ر.س',
    priceDisplay: '$9.99',
    tierIcon: '🧰',
    reward: { coins: 3900 },
  },
  {
    sku: productIds.gold7500,
    type: 'coins',
    amount: 7500,
    badgeAr: '+50%',
    badgeEn: '+50%',
    isBest: true,
    titleAr: '7,500 عملة ذهبية',
    titleEn: '7,500 Gold Vault',
    priceAr: '59.99 ر.س',
    priceDisplay: '$16.99',
    tierIcon: '👑',
    reward: { coins: 7500 },
  },
];

// ============================================================================
// STORE TAB 5: "كرة" (16 CUSTOM-DRAWN ARCADE BALL SKINS — GOLD, STAGE UNLOCK & VIP)
// ============================================================================
export const BALL_SKINS = [
  {
    id: 'neon_green',
    nameAr: 'كرة النيون الأخضر',
    nameEn: 'Neon Green Glow',
    style: 'neon_green',
    core: '#39FF88',
    edge: '#059648',
    trail: 'rgba(57, 255, 136, 0.58)',
    currency: 'coins',
    price: 0,
    bonusPower: 0,
  },
  {
    id: 'basketball',
    nameAr: 'كرة السلة',
    nameEn: 'Pro Basketball',
    style: 'basketball',
    core: '#FF8C1A',
    edge: '#C2410C',
    trail: 'rgba(255, 140, 26, 0.56)',
    currency: 'coins',
    price: 300,
    bonusPower: 1,
  },
  {
    id: 'fireball',
    nameAr: 'الكرة النارية البرتقالية',
    nameEn: 'Blazing Fireball',
    style: 'fireball',
    core: '#FFE066',
    edge: '#EA580C',
    trail: 'rgba(255, 102, 26, 0.65)',
    currency: 'coins',
    price: 600,
    bonusPower: 1,
  },
  {
    id: 'neon_pro',
    nameAr: 'كرة النيون الخارقة',
    nameEn: 'Hyper Neon Ball',
    style: 'neon_pro',
    core: '#FF5CE5',
    edge: '#7C3AED',
    trail: 'rgba(255, 92, 229, 0.66)',
    currency: 'coins',
    price: 1200,
    bonusPower: 3,
    featured: true, // Displays "الأفضل" badge!
  },
  {
    id: 'starball',
    nameAr: 'كرة النجمة الذهبية',
    nameEn: 'Golden Star Ball',
    style: 'starball',
    core: '#FFF066',
    edge: '#D97706',
    trail: 'rgba(255, 232, 84, 0.62)',
    currency: 'coins',
    price: 850,
    unlockStage: 10, // Free unlock at Stage 10 OR buy early with Gold!
    bonusPower: 2,
  },
  {
    id: 'plasma_bolt',
    nameAr: 'كرة البرق السماوي',
    nameEn: 'Electric Plasma',
    style: 'plasma_bolt',
    core: '#67E8F9',
    edge: '#0284C7',
    trail: 'rgba(56, 249, 255, 0.60)',
    currency: 'coins',
    price: 1000,
    unlockStage: 20, // Free unlock at Stage 20 OR buy early with Gold!
    bonusPower: 2,
  },
  {
    id: 'soccer',
    nameAr: 'الكرة الكلاسيكية',
    nameEn: 'Classic Pearl',
    style: 'pearl',
    core: '#FFF7E8',
    edge: '#CBD5E1',
    trail: 'rgba(248, 250, 252, 0.48)',
    currency: 'coins',
    price: 400,
    bonusPower: 1,
  },
  {
    id: 'sakura',
    nameAr: 'زهرة الساكورا',
    nameEn: 'Sakura Pink',
    style: 'sakura',
    core: '#FF85B3',
    edge: '#C8296B',
    trail: 'rgba(255, 133, 179, 0.52)',
    currency: 'coins',
    price: 550,
    bonusPower: 1,
  },
  {
    id: 'crystal',
    nameAr: 'كريستال جليدي',
    nameEn: 'Frosted Crystal',
    style: 'crystal',
    core: '#7CE8FF',
    edge: '#0284C7',
    trail: 'rgba(124, 232, 255, 0.54)',
    currency: 'coins',
    price: 750,
    bonusPower: 1,
  },
  {
    id: 'lavender',
    nameAr: 'قمر اللافندر',
    nameEn: 'Neon Violet Moon',
    style: 'moon',
    core: '#D49BFF',
    edge: '#7E22CE',
    trail: 'rgba(196, 132, 252, 0.52)',
    currency: 'coins',
    price: 950,
    bonusPower: 2,
  },
  {
    id: 'saturn',
    nameAr: 'كوكب زحل',
    nameEn: 'Saturn Ring',
    style: 'planet',
    core: '#FCE29B',
    edge: '#B28F5E',
    trail: 'rgba(252, 226, 155, 0.54)',
    currency: 'coins',
    price: 1400,
    unlockStage: 35,
    bonusPower: 2,
  },
  {
    id: 'nebula',
    nameAr: 'سديم المجرة',
    nameEn: 'Galaxy Nebula',
    style: 'nebula',
    core: '#D8B4FE',
    edge: '#6D28D9',
    trail: 'rgba(192, 132, 252, 0.58)',
    currency: 'coins',
    price: 1700,
    bonusPower: 3,
  },
  {
    id: 'prism',
    nameAr: 'منشور الزمرد',
    nameEn: 'Emerald Prism',
    style: 'prism',
    core: '#5EFFA8',
    edge: '#059669',
    trail: 'rgba(94, 255, 168, 0.56)',
    currency: 'coins',
    price: 2000,
    bonusPower: 3,
  },
  {
    id: 'royal',
    nameAr: 'مخمل ملكي (VIP)',
    nameEn: 'Velvet Royal (VIP)',
    style: 'royal',
    core: '#F0ABFC',
    edge: '#9333EA',
    trail: 'rgba(240, 171, 252, 0.62)',
    currency: 'vip',
    price: 0,
    bonusPower: 4,
    vipOnly: true,
  },
  {
    id: 'aurora',
    nameAr: 'تاج الشفق (VIP)',
    nameEn: 'Aurora Crown (VIP)',
    style: 'aurora',
    core: '#67E8F9',
    edge: '#2563EB',
    trail: 'rgba(103, 232, 249, 0.62)',
    currency: 'vip',
    price: 0,
    bonusPower: 5,
    vipOnly: true,
  },
];

export const STARTER_PACK = {
  sku: productIds.starterPack,
  type: 'starter',
  oneTime: true,
  titleAr: 'حزمة المبتدئين الخارقة',
  titleEn: 'Mega Starter Pack',
  bonusBadgeAr: '+200% علاوة',
  bonusBadgeEn: '+200% BONUS',
  priceAr: '7.99 ر.س',
  priceDisplay: '$1.99',
  reward: {
    coins: 600,
    gems: 25,
    boosters: { clearRow: 2, doubleBalls: 2, squareBomb: 2, crossLaser: 2 },
  },
};

export const VIP_PLANS = [
  {
    sku: productIds.vipWeekly,
    type: 'vip',
    periodAr: 'كل أسبوع',
    periodEn: 'Weekly',
    priceAr: '9.99 ر.س',
    priceDisplay: '$2.49 / wk',
    badgeAr: 'تجربة سريعة',
    badgeEn: 'Flexible',
    reward: { vip: true, coins: 300, gems: 30, boosters: { clearRow: 1, doubleBalls: 1, squareBomb: 1, crossLaser: 1 } },
  },
  {
    sku: productIds.vipMonthly,
    type: 'vip',
    periodAr: 'كل شهر',
    periodEn: 'Monthly',
    priceAr: '24.99 ر.س',
    priceDisplay: '$5.99 / mo',
    badgeAr: 'الأكثر شعبية ★',
    badgeEn: 'Popular ★',
    highlight: true,
    reward: { vip: true, coins: 1000, gems: 80, boosters: { clearRow: 3, doubleBalls: 3, squareBomb: 3, crossLaser: 3 } },
  },
  {
    sku: productIds.vipYearly,
    type: 'vip',
    periodAr: 'كل عام',
    periodEn: 'Yearly',
    priceAr: '149.99 ر.س',
    priceDisplay: '$39.99 / yr',
    badgeAr: 'توفير 65%',
    badgeEn: 'Save 65%',
    reward: { vip: true, coins: 3500, gems: 250, boosters: { clearRow: 8, doubleBalls: 8, squareBomb: 8, crossLaser: 8 } },
  },
];

export const PAUSE_QUICK_OFFERS = [
  {
    sku: productIds.pauseBasicDeal,
    type: 'bundle',
    badgeAr: 'صفقة',
    badgeEn: 'DEAL',
    titleAr: 'الحزمة الأساسية',
    titleEn: 'Basic Deal',
    descAr: '2,500 ذهب + 10 تكسير + 10 قنبلة',
    descEn: '2,500 Gold + 10 Smash + 10 Bombs',
    priceAr: '7.99 ر.س',
    priceDisplay: '$1.99',
    accent: 'from-[#38BDF8] to-[#2563EB]',
    reward: { coins: 2500, boosters: { clearRow: 10, squareBomb: 10 } },
  },
  {
    sku: productIds.pauseSpecialDeal,
    type: 'bundle',
    badgeAr: 'الأفضل',
    badgeEn: 'BEST',
    titleAr: 'حزمة خاصة',
    titleEn: 'Special Pack',
    descAr: '8,000 ذهب + 40 تكسير + 40 مضاعفة + 40 ليزر',
    descEn: '8,000 Gold + 40 Smash + 40 2x + 40 Laser',
    priceAr: '24.99 ر.س',
    priceDisplay: '$6.99',
    accent: 'from-[#FF66B2] to-[#9333EA]',
    reward: { coins: 8000, boosters: { clearRow: 40, doubleBalls: 40, crossLaser: 40 } },
  },
];

export const STORE_PACKS = [...STORE_DEAL_PACKS, ...STORE_GOLD_PACKS];

// 5-Step Gift Parade Sequential Ladder (Orange -> Red -> Pink -> Rose -> Purple)
export const GIFT_PARADE_STEPS = [
  {
    step: 0,
    kind: 'free',
    gradient: 'from-[#FF9F1C] to-[#F97316]',
    border: 'border-[#FFE08A]',
    titleAr: 'الهدية 1 — مجانية فورية 🎁',
    titleEn: 'Gift 1 — Instant Freebie 🎁',
    descAr: '+200 عملة ذهبية + 1 تكسير الصف',
    descEn: '+200 Gold Coins + 1 Row Smash',
    btnAr: 'مجاناً',
    btnEn: 'FREE',
    reward: { coins: 200, boosters: { clearRow: 1 } },
  },
  {
    step: 1,
    kind: 'ad',
    gradient: 'from-[#FF5C77] to-[#DC2626]',
    border: 'border-[#FECDD3]',
    titleAr: 'الهدية 2 — مكافأة إعلان 🎬',
    titleEn: 'Gift 2 — Ad Reward 🎬',
    descAr: '+350 عملة ذهبية + 10 جواهر + 1 مدفع ليزر',
    descEn: '+350 Gold + 10 Gems + 1 Laser Cannon',
    btnAr: 'شاهد إعلان (AD)',
    btnEn: 'Watch AD',
    reward: { coins: 350, gems: 10, boosters: { crossLaser: 1 } },
  },
  {
    step: 2,
    kind: 'free',
    gradient: 'from-[#FF66B2] to-[#DB2777]',
    border: 'border-[#FBCFE8]',
    titleAr: 'الهدية 3 — هدية مجانية إضافية ✨',
    titleEn: 'Gift 3 — Bonus Free Gift ✨',
    descAr: '+300 عملة ذهبية + 2 مضاعفة الكور ×2',
    descEn: '+300 Gold Coins + 2 Double Balls',
    btnAr: 'مجاناً',
    btnEn: 'FREE',
    reward: { coins: 300, boosters: { doubleBalls: 2 } },
  },
  {
    step: 3,
    kind: 'paid',
    sku: productIds.giftParadeDeal,
    priceAr: '3.99 ر.س',
    priceDisplay: '$0.99',
    gradient: 'from-[#E11D48] to-[#9D174D]',
    border: 'border-[#FDA4AF]',
    titleAr: 'الهدية 4 — عرض الموكب بسعر رمزي 💎',
    titleEn: 'Gift 4 — Special Parade Offer 💎',
    descAr: '+1,500 ذهبي + 45 جوهرة + ×3 من كل أداة',
    descEn: '+1,500 Gold + 45 Gems + 3x All Power-ups',
    btnAr: '3.99 ر.س',
    btnEn: '$0.99',
    reward: { coins: 1500, gems: 45, boosters: { clearRow: 3, doubleBalls: 3, squareBomb: 3, crossLaser: 3 } },
  },
  {
    step: 4,
    kind: 'free',
    isGrand: true,
    gradient: 'from-[#A855F7] to-[#6D28D9]',
    border: 'border-[#FFE854]',
    titleAr: 'الجائزة الكبرى — مجانية تماماً 🏆',
    titleEn: 'GRAND PRIZE — 100% FREE 🏆',
    descAr: '+1,000 ذهبي + 50 جوهرة + ×5 من كل أداة مساعدة!',
    descEn: '+1,000 Gold + 50 Gems + 5x All Power-ups!',
    btnAr: 'استلام الكنز مجاناً!',
    btnEn: 'CLAIM GRAND PRIZE!',
    reward: { coins: 1000, gems: 50, boosters: { clearRow: 5, doubleBalls: 5, squareBomb: 5, crossLaser: 5 } },
  },
];

// 5-Step Rescue Mini-Game Ladder (Top to Bottom)
export const RESCUE_STEPS = [
  {
    step: 1,
    titleAr: 'المرحلة 1 — كسر القفل الأول',
    titleEn: 'Stage 1 — Break First Lock',
    descAr: '+150 ذهبي + 1 تكسير الصف',
    descEn: '+150 Gold + 1 Row Smash',
    stageSeed: 901,
    reward: { coins: 150, boosters: { clearRow: 1 } },
  },
  {
    step: 2,
    titleAr: 'المرحلة 2 — اختراق الحراس',
    titleEn: 'Stage 2 — Breach the Guards',
    descAr: '+250 ذهبي + 1 مدفع ليزر',
    descEn: '+250 Gold + 1 Laser Cannon',
    stageSeed: 902,
    reward: { coins: 250, boosters: { crossLaser: 1 } },
  },
  {
    step: 3,
    titleAr: 'المرحلة 3 — تحرير السلسلة',
    titleEn: 'Stage 3 — Snap the Chains',
    descAr: '+400 ذهبي + 15 جوهرة + 1 قنبلة مربعة',
    descEn: '+400 Gold + 15 Gems + 1 Square Bomb',
    stageSeed: 903,
    reward: { coins: 400, gems: 15, boosters: { squareBomb: 1 } },
  },
  {
    step: 4,
    titleAr: 'المرحلة 4 — مفتاح القفص الذهبي',
    titleEn: 'Stage 4 — Golden Cage Key',
    descAr: '+600 ذهبي + 2 مضاعفة ×2',
    descEn: '+600 Gold + 2 Double Balls',
    stageSeed: 904,
    reward: { coins: 600, boosters: { doubleBalls: 2 } },
  },
  {
    step: 5,
    titleAr: 'المرحلة 5 — تحرير البطل والفوز الكبير! 🏆',
    titleEn: 'Stage 5 — Free the Hero! 🏆',
    descAr: '+1,200 ذهبي + 40 جوهرة + ×2 كل أداة',
    descEn: '+1,200 Gold + 40 Gems + 2x All Power-ups',
    stageSeed: 905,
    reward: { coins: 1200, gems: 40, boosters: { clearRow: 2, doubleBalls: 2, squareBomb: 2, crossLaser: 2 } },
  },
];

export const SPIN_REWARDS = [
  { id: 'c150', icon: '🪙', shortAr: '150', shortEn: '150', labelAr: '150 عملة ذهبية', labelEn: '150 Gold Coins', color: '#16A34A', reward: { coins: 150 } },
  { id: 'bRow', icon: '🧱', shortAr: 'صف', shortEn: 'ROW', labelAr: 'أداة تكسير الصف', labelEn: 'Row Smash', color: '#F97316', reward: { booster: 'clearRow', qty: 1 } },
  { id: 'c300', icon: '🪙', shortAr: '300', shortEn: '300', labelAr: '300 عملة ذهبية', labelEn: '300 Gold Coins', color: '#0284C7', reward: { coins: 300 } },
  { id: 'bLas', icon: '🔫', shortAr: 'ليزر', shortEn: 'LASER', labelAr: 'مدفع الليزر', labelEn: 'Laser Cannon', color: '#E11D48', reward: { booster: 'crossLaser', qty: 1 } },
  { id: 'bBomb', icon: '💥', shortAr: 'قنبلة', shortEn: 'BOMB', labelAr: 'القنبلة المربعة', labelEn: 'Square Bomb', color: '#7C3AED', reward: { booster: 'squareBomb', qty: 1 } },
  { id: 'b2x', icon: '🔥', shortAr: '×2', shortEn: '×2', labelAr: 'مضاعفة الكور ×2', labelEn: '2x Balls', color: '#0D9488', reward: { booster: 'doubleBalls', qty: 1 } },
  { id: 'c500', icon: '🪙', shortAr: '500', shortEn: '500', labelAr: '500 عملة ذهبية!', labelEn: '500 Gold Coins!', color: '#D97706', reward: { coins: 500 } },
  { id: 'jack', icon: '👑', shortAr: '500★', shortEn: '500★', labelAr: 'الجائزة الكبرى: 500 ذهبي + 20 جوهرة!', labelEn: 'JACKPOT: 500 Gold + 20 Gems!', color: '#B91C1C', isJackpot: true, reward: { coins: 500, gems: 20 } },
];

export const DAILY_MISSIONS_TEMPLATE = [
  { id: 'm_bricks', titleAr: 'حطّم 60 طوبة بأي وضع', titleEn: 'Break 60 bricks in any mode', target: 60, rewardCoins: 220, rewardGems: 5 },
  { id: 'm_stages', titleAr: 'أنهِ مرحلتين بنجاح', titleEn: 'Clear 2 stages cleanly', target: 2, rewardCoins: 300, rewardGems: 8 },
  { id: 'm_boosters', titleAr: 'استخدم أداتين مساعدتين', titleEn: 'Use 2 power-ups in gameplay', target: 2, rewardCoins: 180, rewardGems: 6 },
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isEasyRestStage(stageNum) {
  // Fun relaxing breather stages right after tough spikes & bosses!
  return (stageNum > 1 && stageNum % 5 === 0 && stageNum % 10 !== 0) || (stageNum > 10 && stageNum % 10 === 1);
}

export function isChallengeStage(stageNum) {
  // Thrilling challenge stages before rest/boss stages where Power-ups shine!
  return stageNum >= 4 && (stageNum % 5 === 4 || stageNum % 10 === 9);
}

/**
 * Deterministic 11-column generator supporting ALL 3,000 progressive stages:
 * - 11 exact columns (0..10) with hollow neon squares, 4-way right triangles, diamonds, & open/close gate bricks
 * - Generous pink +1 and +2 extra-ball circles (3–5+ extra balls per shot, scaling up to 150-500 balls)
 * - Blue Laser circles (X / + beams) & Blue Scatter circles
 * - Boss Battles every 10th level (10, 20, 30... 3000)
 */
export function generateStageSpec(stageNum, isDaily = false, isRescue = false) {
  const seed = isDaily
    ? getTodayDateKey()
        .split('')
        .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 777)
    : isRescue
    ? stageNum * 99991 + 4242
    : stageNum * 2654435761;
  const rand = mulberry32(seed);
  const cols = 11;
  const centerCol = 5;
  const isBoss = !isDaily && !isRescue && stageNum % 10 === 0;
  const isRest = !isDaily && !isRescue && isEasyRestStage(stageNum);
  const isHard = !isDaily && !isRescue && isChallengeStage(stageNum);

  // Generous progressive ball scaling: 16 -> 60 -> 150 -> 260 -> 500 balls!
  const recommendedBalls = isDaily
    ? 52
    : isRescue
    ? Math.min(200, 26 + (stageNum % 10) * 20)
    : stageNum <= 20
    ? 15 + stageNum * 2
    : stageNum <= 100
    ? Math.round(55 + (stageNum - 20) * 1.55)
    : stageNum <= 500
    ? Math.round(179 + (stageNum - 100) * 0.48)
    : Math.min(500, Math.round(370 + (stageNum - 500) * 0.08));

  const tierScale =
    stageNum <= 25
      ? 6 + stageNum * 3.2
      : stageNum <= 120
      ? 86 + (stageNum - 25) * 4.4
      : 505 + Math.pow(stageNum - 120, 0.78) * 9.5;

  const diffMult = isRest ? 0.65 : isHard ? 1.18 : 1.0;

  const baseHp = isDaily
    ? 44
    : isRescue
    ? Math.max(14, Math.round(18 + (stageNum % 10) * 14))
    : Math.max(5, Math.round(tierScale * diffMult));

  const patternIdx = isDaily ? Math.floor(rand() * 10) : (stageNum - 1) % 10;
  const rows = isBoss
    ? 6
    : isRest
    ? 4
    : isHard
    ? Math.min(8, 5 + Math.floor((stageNum % 50) / 14))
    : Math.min(7, 4 + Math.floor((stageNum % 60) / 14) + (isDaily ? 2 : 0));

  const entities = [];
  const allowGates = isDaily || isRescue || stageNum >= 4;

  if (isBoss) {
    const bossHp = Math.round(baseHp * 7.8);
    entities.push({
      id: `boss-${stageNum}`,
      kind: 'boss',
      col: 4,
      row: 1,
      colSpan: 3,
      rowSpan: 2,
      hp: bossHp,
      maxHp: bossHp,
      armored: true,
    });
    const guardCols = [0, 1, 2, 3, 7, 8, 9, 10];
    for (const c of guardCols) {
      const hp = Math.max(6, Math.round(baseHp * (0.85 + rand() * 0.45)));
      const gated = allowGates && (c === 1 || c === 9);
      const kind =
        c === 3 ? 'tri_bl' : c === 7 ? 'tri_br' : c === 2 || c === 8 ? 'diamond' : 'rect';
      entities.push({
        id: `b-1-${c}`,
        kind,
        col: c,
        row: 1,
        colSpan: 1,
        rowSpan: 1,
        hp,
        maxHp: hp,
        armored: c === 0 || c === 10,
        gated,
        gateClosed: c === 1,
      });
      entities.push({
        id: `b-2-${c}`,
        kind: 'rect',
        col: c,
        row: 2,
        colSpan: 1,
        rowSpan: 1,
        hp: Math.round(hp * 0.85),
        maxHp: Math.round(hp * 0.85),
        armored: false,
      });
    }
    for (let c = 0; c < cols; c++) {
      if (c === 1 || c === 5 || c === 9) {
        entities.push({
          id: `orb-eb-${c}`,
          kind: 'extra_ball',
          bonus: c === 5 ? 2 : 1,
          col: c,
          row: 4,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
        });
      } else if (c === 3 || c === 7) {
        entities.push({
          id: `orb-las-${c}`,
          kind: 'laser_orb',
          laserStyle: c === 3 ? 'x' : 'hv',
          col: c,
          row: 4,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
        });
      } else if (c === 2 || c === 8) {
        entities.push({
          id: `orb-sc-${c}`,
          kind: 'scatter_orb',
          col: c,
          row: 4,
          colSpan: 1,
          rowSpan: 1,
          hp: 1,
          maxHp: 1,
        });
      } else {
        const hp = Math.round(baseHp * 0.9);
        entities.push({
          id: `b-4-${c}`,
          kind: 'rect',
          col: c,
          row: 4,
          colSpan: 1,
          rowSpan: 1,
          hp,
          maxHp: hp,
          armored: false,
        });
      }
    }
    return {
      cols,
      isBoss: true,
      isRest: false,
      isHard: false,
      stageNum,
      isDaily,
      isRescue,
      recommendedBalls,
      entities,
    };
  }

  let extraOrbCount = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      let place = false;
      let shape = 'rect';
      const distCenter = Math.abs(c - centerCol);

      switch (patternIdx) {
        case 0:
          place = distCenter <= r && r <= 5;
          if (place && distCenter === r && r > 1) shape = c < centerCol ? 'tri_tl' : 'tri_tr';
          else if (place && r === 3 && distCenter === 1) shape = 'diamond';
          break;
        case 1:
          place = distCenter + Math.abs(r - 3) <= 5;
          if (place && distCenter + Math.abs(r - 3) === 5 && c !== centerCol)
            shape = r < 3 ? (c < centerCol ? 'tri_tl' : 'tri_tr') : c < centerCol ? 'tri_bl' : 'tri_br';
          else if (place && distCenter === 0 && r === 3) shape = 'diamond';
          break;
        case 2:
          place = c <= 2 || c >= 8 || (r === 2 && c >= 4 && c <= 6) || (r === 4 && c === centerCol);
          if (place && (c === 2 || c === 8) && r === 3) shape = 'diamond';
          break;
        case 3:
          place = r <= 2 || c === 0 || c === 10 || (r === 4 && c >= 2 && c <= 8);
          if (place && r === 4 && (c === 3 || c === 7)) shape = 'diamond';
          break;
        case 4:
          place = (r + c) % 2 === 0;
          if (place && (r * 3 + c) % 7 === 0) shape = 'diamond';
          break;
        case 5:
          place = (r + c) % 3 !== 1;
          if (place && (r + c) % 3 === 2) shape = c < centerCol ? 'tri_bl' : 'tri_br';
          break;
        case 6:
          place =
            (r === 1 && (c >= 1 && c <= 4 || c >= 6 && c <= 9)) ||
            (r === 2 && c >= 0 && c <= 10) ||
            (r === 3 && c >= 1 && c <= 9) ||
            (r === 4 && c >= 2 && c <= 8) ||
            (r === 5 && c >= 4 && c <= 6);
          if (place && r === 3 && (c === 3 || c === 7)) shape = 'diamond';
          break;
        case 7:
          place = r === 1 || r === rows || c === 1 || c === 9 || (r === 3 && (c === 4 || c === 6));
          if (place && r === 3 && (c === 4 || c === 6)) shape = 'diamond';
          break;
        case 8:
          place = Math.abs(distCenter - (r % 5)) <= 1;
          if (place && c === 0) shape = 'tri_bl';
          if (place && c === 10) shape = 'tri_br';
          if (place && c === centerCol) shape = 'diamond';
          break;
        default:
          place = rand() > 0.3;
          if (place && rand() > 0.82) shape = 'diamond';
          else if (place && rand() > 0.72) {
            const tris = ['tri_tl', 'tri_tr', 'tri_bl', 'tri_br'];
            shape = tris[Math.floor(rand() * 4)];
          }
          break;
      }

      if (!place) {
        const roll = rand();
        const extraBallProb = isRest ? 0.28 : 0.22;
        if (roll < extraBallProb) {
          extraOrbCount += 1;
          const bonus = rand() < 0.44 || stageNum >= 8 ? 2 : 1;
          entities.push({
            id: `eb-${r}-${c}`,
            kind: 'extra_ball',
            bonus,
            col: c,
            row: r,
            colSpan: 1,
            rowSpan: 1,
            hp: 1,
            maxHp: 1,
          });
        } else if (roll < extraBallProb + 0.08 && r >= 2) {
          entities.push({
            id: `las-${r}-${c}`,
            kind: 'laser_orb',
            laserStyle: rand() < 0.55 ? 'x' : 'hv',
            col: c,
            row: r,
            colSpan: 1,
            rowSpan: 1,
            hp: 1,
            maxHp: 1,
          });
        } else if (roll < extraBallProb + 0.14 && r >= 2) {
          entities.push({
            id: `sc-${r}-${c}`,
            kind: 'scatter_orb',
            col: c,
            row: r,
            colSpan: 1,
            rowSpan: 1,
            hp: 1,
            maxHp: 1,
          });
        } else if (roll < extraBallProb + 0.19) {
          entities.push({
            id: `coin-${r}-${c}`,
            kind: 'coin_orb',
            col: c,
            row: r,
            colSpan: 1,
            rowSpan: 1,
            hp: 1,
            maxHp: 1,
          });
        }
        continue;
      }

      const gated =
        allowGates && !isRest && shape === 'rect' && r >= 2 && rand() < (isHard ? 0.16 : 0.11);
      const armored =
        !gated && !isRest && (stageNum >= 4 || isDaily) && shape === 'rect' && rand() < (isHard ? 0.18 : 0.1);
      const mult = armored ? 1.38 : 0.78 + rand() * 0.48;
      const hp = Math.max(2, Math.round(baseHp * mult));
      entities.push({
        id: `b-${r}-${c}`,
        kind: shape,
        col: c,
        row: r,
        colSpan: 1,
        rowSpan: 1,
        hp,
        maxHp: hp,
        armored,
        gated,
        gateClosed: gated ? (r + c) % 2 === 0 : false,
      });
    }
  }

  // Guarantee abundant pink +1 / +2 extra-ball orbs (3–5+ extra balls per shot)
  const guaranteedCols = [1, 5, 9];
  let idx = 0;
  while (extraOrbCount < 3 && idx < guaranteedCols.length) {
    const col = guaranteedCols[idx];
    const row = Math.min(rows + 1, 7);
    if (!entities.some((e) => e.col === col && e.row === row)) {
      entities.push({
        id: `eb-safe-${idx}`,
        kind: 'extra_ball',
        bonus: idx === 1 ? 2 : 1,
        col,
        row,
        colSpan: 1,
        rowSpan: 1,
        hp: 1,
        maxHp: 1,
      });
      extraOrbCount += 1;
    }
    idx += 1;
  }

  // Guarantee at least one Laser orb and one Scatter orb on stage >= 2
  if (stageNum >= 2 && !entities.some((e) => e.kind === 'laser_orb')) {
    const row = Math.min(rows + 1, 7);
    if (!entities.some((e) => e.col === 3 && e.row === row)) {
      entities.push({
        id: 'las-safe-1',
        kind: 'laser_orb',
        laserStyle: 'x',
        col: 3,
        row,
        colSpan: 1,
        rowSpan: 1,
        hp: 1,
        maxHp: 1,
      });
    }
  }
  if (stageNum >= 2 && !entities.some((e) => e.kind === 'scatter_orb')) {
    const row = Math.min(rows + 1, 7);
    if (!entities.some((e) => e.col === 7 && e.row === row)) {
      entities.push({
        id: 'sc-safe-1',
        kind: 'scatter_orb',
        col: 7,
        row,
        colSpan: 1,
        rowSpan: 1,
        hp: 1,
        maxHp: 1,
      });
    }
  }

  return {
    cols,
    isBoss: false,
    isRest,
    isHard,
    stageNum,
    isDaily,
    isRescue,
    recommendedBalls,
    entities,
  };
}

export const TEXT = {
  ar: {
    appName: 'محطم الطوب الذكي',
    appSub: 'Zen Brick Breaker',
    play: 'العب الآن',
    stages: 'المراحل',
    daily: 'التحدي اليومي',
    endless: 'اللانهائي ∞',
    shop: 'الكور',
    store: 'المتجر',
    spin: 'عجلة الحظ',
    rescue: 'إنقاذ',
    share: 'مشاركة',
    more: 'المزيد',
    stageLabel: 'المرحلة',
    bossStage: 'مرحلة الزعيم',
    rescueStage: 'مهمة الإنقاذ',
    score: 'النقاط',
    best: 'الأعلى',
    balls: 'كرات',
    recall: 'سحب الكور',
    fast2x: 'تسريع 2×',
    clearRow: 'تكسير الطوب',
    doubleBalls: 'مضاعفة الكور',
    squareBomb: 'قنبلة مربعة',
    crossLaser: 'مدفع الليزر',
    aimHint: 'اسحب للتصويب بخط الليزر الممتد وأفلت للإطلاق',
    settings: 'الإعدادات',
    victoryTitle: 'مرحلة مكتملة ببراعة!',
    nextStage: 'المرحلة التالية',
    replay: 'إعادة اللعب',
    resume: 'استكمال',
    home: 'الرئيسية',
    gameOverTitle: 'وصل الطوب للأسفل!',
    continueRevive: 'استمر (مسح 3 صفوف — 15 جوهرة)',
    powerUpgrade: 'ترقية قوة الضربة',
    starterUpgrade: 'ترقية كرات البداية',
    equipped: 'مُفعّلة',
    equip: 'تفعيل',
    vipExclusive: 'حصري لـ VIP',
    vipActive: 'عضوية VIP مفعّلة ★',
    missions: 'المهام اليومية',
    claim: 'استلام',
    claimed: 'تم الاستلام',
    spinNow: 'تدوير مجاني!',
    spinWithGems: 'تدوير (15 💎)',
    dailyChest: 'مكافأة الدخول اليومي',
    cozyDark: 'ليلي نيون',
    cozyLight: 'نهاري دافئ',
    watchAdDouble: 'مضاعفة العملات ×2 (شاهد إعلان)',
    watchAdFreeBooster: 'أداة مساعدة مجانية (شاهد إعلان)',
    watchAdRevive: 'استمر مجاناً +5 كرات (شاهد إعلان)',
    watchAdSpin: 'تدوير إضافي مجاني (إعلان AD)',
    watchAdCoins: '+30 عملة ذهبية فورية (إعلان AD)',
    adClaimed: 'تم استلام المكافأة بنجاح!',
  },
  en: {
    appName: 'Zen Brick Breaker',
    appSub: 'Glossy 60 FPS Arcade',
    play: 'Play Now',
    stages: 'Stages',
    daily: 'Daily Challenge',
    endless: 'Endless ∞',
    shop: 'Balls',
    store: 'Store',
    spin: 'Lucky Wheel',
    rescue: 'Rescue',
    share: 'Share',
    more: 'More',
    stageLabel: 'Stage',
    bossStage: 'BOSS STAGE',
    rescueStage: 'Rescue Mission',
    score: 'Score',
    best: 'Best',
    balls: 'Balls',
    recall: 'Pull Down',
    fast2x: 'Speed 2×',
    clearRow: 'Row Smash',
    doubleBalls: '2x Balls',
    squareBomb: 'Mega Bomb',
    crossLaser: 'Laser Gun',
    aimHint: 'Drag to aim with extended guide line & release to launch',
    settings: 'Settings',
    victoryTitle: 'Stage Cleared!',
    nextStage: 'Next Stage',
    replay: 'Replay',
    resume: 'Resume',
    home: 'Home',
    gameOverTitle: 'Bricks Reached the Base!',
    continueRevive: 'Continue (Clear 3 Rows — 15 Gems)',
    powerUpgrade: 'Ball Power Upgrade',
    starterUpgrade: 'Starter Balls Upgrade',
    equipped: 'Equipped',
    equip: 'Equip',
    vipExclusive: 'VIP Exclusive',
    vipActive: 'VIP Pass Active ★',
    missions: 'Daily Missions',
    claim: 'Claim',
    claimed: 'Claimed',
    spinNow: 'FREE SPIN!',
    spinWithGems: 'SPIN (15 💎)',
    dailyChest: 'Daily Login Chest',
    cozyDark: 'Neon Dark',
    cozyLight: 'Warm Light',
    watchAdDouble: 'Double Coins ×2 (Watch AD)',
    watchAdFreeBooster: 'Free Power-up (Watch AD)',
    watchAdRevive: 'Free Revive +5 Balls (Watch AD)',
    watchAdSpin: 'Free Bonus Spin (Watch AD)',
    watchAdCoins: '+30 Gold Coins Instant (Watch AD)',
    adClaimed: 'Reward Claimed!',
  },
};
