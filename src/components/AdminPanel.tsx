import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Clock,
  Gift,
  LogOut,
  Megaphone,
  Pause,
  Play,
  Plus,
  Search,
  Shield,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  GiveawayItem,
  InventoryGift,
  Lang,
  PrizeArtworkId,
  TaskItem,
  UserProfile,
} from '../types/plums';
import { PlumCoinIcon, StarIcon, WheelLineIcon } from './Icons';

type AdminTab = 'overview' | 'giveaways' | 'users' | 'manage';
type ManageSection = 'menu' | 'tasks' | 'seasons' | 'broadcasts' | 'gifts' | 'log';

interface ManagedUser {
  id: number;
  name: string;
  username: string;
  plBalance: number;
  blocked: boolean;
  messagesCount: number;
}

interface AdminLogItem {
  id: number;
  action: string;
  time: string;
}

interface AdminPanelProps {
  lang: Lang;
  onExit: () => void;
  user: UserProfile;
  giveaways: GiveawayItem[];
  tasks: TaskItem[];
  inventory: InventoryGift[];
  onAdjustUserPl: (delta: number, reason: string) => void;
  onToggleGiveawayStatus: (id: number) => void;
  onDeleteGiveaway: (id: number) => void;
  onCreateGiveaway: (payload: {
    title: string;
    description: string;
    prizesCount: number;
    ticketPricePl: number;
  }) => void;
  onAddTask: (task: Omit<TaskItem, 'id'>) => void;
  onDeleteTask: (id: number) => void;
  onNotify: (text: string) => void;
}

const CHART_DATA_7D = [
  { day: 'Пн', users: 142, pl: 3100, tickets: 84, stars: 120 },
  { day: 'Вт', users: 168, pl: 3840, tickets: 112, stars: 185 },
  { day: 'Ср', users: 155, pl: 3490, tickets: 96, stars: 140 },
  { day: 'Чт', users: 192, pl: 4320, tickets: 145, stars: 260 },
  { day: 'Пт', users: 214, pl: 5120, tickets: 188, stars: 310 },
  { day: 'Сб', users: 238, pl: 5890, tickets: 215, stars: 390 },
  { day: 'Вс', users: 261, pl: 6420, tickets: 249, stars: 425 },
];

