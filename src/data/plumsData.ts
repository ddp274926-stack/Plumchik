import type {
  ActivityUser,
  GiveawayItem,
  HolderUser,
  InfoArticle,
  InventoryGift,
  LedgerEntry,
  NewsItem,
  TaskItem,
  UserProfile,
} from '../types/plums';

export const ASSETS = {
  cosmosBg: '/src/assets/images/cosmos_crimson_bg_1798399290584.jpg',
  blackNft: '/src/assets/images/info_black_nft_1798399289642.jpg',
  bestMoments: '/src/assets/images/info_best_moments_1798399290435.jpg',
  giveawaySeason: '/src/assets/images/info_giveaway_season_1798399290216.jpg',
  legendaryMemes: '/src/assets/images/info_legendary_memes_1798399290330.jpg',
  newsGlobe: '/src/assets/images/info_news_globe_1798399290741.jpg',
  peachAngelic: '/src/assets/profile/peach-angelic.webp',
  peachIridescent: '/src/assets/profile/peach-iridescent.webp',
  peachPartyReady: '/src/assets/profile/peach-party-ready.webp',
  peachPurpleGlow: '/src/assets/profile/peach-purple-glow.webp',
  peachShocking: '/src/assets/profile/peach-shocking.webp',
  peachTwilight: '/src/assets/profile/peach-twilight.webp',
};

export const INITIAL_USER: UserProfile = {
  id: 1001,
  name: 'Участник',
  username: 'crowikc',
  avatarText: 'C',
  avatarColor: '#2c1d24',
  plBalance: 0,
  starsBalance: 0,
  activityPercent: null,
  chatTag: null,
  chatTagExpiresAt: null,
  stickerFreeExpiresAt: null,
  sponsorStars: 0,
  prizePoolStars: 0,
  isChatMember: false,
  joinedGiveawayIds: [],
  ticketsByGiveaway: {},
  completedTaskIds: [],
  profileNameTaskActive: false,
  profileBioTaskActive: false,
  profilePendingPl: 0,
  referralPendingPl: 0,
  referralCount: 0,
};

export const ACTIVITY_LEADERBOARD: ActivityUser[] = [];

export const PL_HOLDERS: HolderUser[] = [];

export const INITIAL_GIVEAWAYS: GiveawayItem[] = [
  {
    id: 101,
    title: 'Новогодний конкурс',
    emoji: '🎄',
    description: 'Главный праздничный розыгрыш от сообщества. 9 коллекционных Telegram NFT-подарков распределяются по местам.',
    status: 'active',
    endsAt: Date.now() + (2 * 86400 + 22 * 3600 + 21 * 60 + 5) * 1000,
    onePrizePerUser: true,
    ticketPricePl: 25,
    participantsCount: 0,
    ticketsCount: 0,
    creatorName: 'Team',
    prizes: [
      { place: 1, title: 'Ion Gem', collection: 'Cosmic Capsule', num: 1408, slug: 'iongem-1408', model: 'Nebula Core', rarity: '1.2%', artwork: 'capsule', floorStars: 1850 },
      { place: 2, title: 'Love Candle', collection: 'Heart Edition', num: 882, slug: 'lovecandle-882', model: 'Crimson Flame', rarity: '2.0%', artwork: 'heart_calendar', floorStars: 940 },
      { place: 3, title: 'Magic Potion', collection: 'Crimson Spirit', num: 309, slug: 'magicpotion-309', model: 'Inferno', rarity: '1.8%', artwork: 'devil_mask', floorStars: 820 },
      { place: 4, title: 'Loot Bag', collection: 'Vault Pack', num: 4412, slug: 'lootbag-4412', model: 'Green Cash', rarity: '3.5%', artwork: 'vault_pack', floorStars: 520 },
      { place: 5, title: 'Swiss Watch', collection: 'Chronograph', num: 1920, slug: 'swisswatch-1920', model: 'Gold Dial', rarity: '4.0%', artwork: 'cyber_medal', floorStars: 410 },
      { place: 6, title: "Durov's Cap", collection: 'Rich Pack', num: 1, slug: 'durovscap-1', model: 'Classic', rarity: '1.5%', artwork: 'gold_backpack', floorStars: 1380 },
      { place: 7, title: 'Astral Shard', collection: 'Frost Mint', num: 2774, slug: 'astralshard-2774', model: 'Diamond Ice', rarity: '5.1%', artwork: 'ice_diamond', floorStars: 310 },
      { place: 8, title: 'Hex Pot', collection: 'Mystic Drop', num: 330, slug: 'hexpot-330', model: 'Azure Brew', rarity: '6.0%', artwork: 'whale_float', floorStars: 260 },
      { place: 9, title: 'Scared Cat', collection: 'Night Spirit', num: 210, slug: 'scaredcat-210', model: 'Obsidian', rarity: '3.8%', artwork: 'blue_torch', floorStars: 490 },
    ],
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 1,
    kind: 'subscribe',
    title: 'Подписаться на чат @arena_2027',
    titleEn: 'Join @arena_2027 community chat',
    rewardPl: 150,
    url: 'https://t.me/arena_2027',
    period: 'once',
  },
  {
    id: 2,
    kind: 'visit',
    title: 'Ежедневный чек-ин в приложении',
    titleEn: 'Daily check-in',
    rewardPl: 40,
    url: 'https://t.me/arena_2027',
    period: 'daily',
  },
];

