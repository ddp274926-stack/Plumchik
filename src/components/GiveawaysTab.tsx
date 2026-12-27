import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronRight, Clock, ExternalLink, Plus, Ticket, X } from 'lucide-react';
import type { GiveawayItem, GiveawayPrize, UserProfile } from '../types/plums';
import { BottomSheet } from './BottomSheet';
import { GiftArtwork, PrizeTilePattern } from './GiftArtwork';
import { PlumCoinIcon } from './Icons';
import { LottiePlayer } from './LottiePlayer';

interface GiveawaysTabProps {
  giveaways: GiveawayItem[];
  user: UserProfile;
  onJoinChat: () => void;
  onBuyTickets: (giveawayId: number, count: number) => void;
  onCreateGiveaway: (payload: { title: string; description: string; prizesCount: number; ticketPricePl: number }) => void;
  lang: 'ru' | 'en';
}

type GiveawaysSubTab = 'active' | 'history' | 'create';

function formatCountdown(endsAt: number, now: number) {
  const diff = Math.max(0, Math.floor((endsAt - now) / 1000));
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d}д ${pad(h)}:${pad(m)}:${pad(s)}`;
}

const GARLAND_COLORS = [
  '#ef4444',
  '#facc15',
  '#22c55e',
  '#38bdf8',
  '#a855f7',
  '#f97316',
  '#ef4444',
  '#facc15',
  '#22c55e',
  '#38bdf8',
  '#ec4899',
  '#facc15',
];

export function GiveawaysTab({
  giveaways,
  user,
  onJoinChat,
  onBuyTickets,
  onCreateGiveaway,
  lang,
}: GiveawaysTabProps) {
  const [subTab, setSubTab] = useState<GiveawaysSubTab>('active');
  const [now, setNow] = useState(() => Date.now());
  const [selectedPrize, setSelectedPrize] = useState<GiveawayPrize | null>(null);
  const [waitingRoomGiveaway, setWaitingRoomGiveaway] = useState<GiveawayItem | null>(null);
  const [ticketCount, setTicketCount] = useState(1);

  // Create form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrizesCount, setNewPrizesCount] = useState(3);
  const [newTicketPrice, setNewTicketPrice] = useState(25);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeList = giveaways.filter((g) => g.status === 'active');
  const historyList = giveaways.filter((g) => g.status === 'finished');

  return (
    <div className="space-y-3.5 pb-4">
      {/* 3-segment tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-[18px] bg-[#121015]/95 border border-white/[0.08]">
        {(
          [
            ['active', lang === 'ru' ? 'Активные' : 'Active'],
            ['history', lang === 'ru' ? 'История' : 'History'],
            ['create', lang === 'ru' ? 'Создать' : 'Create'],
          ] as [GiveawaysSubTab, string][]
        ).map(([key, label]) => {
          const active = subTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`h-9 rounded-[14px] text-[13.5px] font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#361115] border border-[#a8242e]/65 text-white shadow-[0_0_16px_rgba(220,38,38,0.2)]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Chat requirement banner (Screenshot 3) */}
      <div className="rounded-[18px] bg-gradient-to-r from-[#241612]/90 via-[#1b1414]/90 to-[#241512]/90 border border-[#b45309]/40 px-4 py-3 text-[13px] leading-snug text-white/80">
        {user.isChatMember ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-emerald-300 font-medium">
              {lang === 'ru'
                ? 'Вы участник чата PLUMS — участие и создание открыты ✓'
                : 'You are a PLUMS chat member — entry & creation unlocked ✓'}
            </span>
          </div>
        ) : (
          <p>
            {lang === 'ru'
              ? 'Участвовать и создавать розыгрыши могут только участники чата PLUMS. '
              : 'Only PLUMS chat members can join or create giveaways. '}
            <button
              type="button"
              onClick={onJoinChat}
              className="text-[#f5b83d] underline underline-offset-2 font-semibold cursor-pointer hover:text-[#fcd34d]"
            >
              {lang === 'ru' ? 'Вступить в чат' : 'Join chat'}
            </button>
          </p>
        )}
      </div>

      {subTab === 'active' && (
        <div className="space-y-4">
          {activeList.map((g) => {
            const myTickets = user.ticketsByGiveaway[g.id] ?? 0;
            return (
              <section
                key={g.id}
                className="relative rounded-[24px] bg-[#141319]/95 border border-white/[0.08] shadow-[0_14px_40px_rgba(0,0,0,0.65)] overflow-hidden"
              >
                {/* Festive String Lights */}
                <div className="relative h-6 w-full overflow-hidden pointer-events-none select-none">
                  <svg className="w-full h-full" viewBox="0 0 360 24" preserveAspectRatio="none">
                    <path
                      d="M0 4 Q 45 14 90 5 T 180 6 T 270 5 T 360 7"
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="1.2"
                      fill="none"
                    />
                  </svg>
                  <div className="absolute inset-x-2 top-1 flex items-center justify-between">
                    {GARLAND_COLORS.map((color, idx) => (
                      <span
                        key={idx}
                        className="w-2.5 h-3 rounded-full"
                        style={{
                          backgroundColor: color,
                          boxShadow: `0 0 10px ${color}, 0 0 4px #fff`,
                          animation: `bulbTwinkle ${1.6 + (idx % 4) * 0.4}s ease-in-out infinite`,
                          animationDelay: `${idx * 0.15}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-1">
                  {/* Top Title & Countdown Pills */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#241e12] border border-[#f59e0b]/35 px-3 py-1.5 min-w-0">
                      <span className="text-sm leading-none">{g.emoji}</span>
                      <span className="text-[12.5px] font-bold text-[#fde68a] truncate">{g.title}</span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1e1d24] border border-white/10 px-3 py-1.5 text-[12.5px] font-bold text-white tabular-nums shrink-0">
                      <Clock className="w-3.5 h-3.5 text-[#f5b83d]" />
                      <span>{formatCountdown(g.endsAt, now)}</span>
                    </div>
                  </div>

                  {/* Subheader row */}
                  <div className="mt-3 flex items-center justify-between px-0.5">
                    <p className="text-[13.5px] text-white/60">
                      <span className="font-extrabold text-white">{g.prizes.length} призов</span>{' '}
                      {lang === 'ru' ? 'по местам' : 'by place'}
                    </p>
                    {g.onePrizePerUser && (
                      <span className="text-[11.5px] font-semibold text-white/65 bg-white/[0.06] border border-white/[0.08] rounded-full px-2.5 py-0.5">
                        {lang === 'ru' ? '1 приз в руки' : '1 prize per user'}
                      </span>
                    )}
                  </div>

                  {/* 3x3 Prize Grid (Screenshot 3) */}
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {g.prizes.map((p) => {
                      const isTop3 = p.place <= 3;
                      const isFirst = p.place === 1;
                      const badgeBg =
                        p.place === 1
                          ? 'bg-[#f5b83d] text-[#1a1102]'
                          : p.place === 2
                            ? 'bg-[#e2e8f0] text-[#0f172a]'
                            : p.place === 3
                              ? 'bg-[#ea8c4d] text-[#1a0b03]'
                              : 'bg-[#1f2430] text-white/85 border border-white/10';
                      return (
                        <button
                          key={p.place}
                          type="button"
                          onClick={() => setSelectedPrize(p)}
                          className={`relative aspect-square rounded-[16px] overflow-hidden flex items-center justify-center group cursor-pointer active:scale-[0.97] transition-transform ${
                            isTop3
                              ? 'bg-gradient-to-br from-[#526dd9] to-[#394ea6]'
                              : 'bg-gradient-to-br from-[#788496] to-[#566171]'
                          } ${isFirst ? 'ring-2 ring-[#f5b83d] shadow-[0_0_20px_rgba(245,184,61,0.3)]' : ''}`}
                        >
                          <PrizeTilePattern topThree={isTop3} />

                          {/* Place badge */}
                          <span
                            className={`absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-full text-[12px] font-extrabold flex items-center justify-center shadow-sm ${badgeBg}`}
                          >
                            {p.place}
                          </span>

                          {/* Corner diagonal arrow */}
                          <span className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-black/45 flex items-center justify-center text-white/90 group-hover:bg-black/65 transition-colors">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>

                          <GiftArtwork
                            artwork={p.artwork}
                            slug={p.slug}
                            alt={`${p.title} #${p.num}`}
                            className="relative z-10 w-[64%] h-[64%] drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] group-hover:scale-105 transition-transform"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Waiting Room Bar (Screenshot 3) */}
                  <button
                    type="button"
                    onClick={() => {
                      setTicketCount(1);
                      setWaitingRoomGiveaway(g);
                    }}
                    className="mt-3 w-full rounded-[18px] bg-gradient-to-r from-[#231d15] via-[#1c1816] to-[#231c14] border border-[#f59e0b]/25 hover:border-[#f59e0b]/50 px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Stacked Mini Avatars */}
                      <div className="flex items-center -space-x-2 shrink-0">
                        {['#3b82f6', '#ec4899', '#8b5cf6'].map((bg, i) => (
                          <span
                            key={i}
                            className="w-7 h-7 rounded-full border-2 border-[#1b1714] flex items-center justify-center text-[10px] font-bold text-white"
                            style={{ backgroundColor: bg }}
                          >
                            {['A', 'K', 'M'][i]}
                          </span>
                        ))}
                        <span className="w-7 h-7 rounded-full border-2 border-[#1b1714] bg-[#2a272f] flex items-center justify-center text-[10px] font-extrabold text-white/90 tabular-nums">
                          +{Math.max(1, g.participantsCount - 3)}
                        </span>
                      </div>

                      <div className="text-left min-w-0">
                        <p className="text-[13.5px] font-extrabold text-white leading-tight truncate">
                          {lang === 'ru' ? 'Комната ожидания' : 'Waiting Room'}
                        </p>
                        <p className="text-[11.5px] text-white/55 tabular-nums truncate mt-0.5">
                          {g.participantsCount} {lang === 'ru' ? 'участников' : 'users'} · {g.ticketsCount}{' '}
                          {lang === 'ru' ? 'билетов' : 'tickets'}
                          {myTickets > 0 ? ` · Ваши: ${myTickets}` : ''}
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#f5b83d] shrink-0" />
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-3">
          {historyList.map((g) => (
            <section
              key={g.id}
              className="rounded-[22px] bg-[#141319]/95 border border-white/[0.08] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-extrabold text-white">
                  {g.emoji} {g.title}
                </span>
                <span className="text-[11.5px] font-semibold text-white/55 bg-white/[0.06] px-2.5 py-0.5 rounded-full">
                  {lang === 'ru' ? 'Завершён' : 'Finished'}
                </span>
              </div>
              <p className="text-[12.5px] text-white/55">{g.description}</p>
              <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
                {g.winners?.map((w) => (
                  <div key={w.place} className="flex items-center justify-between text-[13px]">
                    <span className="text-white/80">
                      <span className="font-bold text-[#f5b83d] mr-1.5">#{w.place}</span>
                      {w.username}
                    </span>
                    <span className="text-white/55 font-medium">{w.prizeTitle}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {subTab === 'create' && (
        <section className="rounded-[22px] bg-[#141319]/95 border border-white/[0.08] p-4 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#dc2626] to-[#991b1b] flex items-center justify-center text-white">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-extrabold text-white">
                {lang === 'ru' ? 'Создать розыгрыш' : 'Create Giveaway'}
              </h3>
              <p className="text-[12px] text-white/50">
                {lang === 'ru'
                  ? 'Запустите собственный пул подарков в Plums'
                  : 'Launch your own gift giveaway in Plums'}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-white/60 mb-1">
              {lang === 'ru' ? 'Название' : 'Title'}
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={lang === 'ru' ? 'Например, Вечерний дроп Plums' : 'e.g. Evening Plums Drop'}
              className="w-full h-11 rounded-xl bg-[#0e0d12] border border-white/10 px-3.5 text-[14px] text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/60"
            />
          </div>

          <div>
            <label className="block text-[12px] text-white/60 mb-1">
              {lang === 'ru' ? 'Описание' : 'Description'}
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder={lang === 'ru' ? 'Условия и комментарий...' : 'Rules and details...'}
              className="w-full rounded-xl bg-[#0e0d12] border border-white/10 p-3 text-[13.5px] text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/60 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] text-white/60 mb-1">
                {lang === 'ru' ? 'Призов (мест)' : 'Prizes'}
              </label>
              <select
                value={newPrizesCount}
                onChange={(e) => setNewPrizesCount(Number(e.target.value))}
                className="w-full h-11 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[14px] text-white focus:outline-none"
              >
                {[1, 3, 6, 9].map((n) => (
                  <option key={n} value={n}>
                    {n} {lang === 'ru' ? 'призов' : 'prizes'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] text-white/60 mb-1">
                {lang === 'ru' ? 'Цена билета (PL)' : 'Ticket Price (PL)'}
              </label>
              <input
                type="number"
                min={5}
                max={500}
                value={newTicketPrice}
                onChange={(e) => setNewTicketPrice(Math.max(5, Number(e.target.value) || 25))}
                className="w-full h-11 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[14px] text-white tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onCreateGiveaway({
                title: newTitle.trim() || 'Plums Community Drop',
                description:
                  newDesc.trim() || 'Пользовательский розыгрыш коллекционных подарков в сообществе Plums.',
                prizesCount: newPrizesCount,
                ticketPricePl: newTicketPrice,
              });
              setNewTitle('');
              setNewDesc('');
              setSubTab('active');
            }}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#dc2626] to-[#991b1b] hover:from-[#ef4444] hover:to-[#b91c1c] text-white font-bold text-[14.5px] shadow-[0_8px_24px_rgba(220,38,38,0.3)] active:scale-[0.98] transition-all cursor-pointer"
          >
            {lang === 'ru' ? 'Запустить розыгрыш' : 'Launch Giveaway'}
          </button>
        </section>
      )}

      {/* Prize Detail Sheet */}
      <BottomSheet open={Boolean(selectedPrize)} onClose={() => setSelectedPrize(null)}>
        {selectedPrize && (
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#f5b83d] bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-full">
                {selectedPrize.place} {lang === 'ru' ? 'место' : 'place'}
              </span>
              <button
                type="button"
                onClick={() => setSelectedPrize(null)}
                className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              {(() => {
                const prizeSlug = selectedPrize.slug || 'iongem-1408';
                return (
                  <>
                    <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#526dd9] to-[#394ea6] flex items-center justify-center shadow-[0_12px_32px_rgba(59,130,246,0.35)] overflow-hidden">
                      <LottiePlayer
                        srcUrl={`https://nft.fragment.com/gift/${prizeSlug.toLowerCase()}.lottie.json`}
                        size={104}
                        fallback={
                          <GiftArtwork
                            artwork={selectedPrize.artwork}
                            slug={prizeSlug}
                            alt={`${selectedPrize.title} #${selectedPrize.num}`}
                            className="w-22 h-22"
                          />
                        }
                      />
                    </div>
                    <h3 className="mt-3.5 text-[20px] font-extrabold text-white">
                      {selectedPrize.title} #{selectedPrize.num}
                    </h3>
                    <p className="text-[13px] text-white/55 mt-0.5">{selectedPrize.collection}</p>
                    <a
                      href={`https://t.me/nft/${prizeSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-[#f5b83d] hover:underline"
                    >
                      t.me/nft/{prizeSlug}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                );
              })()}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#1c1b22] border border-white/[0.07] p-2.5 text-center">
                <p className="text-[11px] text-white/45">{lang === 'ru' ? 'Модель' : 'Model'}</p>
                <p className="text-[12.5px] font-bold text-white mt-0.5 truncate">{selectedPrize.model}</p>
              </div>
              <div className="rounded-2xl bg-[#1c1b22] border border-white/[0.07] p-2.5 text-center">
                <p className="text-[11px] text-white/45">{lang === 'ru' ? 'Редкость' : 'Rarity'}</p>
                <p className="text-[12.5px] font-bold text-purple-300 mt-0.5 tabular-nums">{selectedPrize.rarity}</p>
              </div>
              <div className="rounded-2xl bg-[#1c1b22] border border-white/[0.07] p-2.5 text-center">
                <p className="text-[11px] text-white/45">Floor</p>
                <p className="text-[12.5px] font-bold text-[#f5b83d] mt-0.5 tabular-nums">
                  {selectedPrize.floorStars} ⭐
                </p>
              </div>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Waiting Room / Buy Tickets Sheet */}
      <BottomSheet open={Boolean(waitingRoomGiveaway)} onClose={() => setWaitingRoomGiveaway(null)}>
        {waitingRoomGiveaway && (
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-[#f5b83d]">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[18px] font-extrabold text-white">
                    {lang === 'ru' ? 'Комната ожидания' : 'Waiting Room'}
                  </h3>
                  <p className="text-[12px] text-white/50">
                    {waitingRoomGiveaway.emoji} {waitingRoomGiveaway.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWaitingRoomGiveaway(null)}
                className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-[#1b1a20] border border-white/[0.07] p-3.5 flex items-center justify-between">
              <div>
                <p className="text-[12px] text-white/50">
                  {lang === 'ru' ? 'Ваши билеты' : 'Your tickets'}
                </p>
                <p className="text-[20px] font-extrabold text-white tabular-nums">
                  {user.ticketsByGiveaway[waitingRoomGiveaway.id] ?? 0}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12px] text-white/50">
                  {lang === 'ru' ? 'Ваш баланс' : 'Your balance'}
                </p>
                <p className="text-[16px] font-extrabold text-[#f5b83d] flex items-center justify-end gap-1 tabular-nums">
                  <PlumCoinIcon size={16} />
                  {Math.floor(user.plBalance).toLocaleString('ru-RU')} PL
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2 bg-[#111015] border border-white/[0.07] rounded-2xl p-2">
              {[1, 3, 5, 10].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setTicketCount(qty)}
                  className={`flex-1 h-10 rounded-xl text-[13px] font-bold tabular-nums transition-all cursor-pointer ${
                    ticketCount === qty
                      ? 'bg-[#3b1216] border border-[#b92b35]/60 text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  +{qty}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                onBuyTickets(waitingRoomGiveaway.id, ticketCount);
                setWaitingRoomGiveaway(null);
              }}
              className="mt-4 w-full h-12 rounded-2xl bg-gradient-to-r from-[#fcd34d] via-[#f5b83d] to-[#e59d22] text-[#1a1103] font-extrabold text-[14.5px] shadow-[0_6px_24px_rgba(245,184,61,0.3)] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
            >
              {lang === 'ru'
                ? `Взять ${ticketCount} бил. за ${ticketCount * waitingRoomGiveaway.ticketPricePl} PL`
                : `Buy ${ticketCount} tickets for ${ticketCount * waitingRoomGiveaway.ticketPricePl} PL`}
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
