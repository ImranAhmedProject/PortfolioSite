import { useId } from 'react';
import { cx } from '@/lib/utils/cx';

/** One gear tooth, repeated every 45° around each gear. */
const TOOTH = 'M-7.5 -50L-9.5 -71H9.5L7.5 -50Z';
const TURNS = [0, 45, 90, 135, 180, 225, 270, 315];
const GEARS = ['translate(1040 795)', 'translate(1213 788)', 'translate(1136 935)'];

/**
 * The mark: an eight-pointed star (two squares, one turned 45°) holding a light bulb, three gears and the "IA" monogram.
 * The shapes are those of the master file public/logo/IA_logo_final.svg (minus its background square). The viewBox frames
 * the star exactly as the previous mark did, so a given `size` takes the same space and keeps the same proportions.
 * The star and "IA" use theme tokens (site.css), so the mark follows every theme. `draw` plays the reveal of the intro loader.
 */
export function LogoMark({ size = 36, draw = false, className }: { size?: number; draw?: boolean; className?: string }) {
  // the mark appears several times on a page, so its gradient and mask need an id per instance
  const uid = useId();
  const grad = `ia-grad-${uid}`;
  const mask = `ia-mask-${uid}`;
  const purple = `url(#${grad})`;

  return (
    <svg className={cx('logo', draw && 'logo--draw', className)} width={size} height={size} viewBox="199 198.5 1553 1553" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="970" y1="750" x2="970" y2="1320">
          <stop offset="0" stopColor="#ac58a8" />
          <stop offset="0.5" stopColor="#86509f" />
          <stop offset="1" stopColor="#6649a8" />
        </linearGradient>
        <mask id={mask} maskUnits="userSpaceOnUse" x="800" y="1130" width="340" height="150">
          <g fill="#fff">
            <rect x="827" y="1146" width="286" height="62" rx="24" />
            <rect x="827" y="1198" width="286" height="64" rx="30" />
          </g>
          <g fill="#000">
            <rect x="846" y="1168" width="248" height="22" rx="11" />
            <rect x="846" y="1214" width="248" height="24" rx="12" />
          </g>
        </mask>
      </defs>

      <circle className="logo__disc" cx="975.5" cy="1000" r="366" />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path className="logo__star" d="M563 562.5H1388V1387.5H563Z" pathLength={1} />
        <path className="logo__star logo__star--2" d="M975.5 391L1559.5 975L975.5 1559L391.5 975Z" pathLength={1} />
      </g>

      {/* light bulb */}
      <g fill="none" stroke={purple} strokeWidth="22" strokeLinejoin="round">
        <path className="logo__trace" d="M959.2 761.3A206 206 0 0 0 799.2 1082.2C816 1107.1 862 1128 862 1162" pathLength={1} />
        <path className="logo__trace" d="M1165.9 1030.7A206 206 0 0 1 1140.8 1082.2C1124 1107.1 1078 1128 1078 1162" pathLength={1} />
        <path className="logo__part" d="M859 1146H1081" strokeWidth="12" />
      </g>
      <g className="logo__part" fill={purple}>
        <rect x="800" y="1130" width="340" height="150" mask={`url(#${mask})`} />
        <path d="M904 1250H1036V1262A66 55 0 0 1 970 1317A66 55 0 0 1 904 1262Z" />
      </g>

      {/* gears */}
      <g className="logo__part logo__gears" fill="#a04ea6" stroke="#a04ea6" strokeWidth="2" strokeLinejoin="round">
        {GEARS.map((at) => (
          <g key={at} transform={at}>
            <circle r="54" fill="none" strokeWidth="12" />
            {TURNS.map((deg) => <path key={deg} d={TOOTH} transform={`rotate(${deg})`} />)}
          </g>
        ))}
      </g>

      {/* IA */}
      <g className="logo__part logo__ia">
        <rect x="867" y="931" width="42" height="177" />
        <path fillRule="evenodd" d="M918 1108L969 931H1021L1072 1108H1029L1020.9 1080H969.1L961 1108ZM995 990.8L1010.1 1043H979.9Z" />
      </g>
    </svg>
  );
}
