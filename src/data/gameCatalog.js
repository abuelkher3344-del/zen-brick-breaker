// Bilingual AR/EN catalog, 16 Ball Skins & Trails, Store Packs, Daily Spin, Missions & 160+ Stage Generator
import { MONETIZATION_CONFIG } from '../monetization-config';

const { productIds } = MONETIZATION_CONFIG.googlePlayBilling;

export const BALL_SKINS = [
  { id: 'neon_green', nameAr: 'النيون الأخضر المتوهج', nameEn: 'Neon Green Glow', style: 'neon_green', core: '#39FF88', edge: '#059648', trail: 'rgba(57, 255, 136, 0.58)', currency: 'coins', price: 0, bonusPower: 0 },
  { id: 'pearl', nameAr: 'لؤلؤة زين', nameEn: 'Classic Pearl', style: 'pearl', core: '#FFF7E8', edge: '#DEC5A0', trail: 'rgba(247, 226, 192, 0.44)', currency: 'coins', price: 250, bonusPower: 0 },
  { id: 'wood', nameAr: 'خشب البلوط', nameEn: 'Warm Oak', style: 'wood', core: '#D4A373', edge: '#9C6B43', trail: 'rgba(212, 163, 115, 0.42)', currency: 'coins', price: 350, bonusPower: 0 },
  { id: 'jade', nameAr: 'اليشم الهادئ', nameEn: 'Sage Jade', style: 'jade', core: '#90DAC3', edge: '#4E9A84', trail: 'rgba(124, 203, 179, 0.44)', currency: 'coins', price: 500, bonusPower: 0 },
  { id: 'sakura', nameAr: 'زهرة الساكورا', nameEn: 'Sakura Petal', style: 'sakura', core: '#F4BAC7', edge: '#CE7F93', trail: 'rgba(244, 186, 199, 0.44)', currency: 'coins', price: 650, bonusPower: 0 },
  { id: 'crystal', nameAr: 'كريستال جليدي', nameEn: 'Frosted Crystal', style: 'crystal', core: '#BBE4F8', edge: '#69A3CE', trail: 'rgba(146, 197, 238, 0.46)', currency: 'coins', price: 850, bonusPower: 1 },
  { id: 'lavender', nameAr: 'قمر اللافندر', nameEn: 'Lavender Moon', style: 'moon', core: '#CFC5FA', edge: '#887AC8', trail: 'rgba(188, 176, 242, 0.45)', currency: 'coins', price: 1000, bonusPower: 1 },
  { id: 'terracotta', nameAr: 'شمس الفخار', nameEn: 'Terracotta Sun', style: 'terracotta', core: '#F4B694', edge: '#C77A54', trail: 'rgba(242, 178, 140, 0.45)', currency: 'coins', price: 1200, bonusPower: 1 },
  { id: 'coral', nameAr: 'مرجان المحيط', nameEn: 'Ocean Coral', style: 'coral', core: '#F1A69B', edge: '#C66A61', trail: 'rgba(241, 166, 155, 0.45)', currency: 'coins', price: 1400, bonusPower: 1 },
  { id: 'gold', nameAr: 'الذهب المطفي', nameEn: 'Brushed Gold', style: 'gold', core: '#FCE29B', edge: '#C99B3E', trail: 'rgba(246, 213, 130, 0.5)', currency: 'coins', price: 1800, bonusPower: 2 },
  { id: 'ember', nameAr: 'الجمر الهادئ', nameEn: 'Cozy Ember', style: 'ember', core: '#F8BE8C', edge: '#C95B48', trail: 'rgba(242, 148, 108, 0.5)', currency: 'gems', price: 35, bonusPower: 2 },
  { id: 'saturn', nameAr: 'كوكب زحل', nameEn: 'Saturn Ring', style: 'planet', core: '#EBD3A9', edge: '#B28F5E', trail: 'rgba(235, 211, 169, 0.48)', currency: 'gems', price: 45, bonusPower: 2 },
  { id: 'copper', nameAr: 'بوصلة النحاس', nameEn: 'Copper Compass', style: 'copper', core: '#E3B08D', edge: '#965A38', trail: 'rgba(227, 176, 141, 0.46)', currency: 'gems', price: 55, bonusPower: 2 },
  { id: 'nebula', nameAr: 'حرير السديم', nameEn: 'Nebula Silk', style: 'nebula', core: '#C8B8F6', edge: '#6972B9', trail: 'rgba(176, 160, 238, 0.5)', currency: 'gems', price: 70, bonusPower: 3 },
  { id: 'prism', nameAr: 'منشور الزمرد', nameEn: 'Emerald Prism', style: 'prism', core: '#8EE0C8', edge: '#3D8E7D', trail: 'rgba(142, 224, 200, 0.52)', currency: 'gems', price: 85, bonusPower: 3 },
  { id: 'royal', nameAr: 'مخمل ملكي (VIP)', nameEn: 'Velvet Royal (VIP)', style: 'royal', core: '#E8C5F8', edge: '#8953A8', trail: 'rgba(218, 174, 245, 0.54)', currency: 'vip', price: 0, bonusPower: 4, vipOnly: true },
  { id: 'aurora', nameAr: 'تاج الشفق (VIP)', nameEn: 'Aurora Crown (VIP)', style: 'aurora', core: '#A8F0DB', edge: '#5A8EC9', trail: 'rgba(148, 224, 212, 0.56)', currency: 'vip', price: 0, bonusPower: 5, vipOnly: true },
];

