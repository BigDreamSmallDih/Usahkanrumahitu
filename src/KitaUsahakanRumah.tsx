import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {
  beatBloom,
  CamMove,
  CLAMP,
  evalCam6D,
  expZoomFocus,
  EZ,
  KineticVerse,
  longTail,
  velBlur,
} from './mograph_kit';
import {CountryId, LandmarkArt} from './Landmarks';

interface TravelStop {
  id: CountryId;
  country: string;
  cityTag: string;
  coords: string;
  worldX: number;
  worldY: number;
  startFrame: number;
  accent: string;
  bgTint: string;
  lyricLines: string[][];
}

/**
 * Koordinat spasial tiap negara di atas Unified World Canvas (4800 x 4200 px).
 * Silakan ganti placeholder pada stop ke-3 s/d ke-6 dengan baris lirik lengkap Anda.
 */
const STOPS: TravelStop[] = [
  {
    id: 'uk',
    country: 'INGGRIS',
    cityTag: 'LONDON • BIG BEN',
    coords: '51.5007° N, 0.1246° W',
    worldX: 900,
    worldY: 950,
    startFrame: 0,
    accent: '#F5C469',
    bgTint: '#152036',
    lyricLines: [
      ['Boleh', 'kamu'],
      ['keliling', 'dunia'],
    ],
  },
  {
    id: 'france',
    country: 'PRANCIS',
    cityTag: 'PARIS • EIFFEL',
    coords: '48.8584° N, 2.2945° E',
    worldX: 2050,
    worldY: 1180,
    startFrame: 90,
    accent: '#F6A97A',
    bgTint: '#261A2C',
    lyricLines: [
      ['Dan', 'temukan', 'banyak'],
      ['tempat-tempat', "'tuk", 'singgah'],
    ],
  },
  {
    id: 'japan',
    country: 'JEPANG',
    cityTag: 'KYOTO • TORII & FUJI',
    coords: '35.3606° N, 138.7274° E',
    worldX: 3450,
    worldY: 1020,
    startFrame: 185,
    accent: '#FF8E82',
    bgTint: '#231D36',
    lyricLines: [
      ['[Baris', 'lirik', 'bagian', '3]'],
      ['[Isi', 'lirik', 'Jepang', 'di', 'sini]'],
    ],
  },
  {
    id: 'brazil',
    country: 'BRASIL',
    cityTag: 'RIO • CORCOVADO',
    coords: '22.9519° S, 43.2105° W',
    worldX: 3320,
    worldY: 2450,
    startFrame: 280,
    accent: '#5CE1A8',
    bgTint: '#132A27',
    lyricLines: [
      ['[Baris', 'lirik', 'bagian', '4]'],
      ['[Isi', 'lirik', 'Brasil', 'di', 'sini]'],
    ],
  },
  {
    id: 'canada',
    country: 'KANADA',
    cityTag: 'BANFF • ROCKY MOUNTAINS',
    coords: '51.4968° N, 115.9281° W',
    worldX: 1920,
    worldY: 2680,
    startFrame: 375,
    accent: '#FF6B6B',
    bgTint: '#162832',
    lyricLines: [
      ['[Baris', 'lirik', 'bagian', '5]'],
      ['[Isi', 'lirik', 'Kanada', 'di', 'sini]'],
    ],
  },
  {
    id: 'mexico',
    country: 'MEKSIKO',
    cityTag: 'YUCATÁN • CHICHÉN ITZÁ',
    coords: '20.6843° N, 88.5678° W',
    worldX: 880,
    worldY: 2420,
    startFrame: 470,
    accent: '#FFB35C',
    bgTint: '#2B1D18',
    lyricLines: [
      ['[Baris', 'lirik', 'bagian', '6]'],
      ['[Isi', 'lirik', 'Meksiko', 'di', 'sini]'],
    ],
  },
];

const HOME_POS = {x: 2180, y: 1840};

