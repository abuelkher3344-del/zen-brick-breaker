// Bilingual AR/EN Arcade Catalog: 3,000 Stages (with Bosses & Easy Rest Levels),
// 16 Glossy Ball Skins, VIP 3-Tier Subscriptions, Starter Pack (+200%), Gift Parade,
// 5-Step Rescue Ladder, Pause Quick Deals, Coins Store & Daily Spin Rewards.

import { MONETIZATION_CONFIG } from '../monetization-config';

const { productIds } = MONETIZATION_CONFIG.googlePlayBilling;

export const TOTAL_STAGES = 3000;

export const BALL_SKINS = [
  { id: 'neon_green', nameAr: 'النيون الأخضر المتوهج', nameEn: 'Neon Green Glow', style: 'neon_green', core: '#39FF88', edge: '#059648', trail: 'rgba(57, 255, 136, 0.58)', currency: 'coins', price: 0, bonusPower: 0 },
  { id: 'pearl', nameAr: 'لؤلؤة زين', nameEn: 'Classic Pearl', style: 'pearl', core: '#FFF7E8', edge: '#DEC5A0', trail: 'rgba(247, 226, 192, 0.44)', currency: 'coins', price: 250, bonusPower: 0 },
  { id: 'wood', nameAr: 'خشب البلوط', nameEn: 'Warm Oak', style: 'wood', core: '#D4A373', edge: '#9C6B43', trail: 'rgba(212, 163, 115, 0.44)', currency: 'coins', price: 350, bonusPower: 0 },
  { id: 'jade', nameAr: 'اليشم الزمردي', nameEn: 'Emerald Jade', style: 'jade', core: '#90DAC3', edge: '#4E9A84', trail: 'rgba(124, 203, 179, 0.46)', currency: 'coins', price: 500, bonusPower: 0 },
  { id: 'sakura', nameAr: 'زهرة الساكورا', nameEn: 'Sakura Pink', style: 'sakura', core: '#FF85B3', edge: '#C8296B', trail: 'rgba(255, 133, 179, 0.48)', currency: 'coins', price: 650, bonusPower: 0 },
  { id: 'crystal', nameAr: 'كريستال جليدي', nameEn: 'Frosted Crystal', style: 'crystal', core: '#7CE8FF', edge: '#0284C7', trail: 'rgba(124, 232, 255, 0.50)', currency: 'coins', price: 850, bonusPower: 1 },
  { id: 'lavender', nameAr: 'قمر اللافندر', nameEn: 'Neon Violet Moon', style: 'moon', core: '#D49BFF', edge: '#7E22CE', trail: 'rgba(196, 132, 252, 0.48)', currency: 'coins', price: 1000, bonusPower: 1 },
  { id: 'terracotta', nameAr: 'شمس البرتقال', nameEn: 'Blaze Sun', style: 'terracotta', core: '#FFAD5C', edge: '#D94B0A', trail: 'rgba(255, 152, 67, 0.48)', currency: 'coins', price: 1200, bonusPower: 1 },
  { id: 'coral', nameAr: 'مرجان نيون', nameEn: 'Neon Coral', style: 'coral', core: '#FF758F', edge: '#BE123C', trail: 'rgba(255, 117, 143, 0.48)', currency: 'coins', price: 1400, bonusPower: 1 },
  { id: 'gold', nameAr: 'الذهب اللامع', nameEn: 'Radiant Gold', style: 'gold', core: '#FFF066', edge: '#D97706', trail: 'rgba(255, 224, 84, 0.54)', currency: 'coins', price: 1800, bonusPower: 2 },
  { id: 'ember', nameAr: 'شعلة النيزك', nameEn: 'Meteor Flame', style: 'ember', core: '#FFBE76', edge: '#C0392B', trail: 'rgba(255, 136, 77, 0.54)', currency: 'gems', price: 35, bonusPower: 2 },
  { id: 'saturn', nameAr: 'كوكب زحل', nameEn: 'Saturn Ring', style: 'planet', core: '#FCE29B', edge: '#B28F5E', trail: 'rgba(252, 226, 155, 0.50)', currency: 'gems', price: 45, bonusPower: 2 },
  { id: 'copper', nameAr: 'نجمة النحاس', nameEn: 'Copper Star', style: 'copper', core: '#F3B48A', edge: '#965A38', trail: 'rgba(243, 180, 138, 0.48)', currency: 'gems', price: 55, bonusPower: 2 },
  { id: 'nebula', nameAr: 'سديم المجرة', nameEn: 'Galaxy Nebula', style: 'nebula', core: '#D8B4FE', edge: '#6D28D9', trail: 'rgba(192, 132, 252, 0.54)', currency: 'gems', price: 70, bonusPower: 3 },
  { id: 'prism', nameAr: 'منشور الزمرد', nameEn: 'Emerald Prism', style: 'prism', core: '#5EFFA8', edge: '#059669', trail: 'rgba(94, 255, 168, 0.54)', currency: 'gems', price: 85, bonusPower: 3 },
  { id: 'royal', nameAr: 'مخمل ملكي (VIP)', nameEn: 'Velvet Royal (VIP)', style: 'royal', core: '#F0ABFC', edge: '#9333EA', trail: 'rgba(240, 171, 252, 0.58)', currency: 'vip', price: 0, bonusPower: 4, vipOnly: true },
  { id: 'aurora', nameAr: 'تاج الشفق (VIP)', nameEn: 'Aurora Crown (VIP)', style: 'aurora', core: '#67E8F9', edge: '#2563EB', trail: 'rgba(103, 232, 249, 0.58)', currency: 'vip', price: 0, bonusPower: 5, vipOnly: true },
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
    boosters: { clearRow: 2, doubleBalls: 2, crossLaser: 2, addFive: 2 },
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
    reward: { vip: true, coins: 300, gems: 30, boosters: { clearRow: 1, doubleBalls: 1, crossLaser: 1, addFive: 1 } },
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
    reward: { vip: true, coins: 1000, gems: 80, boosters: { clearRow: 3, doubleBalls: 3, crossLaser: 3, addFive: 3 } },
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
    reward: { vip: true, coins: 3500, gems: 250, boosters: { clearRow: 8, doubleBalls: 8, crossLaser: 8, addFive: 8 } },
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
    descAr: '600 ذهبي + ×2 كل أداة',
    descEn: '600 Gold + 2x All Items',
    priceAr: '3.99 ر.س',
    priceDisplay: '$0.99',
    accent: 'from-[#38BDF8] to-[#2563EB]',
    reward: { coins: 600, boosters: { clearRow: 2, doubleBalls: 2, crossLaser: 2, addFive: 2 } },
  },
  {
    sku: productIds.pauseSpecialDeal,
    type: 'bundle',
    badgeAr: 'الأفضل',
    badgeEn: 'BEST',
    titleAr: 'حزمة خاصة',
    titleEn: 'Special Pack',
    descAr: '2,000 ذهبي + 30 💎 + ×4 كل أداة',
    descEn: '2,000 Gold + 30 💎 + 4x Items',
    priceAr: '11.99 ر.س',
    priceDisplay: '$2.99',
    accent: 'from-[#FF66B2] to-[#9333EA]',
    reward: { coins: 2000, gems: 30, boosters: { clearRow: 4, doubleBalls: 4, crossLaser: 4, addFive: 4 } },
  },
];

