import React, { useCallback, useEffect, useState } from 'react';
import { ChevronDown, MoreVertical, Settings, X } from 'lucide-react';
import {
  ACTIVITY_LEADERBOARD,
  ASSETS,
  INITIAL_GIVEAWAYS,
  INITIAL_INVENTORY,
  INITIAL_LEDGER,
  INITIAL_TASKS,
  INITIAL_USER,
  PL_HOLDERS,
} from './data/plumsData';
import type {
  GiveawayItem,
  HomeModalId,
  InventoryGift,
  Lang,
  LedgerEntry,
  PrizeArtworkId,
  TabId,
  TaskItem,
  UserProfile,
} from './types/plums';
import { NavDiamondIcon, NavHomeIcon, NavInfoIcon, NavRouletteIcon } from './components/Icons';
import { HomeTab } from './components/HomeTab';
import { HomeModals } from './components/HomeModals';
import { GiveawaysTab } from './components/GiveawaysTab';
import { InfoTab } from './components/InfoTab';
import { MyPlumsTab } from './components/MyPlumsTab';
import { SettingsModal } from './components/SettingsModal';
import { AdminPanel } from './components/AdminPanel';
import { BottomSheet } from './components/BottomSheet';

const STORAGE_KEY = 'my_plums_clean_slate_v2';

interface StoredState {
  user: UserProfile;
  giveaways: GiveawayItem[];
  inventory: InventoryGift[];
  ledger: LedgerEntry[];
  lang: Lang;
}