/** Rantai Kamera Estafet 6D dengan overlap 72%–80% antarnegara */
const CAMERA_MOVES: CamMove[] = [
  // Drift lembut masuk di Inggris (frame 0 -> 96)
  {s: 0, e: 96, dx: 90, dy: 35, ds: 0.08, dr: -1.2, ez: EZ.p5Null1},
  // Estafet 1: Inggris -> Prancis (mulai di 75% gerak sebelumnya = frame 72)
  {s: 72, e: 122, dx: 1060, dy: 195, ds: -0.04, dr: 2.4, ez: EZ.amTail},
  {s: 108, e: 192, dx: 70, dy: 25, ds: 0.06, dr: -0.8, ez: EZ.amSmooth},
  // Estafet 2: Prancis -> Jepang (mulai di frame 168)
  {s: 168, e: 218, dx: 1330, dy: -185, ds: -0.05, dr: -2.2, ez: EZ.amTail},
  {s: 204, e: 286, dx: 60, dy: 30, ds: 0.06, dr: 1.0, ez: EZ.amSmooth},
  // Estafet 3: Jepang -> Brasil (mulai di frame 262)
  {s: 262, e: 312, dx: -190, dy: 1400, ds: -0.04, dr: 2.0, ez: EZ.amMid},
  {s: 298, e: 382, dx: -40, dy: 35, ds: 0.06, dr: -1.1, ez: EZ.amSmooth},
  // Estafet 4: Brasil -> Kanada (mulai di frame 358)
  {s: 358, e: 408, dx: -1360, dy: 195, ds: -0.04, dr: -2.1, ez: EZ.amTail},
  {s: 394, e: 476, dx: -50, dy: 20, ds: 0.06, dr: 0.9, ez: EZ.amSmooth},
  // Estafet 5: Kanada -> Meksiko (mulai di frame 452)
  {s: 452, e: 502, dx: -990, dy: -280, ds: 0.02, dr: 1.8, ez: EZ.amMid},
  {s: 488, e: 575, dx: 40, dy: -20, ds: 0.05, dr: -0.8, ez: EZ.amSmooth},
];

const computeCameraAt = (f: number) => {
  const baseCam = evalCam6D(f, CAMERA_MOVES, {
    x: STOPS[0].worldX,
    y: STOPS[0].worldY,
    s: 1.12,
    rz: 0,
  });

  // Finale Exponential Zoom-Out (frame 558 -> 660) menuju Rumah di tengah peta
  if (f >= 558) {
    const zoomP = interpolate(f, [558, 660], [0, 1], {
      easing: EZ.sharpMax,
      ...CLAMP,
    });
    const exp = expZoomFocus(baseCam.x, baseCam.y, baseCam.s, HOME_POS.x, HOME_POS.y, 0.72, zoomP);
    const rz = interpolate(f, [558, 635], [baseCam.rz, 0], {easing: EZ.amSmooth, ...CLAMP});
    return {x: exp.x, y: exp.y, s: exp.s, rz};
  }

  return baseCam;
};