export const STORE_PACKS = [
  {
    sku: productIds.vipPass,
    type: 'vip',
    titleAr: 'عضوية VIP / بدون إعلانات',
    titleEn: 'VIP Pass / No Ads',
    descAr: 'مكافآت يومية ومراحل مضاعفة ×2 + كرتين VIP حصريتين + +1 لفة عجلة مجانية يومياً + 100 جوهرة فورية',
    descEn: '2x Stage & Daily Rewards + 2 Exclusive VIP Balls + Extra Daily Spin + 100 Instant Gems',
    priceDisplay: '$4.99',
    priceAr: '18.99 ر.س / شهر',
    badgeAr: 'الأكثر توفيراً',
    badgeEn: 'Best Value',
    reward: { vip: true, gems: 100, coins: 1500 },
  },
  {
    sku: productIds.starterBundle,
    type: 'bundle',
    titleAr: 'حزمة الانطلاقة الذكية',
    titleEn: 'Zen Starter Bundle',
    descAr: '2,500 عملة + 80 جوهرة + 3 من كل أداة مساعدة تكتيكية',
    descEn: '2,500 Coins + 80 Gems + 3 of every Tactical Booster',
    priceDisplay: '$1.99',
    priceAr: '7.99 ر.س',
    badgeAr: 'خصم 60%',
    badgeEn: '60% OFF',
    reward: { coins: 2500, gems: 80, boosters: { clearRow: 3, doubleBalls: 3, crossLaser: 3, addFive: 3 } },
  },
  {
    sku: productIds.coins3000,
    type: 'coins',
    titleAr: 'صندوق 3,000 عملة ذهبية',
    titleEn: '3,000 Cozy Coins Chest',
    descAr: 'لترقية قوة الكرات وفتح أشكال جديدة فوراً',
    descEn: 'Upgrade Ball Power and unlock new matte skins',
    priceDisplay: '$0.99',
    priceAr: '3.99 ر.س',
    reward: { coins: 3000 },
  },
  {
    sku: productIds.gems200,
    type: 'gems',
    titleAr: 'حقيبة 200 جوهرة نادرة',
    titleEn: '200 Rare Gems Pouch',
    descAr: 'افتح الكرات النادرة والكواكب واشترِ أدوات مساعدة',
    descEn: 'Unlock rare planet & crystal skins + boosters',
    priceDisplay: '$2.99',
    priceAr: '11.99 ر.س',
    reward: { gems: 200 },
  },
];

