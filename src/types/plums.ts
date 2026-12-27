export type TabId = 'home' | 'myplums' | 'giveaways' | 'info';
export type Lang = 'ru' | 'en';

export type HomeModalId =
  | null
  | 'tag'
  | 'stickerFree'
  | 'holders'
  | 'activity'
  | 'myGiveaways'
  | 'support'
  | 'balance'
  | 'settings'
  | 'chatNotice';

export interface UserProfile {
  id: number;
  name: string;
  username: string;
  avatarText: string;
  avatarColor: string;
  plBalance: number;
  starsBalance: number;
  activityPercent: number | null;
  chatTag: string | null;
  chatTagExpiresAt: number | null;
  stickerFreeExpiresAt: number | null;
  sponsorStars: number;
  prizePoolStars: number;
  isChatMember: boolean;
  joinedGiveawayIds: number[];
  ticketsByGiveaway: Record<number, number>;
  completedTaskIds: number[];
  profileNameTaskActive: boolean;
  profileBioTaskActive: boolean;
  profilePendingPl: number;
  referralPendingPl: number;
  referralCount: number;
}

export interface ActivityUser {
  id: number;
  rank: number;
  name: string;
  username: string;
  avatarBg: string;
  avatarText: string;
  avatarUrl?: string;
  usefulMessages: number;
  totalMessages: number;
  usefulPercent: number;
  regularityDays: number;
  maxDays: number;
}

export interface HolderUser {
  id: number;
  rank: number;
  name: string;
  username: string;
  avatarBg: string;
  avatarText: string;
  plBalance: number;
}

export type PrizeArtworkId =
  | 'capsule'
  | 'heart_calendar'
  | 'devil_mask'
  | 'vault_pack'
  | 'cyber_medal'
  | 'gold_backpack'
  | 'ice_diamond'
  | 'whale_float'
  | 'blue_torch'
  | 'plum_peach';

export interface GiveawayPrize {
  place: number;
  title: string;
  collection: string;
  num: number;
  slug: string;
  model: string;
  rarity: string;
  artwork: PrizeArtworkId;
  floorStars: number;
}

export interface GiveawayItem {
  id: number;
  title: string;
  emoji: string;
  description: string;
  status: 'active' | 'finished';
  endsAt: number;
  onePrizePerUser: boolean;
  ticketPricePl: number;
  participantsCount: number;
  ticketsCount: number;
  creatorName: string;
  isOwn?: boolean;
  isWinner?: boolean;
  prizes: GiveawayPrize[];
  winners?: { place: number; username: string; prizeTitle: string }[];
}

export interface TaskItem {
  id: number;
  kind: 'subscribe' | 'visit';
  title: string;
  titleEn: string;
  rewardPl: number;
  url: string;
  period: 'once' | 'daily';
}

export interface InventoryGift {
  id: number;
  title: string;
  num: number;
  model: string;
  backdrop: string;
  rarity: string;
  image: string;
  floorPl: number;
}

export interface LedgerEntry {
  id: number;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface InfoArticle {
  id: string;
  title: string;
  badge?: string;
  image?: string;
  summary: string;
  bullets: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  timeAgo: string;
  image: string;
  body: string;
}