export const INITIAL_INVENTORY: InventoryGift[] = [];

export const INITIAL_LEDGER: LedgerEntry[] = [];

export const INFO_ARTICLES: InfoArticle[] = [
  {
    id: 'faq',
    title: 'Частые вопросы',
    badge: 'FAQ',
    summary: 'Ответы на главные вопросы о системе My Plums, начислении PL, тегах и честных розыгрышах.',
    bullets: [
      'PL начисляются каждый день за осмысленные сообщения и ответы в чате Plums.',
      'В день засчитывается до 40 очков активности — первые 10 идут 1:1, далее 1 PL за 2 очка.',
      'Скидка -99% на Тег и Sticker Free позволяет оплатить почти всю стоимость накопленными PL.',
      'Победители розыгрышей определяются случайно среди участников, выполнивших условия.',
    ],
  },
  {
    id: 'black-nft',
    title: 'BLACK NFT',
    image: ASSETS.blackNft,
    summary: 'Закрытая коллекция тёмных NFT-пропусков сообщества Plums с повышенным приоритетом и привилегиями.',
    bullets: [
      'Уникальные чёрные аватары и коллекционные подарки с алым свечением.',
      'Автоматический множитель к доле спонсорской казны и бонусным билетам.',
      'Доступ к приватным розыгрышам высокого тира в конце каждого сезона.',
    ],
  },
  {
    id: 'best-moments',
    title: 'Лучшие моменты',
    image: ASSETS.bestMoments,
    summary: 'Хроника самых ярких ивентов, крупных раздач и рекордных серий активности в чате Plums.',
    bullets: [
      'Более 120 коллекционных Telegram NFT-подарков уже вручено участникам.',
      'Рекорд чата: 1 400+ содержательных сообщений за одни сутки.',
      'Архив памятных скриншотов, цитат и побед сообщества.',
    ],
  },
  {
    id: 'giveaway-season',
    title: 'Сезон розыгрышей',
    image: ASSETS.giveawaySeason,
    summary: 'Текущий зимний сезон: копите билеты за активность, приглашайте друзей и участвуйте в крупных пулах.',
    bullets: [
      'Каждый день активности приносит до 25 PL — этого хватает на 1 билет.',
      'Реферальная программа начисляет 10% от всех заработанных PL ваших друзей.',
      'Создавайте собственные розыгрыши из инвентаря NFT-подарков во вкладке «Создать».',
    ],
  },
  {
    id: 'legendary-memes',
    title: 'Легендарные мемы',
    image: ASSETS.legendaryMemes,
    summary: 'Золотой фонд локального юмора, крылатых фраз и стикерпаков чата Plums.',
    bullets: [
      'Подборка культовых фраз, попавших в кастомные теги участников.',
      'Внутричатовые мемы, ставшие символами сообщества Plums.',
      'Регулярное пополнение галереи по результатам голосований в чате.',
    ],
  },
];

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'gifts-upgrade',
    title: 'Продажа и улучшение гифтов',
    timeAgo: '9 ч назад',
    image: ASSETS.newsGlobe,
    body: 'В My Plums появилась синхронизация с каталогом NFT-подарков, отображение редкости моделей и мгновенный запуск пользовательских розыгрышей прямо из инвентаря.',
  },
  {
    id: 'sticker-free-discount',
    title: 'Скидка -99% за активность',
    timeAgo: '2 д назад',
    image: ASSETS.giveawaySeason,
    body: 'Активные участники чата теперь могут активировать «Тег в чате» и «Sticker Free» всего за 1 ⭐ + 1 485 PL вместо 100 ⭐.',
  },
  {
    id: 'winter-season',
    title: 'Старт новогоднего конкурса',
    timeAgo: '4 д назад',
    image: ASSETS.blackNft,
    body: 'Открыт главный праздничный пул на 9 призовых мест: Ion Gem, Love Calendar, Diablo Mask и ещё 6 редких подарков.',
  },
];