export const KitaUsahakanRumah: React.FC = () => {
  const f = useCurrentFrame();
  const cam = computeCameraAt(f);
  const prevCam = computeCameraAt(Math.max(0, f - 1));

  // Velocity-driven motion blur otomatis saat whip-pan antarnegara
  const blurX = velBlur(cam.x, prevCam.x, 0.14, 22);
  const blurY = velBlur(cam.y, prevCam.y, 0.14, 22);
  const hasBlur = blurX > 0.5 || blurY > 0.5;

  // Radial light-bloom halus pada puncak transisi antarnegara
  const bloomOpacity = Math.max(
    beatBloom(f, 92, 8, 0.2),
    beatBloom(f, 188, 8, 0.2),
    beatBloom(f, 282, 8, 0.2),
    beatBloom(f, 378, 8, 0.2),
    beatBloom(f, 472, 8, 0.2),
    beatBloom(f, 566, 10, 0.26)
  );

  // Warna latar ambient mengikuti posisi kamera secara kontinu (tanpa boolean snap)
  const bgProgress = interpolate(f, [0, 95, 190, 285, 380, 475, 575], [0, 1, 2, 3, 4, 5, 6], CLAMP);
  const bgColors = ['#131D31', '#231728', '#1F1930', '#112623', '#14242E', '#271A15', '#2A1D17'];
  const activeBg = bgColors[Math.min(bgColors.length - 1, Math.round(bgProgress))];

  // Path SVG rute penerbangan dunia menghubungkan 6 negara ke titik Rumah
  const routePoints = [
    ...STOPS.map((s) => `${s.worldX},${s.worldY - 110}`),
    `${HOME_POS.x},${HOME_POS.y - 40}`,
  ].join(' ');

  const dashDraw = interpolate(f, [0, 595], [7600, 0], {easing: EZ.amSmooth, ...CLAMP});
  const homeReveal = longTail(f, 566, 68, 0, 1, EZ.expoPop);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: activeBg,
        transition: 'background-color 0.35s linear',
        overflow: 'hidden',
      }}
    >
      {/* Definisi SVG Motion Blur Dinamis */}
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <defs>
          <filter id="v3-vel-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={`${blurX.toFixed(1)} ${blurY.toFixed(1)}`} />
          </filter>
        </defs>
      </svg>

      {/* Grid Koordinat Kartografi Halus (Parallax Latar) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.12,
          backgroundImage:
            'radial-gradient(circle, rgba(255,245,230,0.45) 1.5px, transparent 1.5px)',
          backgroundSize: '48px 48px',
          transform: `translate3d(${(-cam.x * 0.12).toFixed(1)}px, ${(-cam.y * 0.12).toFixed(1)}px, 0)`,
        }}
      />

      {/* UNIFIED PARENTED WORLD CANVAS (transformOrigin: '0 0') */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 4800,
          height: 4200,
          transformOrigin: '0 0',
          filter: hasBlur ? 'url(#v3-vel-blur)' : undefined,
          transform: `translate3d(540px, 960px, 0) scale(${cam.s.toFixed(4)}) rotate(${cam.rz.toFixed(3)}deg) translate3d(${(-cam.x).toFixed(2)}px, ${(-cam.y).toFixed(2)}px, 0)`,
        }}
      >
        {/* Garis Rute Penerbangan Dunia */}
        <svg
          width="4800"
          height="4200"
          viewBox="0 0 4800 4200"
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          <polyline
            points={routePoints}
            fill="none"
            stroke="rgba(255, 224, 178, 0.38)"
            strokeWidth="5"
            strokeDasharray="18 16"
            strokeDashoffset={dashDraw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* 6 Scene Negara */}
        {STOPS.map((stop) => {
          const badgeUnfold = interpolate(
            f,
            [stop.startFrame + 4, stop.startFrame + 38],
            [0, 1],
            {easing: EZ.cardUnfold, ...CLAMP}
          );

          return (
            <div
              key={stop.id}
              style={{
                position: 'absolute',
                left: stop.worldX - 460,
                top: stop.worldY - 560,
                width: 920,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Boarding-Pass / Passport Stamp Badge */}
              <div
                style={{
                  padding: '10px 26px',
                  borderRadius: 999,
                  border: `1.5px solid ${stop.accent}`,
                  backgroundColor: 'rgba(15, 18, 28, 0.62)',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 18,
                  opacity: badgeUnfold,
                  transform: `scaleX(${(0.4 + 0.6 * badgeUnfold).toFixed(4)})`,
                }}
              >
                <span
                  style={{
                    fontFamily: '"Inter", sans-serif',
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '0.18em',
                    color: stop.accent,
                  }}
                >
                  {stop.country}
                </span>
                <span style={{color: 'rgba(255,255,255,0.4)'}}>•</span>
                <span
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 18,
                    color: 'rgba(255,248,238,0.78)',
                  }}
                >
                  {stop.cityTag}
                </span>
              </div>

              {/* Ilustrasi Landmark Vektor */}
              <LandmarkArt
                id={stop.id}
                f={f}
                startFrame={stop.startFrame}
                accent={stop.accent}
              />

              {/* Lirik Kinetic Typography */}
              <div style={{marginTop: 12}}>
                <KineticVerse
                  lines={stop.lyricLines}
                  f={f}
                  startFrame={stop.startFrame + 10}
                  accentColor={stop.accent}
                />
              </div>

              {/* Koordinat Geografis Subtil */}
              <div
                style={{
                  marginTop: 22,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 16,
                  letterSpacing: '0.14em',
                  color: 'rgba(255, 245, 230, 0.45)',
                  opacity: badgeUnfold,
                }}
              >
                {stop.coords}
              </div>
            </div>
          );
        })}

        {/* FINALE: "Kita usahakan rumah itu" di Pusat Peta Dunia */}
        <div
          style={{
            position: 'absolute',
            left: HOME_POS.x - 560,
            top: HOME_POS.y - 460,
            width: 1120,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: homeReveal,
          }}
        >
          <LandmarkArt id="home" f={f} startFrame={566} accent="#FFBE6B" />
          <div style={{marginTop: 16}}>
            <KineticVerse
              lines={[
                ['Kita', 'usahakan'],
                ['rumah', 'itu'],
              ]}
              f={f}
              startFrame={574}
              accentColor="#FFBE6B"
            />
          </div>
        </div>
      </div>

      {/* Overlay Radial Exposure Light-Bloom saat Transisi Cepat */}
      {bloomOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 50% 50%, rgba(255, 232, 190, 0.95) 0%, rgba(255, 200, 140, 0) 70%)',
            opacity: bloomOpacity,
          }}
        />
      )}

      {/* Frame Vignette Sinematik 9:16 */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 140px rgba(8, 10, 18, 0.72)',
        }}
      />
    </AbsoluteFill>
  );
};
