import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Gift, MessageCircle, ShieldCheck, Sparkles, Trophy, Users } from 'lucide-react';
import type { InventoryGift, LedgerEntry, TaskItem, UserProfile } from '../types/plums';
import { PlumCoinIcon } from './Icons';
import { LottiePlayer } from './LottiePlayer';

interface MyPlumsTabProps {
  user: UserProfile;
  tasks: TaskItem[];
  inventory: InventoryGift[];
  ledger: LedgerEntry[];
  onCompleteTask: (taskId: number) => void;
  onToggleProfileTask: (kind: 'name' | 'bio') => void;
  onClaimProfilePending: () => void;
  onClaimReferrals: () => void;
  onWithdrawGift: (giftId: number) => void;
  onOpenGiveaways?: () => void;
  lang: 'ru' | 'en';
}

type MyPlumsSubTab = 'tasks' | 'inventory' | 'referrals' | 'history';

export function MyPlumsTab({
  user,
  tasks,
  inventory,
  ledger,
  onCompleteTask,
  onToggleProfileTask,
  onClaimProfilePending,
  onClaimReferrals,
  onWithdrawGift,
  onOpenGiveaways,
  lang,
}: MyPlumsTabProps) {
  const [subTab, setSubTab] = useState<MyPlumsSubTab>('tasks');
  const [copied, setCopied] = useState(false);
  const [testMsg, setTestMsg] = useState('');
  const [testResult, setTestResult] = useState<string | null>(null);

  const checkMessageFilter = async () => {
    try {
      const res = await fetch('/api/activity/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: testMsg }),
      });
      const data = (await res.json()) as {
        verdict: { ok: true; points: number } | { ok: false; reason: string };
      };
      if (data.verdict.ok) {
        setTestResult(
          lang === 'ru'
            ? `Засчитано: +${data.verdict.points} очк. в чат-активность`
            : `Counted: +${data.verdict.points} pts`,
        );
      } else {
        const reasons: Record<string, string> = {
          no_text: lang === 'ru' ? 'Пустое сообщение — 0 бонусов' : 'Empty text — 0 pts',
          too_short: lang === 'ru' ? 'Короткое (<2 слов или <8 букв) — не засчитывается' : 'Too short — ignored',
          repetitive: lang === 'ru' ? 'Повторы / флуд — не засчитывается' : 'Repetitive spam — ignored',
          gibberish: lang === 'ru' ? 'Набор букв — не засчитывается' : 'Gibberish — ignored',
        };
        setTestResult(reasons[data.verdict.reason] ?? 'Отклонено фильтром');
      }
    } catch {
      setTestResult(lang === 'ru' ? 'Проверка локально: требуется от 2 слов и 8 букв' : 'Min 2 words & 8 letters');
    }
  };

  const referralLink = `https://t.me/PlumsBot?startapp=r_${user.id}`;

  const copyRefLink = () => {
    navigator.clipboard?.writeText(referralLink).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Compact My Plums Header Card */}
      <section className="rounded-[22px] bg-[#161116]/92 border border-[#5e1f26]/45 p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold text-white/50">My Plums</p>
          <div className="flex items-center gap-2 mt-0.5 tabular-nums">
            <PlumCoinIcon size={22} />
            <span className="text-[24px] font-extrabold text-white">
              {Math.floor(user.plBalance).toLocaleString('ru-RU')}
            </span>
            <span className="text-[13px] font-bold text-[#f5b83d]">PL</span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[11.5px] text-white/45">
            {lang === 'ru' ? 'Накоплено в профиле' : 'Profile pending'}
          </p>
          <button
            type="button"
            onClick={onClaimProfilePending}
            disabled={user.profilePendingPl < 1}
            className="mt-1 h-8 px-3 rounded-xl bg-gradient-to-r from-[#fcd34d] to-[#f59e0b] disabled:opacity-45 text-[#1a1103] text-[12px] font-extrabold tabular-nums cursor-pointer"
          >
            {lang === 'ru' ? 'Забрать' : 'Claim'} +{Math.floor(user.profilePendingPl)} PL
          </button>
        </div>
      </section>

      {/* 4-Segment Sub-Navigation */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-[18px] bg-[#121015]/95 border border-white/[0.08]">
        {(
          [
            ['tasks', lang === 'ru' ? 'Задания' : 'Tasks'],
            ['inventory', lang === 'ru' ? 'Подарки' : 'Gifts'],
            ['referrals', lang === 'ru' ? 'Друзья' : 'Refs'],
            ['history', lang === 'ru' ? 'История' : 'Ledger'],
          ] as [MyPlumsSubTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`h-8 rounded-[13px] text-[12px] font-bold transition-all cursor-pointer ${
              subTab === key
                ? 'bg-[#361115] border border-[#a8242e]/65 text-white'
                : 'text-white/55 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'tasks' && (
        <div className="space-y-3">
          {/* Profile Mining Tasks from Plums Zip */}
          <div className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LottiePlayer load={() => import('../assets/lottie/tasks-hero.json')} size={30} />
                <Sparkles className="w-4 h-4 text-[#f5b83d] hidden" />
                <h3 className="text-[14px] font-bold text-white">
                  {lang === 'ru' ? 'Пассивный майнинг в профиле' : 'Profile Passive Mining'}
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-emerald-400">24/7</span>
            </div>

            <div className="rounded-2xl bg-[#1b1921] border border-white/[0.06] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-white truncate">
                  {lang === 'ru' ? 'Добавь @arena_2027 в имя' : 'Add @arena_2027 to name'}
                </p>
                <p className="text-[11.5px] text-white/50 mt-0.5">+11.52 PL / {lang === 'ru' ? 'день' : 'day'}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleProfileTask('name')}
                className={`h-8 px-3 rounded-xl text-[12px] font-bold cursor-pointer shrink-0 ${
                  user.profileNameTaskActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                {user.profileNameTaskActive
                  ? lang === 'ru'
                    ? 'Активно ✓'
                    : 'Active ✓'
                  : lang === 'ru'
                    ? 'Проверить'
                    : 'Verify'}
              </button>
            </div>

            <div className="rounded-2xl bg-[#1b1921] border border-white/[0.06] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-white truncate">
                  {lang === 'ru' ? '«Веселись в @arena_2027» в био' : '«Have fun in @arena_2027» in bio'}
                </p>
                <p className="text-[11.5px] text-white/50 mt-0.5">+5.76 PL / {lang === 'ru' ? 'день' : 'day'}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleProfileTask('bio')}
                className={`h-8 px-3 rounded-xl text-[12px] font-bold cursor-pointer shrink-0 ${
                  user.profileBioTaskActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                {user.profileBioTaskActive
                  ? lang === 'ru'
                    ? 'Активно ✓'
                    : 'Active ✓'
                  : lang === 'ru'
                    ? 'Проверить'
                    : 'Verify'}
              </button>
            </div>
          </div>

          {/* Standard Tasks */}
          <div className="space-y-2">
            {tasks.map((task) => {
              const done = user.completedTaskIds.includes(task.id);
              return (
                <div
                  key={task.id}
                  className="rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold text-white truncate">
                      {lang === 'ru' ? task.title : task.titleEn}
                    </p>
                    <p className="text-[12px] font-bold text-[#f5b83d] mt-0.5 flex items-center gap-1 tabular-nums">
                      +{task.rewardPl} PL
                      <span className="text-white/40 font-normal">
                        · {task.period === 'daily' ? (lang === 'ru' ? 'ежедневно' : 'daily') : lang === 'ru' ? 'разовое' : 'one-time'}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteTask(task.id)}
                    className={`h-9 px-3.5 rounded-xl text-[12.5px] font-bold flex items-center gap-1 shrink-0 cursor-pointer ${
                      done
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-[#361115] border border-[#a8242e]/65 text-white hover:bg-[#4b161c]'
                    }`}
                  >
                    {done ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> {lang === 'ru' ? 'Готово' : 'Done'}
                      </>
                    ) : (
                      <>
                        {lang === 'ru' ? 'Выполнить' : 'Claim'} <ExternalLink className="w-3 h-3" />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
          {/* Live Anti-Spam Message Filter Tester */}
          <div className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-3.5 space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <h3 className="text-[13.5px] font-bold text-white">
                {lang === 'ru' ? 'Фильтр чат-активности (антиспам)' : 'Chat Activity Anti-Spam Filter'}
              </h3>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={testMsg}
                onChange={(e) => setTestMsg(e.target.value)}
                placeholder={lang === 'ru' ? 'Проверь сообщение (от 2 слов и 8 букв)...' : 'Test a message...'}
                className="flex-1 h-9 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[12.5px] text-white placeholder:text-white/30 focus:outline-none"
              />
              <button
                type="button"
                onClick={checkMessageFilter}
                className="h-9 px-3 rounded-xl bg-[#361115] border border-[#a8242e]/65 text-[12px] font-bold text-white cursor-pointer shrink-0"
              >
                {lang === 'ru' ? 'Проверить' : 'Test'}
              </button>
            </div>
            {testResult && <p className="text-[12px] text-[#f5b83d] font-medium">{testResult}</p>}
          </div>
        </div>
      )}

      {subTab === 'inventory' && (
        <div className="space-y-3">
          {/* Inventory Top Status Header */}
          <div className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-300">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[13px] font-bold text-white">
                  {lang === 'ru' ? 'Инвентарь NFT' : 'NFT Inventory'}
                </span>
                <span className="ml-2 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/10 text-white/80 tabular-nums">
                  {inventory.length} {lang === 'ru' ? 'шт.' : 'items'}
                </span>
              </div>
            </div>

            <a
              href="https://t.me/arena_2027"
              target="_blank"
              rel="noreferrer"
              className="h-7 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11.5px] font-bold text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-3 h-3 text-[#f5b83d]" />
              {lang === 'ru' ? 'Чат @arena_2027' : 'Chat @arena_2027'}
            </a>
          </div>

          {/* Main Inventory Content */}
          {inventory.length === 0 ? (
            <div className="rounded-[22px] bg-[#141319]/95 border border-white/[0.08] p-5 flex flex-col items-center text-center">
              <LottiePlayer load={() => import('../assets/lottie/empty-pepe.json')} size={84} />
              <p className="text-[14.5px] font-bold text-white mt-2">
                {lang === 'ru' ? 'Инвентарь NFT пуст' : 'NFT inventory is empty'}
              </p>
              <p className="text-[12px] text-white/50 max-w-[320px] mt-1 leading-relaxed">
                {lang === 'ru'
                  ? 'У вас пока нет подарков. Выигрывайте Telegram NFT в розыгрышах чата @arena_2027 за накопленные PL!'
                  : 'No gifts yet. Win Telegram NFT gifts in @arena_2027 community giveaways with earned PL!'}
              </p>
              {onOpenGiveaways && (
                <button
                  type="button"
                  onClick={onOpenGiveaways}
                  className="mt-3.5 h-9 px-4 rounded-xl bg-gradient-to-r from-[#fcd34d] to-[#f59e0b] text-[#1a1103] text-[12.5px] font-extrabold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  {lang === 'ru' ? 'Смотреть розыгрыши' : 'View Giveaways'}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {inventory.map((g) => (
                <div
                  key={g.id}
                  className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-3 flex flex-col items-center text-center"
                >
                  <img
                    src={g.image}
                    alt={`${g.title} #${g.num}`}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 object-contain"
                  />
                  <p className="text-[13.5px] font-bold text-white mt-2 truncate w-full">
                    {g.title} #{g.num}
                  </p>
                  <p className="text-[11px] text-white/50">
                    {g.model} · {g.rarity}
                  </p>
                  <button
                    type="button"
                    onClick={() => onWithdrawGift(g.id)}
                    className="mt-2.5 w-full h-8 rounded-xl bg-white/10 hover:bg-white/15 text-[12px] font-bold text-white cursor-pointer"
                  >
                    {lang === 'ru' ? 'Вывести в Telegram' : 'Withdraw'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Explanatory Guide Card - Fills space and gives clear directions */}
          <div className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-3.5 space-y-2.5">
            <h4 className="text-[13px] font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#f5b83d]" />
              {lang === 'ru' ? 'Как работает инвентарь сообщества' : 'How the Community Inventory Works'}
            </h4>
            <div className="space-y-2 text-[12px] text-white/65 leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="text-[#f5b83d] font-bold">1.</span>
                <span>
                  {lang === 'ru'
                    ? 'Общайтесь в чате @arena_2027 и получайте PL за содержательные сообщения (до 25 PL в день).'
                    : 'Chat in @arena_2027 to earn PL for meaningful messages (up to 25 PL/day).'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#f5b83d] font-bold">2.</span>
                <span>
                  {lang === 'ru'
                    ? 'Покупайте билеты во вкладке «Розыгрыши» — победители определяются случайно.'
                    : 'Buy tickets in Giveaways tab — winners are selected fairly by random draw.'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#f5b83d] font-bold">3.</span>
                <span>
                  {lang === 'ru'
                    ? 'Выигрыши попадают в этот инвентарь и выводятся прямо в ваш аккаунт Telegram.'
                    : 'Won items appear here and can be withdrawn directly to your Telegram profile.'}
                </span>
              </div>
            </div>

            <div className="pt-1 flex gap-2">
              <a
                href="https://t.me/arena_2027"
                target="_blank"
                rel="noreferrer"
                className="flex-1 h-9 rounded-xl bg-[#361115] border border-[#a8242e]/65 text-white text-[12px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#4b161c] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#f5b83d]" />
                {lang === 'ru' ? 'В чат @arena_2027' : 'Go to @arena_2027'}
              </a>
              {onOpenGiveaways && (
                <button
                  type="button"
                  onClick={onOpenGiveaways}
                  className="flex-1 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5 text-[#f5b83d]" />
                  {lang === 'ru' ? 'Розыгрыши' : 'Giveaways'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'referrals' && (
        <div className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-300">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-extrabold text-white">
                  {lang === 'ru' ? 'Реферальная программа' : 'Referral Program'}
                </h3>
                <p className="text-[12px] text-white/50">
                  {lang === 'ru' ? '10% от заработка друзей в PL' : '10% of friends’ PL earnings'}
                </p>
              </div>
            </div>
            <span className="text-[18px] font-extrabold text-white tabular-nums">{user.referralCount}</span>
          </div>

          <div className="rounded-xl bg-[#0e0d12] border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[12px] text-white/70 truncate font-mono">{referralLink}</span>
            <button
              type="button"
              onClick={copyRefLink}
              className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-[12px] font-bold text-white flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? (lang === 'ru' ? 'Скопировано' : 'Copied') : lang === 'ru' ? 'Копия' : 'Copy'}
            </button>
          </div>

          <button
            type="button"
            disabled={user.referralPendingPl < 1}
            onClick={onClaimReferrals}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#fcd34d] to-[#f59e0b] disabled:opacity-45 text-[#1a1103] font-extrabold text-[13.5px] tabular-nums cursor-pointer"
          >
            {lang === 'ru'
              ? `Забрать доход: ${Math.floor(user.referralPendingPl)} PL`
              : `Claim earnings: ${Math.floor(user.referralPendingPl)} PL`}
          </button>
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-2">
          {ledger.map((item) => (
            <div
              key={item.id}
              className="rounded-[16px] bg-[#141319]/95 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-3"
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
      )}
    </div>
  );
}
