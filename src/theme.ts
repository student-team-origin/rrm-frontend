import { createTheme } from '@mui/material/styles';
import type { components } from './api/schema';

type ResourceStatus = components['schemas']['StareResursa'];
type ReservationStatus = components['schemas']['StareRezervare'];

/** Culorile stărilor, refolosite în tabele, chip-uri, calendar și grafice. */
export const resourceStatusColors: Record<ResourceStatus, string> = {
  Activa: '#2e7d32',
  Mentenanta: '#ed6c02',
  Defecta: '#d32f2f',
};

export const resourceStatusLabels: Record<ResourceStatus, string> = {
  Activa: 'Activă',
  Mentenanta: 'Mentenanță',
  Defecta: 'Defectă',
};

export const reservationStatusColors: Record<ReservationStatus, string> = {
  InAsteptareCoordonator: '#ed6c02',
  InAsteptareLaborator: '#f9a825',
  Aprobata: '#1565c0',
  Activa: '#2e7d32',
  Finalizata: '#616161',
  Respinsa: '#d32f2f',
  Anulata: '#9e9e9e',
  AnulataAutomat: '#9e9e9e',
};

export const reservationStatusLabels: Record<ReservationStatus, string> = {
  InAsteptareCoordonator: 'Așteaptă coordonatorul',
  InAsteptareLaborator: 'Așteaptă laboratorul',
  Aprobata: 'Aprobată',
  Activa: 'Activă',
  Finalizata: 'Finalizată',
  Respinsa: 'Respinsă',
  Anulata: 'Anulată',
  AnulataAutomat: 'Anulată automat',
};

/** Valori preluate din pagina Prototype 2 a fișierului Figma. */
export const design = {
  navy: '#11213c',
  brandGradient: 'linear-gradient(124.56deg, #11213c 14.286%, #1d5fd8 85.714%)',
  brandOverlay: 'rgba(255,255,255,0.12)',
  brandText: '#c3d0e8',
  sidebarText: '#c3cbd8',
  sidebarActive: '#1e3a6e',
  sidebarActiveText: '#cfe0ff',
  sidebarSurface: '#192a48',
  sidebarAccent: '#7fb0ff',
  sidebarMuted: '#8c9ab2',
  inputBorder: '#d0d5dd',
  tableHeader: '#f6f7f9',
  segmentedBackground: '#edeff2',
  resourceHero: '#e7f2ec',
  surfaceRadius: 16,
  resourceHeroHeight: 300,
  highlight: '#e8f0fe',
  sidebarWidth: 248,
  topbarHeight: 64,
  searchHeight: 36,
  searchWidth: 440,
  authWidth: 440,
  brandHeadingWidth: 500,
  brandDescriptionWidth: 460,
  markSize: 36,
  authControlHeight: 46,
} as const;

export const theme = createTheme({
  palette: {
    primary: { main: '#1d5fd8' },
    secondary: { main: '#00897b' },
    background: { default: '#f3f4f6', paper: '#fff' },
    text: { primary: '#12213c', secondary: '#5d687b' },
    divider: '#dcdfe5',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Inter Variable", Inter, system-ui, sans-serif',
    h1: { fontSize: '2rem', lineHeight: 1.25, letterSpacing: '-0.02em', fontWeight: 700 },
    h2: { fontSize: '2.625rem', lineHeight: 1.21, letterSpacing: '-0.02em', fontWeight: 700 },
    h4: { fontWeight: 700 },
    h6: { fontSize: '1.125rem', fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiTableCell: {
      styleOverrides: {
        head: { backgroundColor: design.tableHeader, fontSize: '0.75rem', fontWeight: 600 },
        body: { paddingTop: 14, paddingBottom: 14 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: design.surfaceRadius },
        paperFullScreen: { borderRadius: 0 },
      },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiOutlinedInput: {
      styleOverrides: { notchedOutline: { borderColor: design.inputBorder } },
    },
  },
});
