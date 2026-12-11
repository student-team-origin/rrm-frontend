import ArchitectureOutlined from '@mui/icons-material/ArchitectureOutlined';
import BatteryChargingFullOutlined from '@mui/icons-material/BatteryChargingFullOutlined';
import BiotechOutlined from '@mui/icons-material/BiotechOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import CableOutlined from '@mui/icons-material/CableOutlined';
import ComputerOutlined from '@mui/icons-material/ComputerOutlined';
import DnsOutlined from '@mui/icons-material/DnsOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined';
import MemoryOutlined from '@mui/icons-material/MemoryOutlined';
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined';
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined';
import PrecisionManufacturingOutlined from '@mui/icons-material/PrecisionManufacturingOutlined';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import RouterOutlined from '@mui/icons-material/RouterOutlined';
import ScaleOutlined from '@mui/icons-material/ScaleOutlined';
import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import SensorsOutlined from '@mui/icons-material/SensorsOutlined';
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined';
import ThermostatOutlined from '@mui/icons-material/ThermostatOutlined';
import type { Resource } from '../types';

export const RESOURCE_ICONS = {
  Echipament: { label: 'Echipament generic', Icon: Inventory2Outlined },
  Robotica: { label: 'Braț robotic', Icon: PrecisionManufacturingOutlined },
  RobotEducativ: { label: 'Robot educațional', Icon: SmartToyOutlined },
  Imprimare3D: { label: 'Imprimantă 3D', Icon: PrintOutlined },
  Osciloscop: { label: 'Osciloscop', Icon: MonitorHeartOutlined },
  Microscopie: { label: 'Microscop', Icon: BiotechOutlined },
  Server: { label: 'Server sau nod GPU', Icon: DnsOutlined },
  Calculator: { label: 'Calculator', Icon: ComputerOutlined },
  Electronica: { label: 'Electronică', Icon: MemoryOutlined },
  Alimentare: { label: 'Sursă de alimentare', Icon: BatteryChargingFullOutlined },
  Retea: { label: 'Echipament de rețea', Icon: RouterOutlined },
  Conectica: { label: 'Cabluri și conectică', Icon: CableOutlined },
  Senzori: { label: 'Senzori', Icon: SensorsOutlined },
  Camera: { label: 'Cameră și imagistică', Icon: PhotoCameraOutlined },
  Optica: { label: 'Optică și iluminare', Icon: LightbulbOutlined },
  Masurare: { label: 'Instrument de măsură', Icon: ArchitectureOutlined },
  Cantar: { label: 'Balanță și cântar', Icon: ScaleOutlined },
  Termic: { label: 'Echipament termic', Icon: ThermostatOutlined },
  Chimie: { label: 'Chimie și analiză', Icon: ScienceOutlined },
  Unelte: { label: 'Unelte și atelier', Icon: BuildOutlined },
  Spatiu: { label: 'Sală sau spațiu de laborator', Icon: MeetingRoomOutlined },
};

export type ResourceIconKey = keyof typeof RESOURCE_ICONS;
export const RESOURCE_ICON_KEYS = Object.keys(RESOURCE_ICONS) as ResourceIconKey[];

const MATCHERS: readonly [RegExp, ResourceIconKey][] = [
  [/brat robotic|\bur5\b|manipulator/, 'Robotica'],
  [/robot|\bnao\b/, 'RobotEducativ'],
  [/imprimanta 3d|\bprusa\b|fabricatie aditiva/, 'Imprimare3D'],
  [/osciloscop|analizor de spectru|rigol|siglent/, 'Osciloscop'],
  [/microscop|microbiologie/, 'Microscopie'],
  [/\bgpu\b|server|cluster/, 'Server'],
  [/calculator|laptop|statie de lucru|\bpc\b/, 'Calculator'],
  [/sursa de alimentare|baterie|alimentator/, 'Alimentare'],
  [/router|retea|\bswitch\b/, 'Retea'],
  [/cabl|conector/, 'Conectica'],
  [/senzor|detector/, 'Senzori'],
  [/camera|imagistic|webcam/, 'Camera'],
  [/optic|laser|lumina/, 'Optica'],
  [/cantar|balanta/, 'Cantar'],
  [/termic|cuptor|incubator|termometru/, 'Termic'],
  [/chimie|spectrofotometru|centrifuga|pipeta/, 'Chimie'],
  [/multimetru|instrument de masura|masurare/, 'Masurare'],
  [/electronica|microcontroler|circuit|pcb/, 'Electronica'],
  [/unelte|atelier|bormasina|frezare/, 'Unelte'],
  [/\bsala\b|spatiu/, 'Spatiu'],
];

const STORAGE_PREFIX = 'rrm.resource-icon.';

function isResourceIcon(value: string | null): value is ResourceIconKey {
  return value !== null && Object.hasOwn(RESOURCE_ICONS, value);
}

function inferIcon(label: string): ResourceIconKey | undefined {
  const searchable = label
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
  return MATCHERS.find(([pattern]) => pattern.test(searchable))?.[1];
}

/** Refolosește selecția din acest browser sau alege o ilustrație pe baza datelor catalogului. */
export function getResourceIcon(resource: Resource): ResourceIconKey {
  if (resource.id !== undefined) {
    try {
      const saved = window.localStorage.getItem(STORAGE_PREFIX + resource.id);
      if (isResourceIcon(saved)) return saved;
    } catch {
      // Dacă browserul blochează stocarea, selecția automată rămâne disponibilă.
    }
  }
  return (
    inferIcon(resource.denumire ?? '') ??
    inferIcon(resource.categorie?.denumire ?? '') ??
    'Echipament'
  );
}

/** Păstrează preferința vizuală locală după salvarea resursei. */
export function saveResourceIcon(id: number, icon: ResourceIconKey): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + id, icon);
  } catch {
    // Salvarea resursei a reușit și atunci când stocarea locală e indisponibilă.
  }
}

/** Elimină preferința locală după ștergerea resursei. */
export function clearResourceIcon(id: number): void {
  try {
    window.localStorage.removeItem(STORAGE_PREFIX + id);
  } catch {
    // Browserul poate bloca stocarea locală.
  }
}
