import React from 'react';
import {EZ, longTail} from './mograph_kit';

export type CountryId = 'uk' | 'france' | 'japan' | 'brazil' | 'canada' | 'mexico' | 'home';

export const LandmarkArt: React.FC<{
  id: CountryId;
  f: number;
  startFrame: number;
  accent: string;
}> = ({id, f, startFrame, accent}) => {
  const reveal = longTail(f, startFrame, 52, 0, 1, EZ.expoPop);
  const secondaryDrift = longTail(f, startFrame, 110, 18, 0, EZ.sharpMax);
  const scale = 0.86 + 0.14 * reveal;

  return (
    <div
      style={{
        width: 440,
        height: 440,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: Math.min(1, reveal * 1.8),
        transform: `translate3d(0, ${secondaryDrift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
      }}
    >
      {id === 'uk' && (
        /* Inggris: Big Ben (Elizabeth Tower) & Kabut Sungai Thames */
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="210" r="155" fill={accent} fillOpacity="0.14" />
          <path d="M168 360V150H232V360H168Z" fill="#E6D5B8" />
          <path d="M160 150L200 68L240 150H160Z" fill="#2A364F" />
          <path d="M196 68L200 32L204 68H196Z" fill={accent} />
          <rect x="162" y="150" width="76" height="72" rx="6" fill="#232D42" />
          <circle cx="200" cy="186" r="26" fill="#FFF7E6" stroke={accent} strokeWidth="4" />
          <line
            x1="200"
            y1="186"
            x2="200"
            y2="169"
            stroke="#1C2434"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${(f - startFrame) * 1.2} 200 186)`}
          />
          <line
            x1="200"
            y1="186"
            x2="213"
            y2="186"
            stroke="#1C2434"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M75 352Q140 338 200 352T325 352" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {id === 'france' && (
        /* Prancis: Menara Eiffel & Cahaya Senja Paris */
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="215" r="155" fill={accent} fillOpacity="0.16" />
          <path
            d="M196 46H204L214 165L242 255L290 358H248L226 305H174L152 358H110L158 255L186 165L196 46Z"
            fill="#F3DFC1"
          />
          <path d="M174 305Q200 262 226 305Z" fill="#1F1926" />
          <rect x="150" y="248" width="100" height="10" rx="3" fill={accent} />
          <rect x="174" y="164" width="52" height="8" rx="3" fill={accent} />
          <circle cx="200" cy="42" r="7" fill={accent} />
        </svg>
      )}

      {id === 'japan' && (
        /* Jepang: Gunung Fuji, Gerbang Torii & Kelopak Sakura */
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="185" r="115" fill={accent} fillOpacity="0.24" />
          <path d="M65 335L172 178H228L335 335H65Z" fill="#3B4266" />
          <path d="M172 178L152 208L176 202L200 214L224 202L248 208L228 178H172Z" fill="#FFF8F5" />
          {/* Gerbang Torii */}
          <path d="M128 242Q200 254 272 242L278 254Q200 266 122 254Z" fill="#E64833" />
          <rect x="142" y="272" width="116" height="10" fill="#E64833" />
          <rect x="156" y="254" width="14" height="96" fill="#D43824" />
          <rect x="230" y="254" width="14" height="96" fill="#D43824" />
          <rect x="193" y="256" width="14" height="20" fill="#D43824" />
        </svg>
      )}

      {id === 'brazil' && (
        /* Brasil: Puncak Corcovado, Cristo Redentor & Ombak Rio */
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="200" r="152" fill={accent} fillOpacity="0.16" />
          <path d="M95 352L175 190H225L305 352H95Z" fill="#1D5B4C" />
          {/* Siluet Patung Cristo Redentor */}
          <rect x="193" y="116" width="14" height="74" rx="4" fill="#F9F5EB" />
          <rect x="146" y="130" width="108" height="11" rx="5" fill="#F9F5EB" />
          <circle cx="200" cy="107" r="8" fill="#F9F5EB" />
          <path d="M70 350Q135 330 200 350T330 350" stroke={accent} strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}

      {id === 'canada' && (
        /* Kanada: Pegunungan Rocky Banff & Daun Maple */
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="205" r="152" fill={accent} fillOpacity="0.15" />
          <path d="M60 345L152 168L215 268L265 192L345 345H60Z" fill="#2A5866" />
          <path d="M152 168L128 215L152 206L176 218L152 168Z" fill="#F4F9FA" />
          <path d="M265 192L245 228L265 222L284 230L265 192Z" fill="#F4F9FA" />
          {/* Ikon Daun Maple */}
          <path
            d="M200 84L211 112L236 105L224 128L244 138L206 146L205 170H195L194 146L156 138L176 128L164 105L189 112L200 84Z"
            fill={accent}
          />
        </svg>
      )}

      {id === 'mexico' && (
        /* Meksiko: Piramida El Castillo Chichén Itzá & Sinar Matahari */
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="175" r="95" fill={accent} fillOpacity="0.22" />
          <rect x="76" y="324" width="248" height="24" rx="4" fill="#D98A4E" />
          <rect x="102" y="296" width="196" height="24" rx="4" fill="#E39B62" />
          <rect x="128" y="268" width="144" height="24" rx="4" fill="#ECAC76" />
          <rect x="154" y="240" width="92" height="24" rx="4" fill="#F4BD8C" />
          <rect x="176" y="206" width="48" height="32" rx="4" fill="#C97338" />
          <path d="M182 348L192 238H208L218 348H182Z" fill="#8E4A22" />
        </svg>
      )}

      {id === 'home' && (
        /* Finale: Rumah Hangat Tempat Pulang */
        <svg width="440" height="440" viewBox="0 0 440 440" fill="none">
          <circle cx="220" cy="220" r="185" fill={accent} fillOpacity="0.22" />
          <circle cx="220" cy="220" r="130" fill={accent} fillOpacity="0.16" />
          {/* Atap & Dinding Rumah */}
          <path d="M108 228L220 132L332 228H108Z" fill={accent} />
          <rect x="136" y="226" width="168" height="126" rx="12" fill="#FFF9F0" />
          {/* Pintu & Jendela Bercahaya Hangat */}
          <rect x="198" y="274" width="44" height="78" rx="8" fill="#B5653A" />
          <rect x="154" y="252" width="32" height="32" rx="6" fill="#FFD17A" />
          <rect x="254" y="252" width="32" height="32" rx="6" fill="#FFD17A" />
          {/* Cerobong & Hati Kecil */}
          <rect x="266" y="148" width="22" height="44" rx="4" fill="#D47446" />
        </svg>
      )}
    </div>
  );
};