export const STORE_PACKS = [
  {
    sku: productIds.noAds,
    type: 'noads',
    oneTime: true,
    titleAr: 'إزالة جميع الإعلانات للأبد',
    titleEn: 'Remove All Ads Forever',
    descAr: 'لعب صافي بلا انقطاع + 500 عملة ذهبية هدية فورية!',
    descEn: 'Pure uninterrupted gameplay + 500 Bonus Gold Coins!',
    priceDisplay: '$2.99',
    priceAr: '11.99 ر.س',
    badgeAr: 'الأكثر طلباً',
    badgeEn: 'Most Wanted',
    reward: { noAds: true, coins: 500 },
  },
  {
    sku: productIds.coins1000,
    type: 'coins',
    titleAr: 'كيس 1,000 عملة ذهبية',
    titleEn: '1,000 Gold Coins Bag',
    descAr: 'لترقية الكور وشراء الأشكال اللامعة فوراً',
    descEn: 'Upgrade ball power and unlock glossy skins',
    priceDisplay: '$0.99',
    priceAr: '3.99 ر.س',
    reward: { coins: 1000 },
  },
  {
    sku: productIds.coins3000,
    type: 'coins',
    titleAr: 'صندوق 3,500 عملة ذهبية',
    titleEn: '3,500 Gold Coins Chest',
    descAr: '+500 عملة إضافية مجانية مع الصندوق الذهبي!',
    descEn: '+500 bonus gold coins included!',
    priceDisplay: '$2.49',
    priceAr: '9.99 ر.س',
    badgeAr: '+20% إضافي',
    badgeEn: '+20% EXTRA',
    reward: { coins: 3500 },
  },
  {
    sku: productIds.coins8000,
    type: 'coins',
    titleAr: 'خزنة 9,000 عملة ذهبية',
    titleEn: '9,000 Royal Gold Vault',
    descAr: 'خزنة الملوك + 40 جوهرة نادرة هدية!',
    descEn: 'Royal Gold Vault + 40 Bonus Gems!',
    priceDisplay: '$4.99',
    priceAr: '18.99 ر.س',
    badgeAr: 'أفضل قيمة',
    badgeEn: 'Best Value',
    reward: { coins: 9000, gems: 40 },
  },
  {
    sku: productIds.boosterMega,
    type: 'bundle',
    titleAr: 'حزمة الأدوات التكتيكية ×5',
    titleEn: '5x All Tactical Boosters',
    descAr: '5 تدمير صف + 5 مضاعفة ×2 + 5 ليزر + 5 (+5 كرات)',
    descEn: '5 Clear Row + 5 Double + 5 Laser + 5 Extra Balls',
    priceDisplay: '$1.99',
    priceAr: '7.99 ر.س',
    badgeAr: 'خصم 50%',
    badgeEn: '50% OFF',
    reward: { boosters: { clearRow: 5, doubleBalls: 5, crossLaser: 5, addFive: 5 } },
  },
  {
    sku: productIds.gems200,
    type: 'gems',
    titleAr: 'حقيبة 200 جوهرة نادرة',
    titleEn: '200 Rare Gems Pouch',
    descAr: 'افتح الكرات النادرة والكواكب والإنعاش الفوري',
    descEn: 'Unlock rare planet skins & instant revives',
    priceDisplay: '$2.99',
    priceAr: '11.99 ر.س',
    reward: { gems: 200 },
  },
];

