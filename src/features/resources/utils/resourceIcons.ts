import BuildOutlined from '@mui/icons-material/BuildOutlined';
import ComputerOutlined from '@mui/icons-material/ComputerOutlined';
import PrecisionManufacturingOutlined from '@mui/icons-material/PrecisionManufacturingOutlined';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import SensorsOutlined from '@mui/icons-material/SensorsOutlined';
import BiotechOutlined from '@mui/icons-material/BiotechOutlined';
import type { Resource } from '../types';

export type ResourceIconKey = NonNullable<Resource['pictograma']>;

export const RESOURCE_ICONS = {
  Echipament: { label: 'Echipament generic', Icon: undefined },
  Robotica: { label: 'Robotică', Icon: PrecisionManufacturingOutlined },
  Microscopie: { label: 'Microscopie', Icon: BiotechOutlined },
  Electronica: { label: 'Electronică', Icon: SensorsOutlined },
  Imprimare3D: { label: 'Imprimare 3D', Icon: PrintOutlined },
  Calculator: { label: 'Calculator', Icon: ComputerOutlined },
  Chimie: { label: 'Chimie', Icon: ScienceOutlined },
  Unelte: { label: 'Unelte', Icon: BuildOutlined },
} satisfies Record<ResourceIconKey, { label: string; Icon: typeof BuildOutlined | undefined }>;

export const RESOURCE_ICON_KEYS = Object.keys(RESOURCE_ICONS) as ResourceIconKey[];