export const SPIN_REWARDS = [
  { id: 'c150', icon: '🪙', shortAr: '150', shortEn: '150', labelAr: '150 عملة ذهبية', labelEn: '150 Coins', color: '#10B981', reward: { coins: 150 } },
  { id: 'g10', icon: '💎', shortAr: '10', shortEn: '10', labelAr: '10 جواهر', labelEn: '10 Gems', color: '#7C3AED', reward: { gems: 10 } },
  { id: 'bRow', icon: '💥', shortAr: 'صف', shortEn: 'ROW', labelAr: 'أداة تدمير صف', labelEn: 'Clear Row', color: '#F97316', reward: { booster: 'clearRow', qty: 1 } },
  { id: 'c300', icon: '🪙', shortAr: '300', shortEn: '300', labelAr: '300 عملة ذهبية', labelEn: '300 Coins', color: '#0284C7', reward: { coins: 300 } },
  { id: 'bLas', icon: '⚡', shortAr: 'ليزر', shortEn: 'LASER', labelAr: 'أداة ليزر متقاطع', labelEn: 'Cross Laser', color: '#E11D48', reward: { booster: 'crossLaser', qty: 1 } },
  { id: 'g25', icon: '💎', shortAr: '25', shortEn: '25', labelAr: '25 جوهرة نادرة', labelEn: '25 Rare Gems', color: '#D97706', reward: { gems: 25 } },
  { id: 'b2x', icon: '🔥', shortAr: '×2', shortEn: '×2', labelAr: 'مضاعفة الكرات ×2', labelEn: '2x Balls', color: '#0D9488', reward: { booster: 'doubleBalls', qty: 1 } },
  { id: 'jack', icon: '👑', shortAr: '600★', shortEn: '600★', labelAr: 'الجائزة الكبرى: 600 عملة + 15 جوهرة!', labelEn: 'JACKPOT: 600 Coins + 15 Gems!', color: '#B45309', isJackpot: true, reward: { coins: 600, gems: 15 } },
];

export const DAILY_MISSIONS_TEMPLATE = [
  { id: 'm_bricks', titleAr: 'حطّم 60 طوبة بأي وضع', titleEn: 'Break 60 bricks in any mode', target: 60, rewardCoins: 220, rewardGems: 5 },
  { id: 'm_stages', titleAr: 'أنهِ مرحلتين بنجاح', titleEn: 'Clear 2 stages cleanly', target: 2, rewardCoins: 300, rewardGems: 8 },
  { id: 'm_boosters', titleAr: 'استخدم أداتين مساعدتين', titleEn: 'Use 2 tactical boosters', target: 2, rewardCoins: 180, rewardGems: 6 },
];

export const TOTAL_STAGES = 160;

// Deterministic PRNG for reproducible 160+ stage layouts and Daily Challenge puzzles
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