function loadState(): StoredState {
  try {
    // Purge all legacy storage versions
    const legacyKeys = [
      'my_plums_state_v1',
      'my_plums_state_v2',
      'my_plums_state_v3',
      'my_plums_state_v4',
      'my_plums_arena_v1',
    ];
    legacyKeys.forEach((k) => localStorage.removeItem(k));

    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('my_plums_state') || k.startsWith('my_plums_arena'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore key iteration errors
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (parsed.user && parsed.giveaways) {
        // Sanitize: filter out legacy mock items
        const cleanInventory = (parsed.inventory ?? []).filter(
          (g) => !g.title.toLowerCase().includes('peach') && g.num !== 4511,
        );
        const cleanUser: UserProfile = {
          ...INITIAL_USER,
          ...parsed.user,
          plBalance: Math.max(0, parsed.user.plBalance || 0),
          starsBalance: Math.max(0, parsed.user.starsBalance || 0),
          profilePendingPl: 0,
          referralPendingPl: 0,
        };

        return {
          user: cleanUser,
          giveaways: parsed.giveaways,
          inventory: cleanInventory,
          ledger: parsed.ledger ?? [],
          lang: parsed.lang ?? 'ru',
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return {
    user: INITIAL_USER,
    giveaways: INITIAL_GIVEAWAYS,
    inventory: [],
    ledger: [],
    lang: 'ru',
  };
}

export default function App() {
  const initial = loadState();
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [adminMode, setAdminMode] = useState(false);
  const [homeModal, setHomeModal] = useState<HomeModalId>(null);
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [giveaways, setGiveaways] = useState<GiveawayItem[]>(initial.giveaways);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [inventory, setInventory] = useState<InventoryGift[]>(initial.inventory);
  const [ledger, setLedger] = useState<LedgerEntry[]>(initial.ledger);
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [toastMsg, setToastMsg] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [adminPasswordPromptOpen, setAdminPasswordPromptOpen] = useState(false);
  const [adminPasswordVal, setAdminPasswordVal] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, giveaways, inventory, ledger, lang }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [user, giveaways, inventory, ledger, lang]);

  const notify = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    setToastMsg({ text, tone });
    window.setTimeout(() => {
      setToastMsg((prev) => (prev?.text === text ? null : prev));
    }, 2600);
  }, []);

  const addLedger = (amount: number, reason: string) => {
    setLedger((prev) => [
      { id: Date.now(), amount, reason, createdAt: lang === 'ru' ? 'Только что' : 'Just now' },
      ...prev,
    ]);
  };

  const handleBuyTag = (tag: string, discounted: boolean) => {
    const starCost = discounted ? 1 : 100;
    const plCost = discounted ? 1485 : 0;

    if (user.starsBalance < starCost) {
      notify(lang === 'ru' ? 'Недостаточно звёзд ⭐' : 'Not enough Stars ⭐', 'err');
      return;
    }
    if (user.plBalance < plCost) {
      notify(lang === 'ru' ? 'Недостаточно PL для скидки' : 'Not enough PL for discount', 'err');
      return;
    }

    setUser((prev) => ({
      ...prev,
      starsBalance: prev.starsBalance - starCost,
      plBalance: prev.plBalance - plCost,
      chatTag: tag,
      chatTagExpiresAt: Date.now() + 14 * 86400 * 1000,
    }));
    if (plCost > 0) addLedger(-plCost, `Тег «${tag}» (-99%)`);
    setHomeModal(null);
    notify(lang === 'ru' ? `Тег «${tag}» активирован на 14 дней!` : `Tag «${tag}» activated for 14d!`);
  };

  const handleBuyStickerFree = (discounted: boolean) => {
    const starCost = discounted ? 1 : 100;
    const plCost = discounted ? 1485 : 0;

    if (user.starsBalance < starCost) {
      notify(lang === 'ru' ? 'Недостаточно звёзд ⭐' : 'Not enough Stars ⭐', 'err');
      return;
    }
    if (user.plBalance < plCost) {
      notify(lang === 'ru' ? 'Недостаточно PL для скидки' : 'Not enough PL for discount', 'err');
      return;
    }

    const baseTime =
      user.stickerFreeExpiresAt && user.stickerFreeExpiresAt > Date.now()
        ? user.stickerFreeExpiresAt
        : Date.now();

    setUser((prev) => ({
      ...prev,
      starsBalance: prev.starsBalance - starCost,
      plBalance: prev.plBalance - plCost,
      stickerFreeExpiresAt: baseTime + 14 * 86400 * 1000,
    }));
    if (plCost > 0) addLedger(-plCost, 'Sticker Free на 14 дней (-99%)');
    setHomeModal(null);
    notify(lang === 'ru' ? 'Sticker Free активирован на 14 дней!' : 'Sticker Free active for 14d!');
  };

  const handleSponsor = (stars: number) => {
    if (user.starsBalance < stars) {
      notify(lang === 'ru' ? 'Недостаточно звёзд ⭐' : 'Not enough Stars ⭐', 'err');
      return;
    }
    setUser((prev) => ({
      ...prev,
      starsBalance: prev.starsBalance - stars,
      sponsorStars: prev.sponsorStars + stars,
    }));
    notify(lang === 'ru' ? `Спасибо за поддержку +${stars} ⭐!` : `Thanks for +${stars} ⭐ support!`);
  };

  const handleBuyTickets = (giveawayId: number, count: number) => {
    const g = giveaways.find((item) => item.id === giveawayId);
    if (!g) return;
    const totalCost = g.ticketPricePl * count;
    if (user.plBalance < totalCost) {
      notify(lang === 'ru' ? 'Недостаточно PL' : 'Insufficient PL', 'err');
      return;
    }

    const alreadyJoined = user.joinedGiveawayIds.includes(giveawayId);
    setUser((prev) => ({
      ...prev,
      plBalance: prev.plBalance - totalCost,
      joinedGiveawayIds: alreadyJoined ? prev.joinedGiveawayIds : [...prev.joinedGiveawayIds, giveawayId],
      ticketsByGiveaway: {
        ...prev.ticketsByGiveaway,
        [giveawayId]: (prev.ticketsByGiveaway[giveawayId] ?? 0) + count,
      },
    }));
    setGiveaways((prev) =>
      prev.map((item) =>
        item.id === giveawayId
          ? {
              ...item,
              participantsCount: alreadyJoined ? item.participantsCount : item.participantsCount + 1,
              ticketsCount: item.ticketsCount + count,
            }
          : item,
      ),
    );
    addLedger(-totalCost, `Билеты (${count} шт.) · ${g.title}`);
    notify(lang === 'ru' ? `Куплено ${count} бил. в «${g.title}»!` : `Bought ${count} tickets!`);
  };

  const handleCreateGiveaway = (payload: {
    title: string;
    description: string;
    prizesCount: number;
    ticketPricePl: number;
  }) => {
    const artworks: PrizeArtworkId[] = [
      'capsule',
      'heart_calendar',
      'devil_mask',
      'vault_pack',
      'cyber_medal',
      'gold_backpack',
      'ice_diamond',
      'whale_float',
      'blue_torch',
    ];
    const prizes = Array.from({ length: payload.prizesCount }, (_, idx) => ({
      place: idx + 1,
      title: `Plums Gift #${idx + 1}`,
      collection: 'Plums Drop',
      num: 100 + idx * 73,
      slug: ['iongem-1408', 'lovecandle-882', 'magicpotion-309', 'lootbag-4412', 'swisswatch-1920', 'durovscap-1', 'astralshard-2774', 'hexpot-330', 'scaredcat-210'][idx % 9]!,
      model: 'Crimson',
      rarity: '2.5%',
      artwork: artworks[idx % artworks.length]!,
      floorStars: 320 - idx * 25,
    }));

    const newGiveaway: GiveawayItem = {
      id: Date.now(),
      title: payload.title,
      emoji: '🎁',
      description: payload.description,
      status: 'active',
      endsAt: Date.now() + 3 * 86400 * 1000,
      onePrizePerUser: true,
      ticketPricePl: payload.ticketPricePl,
      participantsCount: 1,
      ticketsCount: 1,
      creatorName: user.name,
      isOwn: true,
      prizes,
    };

    setGiveaways((prev) => [newGiveaway, ...prev]);
    notify(lang === 'ru' ? `Розыгрыш «${payload.title}» запущен!` : `Giveaway launched!`);
  };

  const handleCompleteTask = (taskId: number) => {
    if (user.completedTaskIds.includes(taskId)) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    setUser((prev) => ({
      ...prev,
      plBalance: prev.plBalance + task.rewardPl,
      completedTaskIds: [...prev.completedTaskIds, taskId],
    }));
    addLedger(task.rewardPl, task.title);
    notify(`+${task.rewardPl} PL`);
  };

  const handleToggleProfileTask = (kind: 'name' | 'bio') => {
    setUser((prev) => ({
      ...prev,
      profileNameTaskActive: kind === 'name' ? !prev.profileNameTaskActive : prev.profileNameTaskActive,
      profileBioTaskActive: kind === 'bio' ? !prev.profileBioTaskActive : prev.profileBioTaskActive,
    }));
    notify(lang === 'ru' ? 'Статус профиля обновлён!' : 'Profile status updated!');
  };

  const handleClaimProfilePending = () => {
    const amount = Math.floor(user.profilePendingPl);
    if (amount < 1) return;
    setUser((prev) => ({
      ...prev,
      plBalance: prev.plBalance + amount,
      profilePendingPl: prev.profilePendingPl - amount,
    }));
    addLedger(amount, 'Майнинг в профиле @PlumsGame');
    notify(`+${amount} PL`);
  };

  const handleClaimReferrals = () => {
    const amount = Math.floor(user.referralPendingPl);
    if (amount < 1) return;
    setUser((prev) => ({
      ...prev,
      plBalance: prev.plBalance + amount,
      referralPendingPl: prev.referralPendingPl - amount,
    }));
    addLedger(amount, 'Реферальное вознаграждение');
    notify(`+${amount} PL`);
  };

  const handleWithdrawGift = (giftId: number) => {
    const gift = inventory.find((g) => g.id === giftId);
    if (!gift) return;
    setInventory((prev) => prev.filter((g) => g.id !== giftId));
    notify(
      lang === 'ru'
        ? `${gift.title} #${gift.num} отправлен в ваш Telegram!`
        : `${gift.title} #${gift.num} withdrawn!`,
    );
  };

  const handleResetDemo = () => {
    try {
      localStorage.clear();
    } catch {
      // Ignore
    }
    setUser(INITIAL_USER);
    setGiveaways(INITIAL_GIVEAWAYS);
    setInventory(INITIAL_INVENTORY);
    setLedger(INITIAL_LEDGER);
    notify(lang === 'ru' ? 'Кеш очищен, баланс сброшен (0 PL)' : 'Cache cleared, state reset');
  };

  return (
    <div className="min-h-screen w-full bg-[#08070b] text-white flex justify-center">
      {/* Mobile-first Telegram Mini App Viewport Container */}
      <div className="relative w-full max-w-[460px] min-h-screen flex flex-col bg-[#0b0a0f] md:border-x md:border-white/[0.06] overflow-x-hidden shadow-[0_0_80px_rgba(0,0,0,0.9)]">
        {/* Authentic Plums Luxury Dark Backdrop (no downward curved planet distortion) */}
        <div className="fixed inset-0 w-full max-w-[460px] mx-auto pointer-events-none z-0 overflow-hidden bg-[#0a090e]">
          {/* Subtle top crimson/plum ambient glow */}
          <div className="absolute top-0 inset-x-0 h-[420px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(220,38,38,0.18)_0%,transparent_75%)]" />

          {/* Plums Brand Animated Twin Red Eyes */}
          <div className="absolute top-[78px] left-[27%] flex gap-1.5 animate-eyes opacity-70">
            <span className="w-2 h-1 rounded-full bg-red-600/80 shadow-[0_0_8px_#dc2626]" />
            <span className="w-2 h-1 rounded-full bg-red-600/80 shadow-[0_0_8px_#dc2626]" />
          </div>
          <div
            className="absolute top-[86px] right-[28%] flex gap-1.5 animate-eyes opacity-65"
            style={{ animationDelay: '1.6s' }}
          >
            <span className="w-1.5 h-1 rounded-full bg-red-500/80 shadow-[0_0_8px_#ef4444]" />
            <span className="w-1.5 h-1 rounded-full bg-red-500/80 shadow-[0_0_8px_#ef4444]" />
          </div>
        </div>

        {/* Telegram Mini App Top Bar */}
        <header className="sticky top-0 z-30 h-[50px] px-3.5 flex items-center justify-between bg-[#09080c]/90 backdrop-blur-md border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
              aria-label="Домой"
            >
              <X className="w-5 h-5" />
            </button>
            <h1 className="text-[17px] font-bold tracking-tight text-white">My Plums</h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHomeModal('balance')}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
              aria-label="Баланс"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setHomeModal('settings')}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
              aria-label="Меню"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="relative z-10 flex-1 px-3.5 pt-3 pb-[92px]">
          {adminMode ? (
            <AdminPanel
              lang={lang}
              onExit={() => setAdminMode(false)}
              user={user}
              giveaways={giveaways}
              tasks={tasks}
              inventory={inventory}
              onAdjustUserPl={(delta, reason) => {
                setUser((prev) => ({ ...prev, plBalance: Math.max(0, prev.plBalance + delta) }));
                addLedger(delta, reason);
              }}
              onToggleGiveawayStatus={(id) =>
                setGiveaways((prev) =>
                  prev.map((g) =>
                    g.id === id ? { ...g, status: g.status === 'active' ? 'finished' : 'active' } : g,
                  ),
                )
              }
              onDeleteGiveaway={(id) => setGiveaways((prev) => prev.filter((g) => g.id !== id))}
              onCreateGiveaway={handleCreateGiveaway}
              onAddTask={(task) => setTasks((prev) => [...prev, { ...task, id: Date.now() }])}
              onDeleteTask={(id) => setTasks((prev) => prev.filter((t) => t.id !== id))}
              onNotify={(text) => notify(text)}
            />
          ) : (
            <>
              {/* Floating Top Status Pill Row (• PLUMS + Gear) */}
              <div className="relative flex items-center justify-center mb-3.5">
                <button
                  type="button"
                  onClick={() => setHomeModal('chatNotice')}
                  className="h-8 px-4 rounded-full bg-[#190d10]/90 border border-[#7f1d1d]/55 shadow-[0_0_20px_rgba(220,38,38,0.18)] flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
                >
                  <span className="w-2 h-2 rounded-full bg-[#ef4444] shadow-[0_0_8px_#ef4444]" />
                  <span className="text-[12px] font-extrabold tracking-[0.12em] text-white/95 uppercase">
                    PLUMS
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setHomeModal('settings')}
                  aria-label={lang === 'ru' ? 'Настройки' : 'Settings'}
                  className="absolute right-0 w-9 h-9 rounded-full bg-[#17151b]/90 border border-white/10 hover:border-white/20 flex items-center justify-center text-white/75 hover:text-white cursor-pointer active:scale-95 transition-all"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              {activeTab === 'home' && (
                <HomeTab user={user} onOpenModal={setHomeModal} lang={lang} />
              )}
              {activeTab === 'myplums' && (
                <MyPlumsTab
                  user={user}
                  tasks={tasks}
                  inventory={inventory}
                  ledger={ledger}
                  onCompleteTask={handleCompleteTask}
                  onToggleProfileTask={handleToggleProfileTask}
                  onClaimProfilePending={handleClaimProfilePending}
                  onClaimReferrals={handleClaimReferrals}
                  onWithdrawGift={handleWithdrawGift}
                  onOpenGiveaways={() => setActiveTab('giveaways')}
                  lang={lang}
                />
              )}
              {activeTab === 'giveaways' && (
                <GiveawaysTab
                  giveaways={giveaways}
                  user={user}
                  onJoinChat={() => {
                    setUser((prev) => ({ ...prev, isChatMember: true }));
                    notify(lang === 'ru' ? 'Вы вступили в чат @arena_2027!' : 'Joined @arena_2027!');
                  }}
                  onBuyTickets={handleBuyTickets}
                  onCreateGiveaway={handleCreateGiveaway}
                  lang={lang}
                />
              )}
              {activeTab === 'info' && <InfoTab lang={lang} />}
            </>
          )}
        </main>

        {/* Toast Notification */}
        {toastMsg && (
          <div className="fixed bottom-[86px] left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#19171e]/95 border border-white/15 shadow-[0_8px_28px_rgba(0,0,0,0.7)] text-[13px] font-bold text-white whitespace-nowrap animate-fade-in">
            <span className={toastMsg.tone === 'err' ? 'text-rose-400' : 'text-emerald-400'}>● </span>
            {toastMsg.text}
          </div>
        )}

        {/* Fixed 4-Tab Bottom Navigation Bar (Screenshots 3, 5, 7) */}
        {!adminMode && (
          <nav
            aria-label="Навигация"
            className="fixed bottom-0 w-full max-w-[460px] z-40 px-2.5 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] bg-[#0d0c11]/92 backdrop-blur-xl border-t border-white/[0.08]"
          >
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  {
                    id: 'home' as TabId,
                    label: lang === 'ru' ? 'Главная' : 'Home',
                    icon: (active: boolean) => <NavHomeIcon active={active} />,
                  },
                  {
                    id: 'myplums' as TabId,
                    label: 'My Plums',
                    icon: () => <NavDiamondIcon />,
                  },
                  {
                    id: 'giveaways' as TabId,
                    label: lang === 'ru' ? 'Розыгрыши' : 'Giveaways',
                    icon: () => <NavRouletteIcon />,
                  },
                  {
                    id: 'info' as TabId,
                    label: lang === 'ru' ? 'Инфо' : 'Info',
                    icon: () => <NavInfoIcon />,
                  },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-[54px] rounded-[16px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-b from-[#3d151b]/95 to-[#220d11]/95 border border-[#8f242f]/55 shadow-[0_0_20px_rgba(220,38,38,0.18)]'
                        : 'border border-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    {tab.icon(isActive)}
                    <span
                      className={`text-[11px] leading-none tracking-tight ${
                        isActive ? 'font-bold text-white' : 'font-medium text-white/50'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Modals */}
        <HomeModals
          modal={homeModal}
          onClose={() => setHomeModal(null)}
          user={user}
          activityList={ACTIVITY_LEADERBOARD}
          holdersList={PL_HOLDERS}
          giveaways={giveaways}
          ledger={ledger}
          onBuyTag={handleBuyTag}
          onBuyStickerFree={handleBuyStickerFree}
          onSponsor={handleSponsor}
          onOpenRoulette={() => setActiveTab('giveaways')}
          onOpenMyPlums={() => setActiveTab('myplums')}
          onToggleJoinChat={() => {
            setUser((prev) => ({ ...prev, isChatMember: true }));
            notify(lang === 'ru' ? 'Вы вступили в чат @arena_2027!' : 'Joined @arena_2027!');
          }}
          lang={lang}
        />

        <SettingsModal
          open={homeModal === 'settings'}
          onClose={() => setHomeModal(null)}
          lang={lang}
          onSetLang={setLang}
          user={user}
          onResetDemo={handleResetDemo}
          onOpenChatNotice={() => setHomeModal('chatNotice')}
          onOpenAdmin={() => setAdminPasswordPromptOpen(true)}
        />

        {/* Admin Password Prompt Modal */}
        <BottomSheet open={adminPasswordPromptOpen} onClose={() => setAdminPasswordPromptOpen(false)}>
          <div className="space-y-3.5">
            <h3 className="text-[19px] font-extrabold text-white">
              {lang === 'ru' ? 'Вход в админ-панель' : 'Admin Login'}
            </h3>
            <p className="text-[13px] text-white/55">
              {lang === 'ru' ? 'Введите пароль администратора:' : 'Enter admin password:'}
            </p>
            <input
              type="password"
              value={adminPasswordVal}
              onChange={(e) => setAdminPasswordVal(e.target.value)}
              placeholder="Пароль..."
              className="w-full h-12 rounded-[14px] bg-[#0e0d12] border border-white/[0.09] px-4 text-[14px] text-white focus:outline-none focus:border-red-500/70"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (adminPasswordVal === 'Nevoplum') {
                    setAdminPasswordPromptOpen(false);
                    setAdminPasswordVal('');
                    setAdminMode(true);
                  } else {
                    notify(lang === 'ru' ? 'Неверный пароль' : 'Incorrect password', 'err');
                  }
                }
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (adminPasswordVal === 'Nevoplum') {
                  setAdminPasswordPromptOpen(false);
                  setAdminPasswordVal('');
                  setAdminMode(true);
                } else {
                  notify(lang === 'ru' ? 'Неверный пароль' : 'Incorrect password', 'err');
                }
              }}
              className="w-full h-12 rounded-[14px] bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white font-bold text-[14px] cursor-pointer"
            >
              {lang === 'ru' ? 'Войти' : 'Login'}
            </button>
          </div>
        </BottomSheet>
      </div>
    </div>
  );
}