export function AdminPanel({
  lang,
  onExit,
  user,
  giveaways,
  tasks,
  inventory,
  onAdjustUserPl,
  onToggleGiveawayStatus,
  onDeleteGiveaway,
  onCreateGiveaway,
  onAddTask,
  onDeleteTask,
  onNotify,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [manageSection, setManageSection] = useState<ManageSection>('menu');
  const [metric, setMetric] = useState<'users' | 'pl' | 'tickets' | 'stars'>('users');
  const [period, setPeriod] = useState<'7' | '30'>('7');

  // Users management
  const [userSearch, setUserSearch] = useState('');
  const [usersList, setUsersList] = useState<ManagedUser[]>([
    { id: user.id, name: user.name, username: user.username, plBalance: user.plBalance, blocked: false, messagesCount: 128 },
    { id: 1, name: '@gramofplums', username: 'gramofplums', plBalance: 24850, blocked: false, messagesCount: 448 },
    { id: 2, name: 'Plums King', username: 'plums_king', plBalance: 19420, blocked: false, messagesCount: 392 },
    { id: 3, name: 'K', username: 'k_plums', plBalance: 15680, blocked: false, messagesCount: 420 },
    { id: 4, name: '@нурти @overplums', username: 'kwegs', plBalance: 12340, blocked: false, messagesCount: 368 },
    { id: 5, name: 'Frozent', username: 'exstrasize', plBalance: 7450, blocked: false, messagesCount: 332 },
  ]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [deltaPl, setDeltaPl] = useState('500');

  // Season & Broadcast & Tasks & Logs
  const [seasonActive, setSeasonActive] = useState(true);
  const [seasonTitle, setSeasonTitle] = useState('Зимний сезон Plums');
  const [broadcastText, setBroadcastText] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskReward, setNewTaskReward] = useState('100');
  const [newGiveawayTitle, setNewGiveawayTitle] = useState('');
  const [showCreateGiveaway, setShowCreateGiveaway] = useState(false);

  const [logs, setLogs] = useState<AdminLogItem[]>([
    { id: 1, action: 'Запущен Новогодний конкурс (9 призов)', time: '2 ч назад' },
    { id: 2, action: 'Обновлена казна спонсоров (30%)', time: '5 ч назад' },
    { id: 3, action: 'Синхронизация каталога NFT завершена', time: 'Вчера' },
  ]);

  const addLog = (action: string) => {
    setLogs((prev) => [{ id: Date.now(), action, time: 'Только что' }, ...prev]);
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    const list = usersList.map((u) => (u.id === user.id ? { ...u, plBalance: user.plBalance } : u));
    if (!q) return list;
    return list.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q),
    );
  }, [usersList, userSearch, user.id, user.plBalance]);

  const selectedUser = filteredUsers.find((u) => u.id === selectedUserId) ?? null;

  const maxChartVal = Math.max(...CHART_DATA_7D.map((d) => d[metric]), 1);

  return (
    <div className="flex flex-col min-h-[calc(100dvh-50px)] pb-[88px]">
      {/* Top Admin Header */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#dc2626] to-[#991b1b] flex items-center justify-center shadow-[0_0_18px_rgba(220,38,38,0.35)]">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-[17px] font-extrabold text-white leading-tight">
              {lang === 'ru' ? 'Админ-панель' : 'Admin Panel'}
            </h2>
            <p className="text-[11px] text-white/50">My Plums · @PlumsChatik</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="h-9 px-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-[12px] font-bold text-white flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          {lang === 'ru' ? 'Выйти' : 'Exit'}
        </button>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-3.5">
          {/* 4 KPI Tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] text-white/55">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span>{lang === 'ru' ? 'Пользователи' : 'Users'}</span>
              </div>
              <p className="text-[22px] font-extrabold text-white tabular-nums mt-1">1 284</p>
            </div>
            <div className="rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] text-white/55">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{lang === 'ru' ? 'Активных' : 'Active'}</span>
              </div>
              <p className="text-[22px] font-extrabold text-emerald-400 tabular-nums mt-1">418</p>
            </div>
            <div className="rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] text-white/55">
                <PlumCoinIcon size={14} />
                <span>{lang === 'ru' ? 'Всего PL' : 'Total PL'}</span>
              </div>
              <p className="text-[22px] font-extrabold text-[#f5b83d] tabular-nums mt-1">148.2K</p>
            </div>
            <div className="rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] text-white/55">
                <Gift className="w-3.5 h-3.5 text-purple-400" />
                <span>{lang === 'ru' ? 'Подарков в банке' : 'Gifts held'}</span>
              </div>
              <p className="text-[22px] font-extrabold text-white tabular-nums mt-1">{inventory.length + 12}</p>
            </div>
          </div>

          {/* Dynamics Period & Metric Switcher */}
          <div className="rounded-[20px] bg-[#141319]/95 border border-white/[0.08] p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-white">
                {lang === 'ru' ? 'Динамика' : 'Dynamics'}
              </h3>
              <div className="flex gap-1 bg-[#0e0d12] p-0.5 rounded-xl border border-white/[0.06]">
                {(['7', '30'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      period === p ? 'bg-[#3b1216] text-white' : 'text-white/50'
                    }`}
                  >
                    {p} {lang === 'ru' ? 'дн.' : 'd'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['users', lang === 'ru' ? 'Юзеры' : 'Users'],
                  ['pl', 'PL'],
                  ['tickets', lang === 'ru' ? 'Билеты' : 'Tickets'],
                  ['stars', 'Stars ⭐'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMetric(key)}
                  className={`h-8 rounded-xl text-[11.5px] font-bold cursor-pointer border transition-all ${
                    metric === key
                      ? 'bg-[#3b1216] border-[#b92b35]/60 text-white'
                      : 'bg-[#1b1a20] border-white/[0.05] text-white/60'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* 7-day Bar Chart */}
            <div className="pt-2 flex items-end justify-between gap-2 h-32">
              {CHART_DATA_7D.map((d) => {
                const rawVal = period === '30' ? Math.round(d[metric] * 1.35) : d[metric];
                const hPct = Math.max(12, Math.round((d[metric] / maxChartVal) * 100));
                return (
                  <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-bold text-white/55 tabular-nums">{rawVal}</span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-[#991b1b] to-[#ef4444] transition-all duration-300"
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-white/45">{d.day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GIVEAWAYS */}
      {tab === 'giveaways' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowCreateGiveaway((v) => !v)}
            className="w-full h-11 rounded-2xl bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white font-bold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === 'ru' ? 'Создать розыгрыш от команды' : 'Create Official Giveaway'}
          </button>

          {showCreateGiveaway && (
            <div className="rounded-2xl bg-[#141319] border border-red-500/30 p-3.5 space-y-2.5">
              <input
                type="text"
                value={newGiveawayTitle}
                onChange={(e) => setNewGiveawayTitle(e.target.value)}
                placeholder={lang === 'ru' ? 'Название розыгрыша...' : 'Giveaway title...'}
                className="w-full h-10 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[13.5px] text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const title = newGiveawayTitle.trim() || 'Plums Official Drop';
                  onCreateGiveaway({
                    title,
                    description: 'Официальный розыгрыш администрации Plums.',
                    prizesCount: 3,
                    ticketPricePl: 25,
                  });
                  addLog(`Создан розыгрыш «${title}»`);
                  setNewGiveawayTitle('');
                  setShowCreateGiveaway(false);
                }}
                className="w-full h-9 rounded-xl bg-[#f5b83d] text-[#1a1103] font-bold text-[13px] cursor-pointer"
              >
                {lang === 'ru' ? 'Опубликовать сейчас' : 'Publish now'}
              </button>
            </div>
          )}

          {giveaways.map((g) => (
            <div
              key={g.id}
              className="rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-bold text-white truncate">
                    {g.emoji} {g.title}
                  </span>
                  <span
                    className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                      g.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-white/50'
                    }`}
                  >
                    {g.status === 'active' ? 'Active' : 'Finished'}
                  </span>
                </div>
                <p className="text-[11.5px] text-white/50 mt-0.5 tabular-nums">
                  {g.prizes.length} призов · {g.participantsCount} уч. · {g.ticketsCount} билетов
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onToggleGiveawayStatus(g.id);
                    addLog(`Изменён статус розыгрыша «${g.title}»`);
                  }}
                  className="w-8 h-8 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] flex items-center justify-center text-white/80 cursor-pointer"
                  title={g.status === 'active' ? 'Завершить' : 'Возобновить'}
                >
                  {g.status === 'active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteGiveaway(g.id);
                    addLog(`Удалён розыгрыш «${g.title}»`);
                  }}
                  className="w-8 h-8 rounded-xl bg-red-500/15 hover:bg-red-500/25 flex items-center justify-center text-rose-400 cursor-pointer"
                  title="Удалить"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder={lang === 'ru' ? 'Найти по имени или @username...' : 'Search user...'}
              className="w-full h-11 rounded-2xl bg-[#141319] border border-white/[0.09] pl-10 pr-4 text-[13.5px] text-white placeholder:text-white/35 focus:outline-none focus:border-red-500/60"
            />
          </div>

          {selectedUser && (
            <div className="rounded-2xl bg-[#1b1418] border border-red-500/35 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-bold text-white">{selectedUser.name}</p>
                  <p className="text-[12px] text-white/50">
                    @{selectedUser.username} · {selectedUser.plBalance.toLocaleString('ru-RU')} PL
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUserId(null)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white/75 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="number"
                  value={deltaPl}
                  onChange={(e) => setDeltaPl(e.target.value)}
                  className="w-28 h-9 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[13px] text-white tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => {
                    const amt = Math.abs(Number(deltaPl) || 0);
                    if (!amt) return;
                    if (selectedUser.id === user.id) {
                      onAdjustUserPl(amt, 'Начислено администратором');
                    } else {
                      setUsersList((prev) =>
                        prev.map((u) => (u.id === selectedUser.id ? { ...u, plBalance: u.plBalance + amt } : u)),
                      );
                    }
                    addLog(`Начислено +${amt} PL для @${selectedUser.username}`);
                    onNotify(`+${amt} PL -> @${selectedUser.username}`);
                  }}
                  className="flex-1 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[12.5px] font-bold cursor-pointer"
                >
                  + PL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsersList((prev) =>
                      prev.map((u) => (u.id === selectedUser.id ? { ...u, blocked: !u.blocked } : u)),
                    );
                    addLog(`Переключена блокировка @${selectedUser.username}`);
                  }}
                  className="px-3 h-9 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[12.5px] font-bold cursor-pointer"
                >
                  {selectedUser.blocked ? 'Разбан' : 'Бан'}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {filteredUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUserId(u.id)}
                className="w-full rounded-[16px] bg-[#141319]/95 border border-white/[0.07] hover:border-white/20 px-3.5 py-2.5 flex items-center justify-between text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-white truncate">
                    {u.name} {u.blocked ? '🚫' : ''}
                  </p>
                  <p className="text-[11.5px] text-white/45">
                    @{u.username} · {u.messagesCount} сообщ.
                  </p>
                </div>
                <span className="text-[13.5px] font-extrabold text-[#f5b83d] tabular-nums shrink-0">
                  {Math.floor(u.plBalance).toLocaleString('ru-RU')} PL
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MANAGE */}
      {tab === 'manage' && (
        <div className="space-y-3">
          {manageSection !== 'menu' && (
            <button
              type="button"
              onClick={() => setManageSection('menu')}
              className="flex items-center gap-1.5 text-[13px] font-bold text-[#f5b83d] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {lang === 'ru' ? 'Назад в управление' : 'Back to Manage'}
            </button>
          )}

          {manageSection === 'menu' && (
            <div className="space-y-2">
              {[
                { key: 'tasks' as const, title: 'Задания', hint: `Активных: ${tasks.length}`, icon: Check, color: 'text-sky-400 bg-sky-500/15' },
                { key: 'seasons' as const, title: 'Сезоны спонсоров', hint: seasonActive ? seasonTitle : 'Сезон закрыт', icon: Trophy, color: 'text-amber-400 bg-amber-500/15' },
                { key: 'broadcasts' as const, title: 'Рассылки', hint: 'Отправка сообщений ботом', icon: Megaphone, color: 'text-purple-400 bg-purple-500/15' },
                { key: 'gifts' as const, title: 'Подарки и банк', hint: `${inventory.length} в инвентаре`, icon: Gift, color: 'text-pink-400 bg-pink-500/15' },
                { key: 'log' as const, title: 'Журнал действий', hint: `${logs.length} записей`, icon: Clock, color: 'text-white/75 bg-white/10' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setManageSection(item.key)}
                    className="w-full rounded-[18px] bg-[#141319]/95 border border-white/[0.08] p-3.5 flex items-center justify-between text-left cursor-pointer hover:border-white/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[14.5px] font-bold text-white">{item.title}</p>
                        <p className="text-[12px] text-white/50">{item.hint}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {manageSection === 'tasks' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#141319] border border-white/10 p-3.5 space-y-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Название нового задания..."
                  className="w-full h-10 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[13px] text-white"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newTaskReward}
                    onChange={(e) => setNewTaskReward(e.target.value)}
                    placeholder="Награда PL"
                    className="w-28 h-10 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[13px] text-white tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const title = newTaskTitle.trim() || 'Новое задание Plums';
                      const rewardPl = Math.max(10, Number(newTaskReward) || 100);
                      onAddTask({
                        kind: 'visit',
                        title,
                        titleEn: title,
                        rewardPl,
                        url: 'https://t.me/PlumsChatik',
                        period: 'once',
                      });
                      addLog(`Добавлено задание «${title}» (+${rewardPl} PL)`);
                      setNewTaskTitle('');
                    }}
                    className="flex-1 h-10 rounded-xl bg-[#f5b83d] text-[#1a1103] font-bold text-[13px] cursor-pointer"
                  >
                    + Добавить задание
                  </button>
                </div>
              </div>

              {tasks.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#141319] border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold text-white truncate">{t.title}</p>
                    <p className="text-[11.5px] text-[#f5b83d] tabular-nums">+{t.rewardPl} PL</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTask(t.id);
                      addLog(`Удалено задание «${t.title}»`);
                    }}
                    className="w-8 h-8 rounded-xl bg-red-500/15 text-rose-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {manageSection === 'seasons' && (
            <div className="rounded-2xl bg-[#141319] border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-white">Спонсорский сезон</h3>
                <span className={`text-[11.5px] font-bold px-2.5 py-0.5 rounded-full ${seasonActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/50'}`}>
                  {seasonActive ? 'Активен' : 'Завершён'}
                </span>
              </div>
              <input
                type="text"
                value={seasonTitle}
                onChange={(e) => setSeasonTitle(e.target.value)}
                className="w-full h-10 rounded-xl bg-[#0e0d12] border border-white/10 px-3 text-[13.5px] text-white"
              />
              <button
                type="button"
                onClick={() => {
                  setSeasonActive((s) => !s);
                  addLog(seasonActive ? 'Сезон спонсоров завершён' : `Запущен сезон «${seasonTitle}»`);
                  onNotify(seasonActive ? 'Сезон завершён' : 'Новый сезон запущен!');
                }}
                className="w-full h-10 rounded-xl bg-[#3b1216] border border-[#b92b35]/60 text-white font-bold text-[13px] cursor-pointer"
              >
                {seasonActive ? 'Завершить текущий сезон' : 'Запустить сезон'}
              </button>
            </div>
          )}

          {manageSection === 'broadcasts' && (
            <div className="rounded-2xl bg-[#141319] border border-white/[0.08] p-4 space-y-3">
              <h3 className="text-[15px] font-bold text-white">Рассылка пользователям бота</h3>
              <textarea
                rows={4}
                value={broadcastText}
                onChange={(e) => setBroadcastText(e.target.value)}
                placeholder="Текст уведомления для всех участников My Plums..."
                className="w-full rounded-xl bg-[#0e0d12] border border-white/10 p-3 text-[13.5px] text-white resize-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!broadcastText.trim()) return;
                  addLog(`Отправлена рассылка (${broadcastText.trim().slice(0, 24)}...)`);
                  setBroadcastText('');
                  onNotify('Рассылка поставлена в очередь!');
                }}
                className="w-full h-10 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white font-bold text-[13.5px] cursor-pointer"
              >
                Отправить рассылку
              </button>
            </div>
          )}

          {manageSection === 'gifts' && (
            <div className="space-y-2">
              {inventory.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#141319] border border-white/[0.08] p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img src={g.image} alt={g.title} className="w-10 h-10 object-contain" />
                    <div>
                      <p className="text-[13.5px] font-bold text-white">{g.title} #{g.num}</p>
                      <p className="text-[11.5px] text-white/50">{g.model} · {g.rarity}</p>
                    </div>
                  </div>
                  <span className="text-[12px] font-bold text-[#f5b83d] tabular-nums">{g.floorPl} PL</span>
                </div>
              ))}
            </div>
          )}

          {manageSection === 'log' && (
            <div className="space-y-2">
              {logs.map((l) => (
                <div
                  key={l.id}
                  className="rounded-2xl bg-[#141319] border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-[13px] text-white/85">{l.action}</span>
                  <span className="text-[11px] text-white/45 shrink-0">{l.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Admin Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] z-40 px-2.5 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] bg-[#0d0c11]/95 backdrop-blur-xl border-t border-white/[0.08]">
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              ['overview', lang === 'ru' ? 'Обзор' : 'Overview', BarChart3],
              ['giveaways', lang === 'ru' ? 'Розыгрыши' : 'Giveaways', WheelLineIcon],
              ['users', lang === 'ru' ? 'Юзеры' : 'Users', Users],
              ['manage', lang === 'ru' ? 'Управление' : 'Manage', StarIcon],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  if (id === 'manage') setManageSection('menu');
                }}
                className={`h-[52px] rounded-[15px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#3d151b]/95 to-[#220d11]/95 border border-[#8f242f]/55 text-white'
                    : 'text-white/50 hover:text-white/80'
                }`}
              >
                <Icon size={18} className="w-[18px] h-[18px]" />
                <span className="text-[10.5px] font-bold leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