// 5-Step Gift Parade Sequential Ladder (Orange -> Red -> Pink -> Rose -> Purple)
export const GIFT_PARADE_STEPS = [
  {
    step: 0,
    kind: 'free',
    gradient: 'from-[#FF9F1C] to-[#F97316]',
    border: 'border-[#FFE08A]',
    titleAr: 'الهدية 1 — مجانية فورية 🎁',
    titleEn: 'Gift 1 — Instant Freebie 🎁',
    descAr: '+200 عملة ذهبية + 1 تدمير صف',
    descEn: '+200 Gold Coins + 1 Clear Row',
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
    descAr: '+350 عملة ذهبية + 10 جواهر + 1 ليزر متقاطع',
    descEn: '+350 Gold + 10 Gems + 1 Cross Laser',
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
    descAr: '+300 عملة ذهبية + 2 مضاعفة كرات ×2',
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
    descEn: '+1,500 Gold + 45 Gems + 3x All Boosters',
    btnAr: '3.99 ر.س',
    btnEn: '$0.99',
    reward: { coins: 1500, gems: 45, boosters: { clearRow: 3, doubleBalls: 3, crossLaser: 3, addFive: 3 } },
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
    descEn: '+1,000 Gold + 50 Gems + 5x All Boosters!',
    btnAr: 'استلام الكنز مجاناً!',
    btnEn: 'CLAIM GRAND PRIZE!',
    reward: { coins: 1000, gems: 50, boosters: { clearRow: 5, doubleBalls: 5, crossLaser: 5, addFive: 5 } },
  },
];

