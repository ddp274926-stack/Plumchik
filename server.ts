import 'dotenv/config';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Bot, InlineKeyboard } from 'grammy';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

// ============================================================================
// Chat Activity Scoring & Anti-Spam Rules (ported from Plums activity/rules.ts)
// ============================================================================
const ACTIVITY = {
  dailyPointCap: 40,
  fullRatePoints: 10,
  cooldownSec: 20,
  duplicateHours: 24,
  raidMinutes: 10,
  payoutHourUtc: 7,
} as const;

const URL_RE = /(?:https?:\/\/|www\.|t\.me\/)\S+/giu;
const TAG_RE = /[@#/][\p{L}\p{N}_]+/gu;
const REPEAT_RE = /(\p{L})\1{2,}/gu;
const WORD_RE = /\p{L}{2,}/gu;
const CYR_LAT_RE = /[a-zа-яё]/;
const VOWEL_RE = /[аеёиоуыэюяaeiouy]/;
const CONSONANT_RUN_RE = /[бвгджзйклмнпрстфхцчшщbcdfghjklmnpqrstvwxz]{5,}/;
const KEYBOARD_ROWS = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function wordsOf(text: string): string[] {
  const clean = text.toLowerCase().replace(URL_RE, ' ').replace(TAG_RE, ' ').replace(REPEAT_RE, '$1$1');
  return clean.match(WORD_RE) ?? [];
}

function keyboardRun(w: string): number {
  if (w.length < 4) return 0;
  let hits = 0;
  for (let i = 0; i + 3 <= w.length; i++) {
    const tri = w.slice(i, i + 3);
    if (KEYBOARD_ROWS.some((row) => row.includes(tri))) hits++;
  }
  return hits / (w.length - 2);
}

function looksLikeMash(w: string): boolean {
  return (
    CYR_LAT_RE.test(w) &&
    w.length >= 3 &&
    (!VOWEL_RE.test(w) || CONSONANT_RUN_RE.test(w) || keyboardRun(w) > 0.6)
  );
}

type ScoreVerdict =
  | { ok: true; points: number; hash: string; words: number }
  | { ok: false; reason: 'no_text' | 'too_short' | 'repetitive' | 'gibberish' };

function scoreText(text: string | undefined): ScoreVerdict {
  if (!text?.trim()) return { ok: false, reason: 'no_text' };
  const words = wordsOf(text);
  const letters = words.reduce((n, w) => n + w.length, 0);
  if (words.length < 2 || letters < 8) return { ok: false, reason: 'too_short' };
  const uniqueWords = new Set(words).size;
  const uniqueLetters = new Set(words.join('')).size;
  if (uniqueLetters < 5 || (words.length >= 4 && uniqueWords / words.length < 0.5)) {
    return { ok: false, reason: 'repetitive' };
  }
  const mash = words.filter(looksLikeMash).length;
  if (mash / words.length > 0.34) return { ok: false, reason: 'gibberish' };
  const long = words.length >= 7 && letters >= 30;
  const hash = createHash('sha1').update(words.join(' ')).digest('hex');
  return { ok: true, points: long ? 2 : 1, hash, words: words.length };
}

function plumsForPoints(points: number): number {
  const p = Math.max(0, Math.min(points, ACTIVITY.dailyPointCap));
  const full = Math.min(p, ACTIVITY.fullRatePoints);
  return full + Math.floor((p - full) / 2);
}

// ============================================================================
// Profile Passive Bonus Rules (ported from Plums profile/rules.ts)
// ============================================================================
const PROFILE_RULES = {
  username: 'arena_2027',
  fallbackUsername: 'PlumsGame',
  bioTexts: ['Веселись в @arena_2027', 'Have fun in @arena_2027', 'Веселись в @PlumsGame', 'Have fun in @PlumsGame'],
  namePerDay: 11.52,
  bioPerDay: 5.76,
};

function containsPhrase(text: string, phrase: string): boolean {
  const t = text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
  const p = phrase.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
  for (let i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) {
    if (!/[a-z0-9_]/.test(t[i + p.length] ?? '')) return true;
  }
  return false;
}

// ============================================================================
// Fragment NFT Lookup (strictly allowlisted to nft.fragment.com)
// ============================================================================
const NFT_LINK_RE = /^(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\/nft\/([A-Za-z][A-Za-z0-9]*-\d{1,9})\/?(?:[?#].*)?$/i;
const nftCache = new Map<string, { at: number; data: unknown }>();

async function lookupFragmentNft(slug: string) {
  const key = slug.toLowerCase();
  if (!/^[a-z0-9]+-\d{1,9}$/.test(key)) return null;
  const cached = nftCache.get(key);
  if (cached && Date.now() - cached.at < 10 * 60_000) return cached.data;

  const url = `https://nft.fragment.com/gift/${key}.json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'plums-miniapp/1.0', Accept: 'application/json' },
    signal: AbortSignal.timeout(8_000),
  }).catch(() => null);

  if (!res || !res.ok) return null;
  const body = (await res.json()) as {
    name?: string;
    attributes?: { trait_type: string; value: string }[];
  };
  const m = /^(.*) #(\d+)$/.exec(body.name ?? '');
  if (!m) return null;
  const attr = (t: string) => body.attributes?.find((a) => a.trait_type === t)?.value ?? null;
  const info = {
    slug,
    title: m[1],
    num: Number(m[2]),
    model: attr('Model'),
    backdrop: attr('Backdrop'),
    symbol: attr('Symbol'),
    image: `https://nft.fragment.com/gift/${key}.webp`,
    lottie: `https://nft.fragment.com/gift/${key}.lottie.json`,
  };
  if (nftCache.size > 500) nftCache.clear();
  nftCache.set(key, { at: Date.now(), data: info });
  return info;
}

// ============================================================================
// In-Memory Chat Activity Tracker for Live Bot Polling
// ============================================================================
const lastMessageAt = new Map<number, number>();
const liveUserPoints = new Map<number, { name: string; username: string; points: number; messages: number }>();

function startTelegramBot() {
  const token = process.env.BOT_TOKEN?.trim();
  if (!token) return null;

  const bot = new Bot(token);
  const appUrl = process.env.APP_URL?.trim() || `http://localhost:${PORT}`;
  const adminIds = new Set(
    (process.env.ADMIN_IDS ?? '')
      .split(/[\s,]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isSafeInteger(n) && n > 0),
  );

  bot.command('start', async (ctx) => {
    const kb = new InlineKeyboard().webApp('Открыть My Plums', appUrl);
    await ctx.reply(
      'Добро пожаловать в My Plums!\nОбщайся в чате, получай PL, ставь тег и участвуй в розыгрышах NFT-подарков.',
      { reply_markup: kb },
    );
  });

  bot.command('admin', async (ctx) => {
    const uid = ctx.from?.id;
    if (!uid || !adminIds.has(uid)) {
      await ctx.reply('Доступ только для администраторов.');
      return;
    }
    const kb = new InlineKeyboard().webApp('Открыть My Plums (Admin)', appUrl);
    await ctx.reply('Вы подтверждены как администратор My Plums.', { reply_markup: kb });
  });

  bot.on('message:text', async (ctx) => {
    const from = ctx.from;
    if (!from || from.is_bot) return;
    if (ctx.chat.type === 'private') return;

    const now = Date.now();
    const prevAt = lastMessageAt.get(from.id) ?? 0;
    if (now - prevAt < ACTIVITY.cooldownSec * 1000) return;

    const verdict = scoreText(ctx.message.text);
    if (!verdict.ok) return;

    lastMessageAt.set(from.id, now);
    const replyBonus = ctx.message.reply_to_message?.from && ctx.message.reply_to_message.from.id !== from.id ? 1 : 0;
    const current = liveUserPoints.get(from.id) ?? {
      name: [from.first_name, from.last_name].filter(Boolean).join(' ') || 'User',
      username: from.username ?? `id${from.id}`,
      points: 0,
      messages: 0,
    };
    const nextPoints = Math.min(ACTIVITY.dailyPointCap, current.points + verdict.points + replyBonus);
    liveUserPoints.set(from.id, {
      ...current,
      points: nextPoints,
      messages: current.messages + 1,
    });
  });

  bot.catch((err) => {
    console.error('Telegram bot error:', err.error);
  });

  bot.start({ drop_pending_updates: true }).catch((err) => {
    console.error('Failed to start Telegram bot polling:', err);
  });

  return bot;
}

// ============================================================================
// Express App & Vite Integration
// ============================================================================
async function main() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const bot = startTelegramBot();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bot/status', (_req, res) => {
    res.json({
      botConfigured: Boolean(process.env.BOT_TOKEN?.trim()),
      activityChat: process.env.ACTIVITY_CHAT?.trim() || 'arena_2027',
      requiredChannel: process.env.REQUIRED_CHANNEL?.trim() || 'arena_2027',
      profileRules: PROFILE_RULES,
      liveUsersCount: liveUserPoints.size,
    });
  });

  app.post('/api/activity/check', (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text : '';
    const verdict = scoreText(text);
    const nameText = typeof req.body?.name === 'string' ? req.body.name : '';
    const bioText = typeof req.body?.bio === 'string' ? req.body.bio : '';
    res.json({
      verdict,
      plumsPreview: verdict.ok ? plumsForPoints(verdict.points) : 0,
      profileBonus: {
        nameActive:
          containsPhrase(nameText, `@${PROFILE_RULES.username}`) ||
          containsPhrase(nameText, `@${PROFILE_RULES.fallbackUsername}`),
        bioActive: PROFILE_RULES.bioTexts.some((t) => containsPhrase(bioText, t)),
      },
    });
  });

  app.get('/api/nft', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const match = NFT_LINK_RE.exec(rawUrl.trim());
    const slug = match ? match[1] : /^[A-Za-z][A-Za-z0-9]*-\d{1,9}$/.test(rawUrl.trim()) ? rawUrl.trim() : null;
    if (!slug) {
      res.status(400).json({ error: 'invalid_nft_url' });
      return;
    }
    const info = await lookupFragmentNft(slug);
    if (!info) {
      res.status(404).json({ error: 'nft_not_found' });
      return;
    }
    res.json(info);
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      }),
    );
    app.get('/{*splat}', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`My Plums server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    if (bot) bot.stop();
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
