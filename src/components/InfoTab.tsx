import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { INFO_ARTICLES, NEWS_ITEMS } from '../data/plumsData';
import type { InfoArticle, NewsItem } from '../types/plums';
import { BottomSheet } from './BottomSheet';

interface InfoTabProps {
  lang: 'ru' | 'en';
}

export function InfoTab({ lang }: InfoTabProps) {
  const [newsIndex, setNewsIndex] = useState(0);
  const [openArticle, setOpenArticle] = useState<InfoArticle | null>(null);
  const [openNews, setOpenNews] = useState<NewsItem | null>(null);

  const currentNews = NEWS_ITEMS[newsIndex]!;

  const prevNews = () => setNewsIndex((i) => (i - 1 + NEWS_ITEMS.length) % NEWS_ITEMS.length);
  const nextNews = () => setNewsIndex((i) => (i + 1) % NEWS_ITEMS.length);

  return (
    <div className="space-y-2.5 pb-6">
      {/* 5 Vertical Info Banner Cards (Screenshot 7) */}
      <div className="space-y-2.5">
        {INFO_ARTICLES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpenArticle(item)}
            className="relative w-full h-[80px] rounded-[20px] bg-[#0b0a0e]/95 border border-white/[0.08] hover:border-white/20 overflow-hidden flex items-center justify-between px-4 text-left active:scale-[0.99] transition-all cursor-pointer group"
          >
            {item.image && (
              <>
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-right opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0a090d] via-[#0a090d]/85 to-transparent" />
              </>
            )}

            <div className="relative z-10 flex items-center gap-3 min-w-0">
              {item.badge && (
                <span className="text-[17px] font-extrabold text-[#f5b83d] tracking-wide shrink-0">
                  {item.badge}
                </span>
              )}
              <span className="text-[16px] font-bold text-white truncate">{item.title}</span>
            </div>

            <ChevronRight className="relative z-10 w-4 h-4 text-[#f5b83d] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>
        ))}
      </div>

      {/* ПОСЛЕДНИЕ СВОДКИ */}
      <div className="pt-3">
        <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-white/60 mb-2.5 px-1">
          {lang === 'ru' ? 'ПОСЛЕДНИЕ СВОДКИ' : 'LATEST UPDATES'}
        </h3>

        <div className="flex items-stretch gap-2">
          {/* Left Glowing Crimson Arrow */}
          <button
            type="button"
            onClick={prevNews}
            aria-label={lang === 'ru' ? 'Предыдущая сводка' : 'Previous update'}
            className="w-11 rounded-[18px] bg-gradient-to-b from-[#2b0c10] via-[#1a090c] to-[#2b0c10] border border-red-500/30 hover:border-red-400/60 flex items-center justify-center text-red-400 shadow-[0_0_20px_rgba(220,38,38,0.2)] active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* News Card */}
          <button
            type="button"
            onClick={() => setOpenNews(currentNews)}
            className="relative flex-1 min-w-0 h-[84px] rounded-[20px] bg-[#0c0b0f]/95 border border-white/[0.08] hover:border-amber-500/30 overflow-hidden px-3.5 py-3 flex items-center justify-between text-left cursor-pointer group"
          >
            <img
              src={currentNews.image}
              alt={currentNews.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-right opacity-80 group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0b0f] via-[#0c0b0f]/88 to-transparent" />

            <div className="relative z-10 min-w-0 pr-6">
              <p className="text-[14.5px] font-bold text-white leading-snug line-clamp-2">
                {currentNews.title}
              </p>
              <p className="text-[11.5px] text-white/45 mt-1">{currentNews.timeAgo}</p>
            </div>

            <ChevronRight className="relative z-10 w-4 h-4 text-[#f5b83d] shrink-0" />
          </button>

          {/* Right Glowing Crimson Arrow */}
          <button
            type="button"
            onClick={nextNews}
            aria-label={lang === 'ru' ? 'Следующая сводка' : 'Next update'}
            className="w-11 rounded-[18px] bg-gradient-to-b from-[#2b0c10] via-[#1a090c] to-[#2b0c10] border border-red-500/30 hover:border-red-400/60 flex items-center justify-center text-red-400 shadow-[0_0_20px_rgba(220,38,38,0.2)] active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Footer Attribution */}
      <p className="pt-4 text-center text-[12px] text-white/35">
        My Plums Community · @PlumsChatik
      </p>

      {/* Article Detail Sheet */}
      <BottomSheet open={Boolean(openArticle)} onClose={() => setOpenArticle(null)}>
        {openArticle && (
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {openArticle.badge && (
                  <span className="text-[16px] font-extrabold text-[#f5b83d]">{openArticle.badge}</span>
                )}
                <h3 className="text-[19px] font-extrabold text-white">{openArticle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenArticle(null)}
                className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {openArticle.image && (
              <div className="mt-3 h-28 rounded-2xl overflow-hidden border border-white/10">
                <img
                  src={openArticle.image}
                  alt={openArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-right"
                />
              </div>
            )}

            <p className="mt-3.5 text-[14px] text-white/75 leading-relaxed">{openArticle.summary}</p>
            <div className="mt-3.5 space-y-2 rounded-2xl bg-[#111015] border border-white/[0.07] p-3.5">
              {openArticle.bullets.map((b, i) => (
                <div key={i} className="flex items-start gap-2.5 text-[13px] text-white/85 leading-snug">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f5b83d] mt-1.5 shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </BottomSheet>

      {/* News Detail Sheet */}
      <BottomSheet open={Boolean(openNews)} onClose={() => setOpenNews(null)}>
        {openNews && (
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-semibold text-[#f5b83d]">{openNews.timeAgo}</p>
                <h3 className="text-[18px] font-extrabold text-white mt-0.5">{openNews.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenNews(null)}
                className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-3 h-28 rounded-2xl overflow-hidden border border-white/10">
              <img
                src={openNews.image}
                alt={openNews.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-right"
              />
            </div>
            <p className="mt-3.5 text-[14px] text-white/80 leading-relaxed">{openNews.body}</p>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