// 5-Step Rescue Mini-Game Ladder (Top to Bottom)
export const RESCUE_STEPS = [
  {
    step: 1,
    titleAr: 'المرحلة 1 — كسر القفل الأول',
    titleEn: 'Stage 1 — Break First Lock',
    descAr: '+150 ذهبي + 1 تدمير صف',
    descEn: '+150 Gold + 1 Clear Row',
    stageSeed: 901,
    reward: { coins: 150, boosters: { clearRow: 1 } },
  },
  {
    step: 2,
    titleAr: 'المرحلة 2 — اختراق الحراس',
    titleEn: 'Stage 2 — Breach the Guards',
    descAr: '+250 ذهبي + 1 ليزر متقاطع',
    descEn: '+250 Gold + 1 Cross Laser',
    stageSeed: 902,
    reward: { coins: 250, boosters: { crossLaser: 1 } },
  },
  {
    step: 3,
    titleAr: 'المرحلة 3 — تحرير السلسلة',
    titleEn: 'Stage 3 — Snap the Chains',
    descAr: '+400 ذهبي + 15 جوهرة',
    descEn: '+400 Gold + 15 Gems',
    stageSeed: 903,
    reward: { coins: 400, gems: 15 },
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
    descEn: '+1,200 Gold + 40 Gems + 2x All Boosters',
    stageSeed: 905,
    reward: { coins: 1200, gems: 40, boosters: { clearRow: 2, doubleBalls: 2, crossLaser: 2, addFive: 2 } },
  },
];

export const SPIN_REWARDS = [
  { id: 'c150', icon: '🪙', shortAr: '150', shortEn: '150', labelAr: '150 عملة ذهبية', labelEn: '150 Gold Coins', color: '#16A34A', reward: { coins: 150 } },
  { id: 'bRow', icon: '💥', shortAr: 'صف', shortEn: 'ROW', labelAr: 'أداة تدمير صف', labelEn: 'Clear Row Booster', color: '#F97316', reward: { booster: 'clearRow', qty: 1 } },
  { id: 'c300', icon: '🪙', shortAr: '300', shortEn: '300', labelAr: '300 عملة ذهبية', labelEn: '300 Gold Coins', color: '#0284C7', reward: { coins: 300 } },
  { id: 'bLas', icon: '⚡', shortAr: 'ليزر', shortEn: 'LASER', labelAr: 'أداة ليزر متقاطع', labelEn: 'Cross Laser', color: '#E11D48', reward: { booster: 'crossLaser', qty: 1 } },
  { id: 'g25', icon: '💎', shortAr: '25', shortEn: '25', labelAr: '25 جوهرة نادرة', labelEn: '25 Rare Gems', color: '#7C3AED', reward: { gems: 25 } },
  { id: 'b2x', icon: '🔥', shortAr: '×2', shortEn: '×2', labelAr: 'مضاعفة الكرات ×2', labelEn: '2x Balls', color: '#0D9488', reward: { booster: 'doubleBalls', qty: 1 } },
  { id: 'c500', icon: '🪙', shortAr: '500', shortEn: '500', labelAr: '500 عملة ذهبية!', labelEn: '500 Gold Coins!', color: '#D97706', reward: { coins: 500 } },
  { id: 'jack', icon: '👑', shortAr: '500★', shortEn: '500★', labelAr: 'الجائزة الكبرى: 500 ذهبي + 20 جوهرة!', labelEn: 'JACKPOT: 500 Gold + 20 Gems!', color: '#B91C1C', isJackpot: true, reward: { coins: 500, gems: 20 } },
];

