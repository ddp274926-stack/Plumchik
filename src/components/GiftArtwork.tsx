import React, { useState } from 'react';
import type { PrizeArtworkId } from '../types/plums';

export function GiftArtwork({
  artwork,
  slug,
  alt = 'NFT Gift',
  className = 'w-14 h-14',
}: {
  artwork: PrizeArtworkId;
  slug?: string;
  alt?: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (slug && !imgFailed) {
    return (
      <img
        src={`https://nft.fragment.com/gift/${slug.toLowerCase()}.webp`}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`${className} object-contain`}
      />
    );
  }

  return <GiftVectorFallback artwork={artwork} className={className} />;
}

function GiftVectorFallback({ artwork, className = 'w-14 h-14' }: { artwork: PrizeArtworkId; className?: string }) {
  switch (artwork) {
    case 'capsule':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-24 32 32)">
            <rect x="10" y="21" width="44" height="22" rx="11" fill="url(#capBody)" stroke="#C79BFF" strokeWidth="1.5" />
            <ellipse cx="19" cy="32" rx="7.5" ry="9.5" fill="url(#capGlow)" />
            <ellipse cx="19" cy="32" rx="4.5" ry="6" fill="#FFF7C2" />
            <path d="M35 21V43" stroke="#E2D4FF" strokeWidth="2.4" strokeOpacity="0.6" />
            <circle cx="42" cy="32" r="4.5" fill="#B5D8FF" stroke="#FFFFFF" strokeWidth="1" />
          </g>
          <defs>
            <linearGradient id="capBody" x1="10" y1="21" x2="54" y2="43" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A855F7" />
              <stop offset="0.5" stopColor="#6366F1" />
              <stop offset="1" stopColor="#3B82F6" />
            </linearGradient>
            <radialGradient id="capGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(19 32) scale(8 10)">
              <stop stopColor="#FFE97D" />
              <stop offset="1" stopColor="#F97316" />
            </radialGradient>
          </defs>
        </svg>
      );
    case 'heart_calendar':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-10 32 34)">
            <rect x="15" y="14" width="34" height="40" rx="5" fill="#D4D8E4" />
            <rect x="13" y="12" width="34" height="39" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
            <circle cx="22" cy="14" r="3" fill="#F59E0B" />
            <circle cx="38" cy="14" r="3" fill="#F59E0B" />
            <path
              d="M30 39C30 39 21 33.4 21 27.6C21 24.8 23.2 22.8 25.8 22.8C27.5 22.8 29.1 23.8 30 25.1C30.9 23.8 32.5 22.8 34.2 22.8C36.8 22.8 39 24.8 39 27.6C39 33.4 30 39 30 39Z"
              fill="#EF4444"
            />
            <text x="17" y="24" fill="#334155" fontSize="6.5" fontWeight="800">A</text>
          </g>
        </svg>
      );
    case 'devil_mask':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M18 19C14 13 15 8 20 12C22 14 23 17 24 19" fill="#EF4444" />
          <path d="M46 19C50 13 49 8 44 12C42 14 41 17 40 19" fill="#EF4444" />
          <path d="M19 22C19 16 25 14 32 14C39 14 45 16 45 22L43 41C42 48 37 54 32 54C27 54 22 48 21 41L19 22Z" fill="url(#devilRed)" stroke="#FCA5A5" strokeWidth="1" />
          <path d="M23 28L29 31L23 32Z" fill="#FEF08A" />
          <path d="M41 28L35 31L41 32Z" fill="#FEF08A" />
          <path d="M25 39C28 43 36 43 39 39" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M28 46L32 53L36 46H28Z" fill="#111827" />
          <defs>
            <linearGradient id="devilRed" x1="32" y1="14" x2="32" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F97316" />
              <stop offset="0.5" stopColor="#DC2626" />
              <stop offset="1" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'vault_pack':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="15" y="14" width="34" height="38" rx="8" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="19" y="19" width="26" height="28" rx="4" fill="#334155" />
          <rect x="25" y="25" width="16" height="16" rx="2" fill="#22C55E" />
          <circle cx="24" cy="34" r="5" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.4" />
          <path d="M18 44L14 51L21 49Z" fill="#4ADE80" />
        </svg>
      );
    case 'cyber_medal':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M22 10L32 22L42 10" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <path d="M17 22H47L32 52L17 22Z" fill="url(#medalGold)" stroke="#FDE68A" strokeWidth="1.5" />
          <path d="M23 26H41L32 45L23 26Z" fill="#1E293B" />
          <path d="M29 29H35L32 41L29 29Z" fill="#F59E0B" />
          <defs>
            <linearGradient id="medalGold" x1="17" y1="22" x2="47" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'gold_backpack':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M24 14C24 10 40 10 40 14" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="17" y="16" width="30" height="36" rx="10" fill="url(#goldPack)" stroke="#FEF08A" strokeWidth="1.4" />
          <rect x="21" y="31" width="22" height="15" rx="5" fill="#EAB308" stroke="#FEF9C3" strokeWidth="1" />
          <path d="M32 34L33.5 37.2L37 37.7L34.5 40.1L35.1 43.5L32 41.9L28.9 43.5L29.5 40.1L27 37.7L30.5 37.2L32 34Z" fill="#7DD3FC" />
          <path d="M39 14L47 10L44 19Z" fill="#4ADE80" />
          <defs>
            <linearGradient id="goldPack" x1="17" y1="16" x2="47" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="1" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'ice_diamond':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M20 33H44L41 51H23L20 33Z" fill="#93C5FD" stroke="#DBEAFE" strokeWidth="1.4" />
          <path d="M20 36C25 39 39 39 44 36" stroke="#22C55E" strokeWidth="3" />
          <path d="M24 14H40L45 22L32 36L19 22L24 14Z" fill="url(#iceGrad)" stroke="#E0F2FE" strokeWidth="1.2" />
          <path d="M26 22H38L32 35L26 22Z" fill="#38BDF8" />
          <defs>
            <linearGradient id="iceGrad" x1="32" y1="14" x2="32" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E0F2FE" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'whale_float':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="39" rx="20" ry="11" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="1.5" />
          <ellipse cx="32" cy="38" rx="11" ry="5.5" fill="#0EA5E9" />
          <circle cx="22" cy="33" r="6" fill="#60A5FA" />
          <circle cx="20" cy="32" r="1.4" fill="#0F172A" />
          <path d="M24 26C24 21 28 19 30 22M24 26C22 21 18 20 17 23" stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" />
          <circle cx="44" cy="36" r="4" fill="#FACC15" />
        </svg>
      );
    case 'blue_torch':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M24 29H40L34 54H30L24 29Z" fill="#CBD5E1" stroke="#F8FAFC" strokeWidth="1.2" />
          <path d="M29 33H35L32 48L29 33Z" fill="#38BDF8" />
          <path d="M32 10C37 15 39 20 38 25C37 28 35 30 32 30C29 30 27 28 26 25C25 20 27 15 32 10Z" fill="url(#torchFlame)" />
          <defs>
            <linearGradient id="torchFlame" x1="32" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E0F2FE" />
              <stop offset="0.5" stopColor="#38BDF8" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'plum_peach':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="34" r="16" fill="url(#plumPeachGrad)" />
          <path d="M32 18C35 12 42 12 43 16C39 18 35 18 32 18Z" fill="#4ADE80" />
          <defs>
            <linearGradient id="plumPeachGrad" x1="18" y1="20" x2="46" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F472B6" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
}

export function PrizeTilePattern({ topThree }: { topThree: boolean }) {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none opacity-15"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="22" cy="24" r="4" fill={topThree ? '#1E293B' : '#0F172A'} />
      <circle cx="96" cy="28" r="5" fill={topThree ? '#1E293B' : '#0F172A'} />
      <circle cx="28" cy="96" r="5" fill={topThree ? '#1E293B' : '#0F172A'} />
      <circle cx="94" cy="92" r="4" fill={topThree ? '#1E293B' : '#0F172A'} />
      <path d="M58 14L61 20L67 21L62.5 25L63.5 31L58 28L52.5 31L53.5 25L49 21L55 20L58 14Z" fill="#0F172A" />
      <path d="M22 58L25 64L31 65L26.5 69L27.5 75L22 72L16.5 75L17.5 69L13 65L19 64L22 58Z" fill="#0F172A" />
      <path d="M98 60L101 66L107 67L102.5 71L103.5 77L98 74L92.5 77L93.5 71L89 67L95 66L98 60Z" fill="#0F172A" />
    </svg>
  );
}
