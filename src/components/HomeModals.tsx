import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Crown, Search, Trophy, X } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import {
  NavDiamondIcon,
  PlumCoinIcon,
  StarIcon,
  StickerSmileIcon,
  TagTileIcon,
  WheelLineIcon,
} from './Icons';
import { LottiePlayer } from './LottiePlayer';
import type { ActivityUser, GiveawayItem, HolderUser, HomeModalId, LedgerEntry, UserProfile } from '../types/plums';

interface HomeModalsProps {
  modal: HomeModalId;
  onClose: () => void;
  user: UserProfile;
  activityList: ActivityUser[];
  holdersList: HolderUser[];
  giveaways: GiveawayItem[];
  ledger: LedgerEntry[];
  onBuyTag: (tag: string, discounted: boolean) => void;
  onBuyStickerFree: (discounted: boolean) => void;
  onSponsor: (stars: number) => void;
  onOpenRoulette: () => void;
  onOpenMyPlums: () => void;
  onToggleJoinChat: () => void;
  lang: 'ru' | 'en';
}

type ActivityMetric = 'useful' | 'messages' | 'percent' | 'regularity';
type MyGiveawaysTab = 'overview' | 'entries' | 'prizes' | 'hosted';

export function HomeModals({
  modal,
  onClose,
  user,
  activityList,
  holdersList,
  giveaways,
  ledger,
  onBuyTag,
  onBuyStickerFree,
  onSponsor,
  onOpenRoulette,
  onOpenMyPlums,
  onToggleJoinChat,
  lang,
}: HomeModalsProps) {
  const [tagInput, setTagInput] = useState(user.chatTag ?? '');
  const [activityMetric, setActivityMetric] = useState<ActivityMetric>('regularity');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [myGiveawaysTab, setMyGiveawaysTab] = useState<MyGiveawaysTab>('overview');
  const [sponsorPicking, setSponsorPicking] = useState(false);

  const stripEmoji = (val: string) =>
    val.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').slice(0, 16);

  const filteredActivity = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...activityList].sort((a, b) => {
      if (activityMetric === 'useful') return b.usefulMessages - a.usefulMessages;
      if (activityMetric === 'messages') return b.totalMessages - a.totalMessages;
      if (activityMetric === 'percent') return b.usefulPercent - a.usefulPercent;
      return b.regularityDays - a.regularityDays || b.usefulMessages - a.usefulMessages;
    });
    const ranked = sorted.map((u, i) => ({ ...u, rank: i + 1 }));
    if (!q) return ranked;
    return ranked.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q),
    );
  }, [activityList, activityMetric, searchQuery]);

  const filteredHolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const meRow: HolderUser = {
      id: user.id,
      rank: 0,
      name: user.name,
      username: user.username,
      avatarBg: user.avatarColor,
      avatarText: user.avatarText,
      plBalance: user.plBalance,
    };
    const merged = [...holdersList.filter((h) => h.id !== user.id), meRow]
      .sort((a, b) => b.plBalance - a.plBalance)
      .map((u, idx) => ({ ...u, rank: idx + 1 }));
    if (!q) return merged;
    return merged.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q),
    );
  }, [holdersList, searchQuery, user]);

  const formatActivityValue = (u: ActivityUser) => {
    if (activityMetric === 'useful') return `${u.usefulMessages}`;
    if (activityMetric === 'messages') return `${u.totalMessages}`;
    if (activityMetric === 'percent') return `${u.usefulPercent}%`;
    return `${u.regularityDays}/${u.maxDays}`;
  };

  const activityUnitLabel = () => {
    if (activityMetric === 'useful') return lang === 'ru' ? 'полезных' : 'useful';
    if (activityMetric === 'messages') return lang === 'ru' ? 'сообщений' : 'messages';
    if (activityMetric === 'percent') return lang === 'ru' ? 'качество' : 'quality';
    return lang === 'ru' ? `дней из 14` : `days of 14`;
  };

  const entriesList = giveaways.filter((g) => user.joinedGiveawayIds.includes(g.id));
  const hostedList = giveaways.filter((g) => g.isOwn);
  const wonList = giveaways.filter((g) => g.isWinner);
  const winRate = entriesList.length > 0 ? Math.round((wonList.length / entriesList.length) * 100) : null;

  return (
    <>
      {/* 1. Тег в чате (Screenshot 2) */}
      <BottomSheet open={modal === 'tag'} onClose={onClose}>
        <div className="flex flex-col items-center text-center">
          <div className="w-[54px] h-[54px] rounded-[16px] bg-gradient-to-br from-[#a855f7] to-[#6d28d9] shadow-[0_8px_24px_rgba(147,51,234,0.45)] flex items-center justify-center text-white mb-3">
            <TagTileIcon size={28} />
          </div>
          <h3 className="text-[20px] font-extrabold text-white tracking-tight">
            {lang === 'ru' ? 'Тег в чате' : 'Chat Tag'}
          </h3>
          <p className="text-[13px] text-white/55 mt-1">
            {lang === 'ru' ? 'Рядом с вашим ником в чате на 14 дней' : 'Shown next to your name in chat for 14 days'}
          </p>
        </div>

        {/* Live Preview Message Bubble */}
        <div className="mt-4 rounded-[18px] bg-[#101014] border border-white/[0.08] p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#c084fc] to-[#7c3aed] flex items-center justify-center text-sm font-bold text-white shrink-0">
            {user.avatarText}
          </div>
          <div className="rounded-2xl bg-[#1c1b22] border border-white/[0.05] px-3.5 py-2 flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="font-bold text-rose-400 truncate">{user.name}</span>
              <span className="text-white/35 font-medium truncate">
                {tagInput.trim() || (lang === 'ru' ? 'ваш тег' : 'your tag')}
              </span>
            </div>
            <p className="text-[14px] text-white/95 mt-0.5">GM, frens! ☀️</p>
          </div>
        </div>

        {/* Tag Input */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[12px] text-white/60 mb-1.5 px-0.5">
            <span>{lang === 'ru' ? 'Текст тега · без эмодзи' : 'Tag text · no emojis'}</span>
            <span className="tabular-nums font-medium">{tagInput.length}/16</span>
          </div>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(stripEmoji(e.target.value))}
            placeholder={lang === 'ru' ? 'Например, Plums King' : 'e.g. Plums King'}
            className="w-full h-12 rounded-[14px] bg-[#0e0d12] border border-white/[0.09] focus:border-purple-500/70 focus:outline-none px-4 text-[14px] text-white placeholder:text-white/30"
          />
        </div>

        {/* Dual Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => onBuyTag(tagInput.trim() || 'Plums King', false)}
            className="h-[56px] rounded-[16px] bg-[#222127] hover:bg-[#2b2a32] border border-white/[0.08] flex flex-col items-center justify-center active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="text-[12px] text-white/60 font-medium">
              {lang === 'ru' ? 'Получить' : 'Get'}
            </span>
            <span className="flex items-center gap-1 text-[15px] font-extrabold text-white tabular-nums">
              100 <StarIcon size={14} />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onBuyTag(tagInput.trim() || 'Plums King', true)}
            className="relative h-[56px] rounded-[16px] bg-gradient-to-r from-[#d8b4fe] via-[#a855f7] to-[#7e22ce] shadow-[0_8px_24px_rgba(147,51,234,0.38)] flex flex-col items-center justify-center active:scale-[0.98] transition-all cursor-pointer overflow-hidden"
          >
            <span className="absolute top-0 right-0 bg-[#151121] text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">
              -99%
            </span>
            <span className="flex items-center gap-0.5 text-[12px] text-[#170f24] font-semibold">
              {lang === 'ru' ? 'Со скидкой' : 'Discount'} <ChevronDown className="w-3.5 h-3.5" />
            </span>
            <span className="flex items-center gap-1 text-[14px] font-extrabold text-[#120b1c] tabular-nums">
              1 <StarIcon size={13} /> + 1 485 PL
            </span>
          </button>
        </div>
      </BottomSheet>

      {/* 2. STICKER FREE (Screenshot 1) */}
      <BottomSheet open={modal === 'stickerFree'} onClose={onClose}>
        <div className="flex flex-col items-center text-center">
          <div className="w-[54px] h-[54px] rounded-[16px] bg-gradient-to-br from-[#fde047] to-[#f59e0b] shadow-[0_8px_24px_rgba(245,158,11,0.38)] flex items-center justify-center text-[#1d1504] mb-3">
            <StickerSmileIcon size={30} darkSmile />
          </div>
          <h3 className="text-[20px] font-extrabold text-white tracking-wider">STICKER FREE</h3>
          <p className="text-[13px] text-white/55 mt-1.5 max-w-[320px] leading-relaxed">
            {lang === 'ru'
              ? '14 дней стикеры и GIF не будут снижать ваш процент полезных сообщений'
              : 'For 14 days stickers and GIFs will not lower your useful messages rate'}
          </p>
        </div>

        <div className="mt-4 rounded-[18px] bg-[#161310] border border-[#f59e0b]/35 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] mt-2 shrink-0" />
            <p className="text-[13.5px] text-white/90 leading-snug">
              {lang === 'ru'
                ? 'Стикеры и GIF не идут в общий счётчик сообщений — процент не падает'
                : 'Stickers and GIFs are excluded from total message count — rate stays high'}
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] mt-2 shrink-0" />
            <p className="text-[13.5px] text-white/90 leading-snug">
              {lang === 'ru'
                ? 'Повторное получение во время действия продлевает срок'
                : 'Re-activating while active extends the remaining duration'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => onBuyStickerFree(false)}
            className="h-[56px] rounded-[16px] bg-[#222127] hover:bg-[#2b2a32] border border-white/[0.08] flex flex-col items-center justify-center active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="text-[12px] text-white/60 font-medium">
              {lang === 'ru' ? 'Получить' : 'Get'}
            </span>
            <span className="flex items-center gap-1 text-[15px] font-extrabold text-white tabular-nums">
              100 <StarIcon size={14} />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onBuyStickerFree(true)}
            className="relative h-[56px] rounded-[16px] bg-gradient-to-r from-[#fef08a] via-[#fbbf24] to-[#f59e0b] shadow-[0_8px_24px_rgba(245,158,11,0.34)] flex flex-col items-center justify-center active:scale-[0.98] transition-all cursor-pointer overflow-hidden"
          >
            <span className="absolute top-0 right-0 bg-[#1a150b] text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">
              -99%
            </span>
            <span className="flex items-center gap-0.5 text-[12px] text-[#261904] font-semibold">
              {lang === 'ru' ? 'Со скидкой' : 'Discount'} <ChevronDown className="w-3.5 h-3.5" />
            </span>
            <span className="flex items-center gap-1 text-[14px] font-extrabold text-[#1a1102] tabular-nums">
              1 <StarIcon size={13} /> + 1 485 PL
            </span>
          </button>
        </div>
      </BottomSheet>

      {/* 3. Содержательная активность (Screenshot 4) */}
      <BottomSheet open={modal === 'activity'} onClose={onClose}>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2c1518] border border-red-500/30 flex items-center justify-center shrink-0 overflow-hidden">
              <LottiePlayer load={() => import('../assets/lottie/chat-hero.json')} size={34} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-white leading-tight truncate">
                {lang === 'ru' ? 'Содержательная активность' : 'Meaningful Activity'}
              </h3>
              <p className="text-[12px] text-white/50 truncate mt-0.5">
                {lang === 'ru' ? 'Без коротких сообщений и фраз из фильтра' : 'Excludes short spam and filtered phrases'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((s) => !s);
                setSearchQuery('');
              }}
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/75 cursor-pointer"
              aria-label="Поиск"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/75 cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'ru' ? 'Поиск участника или @username...' : 'Search user or @username...'}
            className="mt-3 w-full h-10 rounded-xl bg-[#0e0d12] border border-white/10 px-3.5 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-red-500/60"
            autoFocus
          />
        )}

        {/* 2x2 Filter Tabs */}
        <div className="mt-3.5 grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#101014] border border-white/[0.07]">
          {(
            [
              ['useful', lang === 'ru' ? 'Полезные' : 'Useful'],
              ['messages', lang === 'ru' ? 'Сообщения' : 'Messages'],
              ['percent', lang === 'ru' ? 'Процент' : 'Rate'],
              ['regularity', lang === 'ru' ? 'Регулярность' : 'Streak'],
            ] as [ActivityMetric, string][]
          ).map(([key, label]) => {
            const active = activityMetric === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActivityMetric(key)}
                className={`h-9 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#3b1216] border border-[#b92b35]/60 text-white shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Top 3 Podium */}
        {!searchQuery && filteredActivity.length >= 3 && (
          <div className="mt-4 grid grid-cols-3 gap-2 items-end">
            {[filteredActivity[1], filteredActivity[0], filteredActivity[2]].map((u) => {
              const isFirst = u.rank === 1;
              const badgeColor =
                u.rank === 1
                  ? 'bg-[#f5b83d] text-[#1a1102]'
                  : u.rank === 2
                    ? 'bg-[#cbd5e1] text-[#0f172a]'
                    : 'bg-[#d97745] text-[#1c0c04]';
              return (
                <div
                  key={u.id}
                  className={`rounded-[18px] p-2.5 flex flex-col items-center text-center border ${
                    isFirst
                      ? 'bg-gradient-to-b from-[#231b10] to-[#171418] border-[#eab308]/45 pt-4 pb-3.5'
                      : 'bg-[#1a181e] border-white/[0.07] py-3'
                  }`}
                >
                  {isFirst && <Crown className="w-4 h-4 text-[#f5b83d] mb-1" />}
                  <div className="relative mb-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm text-white border-2 ${
                        isFirst ? 'border-[#f5b83d]' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: u.avatarBg }}
                    >
                      {u.avatarText}
                    </div>
                    <span
                      className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full text-[11px] font-extrabold flex items-center justify-center border border-[#16151b] ${badgeColor}`}
                    >
                      {u.rank}
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold text-white truncate w-full">{u.name}</p>
                  <p
                    className={`text-[15px] font-extrabold tabular-nums mt-0.5 ${
                      isFirst ? 'text-[#f5b83d]' : u.rank === 3 ? 'text-[#fb923c]' : 'text-white'
                    }`}
                  >
                    {formatActivityValue(u)}
                  </p>
                  <p className="text-[10px] text-white/45">{activityUnitLabel()}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Ranked List */}
        <div className="mt-3 space-y-2">
          {(searchQuery ? filteredActivity : filteredActivity.slice(3)).map((u) => (
            <div
              key={u.id}
              className="relative rounded-[16px] bg-[#1b1a20] border border-white/[0.06] px-3 py-2.5 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-4 text-[13px] font-bold text-white/45 tabular-nums text-center shrink-0">
                    {u.rank}
                  </span>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: u.avatarBg }}
                  >
                    {u.avatarText}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold text-white truncate">{u.name}</p>
                    <p className="text-[11.5px] text-white/45 truncate">@{u.username}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[14px] font-extrabold text-white tabular-nums">
                    {formatActivityValue(u)}
                  </p>
                  <p className="text-[10px] text-white/45">{activityUnitLabel()}</p>
                </div>
              </div>
              <div className="mt-2 h-[2px] w-full rounded-full bg-white/[0.05] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#dc2626] to-[#f87171]"
                  style={{ width: `${Math.min(100, (u.regularityDays / u.maxDays) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {filteredActivity.length === 0 && (
          <div className="py-8 px-4 flex flex-col items-center text-center">
            <LottiePlayer load={() => import('../assets/lottie/leaderboard-hero.json')} size={72} />
            <p className="text-[14px] font-bold text-white mt-2">
              {lang === 'ru' ? 'Лидерборд сброшен — чистый лист' : 'Leaderboard reset — clean slate'}
            </p>
            <p className="text-[12px] text-white/50 max-w-[280px] mt-1 leading-relaxed">
              {lang === 'ru'
                ? 'Все очки и ранги обнулены. Общайтесь в чате @arena_2027 и выходите на первое место!'
                : 'All points reset. Send useful messages in @arena_2027 to rank up!'}
            </p>
            <a
              href="https://t.me/arena_2027"
              target="_blank"
              rel="noreferrer"
              className="mt-3.5 h-8 px-4 rounded-xl bg-[#361115] border border-[#a8242e]/65 text-white text-[12px] font-bold flex items-center gap-1.5"
            >
              {lang === 'ru' ? 'В чат @arena_2027' : 'To @arena_2027'}
            </a>
          </div>
        )}
      </BottomSheet>

      {/* 4. Холдеры PL */}
      <BottomSheet open={modal === 'holders'} onClose={onClose}>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0 overflow-hidden">
              <LottiePlayer load={() => import('../assets/lottie/leaderboard-hero.json')} size={34} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-white leading-tight">
                {lang === 'ru' ? 'Холдеры PL' : 'PL Holders'}
              </h3>
              <p className="text-[12px] text-white/50 truncate mt-0.5">
                {lang === 'ru' ? 'Топ участников по балансу Plums' : 'Top Plums balance holders'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {holdersList.length === 0 && user.plBalance === 0 ? (
          <div className="py-8 px-4 flex flex-col items-center text-center">
            <LottiePlayer load={() => import('../assets/lottie/sponsors-hero.json')} size={72} />
            <p className="text-[14px] font-bold text-white mt-2">
              {lang === 'ru' ? 'Все балансы сброшены до 0 PL' : 'All balances reset to 0 PL'}
            </p>
            <p className="text-[12px] text-white/50 max-w-[280px] mt-1 leading-relaxed">
              {lang === 'ru'
                ? 'Новый сезон начат с чистого листа. Зарабатывайте PL активностью в чате @arena_2027!'
                : 'New season started. Earn PL by chatting in @arena_2027!'}
            </p>
            <a
              href="https://t.me/arena_2027"
              target="_blank"
              rel="noreferrer"
              className="mt-3.5 h-8 px-4 rounded-xl bg-[#361115] border border-[#a8242e]/65 text-white text-[12px] font-bold flex items-center gap-1.5"
            >
              {lang === 'ru' ? 'В чат @arena_2027' : 'To @arena_2027'}
            </a>
          </div>
        ) : (
          <div className="mt-3.5 space-y-2">
            {filteredHolders.map((h) => {
              const isMe = h.id === user.id;
              return (
                <div
                  key={h.id}
                  className={`rounded-[16px] px-3 py-2.5 flex items-center justify-between gap-2.5 border ${
                    isMe
                      ? 'bg-[#2a1d10]/80 border-[#f5b83d]/45'
                      : 'bg-[#1b1a20] border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-5 text-[13px] font-extrabold tabular-nums text-center shrink-0 ${
                        h.rank === 1
                          ? 'text-[#f5b83d]'
                          : h.rank === 2
                            ? 'text-slate-300'
                            : h.rank === 3
                              ? 'text-orange-400'
                              : 'text-white/45'
                      }`}
                    >
                      {h.rank}
                    </span>
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: h.avatarBg }}
                    >
                      {h.avatarText}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-white truncate">
                        {h.name} {isMe ? (lang === 'ru' ? '(Вы)' : '(You)') : ''}
                      </p>
                      <p className="text-[11.5px] text-white/45 truncate">@{h.username}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 tabular-nums shrink-0">
                    <span className="text-[14px] font-extrabold text-[#fcd34d]">
                      {h.plBalance.toLocaleString('ru-RU')}
                    </span>
                    <span className="text-[11px] font-bold text-white/50">PL</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </BottomSheet>

      {/* 5. Мои розыгрыши (Screenshot 6) */}
      <BottomSheet open={modal === 'myGiveaways'} onClose={onClose}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2d1418] border border-red-500/35 flex items-center justify-center text-rose-400">
              <WheelLineIcon size={20} />
            </div>
            <h3 className="text-[19px] font-extrabold text-white">
              {lang === 'ru' ? 'Мои розыгрыши' : 'My Giveaways'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-segment tabs */}
        <div className="mt-4 grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#101014] border border-white/[0.07]">
          {(
            [
              ['overview', lang === 'ru' ? 'Обзор' : 'Overview'],
              ['entries', lang === 'ru' ? 'Участия' : 'Entries'],
              ['prizes', lang === 'ru' ? 'Призы' : 'Prizes'],
              ['hosted', lang === 'ru' ? 'Раздал' : 'Hosted'],
            ] as [MyGiveawaysTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMyGiveawaysTab(key)}
              className={`h-8 rounded-xl text-[12px] font-bold transition-all cursor-pointer ${
                myGiveawaysTab === key
                  ? 'bg-[#3b1216] border border-[#b92b35]/60 text-white'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {myGiveawaysTab === 'overview' && (
          <div className="mt-4 space-y-3.5">
            <div className="flex items-center gap-3.5 px-1">
              <div className="w-14 h-14 rounded-full border-4 border-white/10 flex items-center justify-center text-[15px] font-bold text-white/80 tabular-nums shrink-0">
                {winRate !== null ? `${winRate}%` : '—'}
              </div>
              <div>
                <p className="text-[15px] font-bold text-white">
                  {lang === 'ru' ? 'Процент побед' : 'Win Rate'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenRoulette();
                  }}
                  className="text-[13px] font-semibold text-[#f5b83d] flex items-center gap-0.5 mt-0.5 hover:underline cursor-pointer"
                >
                  {lang === 'ru' ? 'Лидеры рулетки' : 'Roulette Leaders'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-[16px] bg-[#1b1a20] border border-white/[0.06] py-3 text-center">
                <p className="text-[19px] font-extrabold text-[#34c759] tabular-nums">{wonList.length}</p>
                <p className="text-[11.5px] text-white/50 mt-0.5">{lang === 'ru' ? 'Побед' : 'Wins'}</p>
              </div>
              <div className="rounded-[16px] bg-[#1b1a20] border border-white/[0.06] py-3 text-center">
                <p className="text-[19px] font-extrabold text-white tabular-nums">{entriesList.length}</p>
                <p className="text-[11.5px] text-white/50 mt-0.5">{lang === 'ru' ? 'Участий' : 'Entries'}</p>
              </div>
              <div className="rounded-[16px] bg-[#1b1a20] border border-white/[0.06] py-3 text-center">
                <p className="text-[19px] font-extrabold text-white tabular-nums">{hostedList.length}</p>
                <p className="text-[11.5px] text-white/50 mt-0.5">{lang === 'ru' ? 'Создано' : 'Created'}</p>
              </div>
            </div>

            {entriesList.length === 0 && hostedList.length === 0 ? (
              <div className="rounded-[18px] bg-[#121116] border border-white/[0.07] py-5 px-4 flex flex-col items-center text-center">
                <LottiePlayer load={() => import('../assets/lottie/empty-pepe.json')} size={84} />
                <p className="text-[14px] text-white/55 mt-2">
                  {lang === 'ru' ? 'Пока нет сыгранных розыгрышей' : 'No giveaways played yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {entriesList.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-[#1b1a20] border border-white/[0.06] px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="text-[13.5px] font-semibold text-white">
                      {g.emoji} {g.title}
                    </span>
                    <span className="text-[12px] font-bold text-amber-400 tabular-nums">
                      {user.ticketsByGiveaway[g.id] ?? 1} {lang === 'ru' ? 'бил.' : 'tkt'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {myGiveawaysTab === 'entries' && (
          <div className="mt-4 space-y-2">
            {entriesList.length === 0 ? (
              <div className="rounded-[18px] bg-[#121116] border border-white/[0.07] py-8 text-center text-[14px] text-white/55">
                {lang === 'ru' ? 'Вы ещё не купили билеты' : 'No active entries yet'}
              </div>
            ) : (
              entriesList.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#1b1a20] border border-white/[0.07] p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-[14px] font-bold text-white">
                      {g.emoji} {g.title}
                    </p>
                    <p className="text-[12px] text-white/50 mt-0.5">
                      {g.prizes.length} {lang === 'ru' ? 'призов' : 'prizes'}
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#f5b83d] tabular-nums">
                    {user.ticketsByGiveaway[g.id] ?? 1} {lang === 'ru' ? 'билетов' : 'tickets'}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {myGiveawaysTab === 'prizes' && (
          <div className="mt-4 rounded-[18px] bg-[#121116] border border-white/[0.07] py-8 text-center text-[14px] text-white/55">
            {lang === 'ru' ? 'Выигранные NFT-подарки появятся здесь' : 'Won NFT prizes will appear here'}
          </div>
        )}

        {myGiveawaysTab === 'hosted' && (
          <div className="mt-4 space-y-2">
            {hostedList.length === 0 ? (
              <div className="rounded-[18px] bg-[#121116] border border-white/[0.07] py-8 text-center text-[14px] text-white/55">
                {lang === 'ru' ? 'Вы ещё не создавали розыгрыши' : 'No hosted giveaways yet'}
              </div>
            ) : (
              hostedList.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#1b1a20] border border-white/[0.07] p-3.5 flex items-center justify-between"
                >
                  <p className="text-[14px] font-bold text-white">
                    {g.emoji} {g.title}
                  </p>
                  <span className="text-[12px] text-emerald-400 font-semibold">
                    {g.participantsCount} {lang === 'ru' ? 'уч.' : 'users'}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </BottomSheet>

      {/* 6. Ваша поддержка (Screenshot 8) */}
      <BottomSheet open={modal === 'support'} onClose={onClose}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center shrink-0 overflow-hidden">
              <LottiePlayer load={() => import('../assets/lottie/sponsors-hero.json')} size={30} />
            </div>
            <h3 className="text-[19px] font-extrabold text-white">
              {lang === 'ru' ? 'Ваша поддержка' : 'Your Support'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {/* Sponsor MyPlums */}
          <button
            type="button"
            onClick={() => setSponsorPicking((s) => !s)}
            className="rounded-[20px] bg-gradient-to-b from-[#132539] to-[#131620] border border-[#38bdf8]/25 p-4 text-left hover:border-[#38bdf8]/50 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0284c7] flex items-center justify-center shadow-[0_6px_18px_rgba(56,189,248,0.35)] mb-3">
              <NavDiamondIcon />
            </div>
            <p className="text-[13px] font-medium text-white/65">
              {lang === 'ru' ? 'Спонсор MyPlums' : 'MyPlums Sponsor'}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[22px] font-extrabold text-white tabular-nums">
              {user.sponsorStars} <StarIcon size={17} />
            </p>
            <p className="mt-2.5 text-[12px] font-medium text-white/65">
              {lang === 'ru' ? 'Стать спонсором' : 'Become sponsor'}
            </p>
          </button>

          {/* Prize Pool */}
          <div className="rounded-[20px] bg-[#19181d] border border-white/[0.06] p-4 text-left opacity-80">
            <div className="w-10 h-10 rounded-xl bg-[#27262d] flex items-center justify-center text-white/45 mb-3">
              <Trophy className="w-5 h-5" />
            </div>
            <p className="text-[13px] font-medium text-white/45">
              {lang === 'ru' ? 'Призовой фонд' : 'Prize Pool'}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[22px] font-extrabold text-white/60 tabular-nums">
              {user.prizePoolStars} <StarIcon size={17} muted />
            </p>
            <p className="mt-2.5 text-[12px] font-medium text-white/35">
              {lang === 'ru' ? 'сбор закрыт' : 'closed'}
            </p>
          </div>
        </div>

        {sponsorPicking && (
          <div className="mt-3 rounded-[18px] bg-[#10141c] border border-sky-500/25 p-3.5">
            <p className="text-[12.5px] text-white/75 mb-2.5">
              {lang === 'ru'
                ? 'Поддержите развитие MyPlums и получайте 30% казны чата пропорционально ⭐:'
                : 'Support MyPlums and receive a proportional share of the 30% chat treasury:'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[25, 50, 100].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    onSponsor(amt);
                    setSponsorPicking(false);
                  }}
                  className="h-10 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-[13px] font-extrabold text-white flex items-center justify-center gap-1 tabular-nums cursor-pointer"
                >
                  +{amt} <StarIcon size={13} />
                </button>
              ))}
            </div>
          </div>
        )}
      </BottomSheet>

      {/* 7. Balance & Ledger Sheet (from "Открыть >") */}
      <BottomSheet open={modal === 'balance'} onClose={onClose}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PlumCoinIcon size={26} />
            <h3 className="text-[19px] font-extrabold text-white">
              {lang === 'ru' ? 'Баланс My Plums' : 'My Plums Balance'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-gradient-to-r from-[#241b12] to-[#1a1518] border border-amber-500/25 p-4 flex items-center justify-between">
          <div>
            <p className="text-[12px] text-white/55">{lang === 'ru' ? 'Доступно' : 'Available'}</p>
            <p className="text-[28px] font-extrabold text-white tabular-nums mt-0.5">
              {Math.floor(user.plBalance).toLocaleString('ru-RU')}{' '}
              <span className="text-[15px] text-[#f5b83d]">PL</span>
            </p>
            <p className="text-[12px] text-white/50 mt-0.5 flex items-center gap-1 tabular-nums">
              {user.starsBalance} <StarIcon size={12} /> Telegram Stars
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMyPlums();
            }}
            className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#fcd34d] to-[#f59e0b] text-[#1a1103] font-bold text-[13px] cursor-pointer"
          >
            {lang === 'ru' ? 'Заработать PL' : 'Earn PL'}
          </button>
        </div>

        <p className="mt-4 text-[12px] font-semibold text-white/50 uppercase tracking-wider">
          {lang === 'ru' ? 'История операций' : 'Recent History'}
        </p>
        <div className="mt-2 space-y-2">
          {ledger.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-[#1b1a20] border border-white/[0.06] px-3.5 py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-white truncate">{item.reason}</p>
                <p className="text-[11px] text-white/45">{item.createdAt}</p>
              </div>
              <span
                className={`text-[13.5px] font-extrabold tabular-nums shrink-0 ${
                  item.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {item.amount >= 0 ? `+${item.amount}` : item.amount} PL
              </span>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* 8. Chat Notice Modal */}
      <BottomSheet open={modal === 'chatNotice'} onClose={onClose}>
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-extrabold text-white">@arena_2027</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-2 text-[13.5px] text-white/65 leading-relaxed">
          {lang === 'ru'
            ? 'Основной чат сообщества arena_2027. Общайтесь осмысленно, получайте PL ежедневно и открывайте доступ ко всем розыгрышам.'
            : 'Official community chat. Chat meaningfully, earn PL daily, and unlock giveaway entry.'}
        </p>
        <div className="mt-4 flex gap-2.5">
          <a
            href="https://t.me/arena_2027"
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              onToggleJoinChat();
              onClose();
            }}
            className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white font-bold text-[14px] flex items-center justify-center cursor-pointer"
          >
            {user.isChatMember
              ? lang === 'ru'
                ? 'Вы в чате ✓'
                : 'Joined ✓'
              : lang === 'ru'
                ? 'Вступить в чат arena_2027'
                : 'Join Chat'}
          </a>
        </div>
      </BottomSheet>
    </>
  );
}
