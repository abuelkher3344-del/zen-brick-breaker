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
  const { save, t, startGame } = useGame();
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const [chapterIdx, setChapterIdx] = useState(Math.min(7, Math.floor((save.maxUnlockedStage - 1) / 20)));

  const ch = CHAPTERS[chapterIdx];
  const nums = [];
  for (let i = ch.from; i <= Math.min(ch.to, TOTAL_STAGES); i++) nums.push(i);

  const cardClass = isDark ? 'cozy-card-dark text-[#F3F1EC]' : 'cozy-card-light text-[#232B3B]';

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black flex items-center gap-2">
            <Grid className="w-5 h-5 text-[#7CCBB3]" />
            {isAr ? 'خريطة المراحل (160 مرحلة + زعماء)' : '160+ Stages & Bosses'}
          </h2>
          <p className="text-xs opacity-65">
            {isAr ? 'كل مرحلة عاشرة (10، 20، 30...) تحمل معركة زعيم خاصة!' : 'Every 10th level features an armored Boss Battle!'}
          </p>
        </div>
      </div>

      {/* Chapter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CHAPTERS.map((c) => (
          <button
            key={c.id}
            onClick={() => setChapterIdx(c.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition ${
              chapterIdx === c.id
                ? 'bg-[#7CCBB3] text-[#162420] border-[#7CCBB3]'
                : cardClass
            }`}
          >
            {isAr ? c.ar : c.en}
          </button>
        ))}
      </div>

      {/* 20-Stage Grid */}
      <div className="grid grid-cols-4 gap-2.5">
        {nums.map((num) => {
          const isBoss = num % 10 === 0;
          // Stages up to maxUnlockedStage + Boss Stage 10 preview are playable
          const unlocked = num <= save.maxUnlockedStage || num === 10;
          const stars = save.stageStars[num] || 0;
          const isCurrent = num === save.maxUnlockedStage;

          return (
            <button
              key={num}
              disabled={!unlocked}
              onClick={() => startGame('stage', num)}
              className={`relative rounded-2xl p-3 border flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                isCurrent
                  ? 'bg-[#7CCBB3]/25 border-[#7CCBB3] shadow-sm'
                  : isBoss && unlocked
                  ? 'bg-[#A99BE8]/25 border-[#A99BE8]'
                  : unlocked
                  ? cardClass
                  : `${cardClass} opacity-45`
              }`}
            >
              {isBoss && (
                <Crown className="w-3.5 h-3.5 text-[#F6D582] absolute top-1.5 end-1.5" />
              )}
              {!unlocked ? (
                <Lock className="w-4 h-4 opacity-50 my-1" />
              ) : (
                <span className="text-base font-black font-mono">{num}</span>
              )}
              <div className="flex gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-2.5 h-2.5 ${s <= stars ? 'text-[#F6D582] fill-[#F6D582]' : 'text-slate-500/30'}`}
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
