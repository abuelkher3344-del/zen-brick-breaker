import React, { useState } from 'react';
import { Crown, Lock, Star, Grid } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { TOTAL_STAGES } from '../data/gameCatalog';

const CHAPTERS = [
  { id: 0, from: 1, to: 20, ar: 'واحة الهدوء (1-20)', en: 'Calm Oasis (1-20)' },
  { id: 1, from: 21, to: 40, ar: 'حديقة الكريستال (21-40)', en: 'Crystal Garden (21-40)' },
  { id: 2, from: 41, to: 60, ar: 'تلال الفخار (41-60)', en: 'Terracotta Hills (41-60)' },
  { id: 3, from: 61, to: 80, ar: 'قمر اللافندر (61-80)', en: 'Lavender Moon (61-80)' },
  { id: 4, from: 81, to: 100, ar: 'قلعة الزعماء (81-100)', en: 'Boss Citadel (81-100)' },
  { id: 5, from: 101, to: 120, ar: 'مدار زحل (101-120)', en: 'Saturn Orbit (101-120)' },
  { id: 6, from: 121, to: 140, ar: 'حرير السديم (121-140)', en: 'Nebula Silk (121-140)' },
  { id: 7, from: 141, to: 160, ar: 'قمة الشفق (141-160)', en: 'Aurora Summit (141-160)' },
];

export default function StagesView() {
  const { save, startGame } = useGame();
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const [chapterIdx, setChapterIdx] = useState(Math.min(7, Math.floor((save.maxUnlockedStage - 1) / 20)));

  const ch = CHAPTERS[chapterIdx];
  const nums = [];
  for (let i = ch.from; i <= Math.min(ch.to, TOTAL_STAGES); i++) nums.push(i);

  const cardClass = isDark ? 'cozy-card-dark text-white' : 'cozy-card-light text-[#182234]';

  return (
    <div className="cozy-scroll flex-1 w-full px-4 sm:px-6 md:px-8 py-4 md:py-6 space-y-4 md:space-y-5 pb-28 md:pb-32">
      <div>
        <h2 className="text-xl md:text-2xl font-black flex items-center gap-2">
          <Grid className="w-6 h-6 md:w-7 md:h-7 text-[#43E6BA]" />
          {isAr ? 'خريطة المراحل (160 مرحلة + زعماء)' : '160+ Stages & Bosses'}
        </h2>
        <p className="text-sm md:text-base font-semibold opacity-80 mt-0.5">
          {isAr ? 'كل مرحلة عاشرة (10، 20، 30...) تحمل معركة زعيم خاصة!' : 'Every 10th level features an armored Boss Battle!'}
        </p>
      </div>

      <div className="flex flex-wrap md:flex-nowrap gap-2 overflow-x-auto pb-1">
        {CHAPTERS.map((c) => (
          <button
            key={c.id}
            onClick={() => setChapterIdx(c.id)}
            className={`px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-black whitespace-nowrap border transition ${
              chapterIdx === c.id ? 'bg-[#43E6BA] text-[#0B241D] border-[#43E6BA]' : cardClass
            }`}
          >
            {isAr ? c.ar : c.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2.5 md:gap-3.5">
        {nums.map((num) => {
          const isBoss = num % 10 === 0;
          const unlocked = num <= save.maxUnlockedStage || num === 10;
          const stars = save.stageStars[num] || 0;
          const isCurrent = num === save.maxUnlockedStage;

          return (
            <button
              key={num}
              disabled={!unlocked}
              onClick={() => startGame('stage', num)}
              className={`relative rounded-2xl p-3.5 border-2 flex flex-col items-center justify-center gap-1.5 transition active:scale-95 ${
                isCurrent
                  ? 'bg-[#43E6BA]/25 border-[#43E6BA] shadow-md'
                  : isBoss && unlocked
                  ? 'bg-[#A88FFF]/30 border-[#A88FFF]'
                  : unlocked
                  ? cardClass
                  : `${cardClass} opacity-45`
              }`}
            >
              {isBoss && <Crown className="w-4 h-4 text-[#FFD45C] absolute top-1.5 end-1.5" />}
              {!unlocked ? (
                <Lock className="w-5 h-5 opacity-60 my-1" />
              ) : (
                <span className="text-lg font-black font-mono">{num}</span>
              )}
              <div className="flex gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-3 h-3 ${s <= stars ? 'text-[#FFD45C] fill-[#FFD45C]' : 'text-slate-500/30'}`}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
