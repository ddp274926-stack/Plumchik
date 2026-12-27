import React from 'react';
import { BarChart3, ChevronRight, DollarSign, Star } from 'lucide-react';
import type { HomeModalId, UserProfile } from '../types/plums';
import { PlumCoinIcon, StickerSmileIcon, TagTileIcon, WheelLineIcon } from './Icons';

interface HomeTabProps {
  user: UserProfile;
  onOpenModal: (modal: HomeModalId) => void;
  lang: 'ru' | 'en';
}

export function HomeTab({ user, onOpenModal, lang }: HomeTabProps) {
  const hasTag = Boolean(user.chatTag && user.chatTagExpiresAt && user.chatTagExpiresAt > Date.now());
  const hasStickerFree = Boolean(user.stickerFreeExpiresAt && user.stickerFreeExpiresAt > Date.now());
  const formatNum = (n: number) => Math.floor(n).toLocaleString('ru-RU');

  const activityVal = user.activityPercent !== null ? `${user.activityPercent}%` : '—';
  const strokeDashoffset = user.activityPercent !== null ? 138 - (138 * user.activityPercent) / 100 : 138;

  return (
    <div className="space-y-3.5 pb-4">
      {/* Profile Hero Card */}
      <section className="relative rounded-[24px] bg-[#161116]/92 border border-[#5e1f26]/45 shadow-[0_12px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] p-4 overflow-hidden">
        <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-red-600/10 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Avatar with crimson ring */}
            <div className="relative shrink-0 w-[68px] h-[68px] rounded-full p-[2px] bg-gradient-to-br from-[#dc2626]/80 via-[#991b1b]/60 to-[#450a0a]/80 shadow-[0_0_18px_rgba(220,38,38,0.28)]">
              <div
                className="w-full h-full rounded-full flex items-center justify-center text-xl font-bold tracking-tight text-white bg-[#131015] border border-black/60 overflow-hidden"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.avatarText}
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[18px] font-extrabold tracking-tight text-white truncate">
                  {user.name}
                </h2>
                {hasTag && (
                  <span className="text-[11px] font-semibold text-purple-300 bg-purple-500/15 border border-purple-400/30 px-2 py-0.5 rounded-md truncate max-w-[110px]">
                    {user.chatTag}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-white/50 truncate mt-0.5">@{user.username}</p>
            </div>
          </div>

          {/* Right Activity Ring */}
          <button
            type="button"
            onClick={() => onOpenModal('activity')}
            className="flex flex-col items-center shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded-xl p-1"
            aria-label={lang === 'ru' ? 'Активность' : 'Activity'}
          >
            <div className="relative w-[52px] h-[52px] flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 52 52">
                <circle
                  cx="26"
                  cy="26"
                  r="22"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="26"
                  cy="26"
                  r="22"
                  fill="none"
                  stroke="#34c759"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="138"
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute top-[1px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#34c759] shadow-[0_0_6px_#34c759]" />
              <span className="text-[14px] font-bold text-white/85 tabular-nums">{activityVal}</span>
            </div>
            <span className="text-[11px] text-white/50 mt-0.5 group-hover:text-white/80 transition-colors">
              {lang === 'ru' ? 'активность' : 'activity'}
            </span>
          </button>
        </div>

        {/* Bottom Balance Strip */}
        <div className="mt-4 rounded-[16px] bg-gradient-to-r from-[#241b12]/90 via-[#1d1714]/90 to-[#221912]/90 border border-[#eab308]/20 px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <PlumCoinIcon size={24} />
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[20px] font-extrabold text-white tracking-tight">
                {formatNum(user.plBalance)}
              </span>
              <span className="text-[12px] font-bold text-[#f5b83d] tracking-wide">PL</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenModal('balance')}
            className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#fcd34d] via-[#f5b83d] to-[#e59d22] text-[#1a1103] font-bold text-[13px] flex items-center gap-1 shadow-[0_4px_16px_rgba(245,184,61,0.28)] active:scale-[0.97] transition-transform shrink-0 cursor-pointer"
          >
            <span>{lang === 'ru' ? 'Открыть' : 'Open'}</span>
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </section>

      {/* 2x3 Action Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Large Tile 1: Тег */}
        <button
          type="button"
          onClick={() => onOpenModal('tag')}
          className="relative h-[126px] rounded-[20px] bg-[#131117]/92 hover:bg-[#191620] border border-white/[0.08] flex flex-col items-center justify-center gap-2.5 p-3 active:scale-[0.98] transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#9d5cff] to-[#6d28d9] shadow-[0_8px_22px_rgba(139,92,246,0.45)] flex items-center justify-center text-white group-hover:scale-105 transition-transform">
            <TagTileIcon size={24} />
          </div>
          <div className="text-center">
            <span className="block text-[15px] font-bold text-white leading-tight">
              {lang === 'ru' ? 'Тег' : 'Tag'}
            </span>
            {hasTag && (
              <span className="block text-[11px] text-purple-300/80 mt-0.5 truncate max-w-[130px]">
                {user.chatTag}
              </span>
            )}
          </div>
        </button>

        {/* Large Tile 2: Sticker Free */}
        <button
          type="button"
          onClick={() => onOpenModal('stickerFree')}
          className="relative h-[126px] rounded-[20px] bg-[#131117]/92 hover:bg-[#191620] border border-white/[0.08] flex flex-col items-center justify-center gap-2.5 p-3 active:scale-[0.98] transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2dd487] to-[#059669] shadow-[0_8px_22px_rgba(16,185,129,0.4)] flex items-center justify-center text-white group-hover:scale-105 transition-transform">
            <StickerSmileIcon size={24} />
          </div>
          <div className="text-center">
            <span className="block text-[15px] font-bold text-white leading-tight">Sticker Free</span>
            {hasStickerFree && (
              <span className="block text-[11px] text-emerald-300/85 mt-0.5">
                {lang === 'ru' ? 'Активно 14д' : 'Active 14d'}
              </span>
            )}
          </div>
        </button>

        {/* Compact Tile 3: Холдеры PL */}
        <button
          type="button"
          onClick={() => onOpenModal('holders')}
          className="h-[78px] rounded-[18px] bg-[#131117]/92 hover:bg-[#191620] border border-white/[0.08] px-3.5 flex items-center gap-3 active:scale-[0.98] transition-all cursor-pointer text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#fbbf24] to-[#b45309] shadow-[0_6px_18px_rgba(245,158,11,0.32)] flex items-center justify-center text-white shrink-0">
            <DollarSign className="w-5 h-5 stroke-[2.4]" />
          </div>
          <span className="text-[14px] font-bold text-white leading-snug">
            {lang === 'ru' ? 'Холдеры PL' : 'PL Holders'}
          </span>
        </button>

        {/* Compact Tile 4: Активность чата */}
        <button
          type="button"
          onClick={() => onOpenModal('activity')}
          className="h-[78px] rounded-[18px] bg-[#131117]/92 hover:bg-[#191620] border border-white/[0.08] px-3.5 flex items-center gap-3 active:scale-[0.98] transition-all cursor-pointer text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#60a5fa] to-[#2563eb] shadow-[0_6px_18px_rgba(59,130,246,0.36)] flex items-center justify-center text-white shrink-0">
            <BarChart3 className="w-5 h-5 stroke-[2.3]" />
          </div>
          <span className="text-[14px] font-bold text-white leading-snug">
            {lang === 'ru' ? 'Активность чата' : 'Chat Activity'}
          </span>
        </button>

        {/* Compact Tile 5: Мои розыгрыши */}
        <button
          type="button"
          onClick={() => onOpenModal('myGiveaways')}
          className="h-[78px] rounded-[18px] bg-[#131117]/92 hover:bg-[#191620] border border-white/[0.08] px-3.5 flex items-center gap-3 active:scale-[0.98] transition-all cursor-pointer text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#f87171] to-[#dc2626] shadow-[0_6px_18px_rgba(239,68,68,0.36)] flex items-center justify-center text-white shrink-0">
            <WheelLineIcon size={22} />
          </div>
          <span className="text-[14px] font-bold text-white leading-snug">
            {lang === 'ru' ? 'Мои розыгрыши' : 'My Giveaways'}
          </span>
        </button>

        {/* Compact Tile 6: Ваша поддержка */}
        <button
          type="button"
          onClick={() => onOpenModal('support')}
          className="h-[78px] rounded-[18px] bg-[#131117]/92 hover:bg-[#191620] border border-white/[0.08] px-3.5 flex items-center gap-3 active:scale-[0.98] transition-all cursor-pointer text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#c084fc] to-[#7e22ce] shadow-[0_6px_18px_rgba(168,85,247,0.36)] flex items-center justify-center text-white shrink-0">
            <Star className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="text-[14px] font-bold text-white leading-snug">
            {lang === 'ru' ? 'Ваша поддержка' : 'Your Support'}
          </span>
        </button>
      </div>
    </div>
  );
}
