import { alpha, SvgIcon, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { RESOURCE_ICONS, type ResourceIconKey } from '../utils/resourceIcons';

const artwork: Partial<Record<ResourceIconKey, ReactNode>> = {
  Imprimare3D: (
    <>
      <circle cx="33" cy="16" r="11" />
      <circle cx="33" cy="16" r="4" fill="var(--resource-accent)" />
      <path d="M37 20l11 12M20 28h55v53H20zM26 35h43v39H26zM26 45h43M26 51h43" />
      <path d="M40 43h15v14H40zM46 57h4v5h-4zM30 70h35v4H30z" fill="var(--resource-accent)" />
      <path d="M15 81h65v9H15zM24 90v3m48-3v3" />
    </>
  ),
  Osciloscop: (
    <>
      <rect x="7" y="17" width="82" height="62" rx="8" />
      <rect x="13" y="23" width="70" height="50" rx="5" fill="currentColor" />
      <rect
        x="18"
        y="28"
        width="41"
        height="38"
        rx="3"
        fill="var(--resource-panel)"
        stroke="none"
      />
      <path d="M23 47h6l6-12 7 22 5-11h7" stroke="var(--resource-accent)" />
      <circle cx="71" cy="38" r="5" fill="var(--resource-panel)" stroke="none" />
      <circle cx="71" cy="53" r="5" fill="var(--resource-panel)" stroke="none" />
      <circle cx="68" cy="64" r="2" fill="var(--resource-accent)" stroke="none" />
      <path d="M16 79h11v7H16zM69 79h11v7H69z" />
    </>
  ),
  Microscopie: (
    <>
      <path d="M14 89c1-8 9-14 17-14h32c10 0 16 6 18 14zM29 64H14v-6h44v6H29m5 11 4-11m12 11 4-11" />
      <path d="M61 27c22 9 23 37 10 49H60c13-9 13-27 4-34l-7-7z" />
      <path d="M25 14l17-10 8 14-17 10zM33 28l16-9 20 33-16 9z" fill="var(--resource-panel)" />
      <path d="M25 14l17-10 5 8-17 10zM50 54l16-9 4 7-16 10z" fill="var(--resource-accent)" />
      <circle cx="66" cy="46" r="8" fill="var(--resource-accent)" />
      <circle cx="66" cy="46" r="3" fill="var(--resource-panel)" />
    </>
  ),
  RobotEducativ: (
    <>
      <rect x="28" y="9" width="40" height="29" rx="12" />
      <path d="M28 16h-5v15h5m40-15h5v15h-5M43 30c2 2 8 2 10 0" />
      <circle cx="39" cy="22" r="4" fill="var(--resource-accent)" />
      <circle cx="57" cy="22" r="4" fill="var(--resource-accent)" />
      <path d="M35 41h26l6 10-5 18H34l-5-18zM29 45l-8 8-4 17 7 4 10-16m33-13 8 8 4 17-7 4-10-16" />
      <path
        d="M40 46h16v8l-8 5-8-5zM35 70h10v13l-12 4h-8v-6zM51 70h10l10 11v6H59l-8-4z"
        fill="var(--resource-accent)"
      />
    </>
  ),
  Server: (
    <>
      <rect x="23" y="9" width="50" height="78" rx="8" />
      <rect x="32" y="19" width="32" height="8" rx="2" />
      <rect x="32" y="34" width="32" height="8" rx="2" />
      <rect x="32" y="49" width="32" height="8" rx="2" />
      <circle cx="35" cy="71" r="4" fill="var(--resource-accent)" stroke="none" />
      <path d="M47 66h17m-17 6h17m-17 6h17" />
    </>
  ),
};

/** Redă echipamentele uzuale ca ilustrații bicolore și folosește pictograma pentru restul. */
export function ResourceArtwork({ icon }: { icon: ResourceIconKey }) {
  const drawing = artwork[icon];
  const { Icon } = RESOURCE_ICONS[icon];
  const size = (theme: Theme) => `min(27cqi, ${theme.spacing(18)})`;

  if (!drawing) {
    return (
      <Icon
        aria-hidden="true"
        sx={(theme) => ({
          fontSize: size(theme),
          color: theme.palette.text.primary,
          filter: `drop-shadow(${theme.spacing(0.5)} ${theme.spacing(0.5)} 0 ${alpha(theme.palette.primary.main, 0.32)})`,
        })}
      />
    );
  }
  return (
    <SvgIcon
      viewBox="0 0 96 96"
      aria-hidden="true"
      sx={(theme) => ({
        fontSize: size(theme),
        color: theme.palette.text.primary,
        '--resource-accent': theme.palette.primary.main,
        '--resource-panel': theme.palette.background.paper,
      })}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {drawing}
      </g>
    </SvgIcon>
  );
}
