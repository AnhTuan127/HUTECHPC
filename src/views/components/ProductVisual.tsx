import React, { useState } from 'react';
import type { VisualKey } from '../../models/types';

interface ProductVisualProps {
  imageUrl?: string;
  visualKey: VisualKey;
  alt: string;
  className?: string;
}

function HardwareFallbackSvg({ visualKey }: { visualKey: VisualKey }) {
  const stroke = '#2c303a';
  const accent = '#d91424';
  switch (visualKey) {
    case 'motherboard':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="34" y="18" width="172" height="144" rx="8" fill="#1e2128" stroke={stroke} strokeWidth="2" />
          <rect x="52" y="34" width="52" height="52" rx="4" fill="#2c313c" stroke="#474d5c" strokeWidth="1.5" />
          <rect x="64" y="46" width="28" height="28" rx="2" fill="#181a20" stroke={accent} strokeWidth="1.5" />
          <rect x="122" y="32" width="10" height="62" rx="2" fill="#3a404d" />
          <rect x="138" y="32" width="10" height="62" rx="2" fill="#3a404d" />
          <rect x="154" y="32" width="10" height="62" rx="2" fill="#3a404d" />
          <rect x="170" y="32" width="10" height="62" rx="2" fill="#3a404d" />
          <rect x="52" y="110" width="96" height="8" rx="2" fill="#3a404d" />
          <rect x="52" y="128" width="96" height="8" rx="2" fill="#2c313c" />
          <rect x="160" y="110" width="28" height="32" rx="3" fill="#2c313c" stroke={accent} strokeWidth="1.5" />
          <line x1="120" y1="98" x2="188" y2="98" stroke="#525866" strokeWidth="1.5" />
          <circle cx="44" cy="28" r="2.5" fill="#6b7280" />
          <circle cx="196" cy="28" r="2.5" fill="#6b7280" />
          <circle cx="44" cy="152" r="2.5" fill="#6b7280" />
          <circle cx="196" cy="152" r="2.5" fill="#6b7280" />
        </svg>
      );
    case 'ram':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <g transform="rotate(-10 120 90)">
            <rect x="24" y="54" width="192" height="36" rx="4" fill="#1e2128" stroke="#3a404d" strokeWidth="1.5" />
            <rect x="24" y="54" width="192" height="6" rx="2" fill={accent} />
            <rect x="44" y="68" width="28" height="14" rx="2" fill="#2c313c" />
            <rect x="82" y="68" width="28" height="14" rx="2" fill="#2c313c" />
            <rect x="120" y="68" width="28" height="14" rx="2" fill="#2c313c" />
            <rect x="158" y="68" width="28" height="14" rx="2" fill="#2c313c" />
            <rect x="34" y="90" width="172" height="7" rx="1" fill="#c9a24b" />
          </g>
          <g transform="rotate(-10 120 122)">
            <rect x="24" y="96" width="192" height="36" rx="4" fill="#181a20" stroke="#3a404d" strokeWidth="1.5" />
            <rect x="24" y="96" width="192" height="5" rx="2" fill="#6b7280" />
            <rect x="34" y="132" width="172" height="7" rx="1" fill="#c9a24b" />
          </g>
        </svg>
      );
    case 'ssd':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <g transform="rotate(-12 120 90)">
            <rect x="30" y="62" width="180" height="56" rx="5" fill="#1a1d24" stroke="#3f4552" strokeWidth="2" />
            <rect x="30" y="72" width="12" height="36" rx="1" fill="#c9a24b" />
            <rect x="58" y="74" width="44" height="32" rx="3" fill="#2b303a" stroke={accent} strokeWidth="1.5" />
            <rect x="114" y="74" width="38" height="32" rx="3" fill="#262a33" />
            <rect x="160" y="74" width="38" height="32" rx="3" fill="#262a33" />
            <circle cx="204" cy="90" r="4" fill="#f4f4f6" />
          </g>
        </svg>
      );
    case 'gpu':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="28" y="54" width="184" height="72" rx="6" fill="#20242d" stroke="#3d4350" strokeWidth="2" />
          <line x1="28" y1="62" x2="212" y2="62" stroke={accent} strokeWidth="2" />
          <circle cx="72" cy="94" r="22" fill="#14161b" stroke="#4c5363" strokeWidth="1.5" />
          <circle cx="122" cy="94" r="22" fill="#14161b" stroke="#4c5363" strokeWidth="1.5" />
          <circle cx="172" cy="94" r="22" fill="#14161b" stroke="#4c5363" strokeWidth="1.5" />
          <circle cx="72" cy="94" r="5" fill="#525866" />
          <circle cx="122" cy="94" r="5" fill="#525866" />
          <circle cx="172" cy="94" r="5" fill="#525866" />
        </svg>
      );
    case 'cpu':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="64" y="34" width="112" height="112" rx="8" fill="#204a52" stroke="#3a6a73" strokeWidth="2" />
          <rect x="78" y="48" width="84" height="84" rx="10" fill="#cfd4dc" stroke="#9aa2ae" strokeWidth="2" />
          <rect x="92" y="62" width="56" height="56" rx="4" fill="#dde1e7" />
          <circle cx="72" cy="138" r="3" fill="#c9a24b" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="46" y="32" width="148" height="96" rx="8" fill="#1c1f26" stroke="#3a404d" strokeWidth="2" />
          <rect x="56" y="42" width="128" height="76" rx="3" fill="#262a34" />
          <path d="M56 106 L120 62 L184 118 Z" fill={accent} fillOpacity="0.45" />
          <rect x="108" y="128" width="24" height="16" fill="#3a404d" />
          <rect x="82" y="144" width="76" height="6" rx="3" fill="#3a404d" />
        </svg>
      );
  }
}

export function ProductVisual({ imageUrl, visualKey, alt, className = '' }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#f4f4f6] via-[#eceef2] to-[#e2e5eb] ${className}`}
      role="img"
      aria-label={alt}
    >
      <HardwareFallbackSvg visualKey={visualKey} />
    </div>
  );
}