export function generateStageSpec(stageNum, isDaily = false) {
  const seed = isDaily
    ? getTodayDateKey()
        .split('')
        .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 777)
    : stageNum * 2654435761;
  const rand = mulberry32(seed);
  const cols = 7;
  const isBoss = !isDaily && stageNum % 10 === 0;
  const baseHp = isDaily
    ? 22
    : Math.max(4, Math.round(5 + stageNum * 2.4 + Math.floor(stageNum / 10) * 6));

  const patternIdx = isDaily ? Math.floor(rand() * 8) : (stageNum - 1) % 10;
  const rows = isBoss ? 6 : Math.min(8, 4 + Math.floor((stageNum + 2) / 14) + (isDaily ? 2 : 0));

  const entities = [];

  if (isBoss) {
    // Giant 2x2 Boss Block centered in rows 1..2, cols 2..3 (span 3 cols for grand presence!)
    const bossHp = Math.round(baseHp * 7.5);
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
    // Flank guards & angled triangles
    const guardCols = [0, 1, 5, 6];
    for (const c of guardCols) {
      const hp = Math.max(4, Math.round(baseHp * (0.9 + rand() * 0.5)));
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
    // Lower shield row with pickups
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
      stageNum,
      isDaily,
      recommendedBalls: Math.min(45, 14 + Math.floor(stageNum / 3)),
      entities,
    };
  }

  // 10 distinct geometric level archetypes for 160+ stages
  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      let place = false;
      let shape = 'rect';
      const distCenter = Math.abs(c - 3);

      switch (patternIdx) {
        case 0: // Classic Pyramid
          place = distCenter <= r - 1 && r <= 5;
          if (place && distCenter === r - 1 && r > 1) shape = c < 3 ? 'tri_tl' : 'tri_tr';
          break;
        case 1: // Diamond Gem
          place = distCenter + Math.abs(r - 3) <= 3;
          if (place && distCenter + Math.abs(r - 3) === 3 && c !== 3) shape = r < 3 ? (c < 3 ? 'tri_tl' : 'tri_tr') : c < 3 ? 'tri_bl' : 'tri_br';
          break;
        case 2: // Twin Towers
          place = c <= 1 || c >= 5 || (r === 2 && c === 3);
          break;
        case 3: // Cozy Archway
          place = r <= 2 || c === 0 || c === 6 || (r === 4 && c >= 2 && c <= 4);
          break;
        case 4: // Checkerboard Harmony
          place = (r + c) % 2 === 0;
          break;
        case 5: // Diagonal Cascades
          place = (r + c) % 3 !== 1;
          if (place && (r + c) % 3 === 2) shape = 'tri_br';
          break;
        case 6: // Heart / Zen Crest
          place =
            (r === 1 && (c === 1 || c === 2 || c === 4 || c === 5)) ||
            (r === 2 && c >= 0 && c <= 6) ||
            (r === 3 && c >= 1 && c <= 5) ||
            (r === 4 && c >= 2 && c <= 4) ||
            (r === 5 && c === 3);
          break;
        case 7: // Fortress Walls
          place = r === 1 || r === rows || c === 1 || c === 5 || (r === 3 && c === 3);
          break;
        case 8: // Chevron Waves
          place = Math.abs(distCenter - (r % 4)) <= 1;
          if (place && c === 0) shape = 'tri_bl';
          if (place && c === 6) shape = 'tri_br';
          break;
        default: // Dense Honeycomb
          place = rand() > 0.28;
          if (place && rand() > 0.78) shape = rand() > 0.5 ? 'tri_bl' : 'tri_br';
          break;
      }

      if (!place) {
        // Place helpful orbs in open pockets
        const roll = rand();
        if (roll < 0.09) {
          entities.push({ id: `eb-${r}-${c}`, kind: 'extra_ball', col: c, row: r, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
        } else if (roll < 0.13) {
          entities.push({ id: `coin-${r}-${c}`, kind: 'coin_orb', col: c, row: r, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
        } else if (roll < 0.16 && r >= 2) {
          entities.push({ id: `las-${r}-${c}`, kind: 'laser_orb', col: c, row: r, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
        }
        continue;
      }

      const armored = (stageNum >= 4 || isDaily) && shape === 'rect' && rand() < 0.14;
      const mult = armored ? 1.45 : 0.75 + rand() * 0.55;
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

  // Guarantee at least 2 extra_ball orbs if none were spawned
  if (!entities.some((e) => e.kind === 'extra_ball')) {
    entities.push({ id: 'eb-safe-1', kind: 'extra_ball', col: 3, row: rows + 1, colSpan: 1, rowSpan: 1, hp: 1, maxHp: 1 });
  }

  return {
    cols,
    isBoss: false,
    stageNum,
    isDaily,
    recommendedBalls: isDaily ? 16 : Math.min(40, 10 + Math.floor(stageNum / 4)),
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
    endless: 'البقاء اللانهائي',
    shop: 'متجر الكور',
    store: 'الحزم و VIP',
    spin: 'عجلة الحظ',
    stageLabel: 'المرحلة',
    bossStage: 'مرحلة الزعيم',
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
    replay: 'إعادة',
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
    spinNow: 'لف العجلة مجاناً!',
    spinWithGems: 'لف بـ 15 جوهرة',
    dailyChest: 'مكافأة الدخول اليومي',
    cozyDark: 'ليلي مشرق',
    cozyLight: 'نهاري دافئ',
    watchAdDouble: 'مضاعفة العملات ×2 (شاهد إعلان)',
    watchAdFreeBooster: 'أداة مساعدة مجانية (شاهد إعلان)',
    watchAdRevive: 'استمر مجاناً +5 كرات (شاهد إعلان)',
    watchAdSpin: 'لفة إضافية مجانية (شاهد إعلان)',
    watchAdCoins: '+300 عملة و +10 جواهر (شاهد إعلان)',
    adClaimed: 'تمت مضاعفة المكافأة بنجاح!',
  },
  en: {
    appName: 'Zen Brick Breaker',
    appSub: 'Crisp 60 FPS Physics',
    play: 'Play Now',
    stages: 'Stages',
    daily: 'Daily Challenge',
    endless: 'Endless Mode',
    shop: 'Ball Shop',
    store: 'Store & VIP',
    spin: 'Daily Spin',
    stageLabel: 'Stage',
    bossStage: 'BOSS STAGE',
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
    spinNow: 'Free Daily Spin!',
    spinWithGems: 'Spin for 15 Gems',
    dailyChest: 'Daily Login Chest',
    cozyDark: 'Crisp Dark',
    cozyLight: 'Warm Light',
    watchAdDouble: 'Double Coins ×2 (Watch Ad)',
    watchAdFreeBooster: 'Free Booster (Watch Ad)',
    watchAdRevive: 'Free Revive +5 Balls (Watch Ad)',
    watchAdSpin: 'Free Bonus Spin (Watch Ad)',
    watchAdCoins: '+300 Coins & +10 Gems (Watch Ad)',
    adClaimed: 'Ad Reward Claimed!',
  },
};