export const DAILY_MISSIONS_TEMPLATE = [
  { id: 'm_bricks', titleAr: 'حطّم 60 طوبة بأي وضع', titleEn: 'Break 60 bricks in any mode', target: 60, rewardCoins: 220, rewardGems: 5 },
  { id: 'm_stages', titleAr: 'أنهِ مرحلتين بنجاح', titleEn: 'Clear 2 stages cleanly', target: 2, rewardCoins: 300, rewardGems: 8 },
  { id: 'm_boosters', titleAr: 'استخدم أداتين مساعدتين', titleEn: 'Use 2 tactical boosters', target: 2, rewardCoins: 180, rewardGems: 6 },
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
  return stageNum > 1 && stageNum % 5 === 0 && stageNum % 10 !== 0;
}

/**
 * Deterministic generator supporting ALL 3,000 progressive stages:
 * - Boss Battles every 10th level (10, 20, 30... 3000)
 * - Relaxing Easy Rest Stages every 5th non-10 level (5, 15, 25...)
 * - Smooth logarithmic difficulty scaling up to Stage 3000 so late stages remain exciting & beatable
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
  const cols = 7;
  const isBoss = !isDaily && !isRescue && stageNum % 10 === 0;
  const isRest = !isDaily && !isRescue && isEasyRestStage(stageNum);

  // Smooth curve across 3,000 stages (prevents absurd numbers while steadily rewarding upgrades)
  const tierScale = stageNum <= 100
    ? 5 + stageNum * 2.1
    : 215 + Math.pow(stageNum - 100, 0.72) * 4.2;

  const baseHp = isDaily
    ? 22
    : isRescue
    ? Math.max(8, Math.round(10 + (stageNum % 10) * 6))
    : Math.max(4, Math.round(tierScale * (isRest ? 0.68 : 1.0)));

  const patternIdx = isDaily ? Math.floor(rand() * 10) : (stageNum - 1) % 10;
  const rows = isBoss ? 6 : isRest ? 4 : Math.min(8, 4 + Math.floor((stageNum % 60) / 15) + (isDaily ? 2 : 0));

  const entities = [];

  if (isBoss) {
    const bossHp = Math.round(baseHp * 7.2);
    entities.push({
      id: `boss-${stageNum}`,
      kind: 'boss',
      col: 2,
      row: 1,
      colSpan: 3,
      rowSpan: 2,
      hp: bossHp,
      maxHp: bossHp,
      armored: true,
    });
    const guardCols = [0, 1, 5, 6];
    for (const c of guardCols) {
      const hp = Math.max(4, Math.round(baseHp * (0.9 + rand() * 0.45)));
      entities.push({
        id: `b-1-${c}`,
        kind: c === 1 ? 'tri_bl' : c === 5 ? 'tri_br' : 'rect',
        col: c,
        row: 1,
        colSpan: 1,
        rowSpan: 1,
        hp,
        maxHp: hp,
        armored: c === 0 || c === 6,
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
      if (c === 1 || c === 5) {
        entities.push({ id: `orb-eb-${c}`, kind: 'extra_ball', col: c, row: 4, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
      } else if (c === 3) {
        entities.push({ id: `orb-las-${c}`, kind: 'laser_orb', col: c, row: 4, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
      } else {
        const hp = Math.round(baseHp * 0.9);
        entities.push({ id: `b-4-${c}`, kind: 'rect', col: c, row: 4, colSpan: 1, rowSpan: 1, hp, maxHp: hp, armored: false });
      }
    }
    return {
      cols,
      isBoss: true,
      isRest: false,
      stageNum,
      isDaily,
      isRescue,
      recommendedBalls: Math.min(60, 14 + Math.floor(Math.sqrt(stageNum) * 2.2)),
      entities,
    };
  }

  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      let place = false;
      let shape = 'rect';
      const distCenter = Math.abs(c - 3);

      switch (patternIdx) {
        case 0:
          place = distCenter <= r - 1 && r <= 5;
          if (place && distCenter === r - 1 && r > 1) shape = c < 3 ? 'tri_tl' : 'tri_tr';
          break;
        case 1:
          place = distCenter + Math.abs(r - 3) <= 3;
          if (place && distCenter + Math.abs(r - 3) === 3 && c !== 3) shape = r < 3 ? (c < 3 ? 'tri_tl' : 'tri_tr') : c < 3 ? 'tri_bl' : 'tri_br';
          break;
        case 2:
          place = c <= 1 || c >= 5 || (r === 2 && c === 3);
          break;
        case 3:
          place = r <= 2 || c === 0 || c === 6 || (r === 4 && c >= 2 && c <= 4);
          break;
        case 4:
          place = (r + c) % 2 === 0;
          break;
        case 5:
          place = (r + c) % 3 !== 1;
          if (place && (r + c) % 3 === 2) shape = 'tri_br';
          break;
        case 6:
          place =
            (r === 1 && (c === 1 || c === 2 || c === 4 || c === 5)) ||
            (r === 2 && c >= 0 && c <= 6) ||
            (r === 3 && c >= 1 && c <= 5) ||
            (r === 4 && c >= 2 && c <= 4) ||
            (r === 5 && c === 3);
          break;
        case 7:
          place = r === 1 || r === rows || c === 1 || c === 5 || (r === 3 && c === 3);
          break;
        case 8:
          place = Math.abs(distCenter - (r % 4)) <= 1;
          if (place && c === 0) shape = 'tri_bl';
          if (place && c === 6) shape = 'tri_br';
          break;
        default:
          place = rand() > 0.28;
          if (place && rand() > 0.78) shape = rand() > 0.5 ? 'tri_bl' : 'tri_br';
          break;
      }

      if (!place) {
        const roll = rand();
        if (roll < 0.1) {
          entities.push({ id: `eb-${r}-${c}`, kind: 'extra_ball', col: c, row: r, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
        } else if (roll < 0.15) {
          entities.push({ id: `coin-${r}-${c}`, kind: 'coin_orb', col: c, row: r, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
        } else if (roll < 0.19 && r >= 2) {
          entities.push({ id: `las-${r}-${c}`, kind: 'laser_orb', col: c, row: r, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
        }
        continue;
      }

      const armored = !isRest && (stageNum >= 4 || isDaily) && shape === 'rect' && rand() < 0.14;
      const mult = armored ? 1.4 : 0.75 + rand() * 0.5;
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
      });
    }
  }

  if (!entities.some((e) => e.kind === 'extra_ball')) {
    entities.push({ id: 'eb-safe-1', kind: 'extra_ball', col: 3, row: rows + 1, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
  }

  return {
    cols,
    isBoss: false,
    isRest,
    stageNum,
    isDaily,
    isRescue,
    recommendedBalls: isDaily ? 16 : isRescue ? 18 : Math.min(55, 10 + Math.floor(Math.sqrt(stageNum) * 1.8)),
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
    shop: 'الكور والأدوات',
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
    fast2x: 'سرعة ×2',
    clearRow: 'تدمير الصف',
    doubleBalls: 'مضاعفة ×2',
    crossLaser: 'ليزر متقاطع',
    addFive: '+5 كرات',
    aimHint: 'اسحب للأمام أو للخلف للتصويب بدقة الدرجات وأفلت للإطلاق',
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
    watchAdCoins: '+300 ذهبي و +10 جواهر (إعلان AD)',
    adClaimed: 'تم استلام المكافأة بنجاح!',
  },
  en: {
    appName: 'Zen Brick Breaker',
    appSub: 'Glossy 60 FPS Arcade',
    play: 'Play Now',
    stages: 'Stages',
    daily: 'Daily Challenge',
    endless: 'Endless ∞',
    shop: 'Balls & Gear',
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
    recall: 'Recall',
    fast2x: '2x Speed',
    clearRow: 'Clear Row',
    doubleBalls: '2x Balls',
    crossLaser: 'Cross Laser',
    addFive: '+5 Balls',
    aimHint: 'Drag forward or pull back to aim (with degree gauge) & release',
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
    watchAdFreeBooster: 'Free Booster (Watch AD)',
    watchAdRevive: 'Free Revive +5 Balls (Watch AD)',
    watchAdSpin: 'Free Bonus Spin (Watch AD)',
    watchAdCoins: '+300 Gold & +10 Gems (Watch AD)',
    adClaimed: 'Reward Claimed!',
  },
};
