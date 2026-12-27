import React, { useEffect, useState } from 'react';
import { Bot, RotateCcw, X } from 'lucide-react';
import type { Lang, UserProfile } from '../types/plums';
import { BottomSheet } from './BottomSheet';

interface BotStatusResponse {
  botConfigured: boolean;
  activityChat: string;
  requiredChannel: string;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  onSetLang: (lang: Lang) => void;
  user: UserProfile;
  onResetDemo: () => void;
  onOpenChatNotice: () => void;
  onOpenAdmin: () => void;
}

export function SettingsModal({
  open,
  onClose,
  lang,
  onSetLang,
  user,
  onResetDemo,
  onOpenChatNotice,
  onOpenAdmin,
}: SettingsModalProps) {
  const [botStatus, setBotStatus] = useState<BotStatusResponse | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch('/api/bot/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BotStatusResponse | null) => {
        if (!cancelled && data) setBotStatus(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="flex items-center justify-between">
        <h3 className="text-[19px] font-extrabold text-white">
          {lang === 'ru' ? 'Настройки' : 'Settings'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/75 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Language selector with copied flags from Plums zip */}
      <div className="mt-4">
        <p className="text-[12.5px] font-semibold text-white/55 mb-2">
          {lang === 'ru' ? 'Выберите язык' : 'Select language'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSetLang('ru')}
            className={`h-11 rounded-2xl border px-3 flex items-center justify-center gap-2 text-[13.5px] font-bold cursor-pointer transition-all ${
              lang === 'ru'
                ? 'bg-[#3b1216] border-[#b92b35]/65 text-white'
                : 'bg-[#1b1a20] border-white/[0.08] text-white/65'
            }`}
          >
            <img src="/src/assets/flags/ru.svg" alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
            Русский
          </button>

          <button
            type="button"
            onClick={() => onSetLang('en')}
            className={`h-11 rounded-2xl border px-3 flex items-center justify-center gap-2 text-[13.5px] font-bold cursor-pointer transition-all ${
              lang === 'en'
                ? 'bg-[#3b1216] border-[#b92b35]/65 text-white'
                : 'bg-[#1b1a20] border-white/[0.08] text-white/65'
            }`}
          >
            <img src="/src/assets/flags/en.svg" alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
            English
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {/* Telegram Bot & Chat Integration Status */}
        <div className="rounded-2xl bg-[#1b1a20] border border-white/[0.06] px-3.5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Bot className="w-4 h-4 text-[#f5b83d] shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white/90 truncate">
                {lang === 'ru' ? 'Telegram Бот' : 'Telegram Bot'}
              </p>
              <p className="text-[11px] text-white/45 truncate">
                {botStatus
                  ? `@${botStatus.activityChat} · @${botStatus.requiredChannel}`
                  : '@PlumsChatik · @PlumsNews'}
              </p>
            </div>
          </div>
          <span
            className={`text-[11.5px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
              botStatus?.botConfigured
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-white/[0.06] text-white/55'
            }`}
          >
            {botStatus?.botConfigured
              ? lang === 'ru'
                ? 'Подключён'
                : 'Online'
              : lang === 'ru'
                ? 'Нужен BOT_TOKEN'
                : 'Needs BOT_TOKEN'}
          </span>
        </div>

        <div className="rounded-2xl bg-[#1b1a20] border border-white/[0.06] px-3.5 py-3 flex items-center justify-between">
          <span className="text-[13.5px] font-semibold text-white/85">
            {lang === 'ru' ? 'Админ-панель' : 'Admin Panel'}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAdmin();
            }}
            className="text-[13px] font-bold text-[#f5b83d] cursor-pointer"
          >
            {lang === 'ru' ? 'Открыть' : 'Open'}
          </button>
        </div>

        <div className="rounded-2xl bg-[#1b1a20] border border-white/[0.06] px-3.5 py-3 flex items-center justify-between">
          <span className="text-[13.5px] font-semibold text-white/85">
            {lang === 'ru'
              ? `Обязательный чат · @${botStatus?.activityChat ?? 'PlumsChatik'}`
              : `Required Chat · @${botStatus?.activityChat ?? 'PlumsChatik'}`}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenChatNotice();
            }}
            className="text-[13px] font-bold text-[#f5b83d] cursor-pointer"
          >
            {user.isChatMember ? (lang === 'ru' ? 'В чате ✓' : 'Joined ✓') : lang === 'ru' ? 'Открыть' : 'Open'}
          </button>
        </div>

        <div className="rounded-2xl bg-[#1b1a20] border border-white/[0.06] px-3.5 py-3 flex items-center justify-between">
          <span className="text-[13.5px] font-semibold text-white/85">
            {lang === 'ru' ? 'Поддержка · @PlumsSupport' : 'Support · @PlumsSupport'}
          </span>
          <a
            href="https://t.me/PlumsSupport"
            target="_blank"
            rel="noreferrer"
            className="text-[13px] font-bold text-[#f5b83d]"
          >
            {lang === 'ru' ? 'Написать' : 'Contact'}
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetDemo();
            onClose();
          }}
          className="w-full h-11 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] flex items-center justify-center gap-2 text-[13px] font-semibold text-white/70 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {lang === 'ru' ? 'Сбросить локальный прогресс' : 'Reset local progress'}
        </button>
      </div>
    </BottomSheet>
  );
}

