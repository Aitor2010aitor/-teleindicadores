import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Tutorial from './tutorial/Tutorial';
import {
  GraduationCap,
  Clapperboard,
  Github,
  Moon,
  Sun,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  Film,
  FolderArchive,
  Gamepad2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Music2,
  Trash2,
  X,
} from 'lucide-react';
import { Inicio } from './components/Inicio';
import { Creditos, URL_GITHUB, URL_REPO } from './components/Creditos';
import {
  ArrowDirection,
  ArrowPlacement,
  buildLedMatrix,
  composeLedLayersMatrix,
  getLayersScrollDurationSec,
  getMatrixDimensions,
  LayerAlign,
  LayerMotion,
} from './utils/ledFont';
import {
  exportMatrixToPngBlob,
  LED_COLOR_THEMES,
  LedBoardCanvas,
  LedColorTheme,
} from './components/LedBoardCanvas';
import {
  buildSequenceTimeline,
  evaluateSequenceAtTime,
  exportBatchToZip,
  exportLayersToMp4,
  exportSequenceToMp4,
  resolveSceneItemText,
  SceneItem,
  SceneItemKind,
  sceneToRenderLayers,
  SequenceScene,
} from './utils/exportBatchAndVideo';
import {
  exportMetroMadridToMp4,
  exportMetroMadridToPngBlob,
  getMadridTickerTotalTravel,
  MadridActiveStop,
  MadridDirection,
  MetroMadridCanvas,
  MetroMadridConfig,
} from './components/MetroMadridCanvas';
import {
  exportRenfeMdToMp4,
  exportRenfeMdToPngBlob,
  getRenfeCycleDurationSec,
  RenfeMdConfig,
  RenfeMediaDistanciaCanvas,
  RenfeScreenMode,
  RenfeSlideId,
} from './components/RenfeMediaDistanciaCanvas';
import {
  AdifAltaVelocidadCanvas,
  AdifBoardConfig,
  AdifBoardMode,
  AdifTrainRow,
  exportAdifBoardToMp4,
  exportAdifBoardToPngBlob,
  getAdifCycleDurationSec,
  OPERATOR_LABELS,
  TrainOperator,
} from './components/AdifAltaVelocidadCanvas';
import {
  AtochaCercaniasCanvas,
  AtochaCercaniasConfig,
  exportAtochaCercaniasToMp4,
  exportAtochaCercaniasToPngBlob,
  getAtochaCycleDurationSec,
} from './components/AtochaCercaniasCanvas';
import {
  AdifYellowBoardCanvas,
  AdifYellowBoardConfig,
  AdifYellowTrainRow,
  CLASSIC_OPERATOR_LABELS,
  ClassicTrainOperator,
  exportAdifYellowBoardToMp4,
  exportAdifYellowBoardToPngBlob,
  getAdifYellowCycleDurationSec,
} from './components/AdifYellowBoardCanvas';
import {
  exportMetrovalenciaToMp4,
  exportMetrovalenciaToPngBlob,
  getMetrovalenciaCycleDurationSec,
  MetrovalenciaCanvas,
  MetrovalenciaConfig,
  ValenciaTrainRow,
} from './components/MetrovalenciaCanvas';
import {
  drawMetrovalenciaCocheToCanvas,
  exportMetrovalenciaCocheToMp4,
  exportMetrovalenciaCocheToPngBlob,
  getMetrovalenciaCocheCycleDurationSec,
  MetrovalenciaCocheCanvas,
  MetrovalenciaCocheConfig,
  ValenciaCenterIntensity,
  ValenciaCochePart,
  ValenciaRedSideMode,
} from './components/MetrovalenciaCocheCanvas';
import { CocheVideo } from './components/CocheVideo';
import { CarteleriaMetro } from './components/CarteleriaMetro';
import { AndenMinutosMetro } from './components/AndenMinutosMetro';
import { AndenLedMetro } from './components/AndenLedMetro';
import {
  AdifPlatformCanvas,
  AdifPlatformConfig,
  exportAdifPlatformToMp4,
  exportAdifPlatformToPngBlob,
  getAdifPlatformCycleDurationSec,
} from './components/AdifPlatformCanvas';
import {
  AdifStationSignCanvas,
  AdifStationSignConfig,
  exportAdifStationSignToPngBlob,
} from './components/AdifStationSignCanvas';
import {
  exportMetroMadridStationToMp4,
  exportMetroMadridStationToPngBlob,
  getMadridStationCycleDurationSec,
  MadridLedColor,
  MadridStationScreenId,
  MadridStationViewMode,
  MetroMadridStationCanvas,
  MetroMadridStationConfig,
} from './components/MetroMadridStationCanvas';
import {
  CercaniasBannerMode,
  CercaniasBilingualMode,
  CercaniasFontFamily,
  CercaniasNextStopLang,
  CercaniasRightCornerMode,
  exportRenfeCercaniasToMp4,
  exportRenfeCercaniasToPngBlob,
  getRenfeCercaniasCycleDurationSec,
  RenfeCercaniasTrainCanvas,
  RenfeCercaniasTrainConfig,
} from './components/RenfeCercaniasTrainCanvas';
import {
  CERCANIAS_LINE_COLOR_PRESETS,
  exportRenfeStationSignToPngBlob,
  RenfeSignAlign,
  RenfeSignArrow,
  RenfeSignFont,
  RenfeSignKind,
  RenfeStationSignCanvas,
  RenfeStationSignConfig,
} from './components/RenfeStationSignCanvas';
import { PlantillasGaleria } from './components/PlantillasGaleria';
import { CercaniasVideo } from './components/CercaniasVideo';
import JSZip from 'jszip';
import {
  buildRobloxPanelRbxmx,
  gridToCells,
  hexToRgb,
  RobloxFrameInput,
  sampleCanvasCells,
  sampleFrames,
} from './utils/robloxExport';

type BoardSystem =
  | 'valencia'
  | 'atocha'
  | 'adif'
  | 'renfe'
  | 'cercanias'
  | 'renfe-cartel'
  | 'madrid'
  | 'led';
type AdifStyle = 'classic' | 'modern' | 'platform' | 'station';
type MadridStyle = 'station' | 'lcd';
type ValenciaStyle = 'station' | 'coche' | 'coche-video' | 'cartel' | 'anden';
type WorkspaceMode = 'simple' | 'video' | 'batch' | 'coche';
type WidthPreset = 'auto' | '97' | '72' | '128';
type BatchArrowOverride = 'inherit' | 'both' | 'none';

interface BatchRow {
  id: string;
  text: string;
  arrowOverride: BatchArrowOverride;
}

interface PreviewVideoState {
  url: string;
  blob: Blob;
  filename: string;
  extension: 'mp4' | 'webm';
  durationSec: number;
}

const PRESET_EXAMPLES = [
  'P. HORTA',
  'SAGRADA FAMÍLIA',
  'PL. CATALUNYA',
  'SOL',
  'DIAGONAL',
  'VÍA 1',
];

const INITIAL_BATCH_ITEMS: BatchRow[] = [
  { id: 'b-1', text: 'P. HORTA', arrowOverride: 'inherit' },
  { id: 'b-2', text: 'SAGRADA FAMÍLIA', arrowOverride: 'inherit' },
  { id: 'b-3', text: 'PL. CATALUNYA', arrowOverride: 'inherit' },
];

interface MadridPreset {
  id: string;
  label: string;
  config: Partial<MetroMadridConfig>;
}

const MADRID_PRESETS: MadridPreset[] = [
  {
    id: 'l6-nuevos-ministerios',
    label: 'L6 Nuevos Ministerios',
    config: {
      clockText: '09:31',
      topStation: 'CUATRO CAMINOS',
      middleStation: 'NUEVOS MINISTERIOS',
      bottomStation: 'REPÚBLICA ARGENTINA',
      activeStop: 'middle',
      direction: 'up',
      bottomTickerText: 'CORRESPONDENCIA CON LÍNEA 8, LÍNEA 10 Y CERCANIAS RENFE',
    },
  },
  {
    id: 'l1-sol',
    label: 'L1 Sol',
    config: {
      clockText: '10:15',
      topStation: 'GRAN VÍA',
      middleStation: 'SOL',
      bottomStation: 'TIRSO DE MOLINA',
      activeStop: 'middle',
      direction: 'up',
      bottomTickerText: 'CORRESPONDENCIA CON LÍNEA 2, LÍNEA 3 Y CERCANIAS RENFE',
    },
  },
  {
    id: 'l3-moncloa',
    label: 'L3 Moncloa',
    config: {
      clockText: '18:42',
      topStation: 'MONCLOA',
      middleStation: 'ARGÜELLES',
      bottomStation: 'VENTURA RODRÍGUEZ',
      activeStop: 'top',
      direction: 'up',
      bottomTickerText: 'CORRESPONDENCIA CON LÍNEA 6 E INTERCAMBIADOR DE AUTOBUSES',
    },
  },
  {
    id: 'l10-tribunal',
    label: 'L10 Tribunal',
    config: {
      clockText: '20:08',
      topStation: 'ALONSO MARTÍNEZ',
      middleStation: 'TRIBUNAL',
      bottomStation: 'PLAZA DE ESPAÑA',
      activeStop: 'middle',
      direction: 'down',
      bottomTickerText: 'CORRESPONDENCIA CON LÍNEA 1 · PRÓXIMA ESTACIÓN PLAZA DE ESPAÑA',
    },
  },
];

function createDefaultMadridConfig(): MetroMadridConfig {
  return {
    clockText: '09:31',
    useLiveClock: false,
    logoText: 'Metro',
    topStation: 'CUATRO CAMINOS',
    middleStation: 'NUEVOS MINISTERIOS',
    bottomStation: 'REPÚBLICA ARGENTINA',
    activeStop: 'middle',
    direction: 'up',
    bottomTickerText: 'CORRESPONDENCIA CON LÍNEA 8, LÍNEA 10 Y CERCANIAS RENFE',
    tickerSpeedPxPerSec: 120,
    animateTicker: true,
    animateArrow: true,
  };
}

interface MadridStationPreset {
  id: string;
  label: string;
  config: Partial<MetroMadridStationConfig>;
}

function createDefaultMadridStationConfig(): MetroMadridStationConfig {
  return {
    viewMode: 'cycle',
    firstScreen: 'countdown',
    countdownTopLine: 'ANDEN SENTIDO',
    destinationLine: 'CUATRO CAMINOS',
    destinationColor: 'red',
    countdownBottomLine: 'PROXIMO TREN EN 05 min',
    blinkCountdownMinutes: false,
    arrivingTopLine: 'PROXIMO TREN',
    arrivingMiddleLine1: 'VA A EFECTUAR SU',
    arrivingMiddleLine2: 'ENTRADA EN LA ESTACION',
    arrivingBottomNotice: 'POR FAVOR, DEJEN SALIR ANTES DE ENTRAR',
    animateArrivingNotice: true,
    noticeSpeedColsPerSec: 32,
    countdownDurationSec: 3.5,
    arrivingDurationSec: 0,
  };
}

const MADRID_STATION_PRESETS: MadridStationPreset[] = [
  {
    id: 'cuatro-caminos-ciclo',
    label: 'Cuatro Caminos · Ciclo completo',
    config: createDefaultMadridStationConfig(),
  },
  {
    id: 'cuatro-caminos-cuenta',
    label: 'Cuatro Caminos · 05 min (foto)',
    config: {
      viewMode: 'countdown',
      countdownTopLine: 'ANDEN SENTIDO',
      destinationLine: 'CUATRO CAMINOS',
      destinationColor: 'red',
      countdownBottomLine: 'PROXIMO TREN EN 05 min',
      blinkCountdownMinutes: false,
    },
  },
  {
    id: 'tren-entrando-foto',
    label: 'Tren entrando (foto)',
    config: {
      viewMode: 'arriving',
      arrivingTopLine: 'PROXIMO TREN',
      arrivingMiddleLine1: 'VA A EFECTUAR SU',
      arrivingMiddleLine2: 'ENTRADA EN LA ESTACION',
      arrivingBottomNotice: 'POR FAVOR, DEJEN SALIR ANTES DE ENTRAR',
      animateArrivingNotice: true,
    },
  },
  {
    id: 'moncloa-l3',
    label: 'L3 Moncloa · 02 min',
    config: {
      viewMode: 'cycle',
      countdownTopLine: 'ANDEN SENTIDO',
      destinationLine: 'MONCLOA',
      destinationColor: 'red',
      countdownBottomLine: 'PROXIMO TREN EN 02 min',
      blinkCountdownMinutes: false,
    },
  },
];

interface RenfePreset {
  id: string;
  label: string;
  config: Partial<RenfeMdConfig>;
}

const RENFE_PRESETS: RenfePreset[] = [
  {
    id: 'md-sants-final',
    label: 'R11 Barcelona Sants (Final)',
    config: {
      temperatureText: '+21°C',
      clockText: '14:59',
      serviceLabel: 'Media Distancia',
      screenMode: 'next-stop',
      headerLine1: 'Propera parada:',
      headerLine2: 'Próxima parada:',
      stationName: 'BARCELONA SANTS',
      tickerText: 'Final de trajecte   Final de trayecto',
      animateTicker: true,
      destLabel1: 'Destinació',
      destLabel2: 'Destino',
      destinationText: 'R11BARCELONA',
      coachLabel1: 'Cotxe',
      coachLabel2: 'Coche',
      coachNumber: '1',
    },
  },
  {
    id: 'r11-celra',
    label: 'R11 Celrà · Cerbère',
    config: {
      temperatureText: '+21°C',
      clockText: '16:56',
      serviceLabel: 'Media Distancia',
      screenMode: 'next-stop',
      headerLine1: 'Propera parada:',
      headerLine2: 'Próxima parada:',
      stationName: 'CELRÀ',
      tickerText: '',
      animateTicker: false,
      destLabel1: 'Destinació',
      destLabel2: 'Destino',
      destinationText: 'R11 CERBÈRE',
      coachLabel1: 'Cotxe',
      coachLabel2: 'Coche',
      coachNumber: '1',
    },
  },
  {
    id: 'md-avila',
    label: 'MD Ávila · Salamanca',
    config: {
      temperatureText: '+18°C',
      clockText: '11:25',
      serviceLabel: 'Media Distancia',
      screenMode: 'next-stop',
      headerLine1: '',
      headerLine2: 'Próxima parada:',
      stationName: 'ÁVILA',
      tickerText: 'Correspondencia con trenes Regionales',
      animateTicker: true,
      destLabel1: '',
      destLabel2: 'Destino',
      destinationText: 'MD SALAMANCA',
      coachLabel1: '',
      coachLabel2: 'Coche',
      coachNumber: '1',
    },
  },
  {
    id: 'md-cadiz',
    label: 'MD Jerez · Cádiz',
    config: {
      temperatureText: '+27°C',
      clockText: '13:40',
      serviceLabel: 'Media Distancia',
      screenMode: 'next-stop',
      headerLine1: '',
      headerLine2: 'Próxima parada:',
      stationName: 'JEREZ DE LA FRONTERA',
      tickerText: 'Final de trayecto en Cádiz',
      animateTicker: true,
      destLabel1: '',
      destLabel2: 'Destino',
      destinationText: 'MD CÁDIZ',
      coachLabel1: '',
      coachLabel2: 'Coche',
      coachNumber: '3',
    },
  },
];

function createDefaultRenfeConfig(): RenfeMdConfig {
  return {
    temperatureText: '+21°C',
    clockText: '14:59',
    useLiveClock: false,
    serviceLabel: 'Media Distancia',
    screenMode: 'next-stop',
    headerLine1: 'Propera parada:',
    headerLine2: 'Próxima parada:',
    stationName: 'BARCELONA SANTS',
    speedKmh: 140,
    customLine1: 'Benvinguts a Renfe',
    customLine2: 'MEDIA DISTANCIA',
    destLabel1: 'Destinació',
    destLabel2: 'Destino',
    destinationText: 'R11BARCELONA',
    coachLabel1: 'Cotxe',
    coachLabel2: 'Coche',
    coachNumber: '1',
    blinkClockColon: false,
    tickerText: 'Final de trajecte   Final de trayecto',
    animateTicker: true,
    tickerSpeedPxPerSec: 115,
  };
}

interface CercaniasTrainPreset {
  id: string;
  label: string;
  config: Partial<RenfeCercaniasTrainConfig>;
}

const CERCANIAS_TRAIN_PRESETS: CercaniasTrainPreset[] = [
  {
    id: 'c1-valencia-gandia',
    label: 'C1 València Nord · Gandia',
    config: {
      lineCode: 'C1',
      destination: 'GANDIA',
      stops: [
        'VALENC-NORD',
        'ALFAFAR-BEN.',
        'MASSANASSA',
        'CATARROJA',
        'SILLA',
        'SOLLANA',
        'SUECA',
        'CULLERA',
        'TAVERNES',
        'XERACO',
        'GANDIA',
      ],
      currentStopIndex: 0,
      bilingualMode: 'alternate',
      temperatureText: '17°C',
      clockText: '17:35',
    },
  },
  {
    id: 'c2-valencia-xativa',
    label: 'C2 València Nord · Xàtiva',
    config: {
      lineCode: 'C2',
      destination: 'XÀTIVA',
      stops: [
        'VALENC-NORD',
        'ALFAFAR-BEN.',
        'MASSANASSA',
        'CATARROJA',
        'SILLA',
        'BENIFAIÓ',
        'ALGEMESÍ',
        'ALZIRA',
        'CARCAIXENT',
        'LA POBLA LL.',
        'XÀTIVA',
      ],
      currentStopIndex: 0,
      bilingualMode: 'alternate',
      temperatureText: '19°C',
      clockText: '18:10',
    },
  },
  {
    id: 'c3-madrid-aranjuez',
    label: 'C3 Chamartín · Aranjuez',
    config: {
      lineCode: 'C3',
      destination: 'ARANJUEZ',
      stops: [
        'CHAMARTÍN',
        'NUEVOS MIN.',
        'SOL',
        'ATOCHA',
        'VILLAVERDE B.',
        'EL CASAR',
        'PINTO',
        'VALDEMORO',
        'CIEMPOZUELOS',
        'ARANJUEZ',
      ],
      currentStopIndex: 3,
      bilingualMode: 'es',
      temperatureText: '15°C',
      clockText: '09:45',
    },
  },
  {
    id: 'c4-madrid-parla',
    label: 'C4 Alcobendas · Parla',
    config: {
      lineCode: 'C4',
      destination: 'PARLA',
      stops: [
        'ALCOBENDAS',
        'CANTOBLANCO',
        'CHAMARTÍN',
        'NUEVOS MIN.',
        'SOL',
        'ATOCHA',
        'VILLAVERDE A.',
        'GETAFE CENT.',
        'PARLA',
      ],
      currentStopIndex: 4,
      bilingualMode: 'es',
      temperatureText: '16°C',
      clockText: '12:20',
    },
  },
  {
    id: 'r2-barcelona-macanet',
    label: 'R2 Barcelona · Maçanet',
    config: {
      lineCode: 'R2',
      destination: 'MAÇANET-M.',
      stops: [
        'AEROPORT',
        'EL PRAT',
        'BELLVITGE',
        'SANTS',
        'P. DE GRÀCIA',
        'CLOT-ARAGÓ',
        'ST. ANDREU',
        'GRANOLERS',
      ],
      currentStopIndex: 3,
      bilingualMode: 'alternate',
      temperatureText: '20°C',
      clockText: '14:15',
    },
  },
];

function createDefaultCercaniasConfig(): RenfeCercaniasTrainConfig {
  return {
    lineCode: 'C1',
    destination: 'GANDIA',
    stops: [
      'VALENC-NORD',
      'ALFAFAR-BEN.',
      'MASSANASSA',
      'CATARROJA',
      'SILLA',
      'SOLLANA',
      'SUECA',
      'CULLERA',
      'TAVERNES',
      'XERACO',
      'GANDIA',
    ],
    currentStopIndex: 0,
    bannerMode: 'destination',
    nextStopLang: 'en',
    showThermometerOnNextStop: false,
    frameFinalStop: true,
    extraFramedStops: [],
    customBannerLabel: 'AVISO:',
    customBannerValue: 'FINAL DE TRAYECTO',
    bilingualMode: 'alternate',
    rightCornerMode: 'alternate',
    temperatureText: '17°C',
    clockText: '17:35',
    useLiveClock: false,
    blinkClockColon: false,
    autoPaginateStops: true,
    pinnedStopPage: 0,
    pageDurationSec: 4,
    lcdTint: false,
  };
}

interface RenfeStationSignPreset {
  id: string;
  label: string;
  config: Partial<RenfeStationSignConfig>;
}

const RENFE_SIGN_KIND_LABELS: Record<RenfeSignKind, string> = {
  lines: 'Blanco con líneas de colores',
  badges: 'Blanco con pastillas de línea',
  station: 'Rojo con nombre de estación',
  split: 'Mixto: estación en rojo + destino en blanco',
  wayfinding: 'Gris de orientación (salida)',
};

const RENFE_STATION_SIGN_PRESETS: RenfeStationSignPreset[] = [
  {
    id: 'c1-c2-valencia-nord',
    label: 'C-1 / C-2 València Nord (Líneas)',
    config: {
      signKind: 'lines',
      redSideCaps: true,
      linesAlign: 'center',
      linesArrow: 'none',
      lines: [
        { id: 'l-1', lineCode: 'C-1', destination: 'València Nord', color: '#2187E7' },
        { id: 'l-2', lineCode: 'C-2', destination: 'València Nord', color: '#F39347' },
      ],
    },
  },
  {
    id: 'badges-c1-c2-valencia-nord',
    label: '[C-1][C-2] València Nord (Pastillas)',
    config: {
      signKind: 'badges',
      redSideCaps: true,
      badgesArrow: 'none',
      badgesDestination: 'València Nord',
      badges: [
        { id: 'b-1', code: 'C-1', bgColor: '#2A87C8', textColor: '#FFFFFF' },
        { id: 'b-2', code: 'C-2', bgColor: '#E5B73B', textColor: '#2E2A24' },
      ],
    },
  },
  {
    id: 'split-el-romani-gandia',
    label: 'El Romani | [C-1] Gandia (Mixto)',
    config: {
      signKind: 'split',
      splitStationName: 'El Romani',
      splitDestination: 'Gandia',
      splitRatioPercent: 53,
      splitBadges: [
        { id: 'sb-1', code: 'C-1', bgColor: '#59A9E6', textColor: '#FFFFFF' },
      ],
    },
  },
  {
    id: 'alfafar-benetusser',
    label: 'Alfafar-Benetússer (Rojo)',
    config: {
      signKind: 'station',
      stationName: 'Alfafar-Benetússer',
      stationSubtitle: '',
    },
  },
  {
    id: 'eixida-salida-exit',
    label: '← Eixida/Salida/Exit (Gris)',
    config: {
      signKind: 'wayfinding',
      redSideCaps: true,
      wayfindingArrow: 'left',
      wayfindingPrimary: 'Eixida',
      wayfindingSecondary: '/Salida/Exit',
      wayfindingAlign: 'left',
    },
  },
  {
    id: 'split-silla-c1-c2',
    label: 'Silla | [C-1][C-2] València (Mixto)',
    config: {
      signKind: 'split',
      splitStationName: 'Silla',
      splitDestination: 'València Nord',
      splitRatioPercent: 46,
      splitBadges: [
        { id: 'sb-1', code: 'C-1', bgColor: '#2A87C8', textColor: '#FFFFFF' },
        { id: 'sb-2', code: 'C-2', bgColor: '#E5B73B', textColor: '#2E2A24' },
      ],
    },
  },
];

function createDefaultRenfeSignConfig(): RenfeStationSignConfig {
  return {
    signKind: 'lines',
    redSideCaps: true,
    signWidth: 960,
    signHeight: 156,
    customBgColor: undefined,
    customBgColor2: undefined,
    customTextColor: undefined,
    sideCapColor: '#EE3228',
    sideCapWidth: 14,
    fontFamily: 'jakarta',
    fontSizeScale: 1,
    borderRadius: 0,
    borderWidth: 0,
    borderColor: '#18181B',
    textOffsetX: 0,
    textOffsetY: 0,
    lines: [
      { id: 'l-1', lineCode: 'C-1', destination: 'València Nord', color: '#2187E7' },
      { id: 'l-2', lineCode: 'C-2', destination: 'València Nord', color: '#F39347' },
    ],
    linesAlign: 'center',
    linesArrow: 'none',
    badges: [
      { id: 'b-1', code: 'C-1', bgColor: '#2A87C8', textColor: '#FFFFFF' },
      { id: 'b-2', code: 'C-2', bgColor: '#E5B73B', textColor: '#2E2A24' },
    ],
    badgesDestination: 'València Nord',
    badgesArrow: 'none',
    badgesAlign: 'center',
    stationName: 'Alfafar-Benetússer',
    stationSubtitle: '',
    stationAlign: 'center',
    stationArrow: 'none',
    splitStationName: 'El Romani',
    splitBadges: [
      { id: 'sb-1', code: 'C-1', bgColor: '#59A9E6', textColor: '#FFFFFF' },
    ],
    splitDestination: 'Gandia',
    splitRatioPercent: 53,
    splitArrow: 'none',
    showSplitRightEdge: true,
    splitRightEdgeColor: '#525558',
    wayfindingArrow: 'left',
    wayfindingPrimary: 'Eixida',
    wayfindingSecondary: '/Salida/Exit',
    wayfindingAlign: 'left',
    wayfindingSecondaryItalic: true,
  };
}

interface AdifPreset {
  id: string;
  label: string;
  config: AdifBoardConfig;
}

function createDefaultAdifConfig(): AdifBoardConfig {
  return {
    clockText: '08:05',
    useLiveClock: false,
    boardMode: 'departures',
    bilingualCatalan: true,
    blinkClockColon: false,
    rows: [
      {
        id: 'adif-1',
        time: '08:10',
        destination: 'FIGUERES-VILAFANT',
        operator: 'avant',
        trainNumber: '34737',
        platform: '6B',
        observation: '- SALIDA INMEDIATA',
        blinkObservation: false,
      },
      {
        id: 'adif-2',
        time: '08:15',
        destination: 'VALÈNCIA JOAQUÍN SOROLLA',
        operator: 'euromed',
        trainNumber: '01081',
        platform: '4',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'adif-3',
        time: '08:19',
        destination: 'LYON PART DIEU',
        operator: 'ave',
        trainNumber: '09737',
        platform: '-',
        observation: 'SUPRIMIT',
        blinkObservation: false,
      },
      {
        id: 'adif-4',
        time: '08:25',
        destination: 'MADRID PUERTA DE ATOCHA A',
        operator: 'ave',
        trainNumber: '03080',
        platform: '6A',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'adif-5',
        time: '08:35',
        destination: 'MÁLAGA MARÍA ZAMBRANO',
        operator: 'ave',
        trainNumber: '03940 / 03990',
        platform: '5',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'adif-6',
        time: '08:45',
        destination: 'BILBAO ABANDO INDALECIO P',
        operator: 'alvia',
        trainNumber: '00438',
        platform: '1',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'adif-7',
        time: '08:55',
        destination: 'MADRID PUERTA DE ATOCHA A',
        operator: 'iryo',
        trainNumber: '06090',
        platform: '3',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'adif-8',
        time: '09:00',
        destination: 'MADRID PUERTA DE ATOCHA A',
        operator: 'ave',
        trainNumber: '03092',
        platform: '-',
        observation: '',
        blinkObservation: false,
      },
    ],
  };
}

const ADIF_PRESETS: AdifPreset[] = [
  {
    id: 'sants-foto',
    label: 'Barcelona Sants (foto)',
    config: createDefaultAdifConfig(),
  },
  {
    id: 'madrid-atocha',
    label: 'Madrid Atocha',
    config: {
      clockText: '11:20',
      useLiveClock: false,
      boardMode: 'departures',
      bilingualCatalan: false,
      blinkClockColon: false,
      rows: [
        {
          id: 'mad-1',
          time: '11:30',
          destination: 'SEVILLA SANTA JUSTA',
          operator: 'ave',
          trainNumber: '02112',
          platform: '4',
          observation: '- SALIDA INMEDIATA',
          blinkObservation: false,
        },
        {
          id: 'mad-2',
          time: '11:37',
          destination: 'BARCELONA SANTS',
          operator: 'iryo',
          trainNumber: '06110',
          platform: '2',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'mad-3',
          time: '11:45',
          destination: 'MÁLAGA MARÍA ZAMBRANO',
          operator: 'ave',
          trainNumber: '02114',
          platform: '7',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'mad-4',
          time: '12:00',
          destination: 'VALÈNCIA JOAQUÍN SOROLLA',
          operator: 'ouigo',
          trainNumber: '06512',
          platform: '11',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'mad-5',
          time: '12:10',
          destination: 'ALACANT / ALICANTE T',
          operator: 'avlo',
          trainNumber: '05116',
          platform: '9',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'mad-6',
          time: '12:25',
          destination: 'GRANADA / CÓRDOBA',
          operator: 'ave',
          trainNumber: '02118 / 02120',
          platform: '5',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'mad-7',
          time: '12:35',
          destination: 'PAMPLONA / LOGROÑO',
          operator: 'alvia',
          trainNumber: '00611',
          platform: '1',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'mad-8',
          time: '12:45',
          destination: 'ZARAGOZA DELICIAS',
          operator: 'ave',
          trainNumber: '03112',
          platform: '-',
          observation: '',
          blinkObservation: false,
        },
      ],
    },
  },
  {
    id: 'valencia-sorolla',
    label: 'València J. Sorolla',
    config: {
      clockText: '17:45',
      useLiveClock: false,
      boardMode: 'departures',
      bilingualCatalan: false,
      blinkClockColon: false,
      rows: [
        {
          id: 'val-1',
          time: '17:52',
          destination: 'MADRID CHAMARTÍN C.K.',
          operator: 'ave',
          trainNumber: '05781',
          platform: '3',
          observation: '- SALIDA INMEDIATA',
          blinkObservation: false,
        },
        {
          id: 'val-2',
          time: '18:05',
          destination: 'BARCELONA SANTS',
          operator: 'euromed',
          trainNumber: '01172',
          platform: '1',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'val-3',
          time: '18:15',
          destination: 'MADRID PUERTA DE ATOCHA',
          operator: 'ouigo',
          trainNumber: '06573',
          platform: '5',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'val-4',
          time: '18:22',
          destination: 'ALACANT / ALICANTE T',
          operator: 'euromed',
          trainNumber: '01175',
          platform: '2',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'val-5',
          time: '18:30',
          destination: 'CASTELLÓ DE LA PLANA',
          operator: 'avant',
          trainNumber: '34571',
          platform: '6',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'val-6',
          time: '18:40',
          destination: 'MADRID CHAMARTÍN C.K.',
          operator: 'iryo',
          trainNumber: '06371',
          platform: '4',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'val-7',
          time: '18:55',
          destination: 'SEVILLA SANTA JUSTA',
          operator: 'ave',
          trainNumber: '03970',
          platform: '1',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'val-8',
          time: '19:10',
          destination: 'CUENCA FERNANDO ZÓBEL',
          operator: 'avlo',
          trainNumber: '05785',
          platform: '-',
          observation: '',
          blinkObservation: false,
        },
      ],
    },
  },
];

interface AtochaPreset {
  id: string;
  label: string;
  config: Partial<AtochaCercaniasConfig>;
}

function createDefaultAtochaConfig(): AtochaCercaniasConfig {
  return {
    showLogo: true,
    trackLabel: 'Vía',
    trackNumber: '8',
    rightHeaderLine1: 'Próximo',
    rightHeaderLine2: 'tren',
    destinationText: 'MÓST.-EL SOTO',
    minutesText: '2',
    blinkMinutes: false,
    line1Text: 'PROXIMO TREN:',
    line2Text:
      'EMBAJADORES, LAGUNA, ALUCHE, MJF. PP, LAS ÁGUILAS, CUATRO VIENTOS, MÓSTOLES-EL SOTO',
    animateLine2: true,
    line2SpeedColsPerSec: 26,
  };
}

const ATOCHA_PRESETS: AtochaPreset[] = [
  {
    id: 'atocha-via-8',
    label: 'Atocha Vía 8 · C-5 (foto)',
    config: createDefaultAtochaConfig(),
  },
  {
    id: 'atocha-via-2',
    label: 'Atocha Vía 2 · C-4',
    config: {
      trackLabel: 'Vía',
      trackNumber: '2',
      destinationText: 'ALCOBENDAS-S.S.',
      minutesText: '4',
      blinkMinutes: false,
      line1Text: 'PROXIMO TREN:',
      line2Text:
        'SOL, NUEVOS MINISTERIOS, CHAMARTÍN, FUENCARRAL, CANTOBLANCO UNIVERSIDAD, ALCOBENDAS',
    },
  },
  {
    id: 'atocha-via-5',
    label: 'Atocha Vía 5 · C-2',
    config: {
      trackLabel: 'Vía',
      trackNumber: '5',
      destinationText: 'GUADALAJARA',
      minutesText: '1',
      blinkMinutes: false,
      line1Text: 'PROXIMO TREN:',
      line2Text:
        'RECOLETOS, NUEVOS MINISTERIOS, CHAMARTÍN, COSLADA, TORREJÓN DE ARDOZ, ALCALÁ, GUADALAJARA',
    },
  },
  {
    id: 'atocha-via-7',
    label: 'Atocha Vía 7 · C-3',
    config: {
      trackLabel: 'Vía',
      trackNumber: '7',
      destinationText: 'ARANJUEZ',
      minutesText: 'INM',
      blinkMinutes: true,
      line1Text: 'PROXIMO TREN:',
      line2Text:
        'VILLAVERDE BAJO, EL CASAR, GETAFE INDUSTRIAL, PINTO, VALDEMORO, CIEMPOZUELOS, ARANJUEZ',
    },
  },
];

interface AdifYellowPreset {
  id: string;
  label: string;
  config: AdifYellowBoardConfig;
}

function createDefaultAdifYellowConfig(): AdifYellowBoardConfig {
  return {
    clockText: '09.00',
    useLiveClock: false,
    blinkClockDot: false,
    boardMode: 'departures',
    rows: [
      {
        id: 'yel-1',
        time: '09.05',
        destination: 'BARCELONA SANTS',
        operator: 'euromed',
        platform: '9',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'yel-2',
        time: '09.20',
        destination: 'VALENCIA',
        operator: 'media-distancia',
        platform: '1',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'yel-3',
        time: '09.35',
        destination: 'ZARAGOZA',
        operator: 'intercity',
        platform: '2',
        observation: 'EST. 09.40',
        blinkObservation: false,
      },
      {
        id: 'yel-4',
        time: '09.40',
        destination: 'MADRID CHAMARTIN',
        operator: 'altaria',
        platform: '4',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'yel-5',
        time: '09.50',
        destination: 'BARCELONA SANTS',
        operator: 'talgo',
        platform: '2',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'yel-6',
        time: '10.00',
        destination: 'CARTAGENA',
        operator: 'regional',
        platform: '5',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'yel-7',
        time: '10.15',
        destination: 'CARTAGENA',
        operator: 'altaria',
        platform: '2',
        observation: '',
        blinkObservation: false,
      },
      {
        id: 'yel-8',
        time: '10.30',
        destination: 'LORCA SUTULLENA',
        operator: 'cercanias',
        platform: '1',
        observation: '',
        blinkObservation: false,
      },
    ],
  };
}

const ADIF_YELLOW_PRESETS: AdifYellowPreset[] = [
  {
    id: 'murcia-foto',
    label: 'Estación clásica (foto)',
    config: createDefaultAdifYellowConfig(),
  },
  {
    id: 'atocha-cercanias-vestibulo',
    label: 'Atocha Cercanías',
    config: {
      clockText: '14.12',
      useLiveClock: false,
      blinkClockDot: false,
      boardMode: 'departures',
      rows: [
        {
          id: 'ac-1',
          time: '14.15',
          destination: 'MÓSTOLES-EL SOTO',
          operator: 'cercanias',
          platform: '8',
          observation: 'INMEDIATA',
          blinkObservation: false,
        },
        {
          id: 'ac-2',
          time: '14.18',
          destination: 'ALCOBENDAS-S.S. REYES',
          operator: 'cercanias',
          platform: '2',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'ac-3',
          time: '14.21',
          destination: 'GUADALAJARA',
          operator: 'cercanias',
          platform: '5',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'ac-4',
          time: '14.25',
          destination: 'ARANJUEZ',
          operator: 'cercanias',
          platform: '7',
          observation: 'EST. 14.29',
          blinkObservation: false,
        },
        {
          id: 'ac-5',
          time: '14.30',
          destination: 'JAÉN',
          operator: 'media-distancia',
          platform: '4',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'ac-6',
          time: '14.35',
          destination: 'EL ESCORIAL',
          operator: 'cercanias',
          platform: '3',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'ac-7',
          time: '14.42',
          destination: 'PARLA',
          operator: 'cercanias',
          platform: '6',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'ac-8',
          time: '14.50',
          destination: 'ÁVILA',
          operator: 'regional',
          platform: '1',
          observation: '',
          blinkObservation: false,
        },
      ],
    },
  },
  {
    id: 'barcelona-sants-clasico',
    label: 'Barcelona Sants clásico',
    config: {
      clockText: '16.40',
      useLiveClock: false,
      blinkClockDot: false,
      boardMode: 'departures',
      rows: [
        {
          id: 'bs-1',
          time: '16.45',
          destination: 'PORTBOU',
          operator: 'media-distancia',
          platform: '4',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'bs-2',
          time: '16.52',
          destination: 'LLEIDA PIRINEUS',
          operator: 'regional-expres',
          platform: '6',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'bs-3',
          time: '17.00',
          destination: 'VALÈNCIA NORD',
          operator: 'euromed',
          platform: '2',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'bs-4',
          time: '17.08',
          destination: 'AEROPORT T2',
          operator: 'rodalies',
          platform: '9',
          observation: 'EST. 17.12',
          blinkObservation: false,
        },
        {
          id: 'bs-5',
          time: '17.15',
          destination: 'ZARAGOZA DELICIAS',
          operator: 'regional',
          platform: '5',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'bs-6',
          time: '17.25',
          destination: 'ALACANT TERMINAL',
          operator: 'talgo',
          platform: '1',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'bs-7',
          time: '17.34',
          destination: 'TARRAGONA',
          operator: 'regional-expres',
          platform: '7',
          observation: '',
          blinkObservation: false,
        },
        {
          id: 'bs-8',
          time: '17.45',
          destination: 'PAMPLONA',
          operator: 'alvia',
          platform: '3',
          observation: '',
          blinkObservation: false,
        },
      ],
    },
  },
];

interface AdifPlatformPreset {
  id: string;
  label: string;
  config: AdifPlatformConfig;
}

function createDefaultAdifPlatformConfig(): AdifPlatformConfig {
  return {
    timeText: '17:35',
    useLiveClock: false,
    blinkClockColon: false,
    trainText: 'CERCANIAS C1',
    destinationText: 'GANDIA',
    stopsText:
      'ALFAFAR-BENETUSSER, MASSANASSA, CATARROJA, SILLA, SOLLANA, EL ROMANI, CULLERA, TAVERNES DE LA VALLDIGNA, XERACO',
    scrollStops: true,
    stopsSpeedColsPerSec: 18,
    platformNumber: '4',
    bilingualValencian: true,
  };
}

const ADIF_PLATFORM_PRESETS: AdifPlatformPreset[] = [
  {
    id: 'c1-gandia-foto',
    label: 'C1 Gandia · Vía 4 (foto)',
    config: createDefaultAdifPlatformConfig(),
  },
  {
    id: 'c2-xativa',
    label: 'C2 Xàtiva · Vía 2',
    config: {
      timeText: '18:12',
      useLiveClock: false,
      blinkClockColon: false,
      trainText: 'CERCANIAS C2',
      destinationText: 'XATIVA',
      stopsText:
        "ALFAFAR-BENETUSSER, CATARROJA, SILLA, BENIFAIO-ALMUSSAFES, ALGEMESI, ALZIRA, CARCAIXENT, LA POBLA LLARGA, MANUEL-L'ENOVA",
      scrollStops: true,
      stopsSpeedColsPerSec: 18,
      platformNumber: '2',
      bilingualValencian: true,
    },
  },
  {
    id: 'md-valencia-nord',
    label: 'MD València Nord · Vía 6',
    config: {
      timeText: '19:05',
      useLiveClock: false,
      blinkClockColon: false,
      trainText: 'MEDIA DISTANCIA',
      destinationText: 'VALENCIA NORD',
      stopsText: 'CASTELLO, VILA-REAL, BURRIANA, NULES, SAGUNT, VALENCIA CABANYAL',
      scrollStops: true,
      stopsSpeedColsPerSec: 18,
      platformNumber: '6',
      bilingualValencian: true,
    },
  },
  {
    id: 'c3-utiel-es',
    label: 'C3 Utiel · Solo Español/EN',
    config: {
      timeText: '20:20',
      useLiveClock: false,
      blinkClockColon: false,
      trainText: 'CERCANIAS C3',
      destinationText: 'UTIEL',
      stopsText:
        'VALENCIA SANT ISIDRE, XIRIVELLA, ALDAIA, CHESTE, CHIVA, BUÑOL, REQUENA',
      scrollStops: true,
      stopsSpeedColsPerSec: 18,
      platformNumber: '1',
      bilingualValencian: false,
    },
  },
];

interface AdifStationSignPreset {
  id: string;
  label: string;
  config: AdifStationSignConfig;
}

function createDefaultAdifStationConfig(): AdifStationSignConfig {
  return {
    stationName: 'València-Estació del Nord',
    subtitleText: '',
    stripeSide: 'left',
    textAlign: 'center',
    panelTheme: 'dark',
  };
}

const ADIF_STATION_PRESETS: AdifStationSignPreset[] = [
  {
    id: 'valencia-nord-foto',
    label: 'València-Estació del Nord (foto)',
    config: createDefaultAdifStationConfig(),
  },
  {
    id: 'valencia-cabanyal',
    label: 'València-Cabanyal',
    config: {
      stationName: 'València-Cabanyal',
      subtitleText: '',
      stripeSide: 'left',
      textAlign: 'center',
      panelTheme: 'dark',
    },
  },
  {
    id: 'alfafar-benetusser',
    label: 'Alfafar-Benetússer',
    config: {
      stationName: 'Alfafar-Benetússer',
      subtitleText: '',
      stripeSide: 'left',
      textAlign: 'center',
      panelTheme: 'dark',
    },
  },
  {
    id: 'madrid-atocha',
    label: 'Madrid-Puerta de Atocha',
    config: {
      stationName: 'Madrid-Puerta de Atocha',
      subtitleText: '',
      stripeSide: 'left',
      textAlign: 'center',
      panelTheme: 'dark',
    },
  },
  {
    id: 'barcelona-sants',
    label: 'Barcelona-Sants',
    config: {
      stationName: 'Barcelona-Sants',
      subtitleText: '',
      stripeSide: 'left',
      textAlign: 'center',
      panelTheme: 'dark',
    },
  },
];

interface ValenciaPreset {
  id: string;
  label: string;
  config: MetrovalenciaConfig;
}

function createDefaultValenciaConfig(): MetrovalenciaConfig {
  return {
    clockText: '18:27',
    useLiveClock: false,
    blinkClockColon: true,
    headerLabel: 'Destinació',
    timePosition: 'left',
    rows: [
      {
        id: 'val-1',
        lineNumber: '3',
        destination: 'AEROPORT',
        timeText: '0 min',
        isArriving: true,
      },
      {
        id: 'val-2',
        lineNumber: '5',
        destination: 'MARÍTIM',
        timeText: '4 min',
        isArriving: false,
      },
    ],
    noticeText: 'Sense avisos nous de moment.',
    animateNotice: true,
    noticeSpeedColsPerSec: 36,
    footerText: 'Ferrocarrils de la Generalitat Valenciana',
    showFgvLogo: true,
  };
}

const VALENCIA_PRESETS: ValenciaPreset[] = [
  {
    id: 'xativa-l3-l5',
    label: 'Xàtiva · L3 / L5 (llegando)',
    config: createDefaultValenciaConfig(),
  },
  {
    id: 'colon-l9-l7',
    label: 'Colón · L9 / L7',
    config: {
      ...createDefaultValenciaConfig(),
      clockText: '12:14',
      rows: [
        {
          id: 'val-c1',
          lineNumber: '9',
          destination: 'RIBA-ROJA',
          timeText: '2 min',
          isArriving: false,
        },
        {
          id: 'val-c2',
          lineNumber: '7',
          destination: 'TORRENT AV.',
          timeText: '6 min',
          isArriving: false,
        },
      ],
    },
  },
  {
    id: 'angel-guimera-l1-l2',
    label: 'Àngel Guimerà · L1 / L2',
    config: {
      ...createDefaultValenciaConfig(),
      clockText: '09:42',
      rows: [
        {
          id: 'val-a1',
          lineNumber: '1',
          destination: 'BÉTERA',
          timeText: '0 min',
          isArriving: true,
        },
        {
          id: 'val-a2',
          lineNumber: '2',
          destination: 'LLÍRIA',
          timeText: '5 min',
          isArriving: false,
        },
      ],
      noticeText: 'Recorde validar el seu títol abans d’accedir a l’andana.',
      animateNotice: true,
    },
  },
  {
    id: 'valencia-foto-derecha',
    label: 'Diseño foto · tiempo derecha',
    config: {
      ...createDefaultValenciaConfig(),
      timePosition: 'right',
      rows: [
        {
          id: 'val-f1',
          lineNumber: '3',
          destination: 'RAFELBUNYOL',
          timeText: '1 min',
          isArriving: true,
        },
        {
          id: 'val-f2',
          lineNumber: '5',
          destination: 'AEROPORT',
          timeText: '7 min',
          isArriving: false,
        },
      ],
    },
  },
];

interface ValenciaCochePreset {
  id: string;
  label: string;
  config: MetrovalenciaCocheConfig;
}

function createDefaultValenciaCocheConfig(): MetrovalenciaCocheConfig {
  return {
    part: 'matricula',
    lineNumber: '3',
    destination: 'MACHADO',
    redSidesMode: 'photo',
    redSideCols: 11,
    centerIntensity: 'normal',
    animateScroll: false,
    scrollSpeedColsPerSec: 28,
  };
}

const VALENCIA_COCHE_PRESETS: ValenciaCochePreset[] = [
  {
    id: 'coche-3-machado',
    label: '3 MACHADO (foto)',
    config: createDefaultValenciaCocheConfig(),
  },
  {
    id: 'coche-5-aeroport',
    label: '5 AEROPORT',
    config: {
      ...createDefaultValenciaCocheConfig(),
      lineNumber: '5',
      destination: 'AEROPORT',
    },
  },
  {
    id: 'coche-1-betera',
    label: '1 BÉTERA',
    config: {
      ...createDefaultValenciaCocheConfig(),
      lineNumber: '1',
      destination: 'BÉTERA',
    },
  },
  {
    id: 'coche-7-maritim',
    label: '7 MARÍTIM',
    config: {
      ...createDefaultValenciaCocheConfig(),
      lineNumber: '7',
      destination: 'MARÍTIM',
    },
  },
  {
    id: 'coche-9-riba-roja',
    label: '9 RIBA-ROJA',
    config: {
      ...createDefaultValenciaCocheConfig(),
      lineNumber: '9',
      destination: 'RIBA-ROJA',
    },
  },
];

const DIRECTION_OPTIONS: {
  value: ArrowDirection;
  label: string;
  Icon: typeof ArrowDown;
}[] = [
  { value: 'down', label: 'Abajo', Icon: ArrowDown },
  { value: 'up', label: 'Arriba', Icon: ArrowUp },
  { value: 'left', label: 'Izquierda', Icon: ArrowLeft },
  { value: 'right', label: 'Derecha', Icon: ArrowRight },
];

function createUid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialSimpleItems(): SceneItem[] {
  return [
    {
      id: 'simple-1',
      kind: 'text',
      text: 'P. HORTA',
      useLiveClock: false,
      countdownSeconds: 5,
      align: 'center',
      offsetCols: 0,
      motion: 'static',
      speedColsPerSec: 14,
    },
  ];
}

function createDefaultScenes(): SequenceScene[] {
  return [
    {
      id: 'sc-1',
      durationSec: 3,
      arrowPlacement: 'none',
      blinkArrows: false,
      items: [
        {
          id: 'sc-1-a',
          kind: 'clock',
          text: '14:32',
          useLiveClock: true,
          align: 'left',
          offsetCols: 0,
          motion: 'static',
          speedColsPerSec: 14,
        },
        {
          id: 'sc-1-b',
          kind: 'text',
          text: 'TREN',
          align: 'right',
          offsetCols: 0,
          motion: 'static',
          speedColsPerSec: 14,
        },
      ],
    },
    {
      id: 'sc-2',
      durationSec: 3,
      arrowPlacement: 'none',
      blinkArrows: false,
      items: [
        {
          id: 'sc-2-a',
          kind: 'text',
          text: 'PROPER TREN DIRECCIÓ P. HORTA',
          align: 'center',
          offsetCols: 0,
          motion: 'scroll-rtl',
          speedColsPerSec: 14,
        },
      ],
    },
    {
      id: 'sc-3',
      durationSec: 3.5,
      arrowPlacement: 'both',
      blinkArrows: false,
      items: [
        {
          id: 'sc-3-a',
          kind: 'text',
          text: 'P. HORTA',
          align: 'center',
          offsetCols: 0,
          motion: 'static',
          speedColsPerSec: 14,
        },
      ],
    },
  ];
}

interface ItemRowEditorProps {
  item: SceneItem;
  index: number;
  canDelete: boolean;
  onChange: (patch: Partial<SceneItem>) => void;
  onDelete: () => void;
}

function ItemRowEditor({
  item,
  index,
  canDelete,
  onChange,
  onDelete,
}: ItemRowEditorProps) {
  const isMoving = item.motion !== 'static';
  const animPos = Boolean(item.animateToPos) && !isMoving;

  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        {/* Kind selector */}
        <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5 shrink-0">
          {(
            [
              { val: 'text', label: 'Texto' },
              { val: 'clock', label: 'Hora' },
            ] as { val: SceneItemKind; label: string }[]
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() =>
                onChange({
                  kind: opt.val,
                  useLiveClock: opt.val === 'clock',
                  text:
                    opt.val === 'clock'
                      ? '14:32'
                      : opt.val === 'countdown'
                      ? 'TREN'
                      : item.text || 'TEXTO',
                  countdownSeconds: item.countdownSeconds ?? 5,
                })
              }
              className={`min-h-[34px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                item.kind === opt.val
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Main value input */}
        <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
          {item.kind === 'clock' ? (
            <>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-700 select-none">
                <input
                  type="checkbox"
                  checked={Boolean(item.useLiveClock)}
                  onChange={(e) => onChange({ useLiveClock: e.target.checked })}
                  className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                />
                <span>Hora actual</span>
              </label>
              {!item.useLiveClock && (
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => onChange({ text: e.target.value })}
                  placeholder="14:32"
                  aria-label={`Hora del texto ${index + 1}`}
                  className="font-mono-tabular w-24 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                />
              )}
            </>
          ) : item.kind === 'countdown' ? (
            <>
              <input
                type="text"
                value={item.text}
                onChange={(e) => onChange({ text: e.target.value })}
                placeholder="Prefijo (ej: TREN)"
                aria-label={`Prefijo de cuenta atrás ${index + 1}`}
                className="w-28 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
              />
              <div className="flex items-center gap-1 text-xs text-neutral-600">
                <span>desde</span>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={item.countdownSeconds ?? 5}
                  onChange={(e) =>
                    onChange({
                      countdownSeconds: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  aria-label="Segundos iniciales"
                  className="font-mono-tabular w-16 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                />
                <span>s</span>
              </div>
            </>
          ) : (
            <input
              type="text"
              value={item.text}
              onChange={(e) => onChange({ text: e.target.value })}
              placeholder="Escribe el texto..."
              aria-label={`Texto ${index + 1}`}
              className="w-full min-w-[160px] rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
            />
          )}
        </div>

        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Quitar texto ${index + 1}`}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 shrink-0 self-end sm:self-center"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Position + Motion bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Horizontal Position: Left / Center / Right + Nudge Arrows */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-neutral-500">Posición:</span>
          <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
            {(
              [
                { val: 'left', label: 'Izq' },
                { val: 'center', label: 'Centro' },
                { val: 'right', label: 'Der' },
              ] as { val: LayerAlign; label: string }[]
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChange({ align: opt.val, offsetCols: 0 })}
                className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  item.align === opt.val
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChange({ offsetCols: item.offsetCols - 2 })}
              title="Mover más a la izquierda"
              aria-label="Mover más a la izquierda"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChange({ offsetCols: item.offsetCols + 2 })}
              title="Mover más a la derecha"
              aria-label="Mover más a la derecha"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {item.offsetCols !== 0 && (
              <button
                type="button"
                onClick={() => onChange({ offsetCols: 0 })}
                className="font-mono-tabular ml-0.5 cursor-pointer text-[11px] text-amber-700 hover:underline whitespace-nowrap"
              >
                {item.offsetCols > 0 ? `+${item.offsetCols}` : item.offsetCols}
              </button>
            )}
          </div>
        </div>

        {/* Animación hasta la posición */}
        <div className="flex w-full flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-pressed={animPos}
            onClick={() =>
              onChange({
                animateToPos: !item.animateToPos,
                animFrom: item.animFrom ?? 'origin',
                motion: 'static',
                speedColsPerSec: item.animateToPos ? item.speedColsPerSec : 30,
              })
            }
            className={`inline-flex min-h-[36px] cursor-pointer items-center whitespace-nowrap rounded-md border px-3 text-xs font-semibold transition-colors ${
              animPos
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            Animación hasta posición
          </button>
          {animPos && (
            <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
              {(
                [
                  { val: 'left', label: 'Sale de la izquierda' },
                  { val: 'origin', label: 'Desde su sitio' },
                  { val: 'right', label: 'Sale de la derecha' },
                ] as const
              ).map((o) => (
                <button
                  key={o.val}
                  type="button"
                  onClick={() => onChange({ animFrom: o.val })}
                  className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    (item.animFrom ?? 'origin') === o.val
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
          <span className="text-neutral-500">Posición:</span>
          <input
            type="range"
            min={-100}
            max={100}
            step={1}
            value={item.offsetCols}
            onChange={(e) => onChange({ offsetCols: Number(e.target.value) })}
            aria-label="Posición del texto"
            className="w-40 cursor-pointer accent-amber-600"
          />
          <span className="font-mono-tabular w-10 text-neutral-700">{item.offsetCols}</span>
        </div>

        {/* Motion toggle + Speed */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
            {(
              [
                { val: 'static', label: 'Fijo' },
                { val: 'scroll-rtl', label: 'Se mueve ←' },
              ] as { val: LayerMotion; label: string }[]
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChange({ motion: opt.val })}
                className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  (item.motion === 'static' ? 'static' : 'scroll-rtl') === opt.val
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {(isMoving || animPos) && (
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-500">Velocidad:</span>
              <input
                type="range"
                min={4}
                max={animPos ? 100 : 30}
                step={1}
                value={item.speedColsPerSec}
                onChange={(e) =>
                  onChange({ speedColsPerSec: Number(e.target.value) })
                }
                aria-label="Velocidad de desplazamiento"
                className="w-20 accent-amber-600 cursor-pointer"
              />
              <span className="font-mono-tabular w-10 text-neutral-700">
                {item.speedColsPerSec}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [system, setSystem] = useState<BoardSystem>('madrid');
  const [adifStyle, setAdifStyle] = useState<AdifStyle>('classic');
  const [madridStyle, setMadridStyle] = useState<MadridStyle>('station');
  const [valenciaStyle, setValenciaStyle] = useState<ValenciaStyle>('station');
  const [andenModelo, setAndenModelo] = useState<'hora' | 'minutos'>('hora');
  const [cercaniasView, setCercaniasView] = useState<'normal' | 'video'>('normal');
  const [mode, setMode] = useState<WorkspaceMode>('simple');

  // Tutorial guiado: guarda lo que el usuario tenía abierto para dejarlo igual al salir
  const [tutorialSignal, setTutorialSignal] = useState(0);
  const [verCreditos, setVerCreditos] = useState(false);
  const [inicio, setInicio] = useState(true);
  const inicioRef = useRef(true);
  inicioRef.current = inicio;
  const inicioAntesRef = useRef(true);
  const [temaOscuro, setTemaOscuro] = useState<boolean>(() => {
    try {
      const g = localStorage.getItem('metroled.tema');
      if (g === 'oscuro') return true;
      if (g === 'claro') return false;
    } catch { /* sin almacenamiento */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', temaOscuro);
    try {
      localStorage.setItem('metroled.tema', temaOscuro ? 'oscuro' : 'claro');
    } catch { /* sin almacenamiento */ }
  }, [temaOscuro]);
  type TutorialSnapshot = {
    system: BoardSystem;
    adifStyle: AdifStyle;
    madridStyle: MadridStyle;
    mode: WorkspaceMode;
    valenciaConfig: MetrovalenciaConfig;
    showHardwareOptions: boolean;
  };
  const tutorialSnapshotRef = useRef<TutorialSnapshot | null>(null);
  // Se rellena más abajo, cuando ya existen todos los estados
  const tutorialStateRef = useRef<TutorialSnapshot | null>(null);

  const restoreTutorialSnapshot = useCallback(() => {
    const snap = tutorialSnapshotRef.current;
    if (!snap) return;
    setSystem(snap.system);
    setAdifStyle(snap.adifStyle);
    setMadridStyle(snap.madridStyle);
    setMode(snap.mode);
    // Los ejemplos del tutorial escriben en el editor: se deja todo como estaba
    setValenciaConfig(snap.valenciaConfig);
    setShowHardwareOptions(snap.showHardwareOptions);
  }, []);

  const handleTutorialStart = useCallback(() => {
    tutorialSnapshotRef.current = tutorialStateRef.current ? { ...tutorialStateRef.current } : null;
    inicioAntesRef.current = inicioRef.current;
  }, []);

  const handleTutorialAction = useCallback(
    (accion: string) => {
      // Varias acciones separadas por ";" → "system:adif;adifStyle:modern"
      for (const parte of accion.split(';')) {
        const [clave, valor] = parte.trim().split(':');
        if (clave === 'restore') restoreTutorialSnapshot();
        else if (clave === 'inicio') setInicio(valor === 'si');
        else if (clave === 'system') {
          setSystem(valor as BoardSystem);
          setInicio(false);
        }
        else if (clave === 'adifStyle') setAdifStyle(valor as AdifStyle);
        else if (clave === 'madridStyle') setMadridStyle(valor as MadridStyle);
        else if (clave === 'mode') setMode(valor as WorkspaceMode);
        else if (clave === 'hardware') setShowHardwareOptions(valor === 'abrir');
      }
    },
    [restoreTutorialSnapshot]
  );

  const handleTutorialEnd = useCallback(() => {
    restoreTutorialSnapshot();
    setInicio(inicioAntesRef.current);
    tutorialSnapshotRef.current = null;
  }, [restoreTutorialSnapshot]);

  // Metrovalencia station indicator state
  const [valenciaConfig, setValenciaConfig] = useState<MetrovalenciaConfig>(
    createDefaultValenciaConfig
  );
  const [valenciaElapsedSec, setValenciaElapsedSec] = useState(0);
  const [valenciaPlaying, setValenciaPlaying] = useState(true);
  const [valenciaWithFrame, setValenciaWithFrame] = useState(true);
  // Coche: sin carcasa por defecto, como el Cartel sencillo
  const [valenciaCocheWithFrame, setValenciaCocheWithFrame] = useState(false);

  // Metrovalencia Coche (Matrícula) indicator state
  const [valenciaCocheConfig, setValenciaCocheConfig] =
    useState<MetrovalenciaCocheConfig>(createDefaultValenciaCocheConfig);
  const [valenciaCocheElapsedSec, setValenciaCocheElapsedSec] = useState(0);
  const [valenciaCochePlaying, setValenciaCochePlaying] = useState(true);

  // Atocha Cercanías platform indicator state
  const [atochaConfig, setAtochaConfig] = useState<AtochaCercaniasConfig>(
    createDefaultAtochaConfig
  );
  const [atochaElapsedSec, setAtochaElapsedSec] = useState(0);
  const [atochaPlaying, setAtochaPlaying] = useState(true);
  const [atochaWithFrame, setAtochaWithFrame] = useState(true);

  // Adif / Renfe station departure board state (modern + classic yellow)
  const [adifConfig, setAdifConfig] = useState<AdifBoardConfig>(
    createDefaultAdifConfig
  );
  const [adifElapsedSec, setAdifElapsedSec] = useState(0);
  const [adifPlaying, setAdifPlaying] = useState(true);
  const [adifWithFrame, setAdifWithFrame] = useState(true);

  const [adifYellowConfig, setAdifYellowConfig] = useState<AdifYellowBoardConfig>(
    createDefaultAdifYellowConfig
  );
  const [adifYellowElapsedSec, setAdifYellowElapsedSec] = useState(0);
  const [adifYellowPlaying, setAdifYellowPlaying] = useState(true);

  const [adifPlatformConfig, setAdifPlatformConfig] = useState<AdifPlatformConfig>(
    createDefaultAdifPlatformConfig
  );
  const [adifPlatformElapsedSec, setAdifPlatformElapsedSec] = useState(0);
  const [adifPlatformPlaying, setAdifPlatformPlaying] = useState(true);

  const [adifStationConfig, setAdifStationConfig] = useState<AdifStationSignConfig>(
    createDefaultAdifStationConfig
  );
  const [adifStationPresetId, setAdifStationPresetId] = useState<string | null>('valencia-nord-foto');

  // Renfe Media Distancia LCD mode state
  const [renfeConfig, setRenfeConfig] = useState<RenfeMdConfig>(
    createDefaultRenfeConfig
  );
  const [renfeElapsedSec, setRenfeElapsedSec] = useState(0);
  const [renfePlaying, setRenfePlaying] = useState(true);
  const [renfeWithFrame, setRenfeWithFrame] = useState(true);

  // Renfe Cercanías Civia interior train LCD mode state
  const [cercaniasConfig, setCercaniasConfig] =
    useState<RenfeCercaniasTrainConfig>(createDefaultCercaniasConfig);
  const [cercaniasElapsedSec, setCercaniasElapsedSec] = useState(0);
  const [cercaniasPlaying, setCercaniasPlaying] = useState(true);

  // Renfe Cercanías station signage state
  const [renfeSignConfig, setRenfeSignConfig] =
    useState<RenfeStationSignConfig>(createDefaultRenfeSignConfig);
  const [boardPresetIds, setBoardPresetIds] = useState<Record<string, string>>({});
  const [renfeSignPresetId, setRenfeSignPresetId] = useState<string | null>(null);

  // Metro Madrid LCD + Station LED modes state
  const [madridConfig, setMadridConfig] = useState<MetroMadridConfig>(
    createDefaultMadridConfig
  );
  const [madridElapsedSec, setMadridElapsedSec] = useState(0);
  const [madridPlaying, setMadridPlaying] = useState(true);
  const [madridWithFrame, setMadridWithFrame] = useState(true);

  const [madridStationConfig, setMadridStationConfig] =
    useState<MetroMadridStationConfig>(createDefaultMadridStationConfig);
  const [madridStationElapsedSec, setMadridStationElapsedSec] = useState(0);
  const [madridStationPlaying, setMadridStationPlaying] = useState(true);

  // Simple mode state (supports 1 or multiple simultaneous texts!)
  const [simpleItems, setSimpleItems] = useState<SceneItem[]>(createInitialSimpleItems);
  const [simplePlaying, setSimplePlaying] = useState(true);
  const [simpleElapsedSec, setSimpleElapsedSec] = useState(0);
  const [simpleStaticDurationSec, setSimpleStaticDurationSec] = useState(3.5);

  // Video by scenes mode state
  const [scenes, setScenes] = useState<SequenceScene[]>(createDefaultScenes);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoElapsedSec, setVideoElapsedSec] = useState(0);

  // Batch ZIP mode state
  const [batchItems, setBatchItems] = useState<BatchRow[]>(INITIAL_BATCH_ITEMS);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('b-1');
  const [bulkDraft, setBulkDraft] = useState('');

  // Shared hardware settings
  const [uppercase, setUppercase] = useState(true);
  const [arrowsEnabled, setArrowsEnabled] = useState(true);
  const [arrowSide, setArrowSide] = useState<Exclude<ArrowPlacement, 'none'>>('both');
  const [arrowDirection, setArrowDirection] = useState<ArrowDirection>('down');
  const [blinkArrows, setBlinkArrows] = useState(false);

  const [themeId, setThemeId] = useState<LedColorTheme['id']>('amber');
  const [widthPreset, setWidthPreset] = useState<WidthPreset>('auto');
  const [withHousing, setWithHousing] = useState(false);
  const [darkStage, setDarkStage] = useState(false);
  const [showHardwareOptions, setShowHardwareOptions] = useState(false);
  tutorialStateRef.current = {
    system,
    adifStyle,
    madridStyle,
    mode,
    valenciaConfig,
    showHardwareOptions,
  };
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoLoops, setVideoLoops] = useState<1 | 2>(1);

  // Export & Video preview status
  const [blinkOff, setBlinkOff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [mp4Progress, setMp4Progress] = useState<number | null>(null);
  const [previewVideo, setPreviewVideo] = useState<PreviewVideoState | null>(null);
  const [zipProgress, setZipProgress] = useState<{ done: number; total: number } | null>(
    null
  );

  const theme = LED_COLOR_THEMES[themeId];
  const globalArrowPlacement: ArrowPlacement = arrowsEnabled ? arrowSide : 'none';
  const minColumns = widthPreset === 'auto' ? 97 : Number(widthPreset);
  const autoExpand = widthPreset === 'auto';

  const activeBatchItem =
    batchItems.find((item) => item.id === selectedBatchId) ?? batchItems[0];

  // Check if Simple mode has any dynamic item (scrolling, clock, countdown)
  const simpleHasDynamicItem = useMemo(
    () =>
      simpleItems.some(
        (it) =>
          it.motion !== 'static' || it.kind === 'clock' || it.kind === 'countdown'
      ),
    [simpleItems]
  );

  // Simple mode total columns & cycle duration
  const simpleCols = useMemo(() => {
    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, 0),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: it.motion,
      speedColsPerSec: it.speedColsPerSec,
      animateToPos: it.animateToPos,
      animFrom: it.animFrom,
    }));
    return composeLedLayersMatrix({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
    }).columns;
  }, [simpleItems, uppercase, globalArrowPlacement, arrowDirection, minColumns, autoExpand]);

  const simpleCycleDurationSec = useMemo(() => {
    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, 0),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: it.motion,
      speedColsPerSec: it.speedColsPerSec,
      animateToPos: it.animateToPos,
      animFrom: it.animFrom,
    }));
    const scrollDur = getLayersScrollDurationSec({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      totalCols: simpleCols,
    });
    return scrollDur > 0 ? scrollDur : simpleStaticDurationSec;
  }, [simpleItems, uppercase, globalArrowPlacement, simpleCols, simpleStaticDurationSec]);

  // Video scenes mode columns & timeline
  const videoCols = useMemo(() => {
    return scenes.reduce((maxCols, scene) => {
      if (scene.isPause) return maxCols;
      for (const item of scene.items) {
        if (item.motion !== 'static') continue;
        const resolved = resolveSceneItemText(item, 0);
        const dims = getMatrixDimensions({
          text: resolved,
          uppercase,
          arrowPlacement: scene.arrowPlacement,
          minColumns,
          autoExpand,
        });
        maxCols = Math.max(maxCols, dims.totalCols);
      }
      return maxCols;
    }, minColumns);
  }, [scenes, uppercase, minColumns, autoExpand]);

  const videoTimeline = useMemo(() => {
    return buildSequenceTimeline({
      scenes,
      uppercase,
      totalCols: videoCols,
    });
  }, [scenes, uppercase, videoCols]);

  const atochaCycleDurationSec = useMemo(
    () => getAtochaCycleDurationSec(atochaConfig),
    [atochaConfig]
  );

  const atochaIsDynamic =
    atochaConfig.blinkMinutes ||
    (atochaConfig.animateLine2 && atochaConfig.line2Text.trim().length > 0);

  // Live playback timer for Atocha Cercanías mode
  useEffect(() => {
    if (system !== 'atocha' || !atochaPlaying || !atochaIsDynamic) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setAtochaElapsedSec((prev) => (prev + dt) % Math.max(1, atochaCycleDurationSec));
    }, 33);
    return () => window.clearInterval(timer);
  }, [system, atochaPlaying, atochaIsDynamic, atochaCycleDurationSec]);

  const adifCycleDurationSec = useMemo(
    () => getAdifCycleDurationSec(adifConfig),
    [adifConfig]
  );

  const adifIsDynamic =
    adifConfig.blinkClockColon ||
    adifConfig.rows.some((r) => r.blinkObservation && r.observation.trim().length > 0);

  // Live playback timer for Adif Alta Velocidad mode
  useEffect(() => {
    if (
      system !== 'adif' ||
      adifStyle !== 'modern' ||
      !adifPlaying ||
      !adifIsDynamic
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setAdifElapsedSec((prev) => (prev + dt) % Math.max(1, adifCycleDurationSec));
    }, 33);
    return () => window.clearInterval(timer);
  }, [system, adifStyle, adifPlaying, adifIsDynamic, adifCycleDurationSec]);

  const adifYellowCycleDurationSec = useMemo(
    () => getAdifYellowCycleDurationSec(adifYellowConfig),
    [adifYellowConfig]
  );

  const adifYellowIsDynamic =
    adifYellowConfig.blinkClockDot ||
    adifYellowConfig.rows.some(
      (r) => r.blinkObservation && r.observation.trim().length > 0
    );

  // Live playback timer for Classic Yellow Adif mode
  useEffect(() => {
    if (
      system !== 'adif' ||
      adifStyle !== 'classic' ||
      !adifYellowPlaying ||
      !adifYellowIsDynamic
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setAdifYellowElapsedSec(
        (prev) => (prev + dt) % Math.max(1, adifYellowCycleDurationSec)
      );
    }, 33);
    return () => window.clearInterval(timer);
  }, [
    system,
    adifStyle,
    adifYellowPlaying,
    adifYellowIsDynamic,
    adifYellowCycleDurationSec,
  ]);

  const adifPlatformCycleDurationSec = useMemo(
    () => getAdifPlatformCycleDurationSec(adifPlatformConfig),
    [adifPlatformConfig]
  );

  const adifPlatformIsDynamic =
    adifPlatformConfig.blinkClockColon ||
    (adifPlatformConfig.scrollStops &&
      adifPlatformConfig.stopsText.trim().length > 0);

  // Live playback timer for Adif Platform LED mode
  useEffect(() => {
    if (
      system !== 'adif' ||
      adifStyle !== 'platform' ||
      !adifPlatformPlaying ||
      !adifPlatformIsDynamic
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setAdifPlatformElapsedSec(
        (prev) => (prev + dt) % Math.max(1, adifPlatformCycleDurationSec)
      );
    }, 33);
    return () => window.clearInterval(timer);
  }, [
    system,
    adifStyle,
    adifPlatformPlaying,
    adifPlatformIsDynamic,
    adifPlatformCycleDurationSec,
  ]);

  const renfeCycleDurationSec = useMemo(
    () => getRenfeCycleDurationSec(renfeConfig),
    [renfeConfig]
  );

  const renfeIsDynamic =
    renfeConfig.screenMode === 'cycle' ||
    renfeConfig.blinkClockColon ||
    (renfeConfig.animateTicker && renfeConfig.tickerText.trim().length > 0);

  // Live playback timer for Renfe Media Distancia mode
  useEffect(() => {
    if (system !== 'renfe' || !renfePlaying || !renfeIsDynamic) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setRenfeElapsedSec((prev) => (prev + dt) % Math.max(1, renfeCycleDurationSec));
    }, 33);
    return () => window.clearInterval(timer);
  }, [system, renfePlaying, renfeIsDynamic, renfeCycleDurationSec]);

  const cercaniasCycleDurationSec = useMemo(
    () => getRenfeCercaniasCycleDurationSec(cercaniasConfig),
    [cercaniasConfig]
  );

  const cercaniasTotalStopPages = useMemo(
    () =>
      Math.max(
        1,
        Math.ceil(
          cercaniasConfig.stops.map((s) => s.trim()).filter(Boolean).length / 4
        )
      ),
    [cercaniasConfig.stops]
  );

  const cercaniasIsDynamic =
    cercaniasConfig.bannerMode === 'cycle' ||
    cercaniasConfig.bilingualMode === 'alternate' ||
    cercaniasConfig.bilingualMode === 'trilingual' ||
    (cercaniasConfig.bannerMode === 'next-stop' &&
      cercaniasConfig.nextStopLang === 'cycle') ||
    cercaniasConfig.rightCornerMode === 'alternate' ||
    cercaniasConfig.blinkClockColon ||
    cercaniasConfig.useLiveClock ||
    (cercaniasConfig.autoPaginateStops && cercaniasTotalStopPages > 1);

  useEffect(() => {
    if (system !== 'cercanias' || !cercaniasPlaying || !cercaniasIsDynamic) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setCercaniasElapsedSec(
        (prev) => (prev + dt) % Math.max(1, cercaniasCycleDurationSec)
      );
    }, 50);
    return () => window.clearInterval(timer);
  }, [system, cercaniasPlaying, cercaniasIsDynamic, cercaniasCycleDurationSec]);

  const madridCycleDurationSec = useMemo(() => {
    if (!madridConfig.animateTicker) return 5;
    const travelPx = getMadridTickerTotalTravel(madridConfig.bottomTickerText, 800);
    return Math.max(2, travelPx / Math.max(40, madridConfig.tickerSpeedPxPerSec || 120));
  }, [
    madridConfig.animateTicker,
    madridConfig.bottomTickerText,
    madridConfig.tickerSpeedPxPerSec,
  ]);

  // Live playback timer for Metro Madrid LCD mode
  useEffect(() => {
    if (
      system !== 'madrid' ||
      madridStyle !== 'lcd' ||
      !madridPlaying ||
      (!madridConfig.animateTicker && !madridConfig.animateArrow)
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setMadridElapsedSec((prev) => (prev + dt) % Math.max(0.5, madridCycleDurationSec));
    }, 33);
    return () => window.clearInterval(timer);
  }, [
    system,
    madridStyle,
    madridPlaying,
    madridConfig.animateTicker,
    madridConfig.animateArrow,
    madridCycleDurationSec,
  ]);

  const madridStationCycleDurationSec = useMemo(
    () => getMadridStationCycleDurationSec(madridStationConfig),
    [madridStationConfig]
  );

  const madridStationIsDynamic =
    madridStationConfig.viewMode === 'cycle' ||
    (madridStationConfig.viewMode === 'arriving' &&
      madridStationConfig.animateArrivingNotice &&
      madridStationConfig.arrivingBottomNotice.trim().length > 0) ||
    (madridStationConfig.viewMode === 'countdown' &&
      madridStationConfig.blinkCountdownMinutes);

  // Live playback timer for Metro Madrid Station LED mode
  useEffect(() => {
    if (
      system !== 'madrid' ||
      madridStyle !== 'station' ||
      !madridStationPlaying ||
      !madridStationIsDynamic
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setMadridStationElapsedSec(
        (prev) => (prev + dt) % Math.max(0.5, madridStationCycleDurationSec)
      );
    }, 33);
    return () => window.clearInterval(timer);
  }, [
    system,
    madridStyle,
    madridStationPlaying,
    madridStationIsDynamic,
    madridStationCycleDurationSec,
  ]);

  const isCocheVideo = system === 'valencia' && valenciaStyle === 'coche-video';
  const isCercaniasVideo = system === 'cercanias' && cercaniasView === 'video';
  const isCartel = system === 'valencia' && valenciaStyle === 'cartel';
  const isAnden = system === 'valencia' && valenciaStyle === 'anden';
  const isValenciaCoche =
    (system === 'valencia' && valenciaStyle === 'coche') ||
    (system === 'led' && mode === 'coche');

  const valenciaCycleDurationSec = useMemo(
    () => getMetrovalenciaCycleDurationSec(valenciaConfig),
    [valenciaConfig]
  );

  const valenciaIsDynamic =
    valenciaConfig.blinkClockColon ||
    valenciaConfig.useLiveClock ||
    valenciaConfig.animateNotice ||
    valenciaConfig.rows.some((r) => r.isArriving);

  // Live playback timer for Metrovalencia station mode
  useEffect(() => {
    if (
      system !== 'valencia' ||
      valenciaStyle !== 'station' ||
      !valenciaPlaying ||
      !valenciaIsDynamic
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setValenciaElapsedSec(
        (prev) => (prev + dt) % Math.max(1, valenciaCycleDurationSec)
      );
    }, 33);
    return () => window.clearInterval(timer);
  }, [system, valenciaStyle, valenciaPlaying, valenciaIsDynamic, valenciaCycleDurationSec]);

  const valenciaCocheCycleDurationSec = useMemo(
    () => getMetrovalenciaCocheCycleDurationSec(valenciaCocheConfig),
    [valenciaCocheConfig]
  );

  const valenciaCocheIsDynamic = valenciaCocheConfig.animateScroll;

  // Live playback timer for Metrovalencia Coche (Matrícula) mode
  useEffect(() => {
    if (!isValenciaCoche || !valenciaCochePlaying || !valenciaCocheIsDynamic) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setValenciaCocheElapsedSec(
        (prev) => (prev + dt) % Math.max(1, valenciaCocheCycleDurationSec)
      );
    }, 33);
    return () => window.clearInterval(timer);
  }, [
    isValenciaCoche,
    valenciaCochePlaying,
    valenciaCocheIsDynamic,
    valenciaCocheCycleDurationSec,
  ]);

  // Live playback timer for Simple mode when dynamic
  useEffect(() => {
    if (system !== 'led' || mode !== 'simple' || !simpleHasDynamicItem || !simplePlaying) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setSimpleElapsedSec((prev) => (prev + dt) % Math.max(0.5, simpleCycleDurationSec));
    }, 33);
    return () => window.clearInterval(timer);
  }, [system, mode, simpleHasDynamicItem, simplePlaying, simpleCycleDurationSec]);

  // Live playback timer for Video Scenes mode
  useEffect(() => {
    if (
      system !== 'led' ||
      mode !== 'video' ||
      !videoPlaying ||
      videoTimeline.totalDurationSec <= 0
    ) {
      return;
    }
    let lastNow = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      setVideoElapsedSec((prev) => {
        const total = videoTimeline.totalDurationSec;
        return total > 0 ? (prev + dt) % total : 0;
      });
    }, 33);
    return () => window.clearInterval(timer);
  }, [system, mode, videoPlaying, videoTimeline.totalDurationSec]);

  // Arrow blink timer for Simple/Batch modes
  useEffect(() => {
    const activeArrows =
      mode === 'simple'
        ? globalArrowPlacement
        : activeBatchItem?.arrowOverride === 'both'
        ? 'both'
        : activeBatchItem?.arrowOverride === 'none'
        ? 'none'
        : globalArrowPlacement;

    if (system !== 'led' || mode === 'video' || !blinkArrows || activeArrows === 'none') {
      setBlinkOff(false);
      return;
    }
    const timer = window.setInterval(() => {
      setBlinkOff((prev) => !prev);
    }, 500);
    return () => window.clearInterval(timer);
  }, [system, mode, blinkArrows, globalArrowPlacement, activeBatchItem]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  useEffect(() => {
    return () => {
      if (previewVideo?.url) {
        URL.revokeObjectURL(previewVideo.url);
      }
    };
  }, [previewVideo]);

  const videoEval = useMemo(() => {
    return evaluateSequenceAtTime(
      videoTimeline.segments,
      videoTimeline.totalDurationSec,
      videoElapsedSec
    );
  }, [videoTimeline, videoElapsedSec]);

  const built = useMemo(() => {
    if (mode === 'video') {
      const seg = videoEval.segment;
      if (!seg) {
        return buildLedMatrix({
          text: '',
          uppercase,
          arrowPlacement: 'none',
          arrowDirection,
          minColumns: videoCols,
          autoExpand: false,
        });
      }
      const layers = sceneToRenderLayers(seg.scene, videoEval.localElapsedSec).map((l) => ({
        ...l,
        settled: !videoPlaying && Boolean(l.animateToPos),
      }));
      return composeLedLayersMatrix({
        layers,
        uppercase,
        arrowPlacement: seg.scene.isPause ? 'none' : seg.scene.arrowPlacement,
        arrowDirection,
        minColumns: videoCols,
        autoExpand: false,
        elapsedSec: videoEval.localElapsedSec,
        blinkArrowsOff: videoEval.blinkOff,
      });
    }

    if (mode === 'batch') {
      const batchText = activeBatchItem?.text ?? '';
      const batchArrows: ArrowPlacement =
        activeBatchItem?.arrowOverride === 'both'
          ? 'both'
          : activeBatchItem?.arrowOverride === 'none'
          ? 'none'
          : globalArrowPlacement;
      return buildLedMatrix({
        text: batchText,
        uppercase,
        arrowPlacement: batchArrows,
        arrowDirection,
        minColumns,
        autoExpand,
        blinkArrowsOff: blinkOff,
      });
    }

    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, simpleElapsedSec),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: it.motion,
      speedColsPerSec: it.speedColsPerSec,
      animateToPos: it.animateToPos,
      animFrom: it.animFrom,
    }));

    return composeLedLayersMatrix({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
      elapsedSec: simpleElapsedSec,
      blinkArrowsOff: blinkOff,
    });
  }, [
    mode,
    videoEval,
    videoPlaying,
    videoCols,
    activeBatchItem,
    globalArrowPlacement,
    simpleItems,
    simpleElapsedSec,
    uppercase,
    arrowDirection,
    minColumns,
    autoExpand,
    blinkOff,
  ]);

  const staticPngMatrix = useMemo(() => {
    if (mode === 'video') {
      const seg = videoEval.segment;
      const layers = seg ? sceneToRenderLayers(seg.scene, 0) : [];
      return composeLedLayersMatrix({
        layers: layers.map((l) => ({ ...l, motion: 'static' })),
        uppercase,
        arrowPlacement: seg && !seg.scene.isPause ? seg.scene.arrowPlacement : 'none',
        arrowDirection,
        minColumns: videoCols,
        autoExpand: false,
      });
    }
    if (mode === 'batch') {
      const batchArrows: ArrowPlacement =
        activeBatchItem?.arrowOverride === 'both'
          ? 'both'
          : activeBatchItem?.arrowOverride === 'none'
          ? 'none'
          : globalArrowPlacement;
      return buildLedMatrix({
        text: activeBatchItem?.text ?? '',
        uppercase,
        arrowPlacement: batchArrows,
        arrowDirection,
        minColumns,
        autoExpand,
      });
    }
    const layers = simpleItems.map((it) => ({
      text: resolveSceneItemText(it, 0),
      align: it.align,
      offsetCols: it.offsetCols,
      motion: 'static' as const,
      speedColsPerSec: it.speedColsPerSec,
      animateToPos: it.animateToPos,
      animFrom: it.animFrom,
    }));
    return composeLedLayersMatrix({
      layers,
      uppercase,
      arrowPlacement: globalArrowPlacement,
      arrowDirection,
      minColumns,
      autoExpand,
    });
  }, [
    mode,
    videoEval,
    videoCols,
    activeBatchItem,
    globalArrowPlacement,
    simpleItems,
    uppercase,
    arrowDirection,
    minColumns,
    autoExpand,
  ]);

  const validBatchCount = batchItems.filter((item) => item.text.trim().length > 0).length;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const makeSlug = (val: string) =>
    (val.trim() || 'indicador')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'indicador';

  const currentTitleSlug =
    mode === 'video'
      ? 'secuencia'
      : mode === 'batch'
      ? makeSlug(activeBatchItem?.text || 'indicador')
      : makeSlug(simpleItems.map((i) => i.text).join('-'));

  const handleDownloadPng = async () => {
    setActionError(null);
    if (isValenciaCoche) {
      const blob = await exportMetrovalenciaCocheToPngBlob(
        valenciaCocheConfig,
        valenciaCocheElapsedSec
      );
      if (!blob) return;
      const slug = makeSlug(
        `${valenciaCocheConfig.lineNumber}-${valenciaCocheConfig.destination || 'matricula'}`
      );
      triggerDownload(blob, `metrovalencia-coche-${slug}.png`);
      return;
    }
    if (system === 'valencia') {
      const blob = await exportMetrovalenciaToPngBlob(
        valenciaConfig,
        valenciaElapsedSec
      );
      if (!blob) return;
      const slug = makeSlug(valenciaConfig.rows[0]?.destination || 'metrovalencia');
      triggerDownload(blob, `metrovalencia-${slug}.png`);
      return;
    }
    if (system === 'atocha') {
      const blob = await exportAtochaCercaniasToPngBlob(
        atochaConfig,
        atochaElapsedSec
      );
      if (!blob) return;
      const slug = makeSlug(atochaConfig.destinationText || 'atocha');
      triggerDownload(blob, `atocha-cercanias-${slug}.png`);
      return;
    }
    if (system === 'adif') {
      if (adifStyle === 'classic') {
        const blob = await exportAdifYellowBoardToPngBlob(
          adifYellowConfig,
          adifYellowElapsedSec
        );
        if (!blob) return;
        const slug = makeSlug(
          adifYellowConfig.boardMode === 'arrivals' ? 'llegadas' : 'salidas'
        );
        triggerDownload(blob, `adif-clasico-${slug}.png`);
        return;
      }
      if (adifStyle === 'platform') {
        const blob = await exportAdifPlatformToPngBlob(
          adifPlatformConfig,
          adifPlatformElapsedSec,
          adifWithFrame
        );
        if (!blob) return;
        const slug = makeSlug(adifPlatformConfig.destinationText || 'anden');
        triggerDownload(blob, `adif-anden-${slug}.png`);
        return;
      }
      if (adifStyle === 'station') {
        const blob = await exportAdifStationSignToPngBlob(
          adifStationConfig,
          adifWithFrame
        );
        if (!blob) return;
        const slug = makeSlug(adifStationConfig.stationName || 'estacion');
        triggerDownload(blob, `adif-estacion-${slug}.png`);
        return;
      }
      const blob = await exportAdifBoardToPngBlob(adifConfig, adifElapsedSec);
      if (!blob) return;
      const slug = makeSlug(adifConfig.boardMode === 'arrivals' ? 'llegadas' : 'salidas');
      triggerDownload(blob, `adif-alta-velocidad-${slug}.png`);
      return;
    }
    if (system === 'renfe') {
      const blob = await exportRenfeMdToPngBlob(renfeConfig, renfeElapsedSec);
      if (!blob) return;
      const slug = makeSlug(renfeConfig.stationName || renfeConfig.destinationText);
      triggerDownload(blob, `renfe-md-${slug}.png`);
      return;
    }
    if (system === 'cercanias') {
      const blob = await exportRenfeCercaniasToPngBlob(
        cercaniasConfig,
        cercaniasElapsedSec,
        renfeWithFrame
      );
      if (!blob) return;
      const slug = makeSlug(
        `${cercaniasConfig.lineCode}-${cercaniasConfig.destination || 'cercanias'}`
      );
      triggerDownload(blob, `renfe-cercanias-${slug}.png`);
      return;
    }
    if (system === 'renfe-cartel') {
      const blob = await exportRenfeStationSignToPngBlob(
        renfeSignConfig,
        renfeWithFrame
      );
      if (!blob) return;
      const slug = makeSlug(
        renfeSignConfig.signKind === 'station'
          ? renfeSignConfig.stationName
          : renfeSignConfig.signKind === 'split'
          ? `${renfeSignConfig.splitStationName}-${renfeSignConfig.splitDestination}`
          : renfeSignConfig.signKind === 'badges'
          ? renfeSignConfig.badgesDestination
          : renfeSignConfig.signKind === 'wayfinding'
          ? renfeSignConfig.wayfindingPrimary
          : renfeSignConfig.lines[0]?.destination || 'cartel'
      );
      triggerDownload(blob, `renfe-cartel-${slug}.png`);
      return;
    }
    if (system === 'madrid') {
      if (madridStyle === 'station') {
        const blob = await exportMetroMadridStationToPngBlob(
          madridStationConfig,
          madridStationElapsedSec
        );
        if (!blob) return;
        const slug = makeSlug(madridStationConfig.destinationLine || 'estacion');
        triggerDownload(blob, `metro-madrid-estacion-${slug}.png`);
        return;
      }
      const blob = await exportMetroMadridToPngBlob(madridConfig, madridElapsedSec);
      if (!blob) return;
      const slug = makeSlug(
        madridConfig.activeStop === 'top'
          ? madridConfig.topStation
          : madridConfig.activeStop === 'bottom'
          ? madridConfig.bottomStation
          : madridConfig.middleStation
      );
      triggerDownload(blob, `metro-madrid-${slug}.png`);
      return;
    }
    const blob = await exportMatrixToPngBlob(staticPngMatrix.grid, theme, true);
    if (!blob) return;
    triggerDownload(blob, `metro-${currentTitleSlug}.png`);
  };

  const handleCopyPng = async () => {
    setActionError(null);
    try {
      const blob = isValenciaCoche
        ? await exportMetrovalenciaCocheToPngBlob(
            valenciaCocheConfig,
            valenciaCocheElapsedSec
          )
        : system === 'valencia'
        ? await exportMetrovalenciaToPngBlob(valenciaConfig, valenciaElapsedSec)
        : system === 'atocha'
        ? await exportAtochaCercaniasToPngBlob(atochaConfig, atochaElapsedSec)
        : system === 'adif'
        ? adifStyle === 'classic'
          ? await exportAdifYellowBoardToPngBlob(
              adifYellowConfig,
              adifYellowElapsedSec
            )
          : adifStyle === 'platform'
          ? await exportAdifPlatformToPngBlob(
              adifPlatformConfig,
              adifPlatformElapsedSec,
              adifWithFrame
            )
          : adifStyle === 'station'
          ? await exportAdifStationSignToPngBlob(
              adifStationConfig,
              adifWithFrame
            )
          : await exportAdifBoardToPngBlob(adifConfig, adifElapsedSec)
        : system === 'renfe'
        ? await exportRenfeMdToPngBlob(renfeConfig, renfeElapsedSec)
        : system === 'cercanias'
        ? await exportRenfeCercaniasToPngBlob(
            cercaniasConfig,
            cercaniasElapsedSec,
            renfeWithFrame
          )
        : system === 'renfe-cartel'
        ? await exportRenfeStationSignToPngBlob(renfeSignConfig, renfeWithFrame)
        : system === 'madrid'
        ? madridStyle === 'station'
          ? await exportMetroMadridStationToPngBlob(
              madridStationConfig,
              madridStationElapsedSec
            )
          : await exportMetroMadridToPngBlob(madridConfig, madridElapsedSec)
        : await exportMatrixToPngBlob(staticPngMatrix.grid, theme, true);
      if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
        setActionError('Tu navegador no permite copiar imágenes. Usa Descargar PNG.');
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError('No se pudo copiar al portapapeles. Usa Descargar PNG.');
    }
  };

  const generateCurrentVideo = async (): Promise<PreviewVideoState> => {
    if (isValenciaCoche) {
      const result = await exportMetrovalenciaCocheToMp4({
        config: valenciaCocheConfig,
        loops: videoLoops,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(
        `${valenciaCocheConfig.lineNumber}-${valenciaCocheConfig.destination || 'matricula'}`
      );
      return {
        url,
        blob: result.blob,
        filename: `metrovalencia-coche-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (system === 'valencia') {
      const result = await exportMetrovalenciaToMp4({
        config: valenciaConfig,
        loops: videoLoops,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(valenciaConfig.rows[0]?.destination || 'metrovalencia');
      return {
        url,
        blob: result.blob,
        filename: `metrovalencia-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (system === 'atocha') {
      const result = await exportAtochaCercaniasToMp4({
        config: atochaConfig,
        loops: videoLoops,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(atochaConfig.destinationText || 'atocha');
      return {
        url,
        blob: result.blob,
        filename: `atocha-cercanias-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (system === 'adif') {
      if (adifStyle === 'classic') {
        const result = await exportAdifYellowBoardToMp4({
          config: adifYellowConfig,
          loops: videoLoops,
          fps: 30,
          onProgress: (pct) => setMp4Progress(pct),
        });
        const url = URL.createObjectURL(result.blob);
        const slug = makeSlug(
          adifYellowConfig.boardMode === 'arrivals' ? 'llegadas' : 'salidas'
        );
        return {
          url,
          blob: result.blob,
          filename: `adif-clasico-${slug}.${result.extension}`,
          extension: result.extension,
          durationSec: result.durationSec,
        };
      }
      if (adifStyle === 'platform') {
        const result = await exportAdifPlatformToMp4({
          config: adifPlatformConfig,
          withFrame: adifWithFrame,
          fps: 30,
          onProgress: (pct) => setMp4Progress(pct),
        });
        const url = URL.createObjectURL(result.blob);
        const slug = makeSlug(adifPlatformConfig.destinationText || 'anden');
        return {
          url,
          blob: result.blob,
          filename: `adif-anden-${slug}.mp4`,
          extension: 'mp4',
          durationSec: result.durationSec,
        };
      }
      const result = await exportAdifBoardToMp4({
        config: adifConfig,
        loops: videoLoops,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(adifConfig.boardMode === 'arrivals' ? 'llegadas' : 'salidas');
      return {
        url,
        blob: result.blob,
        filename: `adif-alta-velocidad-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (system === 'renfe') {
      const result = await exportRenfeMdToMp4({
        config: renfeConfig,
        loops: videoLoops,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(renfeConfig.stationName || renfeConfig.destinationText);
      return {
        url,
        blob: result.blob,
        filename: `renfe-md-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (system === 'cercanias') {
      const result = await exportRenfeCercaniasToMp4({
        config: cercaniasConfig,
        loops: videoLoops,
        withFrame: renfeWithFrame,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(
        `${cercaniasConfig.lineCode}-${cercaniasConfig.destination || 'cercanias'}`
      );
      return {
        url,
        blob: result.blob,
        filename: `renfe-cercanias-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (system === 'madrid') {
      if (madridStyle === 'station') {
        const result = await exportMetroMadridStationToMp4({
          config: madridStationConfig,
          loops: videoLoops,
          fps: 30,
          onProgress: (pct) => setMp4Progress(pct),
        });
        const url = URL.createObjectURL(result.blob);
        const slug = makeSlug(madridStationConfig.destinationLine || 'estacion');
        return {
          url,
          blob: result.blob,
          filename: `metro-madrid-estacion-${slug}.${result.extension}`,
          extension: result.extension,
          durationSec: result.durationSec,
        };
      }
      const result = await exportMetroMadridToMp4({
        config: madridConfig,
        loops: videoLoops,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      const slug = makeSlug(
        madridConfig.activeStop === 'top'
          ? madridConfig.topStation
          : madridConfig.activeStop === 'bottom'
          ? madridConfig.bottomStation
          : madridConfig.middleStation
      );
      return {
        url,
        blob: result.blob,
        filename: `metro-madrid-${slug}.${result.extension}`,
        extension: result.extension,
        durationSec: result.durationSec,
      };
    }

    if (mode === 'video') {
      const result = await exportSequenceToMp4({
        scenes,
        uppercase,
        arrowDirection,
        minColumns,
        autoExpand,
        loops: videoLoops,
        theme,
        withBottomLip: true,
        fps: 30,
        onProgress: (pct) => setMp4Progress(pct),
      });
      const url = URL.createObjectURL(result.blob);
      return {
        url,
        blob: result.blob,
        filename: `metro-video.${result.extension}`,
        extension: result.extension,
        durationSec: videoTimeline.totalDurationSec * videoLoops,
      };
    }

    const itemsToExport: SceneItem[] =
      mode === 'batch'
        ? [
            {
              id: 'batch-export',
              kind: 'text',
              text: activeBatchItem?.text || 'P. HORTA',
              align: 'center',
              offsetCols: 0,
              motion: 'scroll-rtl',
              speedColsPerSec: 14,
            },
          ]
        : simpleItems.some((it) => it.motion !== 'static')
        ? simpleItems
        : simpleItems.map((it, idx) =>
            idx === 0 ? { ...it, motion: 'scroll-rtl' as const } : it
          );

    const arrowsForExport =
      mode === 'batch'
        ? activeBatchItem?.arrowOverride === 'both'
          ? 'both'
          : activeBatchItem?.arrowOverride === 'none'
          ? 'none'
          : globalArrowPlacement
        : globalArrowPlacement;

    const result = await exportLayersToMp4({
      items: itemsToExport,
      uppercase,
      arrowPlacement: arrowsForExport,
      arrowDirection,
      minColumns,
      autoExpand,
      blinkArrows,
      durationSec: simpleStaticDurationSec,
      loops: videoLoops,
      theme,
      withBottomLip: true,
      fps: 30,
      onProgress: (pct) => setMp4Progress(pct),
    });

    const url = URL.createObjectURL(result.blob);
    return {
      url,
      blob: result.blob,
      filename: `metro-${currentTitleSlug}.${result.extension}`,
      extension: result.extension,
      durationSec: simpleCycleDurationSec * videoLoops,
    };
  };

  const handlePreviewVideo = async () => {
    if (mp4Progress !== null) return;
    setActionError(null);
    setMp4Progress(0);
    try {
      const nextVideo = await generateCurrentVideo();
      setPreviewVideo(nextVideo);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar la vista previa del vídeo.'
      );
    } finally {
      setMp4Progress(null);
    }
  };

  const handleDownloadMp4 = async () => {
    if (mp4Progress !== null) return;
    setActionError(null);
    setMp4Progress(0);
    try {
      const generated = await generateCurrentVideo();
      triggerDownload(generated.blob, generated.filename);
      URL.revokeObjectURL(generated.url);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar el vídeo MP4 en este navegador.'
      );
    } finally {
      setMp4Progress(null);
    }
  };

  const handleDownloadZip = async () => {
    if (zipProgress !== null || validBatchCount === 0) return;
    setActionError(null);
    setZipProgress({ done: 0, total: validBatchCount });
    try {
      const zipBlob = await exportBatchToZip({
        items: batchItems.map((item) => ({
          id: item.id,
          text: item.text,
          arrowPlacement:
            item.arrowOverride === 'both'
              ? 'both'
              : item.arrowOverride === 'none'
              ? 'none'
              : globalArrowPlacement,
        })),
        uppercase,
        arrowDirection,
        minColumns,
        autoExpand,
        theme,
        withBottomLip: true,
        onProgress: (done, total) => setZipProgress({ done, total }),
      });
      triggerDownload(zipBlob, 'indicadores-metro.zip');
    } catch {
      setActionError('Error al generar el archivo ZIP.');
    } finally {
      setZipProgress(null);
    }
  };

  const [robloxBusy, setRobloxBusy] = useState(false);

  /** Genera un .rbxmx (o un ZIP de ellos en modo Varios) para Roblox Studio. */
  const handleDownloadRoblox = async () => {
    if (robloxBusy) return;
    setActionError(null);
    setRobloxBusy(true);
    // Deja que React pinte el estado "Generando…" antes del trabajo pesado
    await new Promise((r) => setTimeout(r, 30));
    try {
      const lit = hexToRgb(theme.litEdge);
      const unlit = hexToRgb(theme.unlitCore);
      const xmlBlob = (xml: string) => new Blob([xml], { type: 'application/xml' });
      const fromGrids = (
        name: string,
        duration: number,
        gridAt: (t: number) => boolean[][],
        soporte = true
      ) => {
        const cols = Math.max(1, ...gridAt(0).map((r) => r.length));
        const rows = gridAt(0).length;
        const frames = sampleFrames(duration, 30, (t) => gridToCells(gridAt(t), lit, unlit, cols).cells);
        return buildRobloxPanelRbxmx({ name, cols, rows, frames, background: [5, 5, 6], soporte });
      };

      if (isValenciaCoche) {
        const canvas = document.createElement('canvas');
        const cfg = valenciaCocheConfig;
        const dur = cfg.animateScroll ? getMetrovalenciaCocheCycleDurationSec(cfg) : 0;
        const frames: RobloxFrameInput[] = sampleFrames(dur, 30, (t) => {
          drawMetrovalenciaCocheToCanvas(canvas, cfg, t, 1);
          return sampleCanvasCells(canvas, { cols: 156, rows: 15, padX: 12, padY: 12, step: 6 });
        });
        const xml = buildRobloxPanelRbxmx({
          name: 'TeleindicadorCocheMetrovalencia',
          cols: 156,
          rows: 15,
          frames,
          background: [5, 5, 6],
          studsPerLed: 0.08,
          soporte: false,
        });
        triggerDownload(xmlBlob(xml), `coche-${makeSlug(`${cfg.lineNumber}-${cfg.destination}`)}.rbxmx`);
        return;
      }

      if (mode === 'batch') {
        const zip = new JSZip();
        const valid = batchItems.filter((it) => it.text.trim().length > 0);
        valid.forEach((it, k) => {
          const arrows: ArrowPlacement =
            it.arrowOverride === 'both' ? 'both' : it.arrowOverride === 'none' ? 'none' : globalArrowPlacement;
          const parpadea = blinkArrows && arrows !== 'none';
          const xml = fromGrids(`Teleindicador ${it.text.trim()}`, parpadea ? 1 : 0, (t) =>
            buildLedMatrix({
              text: it.text,
              uppercase,
              arrowPlacement: arrows,
              arrowDirection,
              minColumns,
              autoExpand,
              blinkArrowsOff: parpadea && Math.floor(t / 0.5) % 2 === 1,
            }).grid,
            false
          );
          zip.file(`${String(k + 1).padStart(2, '0')}-${makeSlug(it.text)}.rbxmx`, xml);
        });
        triggerDownload(await zip.generateAsync({ type: 'blob' }), 'indicadores-roblox.zip');
        return;
      }

      if (mode === 'video') {
        const xml = fromGrids('TeleindicadorSecuencia', videoTimeline.totalDurationSec, (t) => {
          const ev = evaluateSequenceAtTime(videoTimeline.segments, videoTimeline.totalDurationSec, t);
          const seg = ev.segment;
          if (!seg) {
            return buildLedMatrix({
              text: '',
              uppercase,
              arrowPlacement: 'none',
              arrowDirection,
              minColumns: videoCols,
              autoExpand: false,
            }).grid;
          }
          return composeLedLayersMatrix({
            layers: sceneToRenderLayers(seg.scene, ev.localElapsedSec),
            uppercase,
            arrowPlacement: seg.scene.isPause ? 'none' : seg.scene.arrowPlacement,
            arrowDirection,
            minColumns: videoCols,
            autoExpand: false,
            elapsedSec: ev.localElapsedSec,
            blinkArrowsOff: ev.blinkOff,
          }).grid;
        });
        triggerDownload(xmlBlob(xml), 'secuencia.rbxmx');
        return;
      }

      // Cartel sencillo
      const parpadea = blinkArrows && globalArrowPlacement !== 'none';
      const animado = simpleItems.some(
        (it) => it.motion !== 'static' || it.animateToPos || it.kind !== 'text'
      );
      const dur = animado ? simpleCycleDurationSec : parpadea ? 1 : 0;
      const xml = fromGrids(`Teleindicador ${simpleItems.map((it) => it.text).join(' ').trim()}`, dur, (t) =>
        composeLedLayersMatrix({
          layers: simpleItems.map((it) => ({
            text: resolveSceneItemText(it, t),
            align: it.align,
            offsetCols: it.offsetCols,
            motion: it.motion,
            speedColsPerSec: it.speedColsPerSec,
            animateToPos: it.animateToPos,
            animFrom: it.animFrom,
          })),
          uppercase,
          arrowPlacement: globalArrowPlacement,
          arrowDirection,
          minColumns,
          autoExpand,
          elapsedSec: t,
          blinkArrowsOff: parpadea && Math.floor(t / 0.5) % 2 === 1,
        }).grid
      );
      triggerDownload(xmlBlob(xml), `${currentTitleSlug}.rbxmx`);
    } catch (err) {
      console.error(err);
      setActionError('Error al generar el archivo de Roblox Studio.');
    } finally {
      setRobloxBusy(false);
    }
  };

  // Simple mode item handlers
  const handleAddSimpleItem = () => {
    const nextItem: SceneItem = {
      id: createUid('sitem'),
      kind: 'text',
      text: '2 MIN',
      useLiveClock: false,
      countdownSeconds: 5,
      align: 'right',
      offsetCols: 0,
      motion: 'static',
      speedColsPerSec: 14,
    };
    setSimpleItems((prev) => {
      // If first item was centered, keep user freedom or gently suggest left if only 1
      return [...prev, nextItem];
    });
  };

  const handleUpdateSimpleItem = (id: string, patch: Partial<SceneItem>) => {
    setSimpleItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  };

  const handleDeleteSimpleItem = (id: string) => {
    setSimpleItems((prev) => prev.filter((it) => it.id !== id));
  };

  // Video Scenes handlers
  const handleAddScene = (preset: 'normal' | 'pause') => {
    const newScene: SequenceScene =
      preset === 'pause'
        ? {
            id: createUid('sc'),
            durationSec: 0.5,
            arrowPlacement: 'none',
            blinkArrows: false,
            isPause: true,
            items: [],
          }
        : {
            id: createUid('sc'),
            durationSec: 3,
            arrowPlacement: 'both',
            blinkArrows: false,
            items: [
              {
                id: createUid('sci'),
                kind: 'text',
                text: 'P. HORTA',
                align: 'center',
                offsetCols: 0,
                motion: 'static',
                speedColsPerSec: 14,
              },
            ],
          };
    setScenes((prev) => [...prev, newScene]);
  };

  const handleUpdateScene = (id: string, patch: Partial<SequenceScene>) => {
    setScenes((prev) =>
      prev.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc))
    );
  };

  const handleAddItemToScene = (sceneId: string) => {
    const extraItem: SceneItem = {
      id: createUid('sci'),
      kind: 'text',
      text: '2 MIN',
      useLiveClock: false,
      countdownSeconds: 5,
      align: 'right',
      offsetCols: 0,
      motion: 'static',
      speedColsPerSec: 14,
    };
    setScenes((prev) =>
      prev.map((sc) =>
        sc.id === sceneId ? { ...sc, items: [...sc.items, extraItem] } : sc
      )
    );
  };

  const handleUpdateSceneItem = (
    sceneId: string,
    itemId: string,
    patch: Partial<SceneItem>
  ) => {
    setScenes((prev) =>
      prev.map((sc) =>
        sc.id === sceneId
          ? {
              ...sc,
              items: sc.items.map((it) =>
                it.id === itemId ? { ...it, ...patch } : it
              ),
            }
          : sc
      )
    );
    // Al mover la posición o tocar la animación, enseña la posición final de esa pantalla
    if ('offsetCols' in patch || 'animateToPos' in patch) {
      const idx = scenes.findIndex((sc) => sc.id === sceneId);
      const seg = videoTimeline.segments[idx];
      if (seg) {
        setVideoPlaying(false);
        setVideoElapsedSec(Math.max(seg.startSec, seg.endSec - 0.05));
      }
    }
  };

  const handleDeleteSceneItem = (sceneId: string, itemId: string) => {
    setScenes((prev) =>
      prev.map((sc) =>
        sc.id === sceneId
          ? { ...sc, items: sc.items.filter((it) => it.id !== itemId) }
          : sc
      )
    );
  };

  const handleMoveScene = (index: number, delta: -1 | 1) => {
    setScenes((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleDeleteScene = (id: string) => {
    setScenes((prev) => prev.filter((sc) => sc.id !== id));
  };

  const handleJumpToScene = (index: number) => {
    const seg = videoTimeline.segments[index];
    if (!seg) return;
    setVideoElapsedSec(seg.startSec + 0.01);
  };

  // Batch handlers
  const handleAddBatchLines = () => {
    const lines = bulkDraft
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;

    const newRows: BatchRow[] = lines.map((line) => ({
      id: createUid('row'),
      text: line,
      arrowOverride: 'inherit',
    }));

    setBatchItems((prev) => [...prev, ...newRows]);
    setSelectedBatchId(newRows[0].id);
    setBulkDraft('');
  };

  const handleAddSingleBatchRow = () => {
    const newRow: BatchRow = {
      id: createUid('row'),
      text: '',
      arrowOverride: 'inherit',
    };
    setBatchItems((prev) => [...prev, newRow]);
    setSelectedBatchId(newRow.id);
  };

  const handleUpdateBatchRow = (id: string, patch: Partial<BatchRow>) => {
    setBatchItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveBatchRow = (id: string) => {
    setBatchItems((prev) => {
      const next = prev.filter((row) => row.id !== id);
      if (selectedBatchId === id && next.length > 0) {
        setSelectedBatchId(next[0].id);
      }
      return next;
    });
  };

  const handleUpdateMadridConfig = (patch: Partial<MetroMadridConfig>) => {
    setMadridConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleCycleMadridStop = () => {
    const order: MadridActiveStop[] = ['bottom', 'middle', 'top'];
    const currentIdx = order.indexOf(madridConfig.activeStop);
    const nextIdx =
      madridConfig.direction === 'up'
        ? (currentIdx + 1) % order.length
        : (currentIdx + order.length - 1) % order.length;
    handleUpdateMadridConfig({ activeStop: order[nextIdx] });
  };

  const handleUpdateRenfeConfig = (patch: Partial<RenfeMdConfig>) => {
    setRenfeConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAdifConfig = (patch: Partial<AdifBoardConfig>) => {
    setAdifConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAdifRow = (id: string, patch: Partial<AdifTrainRow>) => {
    setAdifConfig((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    }));
  };

  const handleAddAdifRow = () => {
    setAdifConfig((prev) => {
      if (prev.rows.length >= 8) return prev;
      const newRow: AdifTrainRow = {
        id: createUid('adif'),
        time: '09:15',
        destination: 'MADRID PUERTA DE ATOCHA A',
        operator: 'ave',
        trainNumber: '03094',
        platform: '2',
        observation: '',
        blinkObservation: false,
      };
      return { ...prev, rows: [...prev.rows, newRow] };
    });
  };

  const handleMoveAdifRow = (index: number, delta: -1 | 1) => {
    setAdifConfig((prev) => {
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= prev.rows.length) return prev;
      const next = [...prev.rows];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      return { ...prev, rows: next };
    });
  };

  const handleRemoveAdifRow = (id: string) => {
    setAdifConfig((prev) => ({
      ...prev,
      rows: prev.rows.filter((row) => row.id !== id),
    }));
  };

  const handleUpdateAtochaConfig = (patch: Partial<AtochaCercaniasConfig>) => {
    setAtochaConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAdifYellowConfig = (
    patch: Partial<AdifYellowBoardConfig>
  ) => {
    setAdifYellowConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAdifPlatformConfig = (
    patch: Partial<AdifPlatformConfig>
  ) => {
    setAdifPlatformConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAdifStationConfig = (
    patch: Partial<AdifStationSignConfig>
  ) => {
    setAdifStationConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAdifYellowRow = (
    id: string,
    patch: Partial<AdifYellowTrainRow>
  ) => {
    setAdifYellowConfig((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    }));
  };

  const handleAddAdifYellowRow = () => {
    setAdifYellowConfig((prev) => {
      if (prev.rows.length >= 8) return prev;
      const newRow: AdifYellowTrainRow = {
        id: createUid('yel'),
        time: '10.45',
        destination: 'MADRID ATOCHA',
        operator: 'media-distancia',
        platform: '3',
        observation: '',
        blinkObservation: false,
      };
      return { ...prev, rows: [...prev.rows, newRow] };
    });
  };

  const handleMoveAdifYellowRow = (index: number, delta: -1 | 1) => {
    setAdifYellowConfig((prev) => {
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= prev.rows.length) return prev;
      const next = [...prev.rows];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      return { ...prev, rows: next };
    });
  };

  const handleRemoveAdifYellowRow = (id: string) => {
    setAdifYellowConfig((prev) => ({
      ...prev,
      rows: prev.rows.filter((row) => row.id !== id),
    }));
  };

  const handleUpdateValenciaConfig = (patch: Partial<MetrovalenciaConfig>) => {
    setValenciaConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateValenciaRow = (
    index: 0 | 1,
    patch: Partial<ValenciaTrainRow>
  ) => {
    setValenciaConfig((prev) => {
      const nextRows: [ValenciaTrainRow, ValenciaTrainRow] = [
        index === 0 ? { ...prev.rows[0], ...patch } : prev.rows[0],
        index === 1 ? { ...prev.rows[1], ...patch } : prev.rows[1],
      ];
      return { ...prev, rows: nextRows };
    });
  };

  const handleUpdateValenciaCocheConfig = (
    patch: Partial<MetrovalenciaCocheConfig>
  ) => {
    setValenciaCocheConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateMadridStationConfig = (
    patch: Partial<MetroMadridStationConfig>
  ) => {
    setMadridStationConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    if (isValenciaCoche) {
      setValenciaCocheConfig(createDefaultValenciaCocheConfig());
      setValenciaCocheElapsedSec(0);
      setValenciaCochePlaying(true);
      setValenciaCocheWithFrame(false);
      setActionError(null);
      return;
    }
    if (system === 'valencia') {
      setValenciaConfig(createDefaultValenciaConfig());
      setValenciaElapsedSec(0);
      setValenciaPlaying(true);
      setValenciaWithFrame(true);
      setActionError(null);
      return;
    }
    if (system === 'atocha') {
      setAtochaConfig(createDefaultAtochaConfig());
      setAtochaElapsedSec(0);
      setAtochaPlaying(true);
      setAtochaWithFrame(true);
      setActionError(null);
      return;
    }
    if (system === 'adif') {
      if (adifStyle === 'classic') {
        setAdifYellowConfig(createDefaultAdifYellowConfig());
        setAdifYellowElapsedSec(0);
        setAdifYellowPlaying(true);
      } else if (adifStyle === 'platform') {
        setAdifPlatformConfig(createDefaultAdifPlatformConfig());
        setAdifPlatformElapsedSec(0);
        setAdifPlatformPlaying(true);
      } else if (adifStyle === 'station') {
        setAdifStationConfig(createDefaultAdifStationConfig());
      } else {
        setAdifConfig(createDefaultAdifConfig());
        setAdifElapsedSec(0);
        setAdifPlaying(true);
      }
      setAdifWithFrame(true);
      setActionError(null);
      return;
    }
    if (system === 'renfe') {
      setRenfeConfig(createDefaultRenfeConfig());
      setRenfeElapsedSec(0);
      setRenfePlaying(true);
      setRenfeWithFrame(true);
      setActionError(null);
      return;
    }
    if (system === 'cercanias') {
      setCercaniasConfig(createDefaultCercaniasConfig());
      setCercaniasElapsedSec(0);
      setCercaniasPlaying(true);
      setRenfeWithFrame(true);
      setActionError(null);
      return;
    }
    if (system === 'renfe-cartel') {
      setRenfeSignConfig(createDefaultRenfeSignConfig());
      setRenfeWithFrame(true);
      setActionError(null);
      return;
    }
    if (system === 'madrid') {
      if (madridStyle === 'station') {
        setMadridStationConfig(createDefaultMadridStationConfig());
        setMadridStationElapsedSec(0);
        setMadridStationPlaying(true);
      } else {
        setMadridConfig(createDefaultMadridConfig());
        setMadridElapsedSec(0);
        setMadridPlaying(true);
      }
      setMadridWithFrame(true);
      setActionError(null);
      return;
    }
    setSimpleItems(createInitialSimpleItems());
    setSimpleElapsedSec(0);
    setSimplePlaying(true);
    setScenes(createDefaultScenes());
    setVideoElapsedSec(0);
    setVideoPlaying(true);
    setArrowsEnabled(true);
    setArrowSide('both');
    setArrowDirection('down');
    setBlinkArrows(false);
    setThemeId('amber');
    setWidthPreset('auto');
    setUppercase(true);
    setWithHousing(false);
    setActionError(null);
  };

  const showTimelineScrubber =
    (isValenciaCoche && valenciaCocheIsDynamic) ||
    (system === 'valencia' && valenciaStyle === 'station' && valenciaIsDynamic) ||
    (system === 'atocha' && atochaIsDynamic) ||
    (system === 'adif' &&
      ((adifStyle === 'classic' && adifYellowIsDynamic) ||
        (adifStyle === 'platform' && adifPlatformIsDynamic) ||
        (adifStyle === 'modern' && adifIsDynamic))) ||
    (system === 'renfe' && renfeIsDynamic) ||
    (system === 'cercanias' && cercaniasIsDynamic) ||
    (system === 'madrid' &&
      ((madridStyle === 'station' && madridStationIsDynamic) ||
        (madridStyle === 'lcd' &&
          (madridConfig.animateTicker || madridConfig.animateArrow)))) ||
    (system === 'led' &&
      ((mode === 'video' && videoTimeline.totalDurationSec > 0) ||
        (mode === 'simple' && simpleHasDynamicItem)));

  if (inicio) {
    return (
      <>
        <Inicio
          oscuro={temaOscuro}
          onTema={() => setTemaOscuro((v) => !v)}
          onTutorial={() => setTutorialSignal((n) => n + 1)}
          onElegir={(sis) => {
            setSystem(sis);
            setInicio(false);
            window.scrollTo(0, 0);
          }}
        />
        <Tutorial
          key="tutorial"
          startSignal={tutorialSignal}
          onStart={handleTutorialStart}
          onAction={handleTutorialAction}
          onEnd={handleTutorialEnd}
        />
      </>
    );
  }

  return (
    <>
    <div data-tour-root className="min-h-screen flex flex-col bg-[#F3F4F6] text-neutral-900">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            data-tour="logo"
            onClick={(e) => {
              e.preventDefault();
              setInicio(true);
            }}
            className="text-lg font-bold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
          >
            MetroLED
          </a>


          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-tour="tema"
              onClick={() => setTemaOscuro((v) => !v)}
              aria-label={temaOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-pressed={temaOscuro}
              title={temaOscuro ? 'Modo claro' : 'Modo oscuro'}
              className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg px-2.5 py-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              {temaOscuro ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              data-tour="tutorial"
              onClick={() => setTutorialSignal((n) => n + 1)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Tutorial</span>
            </button>
            <div data-tour="descargar" className="shrink-0">
            {isCocheVideo || isCercaniasVideo || isCartel || isAnden ? null : isValenciaCoche ? (
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Descargar PNG</span>
                </button>
            ) : system === 'valencia' || system === 'atocha' || system === 'madrid' ? (
              <button
                type="button"
                onClick={handleDownloadMp4}
                disabled={mp4Progress !== null}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `MP4 ${mp4Progress}%` : 'Descargar MP4'}
                </span>
              </button>
            ) : system === 'adif' ||
              system === 'renfe' ||
              system === 'cercanias' ||
              system === 'renfe-cartel' ? (
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Descargar PNG</span>
              </button>
            ) : mode === 'batch' ? (
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={validBatchCount === 0 || zipProgress !== null}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <FolderArchive className="h-4 w-4" aria-hidden="true" />
                <span>
                  {zipProgress
                    ? `ZIP (${zipProgress.done}/${zipProgress.total})`
                    : `Descargar ZIP (${validBatchCount})`}
                </span>
              </button>
            ) : mode === 'video' ? (
              <button
                type="button"
                onClick={handleDownloadMp4}
                disabled={scenes.length === 0 || mp4Progress !== null}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `MP4 ${mp4Progress}%` : 'Descargar MP4'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Descargar PNG</span>
              </button>
            )}
            </div>
            {(system === 'led' || isValenciaCoche) && (
              <button
                type="button"
                onClick={handleDownloadRoblox}
                disabled={robloxBusy || (mode === 'batch' && !isValenciaCoche && validBatchCount === 0)}
                title="Descarga un modelo .rbxmx: arrástralo a Roblox Studio"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#E2231A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#c41d15] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {robloxBusy
                    ? 'Generando…'
                    : mode === 'batch' && !isValenciaCoche
                    ? 'Roblox (ZIP)'
                    : 'Roblox Studio'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Intro + Mode Switcher */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl text-balance">
              {isAnden
                ? 'Indicador LED de andén · Metrovalencia'
                : isCartel
                ? 'Cartelería · Metrovalencia'
                : isCocheVideo
                ? 'Vídeo por pantallas · Coche Metrovalencia'
                : isCercaniasVideo
                ? 'Vídeo por pantallas · Tren Cercanías Renfe'
                : isValenciaCoche
                ? valenciaCocheConfig.part === 'foco-reducido'
                  ? 'Coche · Foco reducido Metrovalencia'
                  : 'Coche · Matrícula Metrovalencia'
                : system === 'valencia'
                ? 'Teleindicador de estación · Metrovalencia'
                : system === 'atocha'
                ? 'Indicador de Estación de Atocha · Cercanías'
                : system === 'adif'
                ? adifStyle === 'classic'
                  ? 'Pantalla clásica de salidas Adif · Cercanías / MD'
                  : adifStyle === 'platform'
                  ? 'Teleindicador LED de andén · Adif'
                  : adifStyle === 'station'
                  ? 'Cartel de estación · Adif'
                  : 'Indicador de Alta Velocidad Renfe · Adif'
                : system === 'renfe'
                ? 'Teleindicador Renfe Media Distancia'
                : system === 'cercanias'
                ? 'Teleindicador interior de tren · Cercanías Renfe'
                : system === 'renfe-cartel'
                ? 'Cartelería de estación · Renfe Cercanías'
                : system === 'madrid'
                ? madridStyle === 'station'
                  ? 'Indicador LED de estación · Metro de Madrid'
                  : 'Teleindicador Metro de Madrid'
                : 'Teleindicador Metrovalencia tren'}
            </h1>
            <p className="mt-1 text-sm text-neutral-600 sm:text-base">
              {isAnden
                ? andenModelo === 'minutos'
                  ? 'Panel LED de andén con línea, destino y minutos que bajan en tiempo real, y mensaje desplazable.'
                  : 'Panel LED de andén con las próximas salidas: hora, línea y destino. Edítalo y descarga el PNG.'
                : isCartel
                ? 'Carteles de estación de Metrovalencia: elige una plantilla, edítala o diséñala libremente y descarga el PNG.'
                : isCocheVideo
                ? 'Crea varias pantallas del coche, haz que entren deslizándose y descarga el vídeo.'
                : isCercaniasVideo
                ? 'Monta la secuencia de pantallas del tren (destino, próxima parada, en estación, avisos) y descarga el vídeo.'
                : isValenciaCoche
                ? valenciaCocheConfig.part === 'foco-reducido'
                  ? 'Categoría Coche · Foco reducido: extremos izquierdo y derecho con LEDs rojos presentes pero sin brillar.'
                  : 'Categoría Coche: configura la matrícula (línea y destino) en LED ámbar con los bloques rojos en los extremos izquierdo y derecho.'
                : system === 'valencia'
                ? 'Edita el reloj LED rojo, el bloque de minutos (parpadea al llegar el tren), la línea y destino ámbar y el aviso inferior.'
                : system === 'atocha'
                ? 'Edita la vía, el destino y los minutos en LED verde, y el aviso inferior desplazable en LED ámbar.'
                : system === 'adif'
                ? adifStyle === 'classic'
                  ? 'Edita la clásica pantalla amarilla de estación con horarios, destinos, servicios Renfe (Euromed, Media distancia, Cercanías, Intercity...), vías y observaciones.'
                  : adifStyle === 'platform'
                  ? 'Edita la hora, el tren, el destino, las paradas desplazables en LED ámbar y el número de vía.'
                  : adifStyle === 'station'
                  ? 'Edita la placa horizontal de estación Adif con la franja verde lateral, el nombre y el estilo del panel.'
                  : 'Edita las salidas o llegadas, los horarios, destinos, operadores (AVE, Avant, Euromed, Alvia, iryo, OUIGO), vías y observaciones.'
                : system === 'renfe'
                ? 'Edita la próxima parada, el destino, el número de coche, la temperatura y la hora.'
                : system === 'cercanias'
                ? 'Edita la línea, el destino, el termómetro inferior de paradas (4 por página), la estación actual, la temperatura y la hora.'
                : system === 'renfe-cartel'
                ? 'Crea carteles blancos de líneas (C-1, C-2…), placas rojas de estación y señales grises de salida/dirección.'
                : system === 'madrid'
                ? madridStyle === 'station'
                  ? 'Alterna entre cuenta atrás (ANDEN SENTIDO / destino / minutos) y tren entrando con aviso rojo desplazable.'
                  : 'Edita el reloj, las tres estaciones, el sentido de la flecha y el mensaje inferior en movimiento.'
                : 'Pon uno o varios textos a la vez, muévelos a izquierda o derecha, y descarga en PNG, MP4 o ZIP.'}
            </p>
          </div>

          <div data-tour="estilos" className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {system === 'madrid' && (
              <div
                role="tablist"
                aria-label="Tipo de teleindicador Metro de Madrid"
                className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
              >
                <button
                  role="tab"
                  aria-selected={madridStyle === 'station'}
                  type="button"
                  onClick={() => setMadridStyle('station')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    madridStyle === 'station'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Andén estación
                </button>
                <button
                  role="tab"
                  aria-selected={madridStyle === 'lcd'}
                  type="button"
                  onClick={() => setMadridStyle('lcd')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    madridStyle === 'lcd'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Interior tren (LCD)
                </button>
              </div>
            )}

            {system === 'adif' && (
              <div
                role="tablist"
                aria-label="Estilo de panel Adif"
                className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-white p-1"
              >
                <button
                  role="tab"
                  aria-selected={adifStyle === 'classic'}
                  type="button"
                  onClick={() => setAdifStyle('classic')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    adifStyle === 'classic'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Clásico amarillo
                </button>
                <button
                  role="tab"
                  aria-selected={adifStyle === 'modern'}
                  type="button"
                  onClick={() => setAdifStyle('modern')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    adifStyle === 'modern'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Alta Velocidad
                </button>
                <button
                  role="tab"
                  aria-selected={adifStyle === 'platform'}
                  type="button"
                  onClick={() => setAdifStyle('platform')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    adifStyle === 'platform'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Andén Cercanías
                </button>
                <button
                  role="tab"
                  aria-selected={adifStyle === 'station'}
                  type="button"
                  onClick={() => setAdifStyle('station')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    adifStyle === 'station'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Cartel estación
                </button>
              </div>
            )}

            {(system === 'renfe' ||
              system === 'cercanias' ||
              system === 'atocha' ||
              system === 'renfe-cartel') && (
              <div
                role="tablist"
                aria-label="Categoría de Renfe"
                className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-white p-1"
              >
                <button
                  role="tab"
                  aria-selected={system === 'renfe'}
                  type="button"
                  onClick={() => setSystem('renfe')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    system === 'renfe'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Media Distancia
                </button>
                <button
                  role="tab"
                  aria-selected={system === 'cercanias'}
                  type="button"
                  onClick={() => setSystem('cercanias')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    system === 'cercanias'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Cercanías (tren)
                </button>
                <button
                  role="tab"
                  aria-selected={system === 'atocha'}
                  type="button"
                  onClick={() => setSystem('atocha')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    system === 'atocha'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Andén Atocha
                </button>
                <button
                  role="tab"
                  aria-selected={system === 'renfe-cartel'}
                  type="button"
                  onClick={() => setSystem('renfe-cartel')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    system === 'renfe-cartel'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Cartelería estación
                </button>
              </div>
            )}

            {system === 'cercanias' && (
              <div
                role="tablist"
                aria-label="Modo de la pantalla de Cercanías"
                className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
              >
                <button
                  role="tab"
                  aria-selected={cercaniasView === 'normal'}
                  type="button"
                  onClick={() => setCercaniasView('normal')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    cercaniasView === 'normal'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Pantalla normal
                </button>
                <button
                  role="tab"
                  aria-selected={cercaniasView === 'video'}
                  type="button"
                  onClick={() => setCercaniasView('video')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    cercaniasView === 'video'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Vídeo por pantallas
                </button>
              </div>
            )}

            {system === 'valencia' && (
              <div
                role="tablist"
                aria-label="Categoría de Metrovalencia"
                className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
              >
                <button
                  role="tab"
                  aria-selected={valenciaStyle === 'station'}
                  type="button"
                  onClick={() => setValenciaStyle('station')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    valenciaStyle === 'station'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Estación
                </button>
                <button
                  role="tab"
                  aria-selected={valenciaStyle === 'coche'}
                  type="button"
                  onClick={() => setValenciaStyle('coche')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    valenciaStyle === 'coche'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Coche
                </button>
                <button
                  role="tab"
                  aria-selected={valenciaStyle === 'cartel'}
                  type="button"
                  onClick={() => setValenciaStyle('cartel')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    valenciaStyle === 'cartel'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Cartelería
                </button>
                <button
                  role="tab"
                  aria-selected={valenciaStyle === 'anden'}
                  type="button"
                  onClick={() => setValenciaStyle('anden')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    valenciaStyle === 'anden'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Andén
                </button>
                <button
                  role="tab"
                  aria-selected={false}
                  type="button"
                  onClick={() => setSystem('led')}
                  className="min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 text-neutral-600 hover:text-neutral-900"
                >
                  Tren
                </button>
              </div>
            )}

            {system === 'led' && (
              <div
                role="tablist"
                aria-label="Modo de trabajo"
                className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
              >
                <button
                  role="tab"
                  aria-selected={false}
                  type="button"
                  onClick={() => { setSystem('valencia'); setValenciaStyle('station'); }}
                  className="min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 text-neutral-600 hover:text-neutral-900"
                >
                  ← Estación
                </button>
                <button
                  role="tab"
                  aria-selected={mode === 'simple'}
                  type="button"
                  onClick={() => setMode('simple')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    mode === 'simple'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Cartel sencillo
                </button>
                <button
                  role="tab"
                  aria-selected={mode === 'video'}
                  type="button"
                  onClick={() => setMode('video')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    mode === 'video'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Vídeo por pantallas
                </button>
                <button
                  role="tab"
                  aria-selected={mode === 'batch'}
                  type="button"
                  onClick={() => setMode('batch')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    mode === 'batch'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Varios (ZIP)
                </button>
                <button
                  role="tab"
                  aria-selected={mode === 'coche'}
                  type="button"
                  onClick={() => setMode('coche')}
                  className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    mode === 'coche'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Coche
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restablecer</span>
            </button>
          </div>
        </div>

        {isCocheVideo && <CocheVideo conMarco={valenciaWithFrame} />}
        {isCercaniasVideo && <CercaniasVideo base={cercaniasConfig} conMarco={renfeWithFrame} />}
        {isCartel && <CarteleriaMetro />}
        {isAnden && (
          <div
            role="tablist"
            aria-label="Modelo de panel de andén"
            className="mb-4 inline-flex rounded-lg border border-neutral-200 bg-white p-1"
          >
            <button
              role="tab"
              aria-selected={andenModelo === 'hora'}
              type="button"
              onClick={() => setAndenModelo('hora')}
              className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-600 ${
                andenModelo === 'hora' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Con hora
            </button>
            <button
              role="tab"
              aria-selected={andenModelo === 'minutos'}
              type="button"
              onClick={() => setAndenModelo('minutos')}
              className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-600 ${
                andenModelo === 'minutos' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Con minutos
            </button>
          </div>
        )}
        {isAnden && andenModelo === 'hora' && <AndenLedMetro />}
        {isAnden && andenModelo === 'minutos' && <AndenMinutosMetro />}
        {!isCocheVideo && !isCercaniasVideo && !isCartel && !isAnden && (
        <>
        {/* Hero Preview Stage */}
        <section
          data-tour="vista-previa"
          aria-label="Vista previa del indicador"
          className={`rounded-xl border transition-colors ${
            darkStage
              ? 'tema-fijo border-neutral-800 bg-neutral-950 p-5 sm:p-8'
              : 'border-neutral-200 bg-white p-5 sm:p-8'
          }`}
        >
          <div className="mx-auto w-full">
            {isValenciaCoche ? (
              <MetrovalenciaCocheCanvas
                config={valenciaCocheConfig}
                elapsedSec={valenciaCocheElapsedSec}
                withFrame={valenciaCocheWithFrame}
                className="w-full max-w-[960px] mx-auto"
              />
            ) : system === 'valencia' ? (
              <MetrovalenciaCanvas
                config={valenciaConfig}
                elapsedSec={valenciaElapsedSec}
                withFrame={valenciaWithFrame}
                className="w-full max-w-[820px] mx-auto"
              />
            ) : system === 'atocha' ? (
              <AtochaCercaniasCanvas
                config={atochaConfig}
                elapsedSec={atochaElapsedSec}
                withFrame={atochaWithFrame}
                className="w-full max-w-[820px] mx-auto"
              />
            ) : system === 'adif' ? (
              adifStyle === 'classic' ? (
                <AdifYellowBoardCanvas
                  config={adifYellowConfig}
                  elapsedSec={adifYellowElapsedSec}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[820px] mx-auto"
                />
              ) : adifStyle === 'platform' ? (
                <AdifPlatformCanvas
                  config={adifPlatformConfig}
                  elapsedSec={adifPlatformElapsedSec}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[920px] mx-auto"
                />
              ) : adifStyle === 'station' ? (
                <AdifStationSignCanvas
                  config={adifStationConfig}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[920px] mx-auto"
                />
              ) : (
                <AdifAltaVelocidadCanvas
                  config={adifConfig}
                  elapsedSec={adifElapsedSec}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[920px] mx-auto"
                />
              )
            ) : system === 'renfe' ? (
              <RenfeMediaDistanciaCanvas
                config={renfeConfig}
                elapsedSec={renfeElapsedSec}
                withFrame={renfeWithFrame}
                className="w-full max-w-[740px] mx-auto"
              />
            ) : system === 'cercanias' ? (
              <RenfeCercaniasTrainCanvas
                config={cercaniasConfig}
                elapsedSec={cercaniasElapsedSec}
                withFrame={renfeWithFrame}
                className="w-full max-w-[740px] mx-auto"
              />
            ) : system === 'renfe-cartel' ? (
              <RenfeStationSignCanvas
                config={renfeSignConfig}
                withFrame={renfeWithFrame}
                className="w-full max-w-[920px] mx-auto"
              />
            ) : system === 'madrid' ? (
              madridStyle === 'station' ? (
                <MetroMadridStationCanvas
                  config={madridStationConfig}
                  elapsedSec={madridStationElapsedSec}
                  withFrame={madridWithFrame}
                  className="w-full max-w-[920px] mx-auto"
                />
              ) : (
                <MetroMadridCanvas
                  config={madridConfig}
                  elapsedSec={madridElapsedSec}
                  withFrame={madridWithFrame}
                  className="w-full max-w-[740px] mx-auto"
                />
              )
            ) : (
              <LedBoardCanvas
                grid={built.grid}
                theme={theme}
                withBottomLip={true}
                withHousing={withHousing}
                className="w-full"
              />
            )}
          </div>

          {/* Interactive Timeline Scrubber */}
          {showTimelineScrubber && (
            <div
              className={`mt-4 pt-4 border-t ${
                darkStage ? 'border-neutral-800' : 'border-neutral-100'
              }`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        isValenciaCoche
                          ? setValenciaCochePlaying((prev) => !prev)
                          : system === 'valencia'
                          ? setValenciaPlaying((prev) => !prev)
                          : system === 'atocha'
                          ? setAtochaPlaying((prev) => !prev)
                          : system === 'adif'
                          ? adifStyle === 'classic'
                            ? setAdifYellowPlaying((prev) => !prev)
                            : adifStyle === 'platform'
                            ? setAdifPlatformPlaying((prev) => !prev)
                            : setAdifPlaying((prev) => !prev)
                          : system === 'renfe'
                          ? setRenfePlaying((prev) => !prev)
                          : system === 'cercanias'
                          ? setCercaniasPlaying((prev) => !prev)
                          : system === 'madrid'
                          ? madridStyle === 'station'
                            ? setMadridStationPlaying((prev) => !prev)
                            : setMadridPlaying((prev) => !prev)
                          : mode === 'video'
                          ? setVideoPlaying((prev) => !prev)
                          : setSimplePlaying((prev) => !prev)
                      }
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        darkStage
                          ? 'border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
                      }`}
                    >
                      {(isValenciaCoche
                        ? valenciaCochePlaying
                        : system === 'valencia'
                        ? valenciaPlaying
                        : system === 'atocha'
                        ? atochaPlaying
                        : system === 'adif'
                        ? adifStyle === 'classic'
                          ? adifYellowPlaying
                          : adifStyle === 'platform'
                          ? adifPlatformPlaying
                          : adifPlaying
                        : system === 'renfe'
                        ? renfePlaying
                        : system === 'cercanias'
                        ? cercaniasPlaying
                        : system === 'madrid'
                        ? madridStyle === 'station'
                          ? madridStationPlaying
                          : madridPlaying
                        : mode === 'video'
                        ? videoPlaying
                        : simplePlaying) ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reproducir</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isValenciaCoche
                          ? setValenciaCocheElapsedSec(0)
                          : system === 'valencia'
                          ? setValenciaElapsedSec(0)
                          : system === 'atocha'
                          ? setAtochaElapsedSec(0)
                          : system === 'adif'
                          ? adifStyle === 'classic'
                            ? setAdifYellowElapsedSec(0)
                            : adifStyle === 'platform'
                            ? setAdifPlatformElapsedSec(0)
                            : setAdifElapsedSec(0)
                          : system === 'renfe'
                          ? setRenfeElapsedSec(0)
                          : system === 'cercanias'
                          ? setCercaniasElapsedSec(0)
                          : system === 'madrid'
                          ? madridStyle === 'station'
                            ? setMadridStationElapsedSec(0)
                            : setMadridElapsedSec(0)
                          : mode === 'video'
                          ? setVideoElapsedSec(0)
                          : setSimpleElapsedSec(0)
                      }
                      aria-label="Reiniciar reproducción"
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                        darkStage
                          ? 'border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                      }`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {system === 'led' && mode === 'video' && videoEval.segment && (
                      <span
                        className={`text-xs font-medium truncate max-w-[260px] sm:max-w-md ${
                          darkStage ? 'text-neutral-300' : 'text-neutral-700'
                        }`}
                      >
                        Pantalla {videoEval.segmentIndex + 1}/{scenes.length}:{' '}
                        {videoEval.segment.summaryText}
                      </span>
                    )}
                  </div>

                  <span
                    className={`font-mono-tabular text-xs ${
                      darkStage ? 'text-neutral-400' : 'text-neutral-500'
                    }`}
                  >
                    {isValenciaCoche
                      ? `${valenciaCocheElapsedSec.toFixed(1)}s / ${valenciaCocheCycleDurationSec.toFixed(1)}s`
                      : system === 'valencia'
                      ? `${valenciaElapsedSec.toFixed(1)}s / ${valenciaCycleDurationSec.toFixed(1)}s`
                      : system === 'atocha'
                      ? `${atochaElapsedSec.toFixed(1)}s / ${atochaCycleDurationSec.toFixed(1)}s`
                      : system === 'adif'
                      ? adifStyle === 'classic'
                        ? `${adifYellowElapsedSec.toFixed(1)}s / ${adifYellowCycleDurationSec.toFixed(1)}s`
                        : adifStyle === 'platform'
                        ? `${adifPlatformElapsedSec.toFixed(1)}s / ${adifPlatformCycleDurationSec.toFixed(1)}s`
                        : `${adifElapsedSec.toFixed(1)}s / ${adifCycleDurationSec.toFixed(1)}s`
                      : system === 'renfe'
                      ? `${renfeElapsedSec.toFixed(1)}s / ${renfeCycleDurationSec.toFixed(1)}s`
                      : system === 'cercanias'
                      ? `${cercaniasElapsedSec.toFixed(1)}s / ${cercaniasCycleDurationSec.toFixed(1)}s`
                      : system === 'madrid'
                      ? madridStyle === 'station'
                        ? `${madridStationElapsedSec.toFixed(1)}s / ${madridStationCycleDurationSec.toFixed(1)}s`
                        : `${madridElapsedSec.toFixed(1)}s / ${madridCycleDurationSec.toFixed(1)}s`
                      : mode === 'video'
                      ? `${videoElapsedSec.toFixed(1)}s / ${videoTimeline.totalDurationSec.toFixed(1)}s`
                      : `${simpleElapsedSec.toFixed(1)}s / ${simpleCycleDurationSec.toFixed(1)}s`}
                  </span>
                </div>

                {system === 'led' && mode === 'video' && videoTimeline.segments.length > 0 && (
                  <div
                    aria-label="Fracciones del vídeo"
                    className="flex h-7 w-full overflow-hidden rounded-md border border-neutral-300/60"
                  >
                    {videoTimeline.segments.map((seg, idx) => {
                      const pct =
                        (seg.durationSec / videoTimeline.totalDurationSec) * 100;
                      const isCurrent = videoEval.segmentIndex === idx;
                      const localElapsed = Math.max(
                        0,
                        Math.min(seg.durationSec, videoElapsedSec - seg.startSec)
                      );
                      const fillPct =
                        videoElapsedSec >= seg.endSec
                          ? 100
                          : videoElapsedSec <= seg.startSec
                          ? 0
                          : (localElapsed / seg.durationSec) * 100;

                      return (
                        <button
                          key={seg.scene.id}
                          type="button"
                          onClick={() => handleJumpToScene(idx)}
                          style={{ width: `${pct}%` }}
                          className={`relative flex items-center justify-between px-2 text-[11px] font-medium cursor-pointer border-r last:border-r-0 transition-colors overflow-hidden ${
                            darkStage
                              ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                              : 'border-neutral-200 bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70'
                          }`}
                        >
                          <span
                            className={`absolute inset-y-0 left-0 pointer-events-none ${
                              isCurrent
                                ? 'bg-amber-500/25'
                                : darkStage
                                ? 'bg-neutral-700/40'
                                : 'bg-neutral-300/50'
                            }`}
                            style={{ width: `${fillPct}%` }}
                          />
                          <span className="relative z-10 truncate">
                            {idx + 1}. {seg.summaryText}
                          </span>
                          <span className="relative z-10 font-mono-tabular ml-1.5 opacity-70 shrink-0 hidden sm:inline">
                            {seg.durationSec.toFixed(1)}s
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <input
                  type="range"
                  aria-label="Posición del vídeo"
                  min={0}
                  max={
                    isValenciaCoche
                      ? Math.max(0.1, valenciaCocheCycleDurationSec)
                      : system === 'valencia'
                      ? Math.max(0.1, valenciaCycleDurationSec)
                      : system === 'atocha'
                      ? Math.max(0.1, atochaCycleDurationSec)
                      : system === 'adif'
                      ? adifStyle === 'classic'
                        ? Math.max(0.1, adifYellowCycleDurationSec)
                        : adifStyle === 'platform'
                        ? Math.max(0.1, adifPlatformCycleDurationSec)
                        : Math.max(0.1, adifCycleDurationSec)
                      : system === 'renfe'
                      ? Math.max(0.1, renfeCycleDurationSec)
                      : system === 'cercanias'
                      ? Math.max(0.1, cercaniasCycleDurationSec)
                      : system === 'madrid'
                      ? madridStyle === 'station'
                        ? Math.max(0.1, madridStationCycleDurationSec)
                        : Math.max(0.1, madridCycleDurationSec)
                      : mode === 'video'
                      ? Math.max(0.1, videoTimeline.totalDurationSec)
                      : Math.max(0.1, simpleCycleDurationSec)
                  }
                  step={0.05}
                  value={
                    isValenciaCoche
                      ? valenciaCocheElapsedSec
                      : system === 'valencia'
                      ? valenciaElapsedSec
                      : system === 'atocha'
                      ? atochaElapsedSec
                      : system === 'adif'
                      ? adifStyle === 'classic'
                        ? adifYellowElapsedSec
                        : adifStyle === 'platform'
                        ? adifPlatformElapsedSec
                        : adifElapsedSec
                      : system === 'renfe'
                      ? renfeElapsedSec
                      : system === 'cercanias'
                      ? cercaniasElapsedSec
                      : system === 'madrid'
                      ? madridStyle === 'station'
                        ? madridStationElapsedSec
                        : madridElapsedSec
                      : mode === 'video'
                      ? videoElapsedSec
                      : simpleElapsedSec
                  }
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (isValenciaCoche) {
                      setValenciaCochePlaying(false);
                      setValenciaCocheElapsedSec(val);
                    } else if (system === 'valencia') {
                      setValenciaPlaying(false);
                      setValenciaElapsedSec(val);
                    } else if (system === 'atocha') {
                      setAtochaPlaying(false);
                      setAtochaElapsedSec(val);
                    } else if (system === 'adif') {
                      if (adifStyle === 'classic') {
                        setAdifYellowPlaying(false);
                        setAdifYellowElapsedSec(val);
                      } else if (adifStyle === 'platform') {
                        setAdifPlatformPlaying(false);
                        setAdifPlatformElapsedSec(val);
                      } else {
                        setAdifPlaying(false);
                        setAdifElapsedSec(val);
                      }
                    } else if (system === 'renfe') {
                      setRenfePlaying(false);
                      setRenfeElapsedSec(val);
                    } else if (system === 'cercanias') {
                      setCercaniasPlaying(false);
                      setCercaniasElapsedSec(val);
                    } else if (system === 'madrid') {
                      if (madridStyle === 'station') {
                        setMadridStationPlaying(false);
                        setMadridStationElapsedSec(val);
                      } else {
                        setMadridPlaying(false);
                        setMadridElapsedSec(val);
                      }
                    } else if (mode === 'video') {
                      setVideoPlaying(false);
                      setVideoElapsedSec(val);
                    } else {
                      setSimplePlaying(false);
                      setSimpleElapsedSec(val);
                    }
                  }}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Stage Footer: Unboxed Metadata + Actions */}
          <div
            data-tour="controles"
            className={`mt-5 flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between ${
              darkStage ? 'border-neutral-800' : 'border-neutral-200'
            }`}
          >
            <div
              className={`flex flex-wrap items-center gap-2 text-xs sm:text-sm ${
                darkStage ? 'text-neutral-400' : 'text-neutral-600'
              }`}
            >
              {isValenciaCoche ? (
                <>
                  <span>
                    {valenciaCocheConfig.part === 'foco-reducido'
                      ? 'Metrovalencia · Coche · Foco reducido'
                      : 'Metrovalencia · Coche · Matrícula'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">156 × 15 LEDs</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {valenciaCocheConfig.part === 'foco-reducido'
                      ? `Rojos sin brillo (${valenciaCocheConfig.redSideCols} cols)`
                      : valenciaCocheConfig.redSidesMode === 'off'
                      ? 'Sin laterales rojos'
                      : valenciaCocheConfig.redSidesMode === 'matte'
                      ? `Rojos sin brillo (${valenciaCocheConfig.redSideCols} cols)`
                      : `Laterales rojos (${valenciaCocheConfig.redSideCols} cols)`}
                  </span>
                </>
              ) : system === 'valencia' ? (
                <>
                  <span>Metrovalencia · FGV</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">960 × 560 px</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {valenciaConfig.rows.some((r) => r.isArriving)
                      ? 'Parpadeo de llegada activo'
                      : '2 salidas'}
                  </span>
                </>
              ) : system === 'atocha' ? (
                <>
                  <span>Cercanías Madrid · Atocha</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">960 × 480 px</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {atochaConfig.trackLabel || 'Vía'} {atochaConfig.trackNumber || '8'}
                  </span>
                </>
              ) : system === 'adif' ? (
                adifStyle === 'classic' ? (
                  <>
                    <span>Adif Clásico</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">960 × 676 px</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {adifYellowConfig.rows.length} trenes
                    </span>
                  </>
                ) : adifStyle === 'platform' ? (
                  <>
                    <span>Adif Andén</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">960 × 344 px</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Vía {adifPlatformConfig.platformNumber || '—'} ·{' '}
                      {adifPlatformConfig.destinationText || 'Sin destino'}
                    </span>
                  </>
                ) : adifStyle === 'station' ? (
                  <>
                    <span>Adif Cartel Estación</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">960 × 156 px</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {adifStationConfig.stationName || 'València-Estació del Nord'}
                    </span>
                  </>
                ) : (
                  <>
                    <span>Alta Velocidad Adif</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">1280 × 720 px</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{adifConfig.rows.length} trenes</span>
                  </>
                )
              ) : system === 'renfe' ? (
                <>
                  <span>Renfe Media Distancia</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">800 × 600 px</span>
                  <span aria-hidden="true">·</span>
                  <span>Coche {renfeConfig.coachNumber || '1'}</span>
                </>
              ) : system === 'cercanias' ? (
                <>
                  <span>Renfe Cercanías · Civia</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">800 × 600 px</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {cercaniasConfig.lineCode || 'C1'} ·{' '}
                    {cercaniasConfig.destination || 'GANDIA'}
                  </span>
                </>
              ) : system === 'renfe-cartel' ? (
                <>
                  <span>Renfe Cercanías · Cartelería</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {renfeSignConfig.signWidth || 960} × {renfeSignConfig.signHeight || 156} px
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {renfeSignConfig.signKind === 'station'
                      ? renfeSignConfig.stationName || 'Estación'
                      : renfeSignConfig.signKind === 'wayfinding'
                      ? renfeSignConfig.wayfindingPrimary || 'Señalización'
                      : 'Direcciones de línea'}
                  </span>
                </>
              ) : system === 'madrid' ? (
                madridStyle === 'station' ? (
                  <>
                    <span>Metro de Madrid · Andén LED</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">960 × 288 px</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {madridStationCycleDurationSec.toFixed(1)} s/ciclo
                    </span>
                  </>
                ) : (
                  <>
                    <span>Metro de Madrid · LCD</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">800 × 600 px</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {madridCycleDurationSec.toFixed(1)} s/ciclo
                    </span>
                  </>
                )
              ) : (
                <>
                  <span className="font-mono-tabular">{built.columns} × 7 LEDs</span>
                  <span aria-hidden="true">·</span>
                  <span>{theme.label}</span>
                  {mode === 'video' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {videoTimeline.totalDurationSec.toFixed(1)} s totales
                      </span>
                    </>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  isValenciaCoche
                    ? setValenciaCocheWithFrame((prev) => !prev)
                    : system === 'valencia'
                    ? setValenciaWithFrame((prev) => !prev)
                    : system === 'atocha'
                    ? setAtochaWithFrame((prev) => !prev)
                    : system === 'adif'
                    ? setAdifWithFrame((prev) => !prev)
                    : system === 'renfe' ||
                      system === 'cercanias' ||
                      system === 'renfe-cartel'
                    ? setRenfeWithFrame((prev) => !prev)
                    : system === 'madrid'
                    ? setMadridWithFrame((prev) => !prev)
                    : setWithHousing((prev) => !prev)
                }
                className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : (isValenciaCoche
                        ? valenciaCocheWithFrame
                        : system === 'valencia'
                        ? valenciaWithFrame
                        : system === 'atocha'
                        ? atochaWithFrame
                        : system === 'adif'
                        ? adifWithFrame
                        : system === 'renfe' ||
                          system === 'cercanias' ||
                          system === 'renfe-cartel'
                        ? renfeWithFrame
                        : system === 'madrid'
                        ? madridWithFrame
                        : withHousing)
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {(isValenciaCoche
                  ? valenciaCocheWithFrame
                  : system === 'valencia'
                  ? valenciaWithFrame
                  : system === 'atocha'
                  ? atochaWithFrame
                  : system === 'adif'
                  ? adifWithFrame
                  : system === 'renfe' ||
                    system === 'cercanias' ||
                    system === 'renfe-cartel'
                  ? renfeWithFrame
                  : system === 'madrid'
                  ? madridWithFrame
                  : withHousing)
                  ? 'Panel sin marco'
                  : 'Con carcasa'}
              </button>

              <button
                type="button"
                onClick={() => setDarkStage((prev) => !prev)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {darkStage ? 'Fondo claro' : 'Fondo estación'}
              </button>

              <button
                type="button"
                onClick={handleCopyPng}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar PNG</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PNG</span>
              </button>

              {!isValenciaCoche &&
                !(system === 'adif' && adifStyle === 'station') &&
                system !== 'renfe-cartel' && (
              <>
              <button
                type="button"
                onClick={handlePreviewVideo}
                disabled={
                  mp4Progress !== null ||
                  (system === 'led' && mode === 'video' && scenes.length === 0)
                }
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-amber-400 hover:bg-neutral-800'
                    : 'border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `Render ${mp4Progress}%` : 'Ver vídeo MP4'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMp4}
                disabled={
                  mp4Progress !== null ||
                  (system === 'led' && mode === 'video' && scenes.length === 0)
                }
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-amber-600 bg-amber-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mp4Progress !== null ? `MP4 ${mp4Progress}%` : 'Descargar MP4'}
                </span>
              </button>
              </>
              )}

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  darkStage
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pantalla completa</span>
              </button>
            </div>
          </div>

          {actionError && (
            <p className="mt-3 text-xs text-red-600" role="alert">
              {actionError}
            </p>
          )}
        </section>

        {/* Main Workspace Card */}
        <section
          data-tour="editor"
          aria-label="Configuración"
          className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-7 space-y-6"
        >
          {/* ATOCHA CERCANÍAS WORKSPACE */}
          {system === 'atocha' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div data-tour="atocha-ejemplos" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Teleindicador de andén · Cercanías Atocha
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Personaliza la vía, el destino, el tiempo de espera y las paradas del aviso inferior.
                  </p>
                </div>

              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column: Header & Green Row */}
                <div data-tour="atocha-izquierda" className="space-y-5 lg:col-span-6">
                  <div className="space-y-3 border-b border-neutral-200 pb-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        Cabecera superior
                      </span>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700">
                        <input
                          type="checkbox"
                          checked={atochaConfig.showLogo}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({ showLogo: e.target.checked })
                          }
                          className="h-3.5 w-3.5 accent-[#E21A22]"
                        />
                        <span>Logo Cercanías</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div>
                        <label
                          htmlFor="atocha-track-label"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Etiqueta vía
                        </label>
                        <input
                          id="atocha-track-label"
                          type="text"
                          value={atochaConfig.trackLabel}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({ trackLabel: e.target.value })
                          }
                          placeholder="Vía"
                          className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="atocha-track-num"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Número vía
                        </label>
                        <input
                          id="atocha-track-num"
                          type="text"
                          value={atochaConfig.trackNumber}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({ trackNumber: e.target.value })
                          }
                          placeholder="8"
                          className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold font-mono-tabular text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="atocha-rh1"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Título dcha. 1
                        </label>
                        <input
                          id="atocha-rh1"
                          type="text"
                          value={atochaConfig.rightHeaderLine1}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({
                              rightHeaderLine1: e.target.value,
                            })
                          }
                          placeholder="Próximo"
                          className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="atocha-rh2"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Título dcha. 2
                        </label>
                        <input
                          id="atocha-rh2"
                          type="text"
                          value={atochaConfig.rightHeaderLine2}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({
                              rightHeaderLine2: e.target.value,
                            })
                          }
                          placeholder="tren"
                          className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Green LED Row */}
                  <div data-tour="atocha-verde" className="space-y-3">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Franja LED verde (destino y minutos)
                    </span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="atocha-dest"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Destino principal
                        </label>
                        <input
                          id="atocha-dest"
                          type="text"
                          value={atochaConfig.destinationText}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({
                              destinationText: e.target.value,
                            })
                          }
                          placeholder="MÓST.-EL SOTO"
                          className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="atocha-min"
                            className="text-xs font-medium text-neutral-700"
                          >
                            Minutos
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-neutral-600">
                            <input
                              type="checkbox"
                              checked={atochaConfig.blinkMinutes}
                              onChange={(e) =>
                                handleUpdateAtochaConfig({
                                  blinkMinutes: e.target.checked,
                                })
                              }
                              className="h-3.5 w-3.5 accent-[#E21A22]"
                            />
                            <span>Parpadeo</span>
                          </label>
                        </div>
                        <input
                          id="atocha-min"
                          type="text"
                          value={atochaConfig.minutesText}
                          onChange={(e) =>
                            handleUpdateAtochaConfig({ minutesText: e.target.value })
                          }
                          placeholder="2"
                          className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold font-mono-tabular text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Amber 2-Line LED */}
                <div data-tour="atocha-ambar" className="space-y-4 lg:col-span-6">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Panel LED ámbar (2 líneas)
                  </span>

                  <div>
                    <label
                      htmlFor="atocha-l1"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Línea 1 (cabecera fija)
                    </label>
                    <input
                      id="atocha-l1"
                      type="text"
                      value={atochaConfig.line1Text}
                      onChange={(e) =>
                        handleUpdateAtochaConfig({ line1Text: e.target.value })
                      }
                      placeholder="PROXIMO TREN:"
                      className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="atocha-l2"
                        className="text-xs font-medium text-neutral-700"
                      >
                        Línea 2 (paradas o aviso)
                      </label>

                      <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-50 p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateAtochaConfig({ animateLine2: true })
                          }
                          className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            atochaConfig.animateLine2
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          En movimiento
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateAtochaConfig({ animateLine2: false })
                          }
                          className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            !atochaConfig.animateLine2
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          Fijo
                        </button>
                      </div>
                    </div>

                    <input
                      id="atocha-l2"
                      type="text"
                      value={atochaConfig.line2Text}
                      onChange={(e) =>
                        handleUpdateAtochaConfig({ line2Text: e.target.value })
                      }
                      placeholder="EMBAJADORES, LAGUNA, ALUCHE, MJF. PP..."
                      className="min-h-[40px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E21A22] focus:outline-none"
                    />
                  </div>

                  {atochaConfig.animateLine2 && (
                    <div className="flex items-center gap-3 pt-1">
                      <label
                        htmlFor="atocha-speed"
                        className="text-xs font-medium text-neutral-600 whitespace-nowrap"
                      >
                        Velocidad
                      </label>
                      <input
                        id="atocha-speed"
                        type="range"
                        min={12}
                        max={60}
                        step={2}
                        value={atochaConfig.line2SpeedColsPerSec}
                        onChange={(e) =>
                          handleUpdateAtochaConfig({
                            line2SpeedColsPerSec: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#E21A22] cursor-pointer"
                      />
                      <span className="font-mono-tabular text-xs text-neutral-600 w-16 text-right">
                        {atochaConfig.line2SpeedColsPerSec} col/s
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <PlantillasGaleria
                selectedId={boardPresetIds['atocha'] ?? null}
                onSelect={(id) => {
                  const preset = ATOCHA_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setBoardPresetIds((prev) => ({ ...prev, 'atocha': id }));
                  setAtochaConfig({ ...createDefaultAtochaConfig(), ...preset.config });
                  setAtochaElapsedSec(0);
                }}
                items={ATOCHA_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  meta: 'Cercanías Atocha · Teleindicador de andén',
                  preview: (
                    <AtochaCercaniasCanvas config={{ ...createDefaultAtochaConfig(), ...preset.config }} elapsedSec={0} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* ADIF PLATFORM LED WORKSPACE */}
          {system === 'adif' && adifStyle === 'platform' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Teleindicador LED de andén · Adif
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Configura la hora, el servicio, el destino, el número de vía y las paradas desplazables.
                  </p>
                </div>

              </div>

              {/* Controls Grid */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left: Time, Train, Destination, Platform */}
                <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Datos del tren y vía
                    </h3>

                    <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateAdifPlatformConfig({
                            bilingualValencian: true,
                          })
                        }
                        className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                          adifPlatformConfig.bilingualValencian
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Valencià + Español + EN
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateAdifPlatformConfig({
                            bilingualValencian: false,
                          })
                        }
                        className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                          !adifPlatformConfig.bilingualValencian
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Español + EN
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                      <label
                        htmlFor="adif-plat-time"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Hora (LED ámbar)
                      </label>
                      <input
                        id="adif-plat-time"
                        type="text"
                        value={adifPlatformConfig.timeText}
                        disabled={adifPlatformConfig.useLiveClock}
                        onChange={(e) =>
                          handleUpdateAdifPlatformConfig({
                            timeText: e.target.value,
                          })
                        }
                        placeholder="17:35"
                        className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400 focus:border-[#1D5C34] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="adif-plat-train"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Tren / Servicio
                      </label>
                      <input
                        id="adif-plat-train"
                        type="text"
                        value={adifPlatformConfig.trainText}
                        onChange={(e) =>
                          handleUpdateAdifPlatformConfig({
                            trainText: e.target.value,
                          })
                        }
                        placeholder="CERCANIAS C1"
                        className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor="adif-plat-via"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Vía
                      </label>
                      <input
                        id="adif-plat-via"
                        type="text"
                        maxLength={4}
                        value={adifPlatformConfig.platformNumber}
                        onChange={(e) =>
                          handleUpdateAdifPlatformConfig({
                            platformNumber: e.target.value,
                          })
                        }
                        placeholder="4"
                        className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-bold font-mono-tabular text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="adif-plat-dest"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Destino
                    </label>
                    <input
                      id="adif-plat-dest"
                      type="text"
                      value={adifPlatformConfig.destinationText}
                      onChange={(e) =>
                        handleUpdateAdifPlatformConfig({
                          destinationText: e.target.value,
                        })
                      }
                      placeholder="GANDIA"
                      className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-700">
                      <input
                        type="checkbox"
                        checked={adifPlatformConfig.useLiveClock}
                        onChange={(e) =>
                          handleUpdateAdifPlatformConfig({
                            useLiveClock: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 accent-[#1D5C34]"
                      />
                      <span>Hora actual</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-700">
                      <input
                        type="checkbox"
                        checked={adifPlatformConfig.blinkClockColon}
                        onChange={(e) =>
                          handleUpdateAdifPlatformConfig({
                            blinkClockColon: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 accent-[#1D5C34]"
                      />
                      <span>Parpadeo :</span>
                    </label>
                  </div>
                </div>

                {/* Right: Scrolling stops & speed */}
                <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Paradas / Observaciones (LED inferior)
                    </h3>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-700">
                      <input
                        type="checkbox"
                        checked={adifPlatformConfig.scrollStops}
                        onChange={(e) => {
                          handleUpdateAdifPlatformConfig({
                            scrollStops: e.target.checked,
                          });
                          setAdifPlatformElapsedSec(0);
                        }}
                        className="h-3.5 w-3.5 accent-[#1D5C34]"
                      />
                      <span>Desplazar texto</span>
                    </label>
                  </div>

                  <div>
                    <label
                      htmlFor="adif-plat-stops"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Estaciones de parada o aviso
                    </label>
                    <textarea
                      id="adif-plat-stops"
                      rows={3}
                      value={adifPlatformConfig.stopsText}
                      onChange={(e) => {
                        handleUpdateAdifPlatformConfig({
                          stopsText: e.target.value,
                        });
                        setAdifPlatformElapsedSec(0);
                      }}
                      placeholder="ALFAFAR-BENETUSSER, MASSANASSA, CATARROJA, SILLA..."
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                    />
                  </div>

                  {adifPlatformConfig.scrollStops && (
                    <div className="flex items-center gap-3">
                      <label
                        htmlFor="adif-plat-speed"
                        className="text-xs font-medium text-neutral-700 whitespace-nowrap"
                      >
                        Velocidad
                      </label>
                      <input
                        id="adif-plat-speed"
                        type="range"
                        min={8}
                        max={40}
                        step={2}
                        value={adifPlatformConfig.stopsSpeedColsPerSec}
                        onChange={(e) =>
                          handleUpdateAdifPlatformConfig({
                            stopsSpeedColsPerSec: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#1D5C34] cursor-pointer"
                      />
                      <span className="font-mono-tabular text-xs text-neutral-600 w-16 text-right">
                        {adifPlatformConfig.stopsSpeedColsPerSec} col/s
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <PlantillasGaleria
                selectedId={boardPresetIds['adif-platform'] ?? null}
                onSelect={(id) => {
                  const preset = ADIF_PLATFORM_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setBoardPresetIds((prev) => ({ ...prev, 'adif-platform': id }));
                  setAdifPlatformConfig({ ...preset.config });
                  setAdifPlatformElapsedSec(0);
                }}
                items={ADIF_PLATFORM_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  meta: 'Adif · Teleindicador LED de andén',
                  preview: (
                    <AdifPlatformCanvas config={preset.config} elapsedSec={0} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* ADIF STATION SIGN WORKSPACE */}
          {system === 'adif' && adifStyle === 'station' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Cartel de estación · Adif
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Placa horizontal de estación con franja verde Adif y rotulación blanca.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 lg:col-span-7">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Rotulación de la estación
                  </h3>

                  <div>
                    <label
                      htmlFor="adif-station-name"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Nombre de la estación
                    </label>
                    <input
                      id="adif-station-name"
                      type="text"
                      value={adifStationConfig.stationName}
                      onChange={(e) =>
                        handleUpdateAdifStationConfig({
                          stationName: e.target.value,
                        })
                      }
                      placeholder="València-Estació del Nord"
                      className="min-h-[40px] w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adif-station-sub"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Subtítulo inferior (opcional)
                    </label>
                    <input
                      id="adif-station-sub"
                      type="text"
                      value={adifStationConfig.subtitleText}
                      onChange={(e) =>
                        handleUpdateAdifStationConfig({
                          subtitleText: e.target.value,
                        })
                      }
                      placeholder="Vacío por defecto"
                      className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 lg:col-span-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Diseño del cartel
                  </h3>

                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Franja verde Adif
                    </span>
                    <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                      {(
                        [
                          { id: 'left', label: 'Izquierda' },
                          { id: 'right', label: 'Derecha' },
                          { id: 'both', label: 'Ambos lados' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            handleUpdateAdifStationConfig({ stripeSide: opt.id })
                          }
                          className={`flex-1 cursor-pointer rounded py-1.5 font-medium transition-colors whitespace-nowrap ${
                            adifStationConfig.stripeSide === opt.id
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Alineación
                      </span>
                      <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { id: 'center', label: 'Centrado' },
                            { id: 'left', label: 'Izquierda' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              handleUpdateAdifStationConfig({
                                textAlign: opt.id,
                              })
                            }
                            className={`flex-1 cursor-pointer rounded py-1.5 font-medium transition-colors whitespace-nowrap ${
                              adifStationConfig.textAlign === opt.id
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Fondo
                      </span>
                      <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { id: 'dark', label: 'Oscuro' },
                            { id: 'green', label: 'Verde Adif' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              handleUpdateAdifStationConfig({
                                panelTheme: opt.id,
                              })
                            }
                            className={`flex-1 cursor-pointer rounded py-1.5 font-medium transition-colors whitespace-nowrap ${
                              adifStationConfig.panelTheme === opt.id
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <PlantillasGaleria
                selectedId={adifStationPresetId}
                onSelect={(id) => {
                  const preset = ADIF_STATION_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setAdifStationPresetId(id);
                  setAdifStationConfig({ ...preset.config });
                }}
                items={ADIF_STATION_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  description: preset.config.panelTheme === 'green' ? 'Placa verde Adif clásica' : 'Placa oscura con franja verde Adif',
                  meta: 'Adif · Cartel de estación · 960 × 156 px',
                  preview: (
                    <AdifStationSignCanvas config={preset.config} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* ADIF CLASSIC YELLOW WORKSPACE */}
          {system === 'adif' && adifStyle === 'classic' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div data-tour="adifc-ejemplos" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Pantalla clásica amarilla · Salidas / Llegadas Adif
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Personaliza la hora, salidas o llegadas y hasta 8 trenes con logotipo clásico de Renfe.
                  </p>
                </div>

              </div>

              {/* Header & Clock Toolbar */}
              <div data-tour="adifc-cabecera" className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-neutral-200 pb-5">
                <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1 w-fit">
                  {(
                    [
                      { val: 'departures', label: 'Salidas · NEXT DEPARTURES' },
                      { val: 'arrivals', label: 'Llegadas · NEXT ARRIVALS' },
                    ] as { val: 'departures' | 'arrivals'; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() =>
                        handleUpdateAdifYellowConfig({ boardMode: opt.val })
                      }
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        adifYellowConfig.boardMode === opt.val
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="adif-yel-clock"
                      className="text-xs font-medium text-neutral-600 whitespace-nowrap"
                    >
                      Reloj
                    </label>
                    <input
                      id="adif-yel-clock"
                      type="text"
                      value={adifYellowConfig.clockText}
                      disabled={adifYellowConfig.useLiveClock}
                      onChange={(e) =>
                        handleUpdateAdifYellowConfig({ clockText: e.target.value })
                      }
                      placeholder="09.00"
                      className="min-h-[38px] w-20 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400 focus:border-[#1D5C34] focus:outline-none"
                    />
                  </div>

                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={adifYellowConfig.useLiveClock}
                      onChange={(e) =>
                        handleUpdateAdifYellowConfig({
                          useLiveClock: e.target.checked,
                        })
                      }
                      className="h-3.5 w-3.5 accent-[#1D5C34]"
                    />
                    <span>Actual</span>
                  </label>

                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={adifYellowConfig.blinkClockDot}
                      onChange={(e) =>
                        handleUpdateAdifYellowConfig({
                          blinkClockDot: e.target.checked,
                        })
                      }
                      className="h-3.5 w-3.5 accent-[#1D5C34]"
                    />
                    <span>Parpadeo .</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleAddAdifYellowRow}
                    disabled={adifYellowConfig.rows.length >= 8}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir tren ({adifYellowConfig.rows.length}/8)</span>
                  </button>
                </div>
              </div>

              {/* Train Rows */}
              <div data-tour="adifc-trenes">
              {adifYellowConfig.rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50/70 py-10 px-4 text-center">
                  <p className="text-sm font-medium text-neutral-700">
                    No hay trenes en la pantalla amarilla en este momento.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddAdifYellowRow}
                    className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir primer tren</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
                  <div className="hidden lg:grid lg:grid-cols-12 gap-3 bg-neutral-50 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                    <div className="col-span-2">Hora</div>
                    <div className="col-span-3">
                      {adifYellowConfig.boardMode === 'arrivals'
                        ? 'Origen'
                        : 'Destino'}
                    </div>
                    <div className="col-span-3">Tren</div>
                    <div className="col-span-1">Vía</div>
                    <div className="col-span-2">Observaciones</div>
                    <div className="col-span-1 text-right">Orden</div>
                  </div>

                  <datalist id="adif-yel-obs-suggestions">
                    <option value="EST. 09.40" />
                    <option value="INMEDIATA" />
                    <option value="SUPRIMIDO" />
                    <option value="RETRASO 10 MIN" />
                  </datalist>

                  {adifYellowConfig.rows.map((row, idx) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2.5 px-3.5 py-2.5 lg:grid-cols-12 lg:items-center lg:gap-3 hover:bg-neutral-50/70 transition-colors"
                    >
                      <div className="lg:col-span-2">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Hora
                        </label>
                        <input
                          type="text"
                          aria-label={`Hora fila ${idx + 1}`}
                          value={row.time}
                          onChange={(e) =>
                            handleUpdateAdifYellowRow(row.id, {
                              time: e.target.value,
                            })
                          }
                          placeholder="09.05"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          {adifYellowConfig.boardMode === 'arrivals'
                            ? 'Origen'
                            : 'Destino'}
                        </label>
                        <input
                          type="text"
                          aria-label={`Destino fila ${idx + 1}`}
                          value={row.destination}
                          onChange={(e) =>
                            handleUpdateAdifYellowRow(row.id, {
                              destination: e.target.value,
                            })
                          }
                          placeholder="BARCELONA SANTS"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Tren
                        </label>
                        <select
                          aria-label={`Tren fila ${idx + 1}`}
                          value={row.operator}
                          onChange={(e) =>
                            handleUpdateAdifYellowRow(row.id, {
                              operator: e.target.value as ClassicTrainOperator,
                            })
                          }
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm font-medium text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        >
                          {(
                            Object.entries(CLASSIC_OPERATOR_LABELS) as [
                              ClassicTrainOperator,
                              string,
                            ][]
                          ).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-1">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Vía
                        </label>
                        <input
                          type="text"
                          aria-label={`Vía fila ${idx + 1}`}
                          value={row.platform}
                          onChange={(e) =>
                            handleUpdateAdifYellowRow(row.id, {
                              platform: e.target.value,
                            })
                          }
                          placeholder="9"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-2 flex items-center gap-2">
                        <input
                          type="text"
                          list="adif-yel-obs-suggestions"
                          aria-label={`Observaciones fila ${idx + 1}`}
                          value={row.observation}
                          onChange={(e) =>
                            handleUpdateAdifYellowRow(row.id, {
                              observation: e.target.value,
                            })
                          }
                          placeholder="EST. 09.40"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 placeholder:font-normal placeholder:text-neutral-400 focus:border-[#1D5C34] focus:outline-none"
                        />
                        <label
                          title="Parpadear aviso en vídeo"
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] text-neutral-500"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(row.blinkObservation)}
                            onChange={(e) =>
                              handleUpdateAdifYellowRow(row.id, {
                                blinkObservation: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5 accent-[#1D5C34]"
                          />
                          <span className="lg:hidden">Parpadeo</span>
                        </label>
                      </div>

                      <div className="lg:col-span-1 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveAdifYellowRow(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Subir fila ${idx + 1}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveAdifYellowRow(idx, 1)}
                          disabled={idx === adifYellowConfig.rows.length - 1}
                          aria-label={`Bajar fila ${idx + 1}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveAdifYellowRow(row.id)}
                          aria-label={`Eliminar fila ${idx + 1}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-neutral-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </div>
              <PlantillasGaleria
                selectedId={boardPresetIds['adif-yellow'] ?? null}
                onSelect={(id) => {
                  const preset = ADIF_YELLOW_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setBoardPresetIds((prev) => ({ ...prev, 'adif-yellow': id }));
                  setAdifYellowConfig({ ...preset.config, rows: preset.config.rows.map((r) => ({ ...r })) });
                  setAdifYellowElapsedSec(0);
                }}
                items={ADIF_YELLOW_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  meta: 'Adif · Pantalla clásica amarilla',
                  preview: (
                    <AdifYellowBoardCanvas config={preset.config} elapsedSec={0} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* ADIF ALTA VELOCIDAD WORKSPACE */}
          {system === 'adif' && adifStyle === 'modern' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div data-tour="adifav-ejemplos" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Panel de estación Alta Velocidad · Adif
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Personaliza la cabecera, el reloj, las salidas o llegadas y hasta 8 trenes en pantalla.
                  </p>
                </div>

              </div>

              {/* Header & Clock Toolbar */}
              <div data-tour="adifav-cabecera" className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-neutral-200 pb-5">
                <div className="flex flex-wrap items-center gap-4">
                  {/* Salidas / Llegadas */}
                  <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1">
                    {(
                      [
                        { val: 'departures', label: 'Salidas' },
                        { val: 'arrivals', label: 'Llegadas' },
                      ] as { val: AdifBoardMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => handleUpdateAdifConfig({ boardMode: opt.val })}
                        className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          adifConfig.boardMode === opt.val
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Bilingual toggle */}
                  <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1">
                    <button
                      type="button"
                      onClick={() => handleUpdateAdifConfig({ bilingualCatalan: true })}
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        adifConfig.bilingualCatalan
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Català + Español + EN
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateAdifConfig({ bilingualCatalan: false })}
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        !adifConfig.bilingualCatalan
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Español + EN
                    </button>
                  </div>
                </div>

                {/* Clock & Add Row */}
                <div data-tour="adifav-reloj" className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="adif-clock"
                      className="text-xs font-medium text-neutral-600 whitespace-nowrap"
                    >
                      Reloj
                    </label>
                    <input
                      id="adif-clock"
                      type="text"
                      value={adifConfig.clockText}
                      disabled={adifConfig.useLiveClock}
                      onChange={(e) =>
                        handleUpdateAdifConfig({ clockText: e.target.value })
                      }
                      placeholder="08:05"
                      className="min-h-[38px] w-20 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400 focus:border-[#1D5C34] focus:outline-none"
                    />
                  </div>

                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={adifConfig.useLiveClock}
                      onChange={(e) =>
                        handleUpdateAdifConfig({ useLiveClock: e.target.checked })
                      }
                      className="h-3.5 w-3.5 accent-[#1D5C34]"
                    />
                    <span>Actual</span>
                  </label>

                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={adifConfig.blinkClockColon}
                      onChange={(e) =>
                        handleUpdateAdifConfig({ blinkClockColon: e.target.checked })
                      }
                      className="h-3.5 w-3.5 accent-[#1D5C34]"
                    />
                    <span>Parpadeo :</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleAddAdifRow}
                    disabled={adifConfig.rows.length >= 8}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir tren ({adifConfig.rows.length}/8)</span>
                  </button>
                </div>
              </div>

              {/* Train Rows List */}
              <div data-tour="adifav-trenes">
              {adifConfig.rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50/70 py-10 px-4 text-center">
                  <p className="text-sm font-medium text-neutral-700">
                    No hay trenes en el panel en este momento.
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Añade un tren para mostrar su horario, destino, operador y vía.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddAdifRow}
                    className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir primer tren</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
                  <div className="hidden lg:grid lg:grid-cols-12 gap-3 bg-neutral-50 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                    <div className="col-span-1">Hora</div>
                    <div className="col-span-3">
                      {adifConfig.boardMode === 'arrivals' ? 'Origen' : 'Destino'}
                    </div>
                    <div className="col-span-2">Tren</div>
                    <div className="col-span-2">Número</div>
                    <div className="col-span-1">Vía</div>
                    <div className="col-span-2">Observaciones</div>
                    <div className="col-span-1 text-right">Orden</div>
                  </div>

                  <datalist id="adif-obs-suggestions">
                    <option value="- SALIDA INMEDIATA" />
                    <option value="SUPRIMIT" />
                    <option value="SUPRIMIDO" />
                    <option value="EMBARQUE" />
                    <option value="RETRASO 10 MIN" />
                  </datalist>

                  {adifConfig.rows.map((row, idx) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2.5 px-3.5 py-2.5 lg:grid-cols-12 lg:items-center lg:gap-3 hover:bg-neutral-50/70 transition-colors"
                    >
                      <div className="lg:col-span-1">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Hora
                        </label>
                        <input
                          type="text"
                          aria-label={`Hora fila ${idx + 1}`}
                          value={row.time}
                          onChange={(e) =>
                            handleUpdateAdifRow(row.id, { time: e.target.value })
                          }
                          placeholder="08:10"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          {adifConfig.boardMode === 'arrivals' ? 'Origen' : 'Destino'}
                        </label>
                        <input
                          type="text"
                          aria-label={`Destino fila ${idx + 1}`}
                          value={row.destination}
                          onChange={(e) =>
                            handleUpdateAdifRow(row.id, {
                              destination: e.target.value,
                            })
                          }
                          placeholder="MADRID PUERTA DE ATOCHA A"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-2">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Operador
                        </label>
                        <select
                          aria-label={`Operador fila ${idx + 1}`}
                          value={row.operator}
                          onChange={(e) =>
                            handleUpdateAdifRow(row.id, {
                              operator: e.target.value as TrainOperator,
                            })
                          }
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm font-medium text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        >
                          {(
                            Object.entries(OPERATOR_LABELS) as [
                              TrainOperator,
                              string,
                            ][]
                          ).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-2">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Número (usa / para 2 trenes)
                        </label>
                        <input
                          type="text"
                          aria-label={`Número fila ${idx + 1}`}
                          value={row.trainNumber}
                          onChange={(e) =>
                            handleUpdateAdifRow(row.id, {
                              trainNumber: e.target.value,
                            })
                          }
                          placeholder="03940 / 03990"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-mono-tabular text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-1">
                        <label className="block text-[11px] text-neutral-500 mb-1 lg:hidden">
                          Vía
                        </label>
                        <input
                          type="text"
                          aria-label={`Vía fila ${idx + 1}`}
                          value={row.platform}
                          onChange={(e) =>
                            handleUpdateAdifRow(row.id, { platform: e.target.value })
                          }
                          placeholder="6B"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold font-mono-tabular text-neutral-900 focus:border-[#1D5C34] focus:outline-none"
                        />
                      </div>

                      <div className="lg:col-span-2 flex items-center gap-2">
                        <input
                          type="text"
                          list="adif-obs-suggestions"
                          aria-label={`Observaciones fila ${idx + 1}`}
                          value={row.observation}
                          onChange={(e) =>
                            handleUpdateAdifRow(row.id, {
                              observation: e.target.value,
                            })
                          }
                          placeholder="- SALIDA INMEDIATA"
                          className="min-h-[38px] w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 placeholder:font-normal placeholder:text-neutral-400 focus:border-[#1D5C34] focus:outline-none"
                        />
                        <label
                          title="Parpadear aviso en vídeo"
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] text-neutral-500"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(row.blinkObservation)}
                            onChange={(e) =>
                              handleUpdateAdifRow(row.id, {
                                blinkObservation: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5 accent-[#1D5C34]"
                          />
                          <span className="lg:hidden">Parpadeo</span>
                        </label>
                      </div>

                      <div className="lg:col-span-1 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveAdifRow(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Subir fila ${idx + 1}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveAdifRow(idx, 1)}
                          disabled={idx === adifConfig.rows.length - 1}
                          aria-label={`Bajar fila ${idx + 1}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveAdifRow(row.id)}
                          aria-label={`Eliminar fila ${idx + 1}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-neutral-200 bg-white text-neutral-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </div>
              <PlantillasGaleria
                selectedId={boardPresetIds['adif-av'] ?? null}
                onSelect={(id) => {
                  const preset = ADIF_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setBoardPresetIds((prev) => ({ ...prev, 'adif-av': id }));
                  setAdifConfig({ ...preset.config, rows: preset.config.rows.map((r) => ({ ...r })) });
                  setAdifElapsedSec(0);
                }}
                items={ADIF_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  meta: 'Adif · Panel Alta Velocidad',
                  preview: (
                    <AdifAltaVelocidadCanvas config={preset.config} elapsedSec={0} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* RENFE MEDIA DISTANCIA WORKSPACE */}
          {system === 'renfe' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div data-tour="renfe-ejemplos" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Pantalla interior Renfe Media Distancia
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Personaliza la estación, el destino, el número de coche, la temperatura y el reloj.
                  </p>
                </div>

              </div>

              {/* Screen mode + Central message */}
              <div data-tour="renfe-central" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-2">
                        Pantalla central
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { val: 'next-stop', label: 'Próxima parada' },
                            { val: 'at-station', label: 'En estación' },
                            { val: 'speed', label: 'Velocidad' },
                            { val: 'cycle', label: 'Rotar (secuencia)' },
                            { val: 'custom', label: 'Texto libre' },
                          ] as { val: RenfeScreenMode; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => {
                              handleUpdateRenfeConfig({ screenMode: opt.val });
                              setRenfeElapsedSec(0);
                            }}
                            className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              renfeConfig.screenMode === opt.val
                                ? 'bg-[#7E0063] text-white'
                                : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {renfeConfig.screenMode === 'cycle' && (
                      <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-neutral-700">
                            Orden de pantallas en ciclo
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const first = renfeConfig.cycleFirstScreen ?? 'next-stop';
                              const second = renfeConfig.cycleSecondScreen ?? 'speed';
                              const d1 = renfeConfig.cycleFirstDurationSec ?? 6;
                              const d2 = renfeConfig.cycleSecondDurationSec ?? 4;
                              handleUpdateRenfeConfig({
                                cycleFirstScreen: second,
                                cycleSecondScreen: first,
                                cycleFirstDurationSec: d2,
                                cycleSecondDurationSec: d1,
                              });
                              setRenfeElapsedSec(0);
                            }}
                            className="cursor-pointer rounded border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                          >
                            Invertir orden
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono-tabular font-semibold text-neutral-500 w-5">
                              1ª
                            </span>
                            <select
                              aria-label="Primera pantalla en ciclo Renfe"
                              value={renfeConfig.cycleFirstScreen ?? 'next-stop'}
                              onChange={(e) => {
                                handleUpdateRenfeConfig({
                                  cycleFirstScreen: e.target.value as RenfeSlideId,
                                });
                                setRenfeElapsedSec(0);
                              }}
                              className="flex-1 rounded border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                            >
                              <option value="next-stop">Próxima parada</option>
                              <option value="at-station">En estación</option>
                              <option value="speed">Velocidad</option>
                              <option value="custom">Texto libre</option>
                            </select>
                            <input
                              type="number"
                              min={2}
                              max={20}
                              step={0.5}
                              aria-label="Duración primera pantalla"
                              value={renfeConfig.cycleFirstDurationSec ?? 6}
                              onChange={(e) =>
                                handleUpdateRenfeConfig({
                                  cycleFirstDurationSec: Math.max(
                                    2,
                                    Number(e.target.value) || 6
                                  ),
                                })
                              }
                              className="w-12 rounded border border-neutral-300 bg-white px-1.5 py-1.5 text-xs font-mono-tabular text-neutral-900"
                            />
                            <span className="text-[11px] text-neutral-500">s</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono-tabular font-semibold text-neutral-500 w-5">
                              2ª
                            </span>
                            <select
                              aria-label="Segunda pantalla en ciclo Renfe"
                              value={renfeConfig.cycleSecondScreen ?? 'speed'}
                              onChange={(e) => {
                                handleUpdateRenfeConfig({
                                  cycleSecondScreen: e.target.value as RenfeSlideId,
                                });
                                setRenfeElapsedSec(0);
                              }}
                              className="flex-1 rounded border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                            >
                              <option value="next-stop">Próxima parada</option>
                              <option value="at-station">En estación</option>
                              <option value="speed">Velocidad</option>
                              <option value="custom">Texto libre</option>
                            </select>
                            <input
                              type="number"
                              min={2}
                              max={20}
                              step={0.5}
                              aria-label="Duración segunda pantalla"
                              value={renfeConfig.cycleSecondDurationSec ?? 4}
                              onChange={(e) =>
                                handleUpdateRenfeConfig({
                                  cycleSecondDurationSec: Math.max(
                                    2,
                                    Number(e.target.value) || 4
                                  ),
                                })
                              }
                              className="w-12 rounded border border-neutral-300 bg-white px-1.5 py-1.5 text-xs font-mono-tabular text-neutral-900"
                            />
                            <span className="text-[11px] text-neutral-500">s</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {renfeConfig.screenMode === 'custom' ? (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="renfe-custom-1"
                            className="block text-xs font-medium text-neutral-700 mb-1"
                          >
                            Línea superior
                          </label>
                          <input
                            id="renfe-custom-1"
                            type="text"
                            value={renfeConfig.customLine1}
                            onChange={(e) =>
                              handleUpdateRenfeConfig({ customLine1: e.target.value })
                            }
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="renfe-custom-2"
                            className="block text-xs font-medium text-neutral-700 mb-1"
                          >
                            Texto destacado
                          </label>
                          <input
                            id="renfe-custom-2"
                            type="text"
                            value={renfeConfig.customLine2}
                            onChange={(e) =>
                              handleUpdateRenfeConfig({ customLine2: e.target.value })
                            }
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="renfe-station"
                              className="block text-xs font-medium text-neutral-700 mb-1"
                            >
                              Estación (texto grande)
                            </label>
                            <input
                              id="renfe-station"
                              type="text"
                              value={renfeConfig.stationName}
                              onChange={(e) =>
                                handleUpdateRenfeConfig({ stationName: e.target.value })
                              }
                              placeholder="CELRÀ"
                              className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                            />
                          </div>

                          {(renfeConfig.screenMode === 'speed' ||
                            renfeConfig.screenMode === 'cycle') && (
                            <div>
                              <label
                                htmlFor="renfe-speed"
                                className="block text-xs font-medium text-neutral-700 mb-1"
                              >
                                Velocidad (km/h)
                              </label>
                              <input
                                id="renfe-speed"
                                type="number"
                                min={0}
                                max={320}
                                value={renfeConfig.speedKmh}
                                onChange={(e) =>
                                  handleUpdateRenfeConfig({
                                    speedKmh: Math.max(0, Number(e.target.value) || 0),
                                  })
                                }
                                className="font-mono-tabular w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                              />
                            </div>
                          )}
                        </div>

                        {(renfeConfig.screenMode === 'next-stop' ||
                          renfeConfig.screenMode === 'cycle') && (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="renfe-h1"
                                className="block text-[11px] font-medium text-neutral-500 mb-1"
                              >
                                Título línea 1 (opcional)
                              </label>
                              <input
                                id="renfe-h1"
                                type="text"
                                value={renfeConfig.headerLine1}
                                onChange={(e) =>
                                  handleUpdateRenfeConfig({ headerLine1: e.target.value })
                                }
                                placeholder="Propera parada:"
                                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="renfe-h2"
                                className="block text-[11px] font-medium text-neutral-500 mb-1"
                              >
                                Título línea 2
                              </label>
                              <input
                                id="renfe-h2"
                                type="text"
                                value={renfeConfig.headerLine2}
                                onChange={(e) =>
                                  handleUpdateRenfeConfig({ headerLine2: e.target.value })
                                }
                                placeholder="Próxima parada:"
                                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                        {renfeConfig.screenMode === 'cycle' &&
                          (renfeConfig.cycleFirstScreen === 'custom' ||
                            renfeConfig.cycleSecondScreen === 'custom') && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-neutral-200/80 pt-3">
                              <div>
                                <label
                                  htmlFor="renfe-cycle-custom-1"
                                  className="block text-[11px] font-medium text-neutral-500 mb-1"
                                >
                                  Texto libre · línea superior
                                </label>
                                <input
                                  id="renfe-cycle-custom-1"
                                  type="text"
                                  value={renfeConfig.customLine1}
                                  onChange={(e) =>
                                    handleUpdateRenfeConfig({
                                      customLine1: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="renfe-cycle-custom-2"
                                  className="block text-[11px] font-medium text-neutral-500 mb-1"
                                >
                                  Texto libre · destacado
                                </label>
                                <input
                                  id="renfe-cycle-custom-2"
                                  type="text"
                                  value={renfeConfig.customLine2}
                                  onChange={(e) =>
                                    handleUpdateRenfeConfig({
                                      customLine2: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                                />
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  {/* Bottom Destination & Coach */}
                  <div data-tour="renfe-destino" className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-8">
                        <label
                          htmlFor="renfe-dest"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Destino (bloque morado inferior izq.)
                        </label>
                        <input
                          id="renfe-dest"
                          type="text"
                          value={renfeConfig.destinationText}
                          onChange={(e) =>
                            handleUpdateRenfeConfig({ destinationText: e.target.value })
                          }
                          placeholder="R11BARCELONA"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor="renfe-coach"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Número de coche
                        </label>
                        <input
                          id="renfe-coach"
                          type="text"
                          value={renfeConfig.coachNumber}
                          onChange={(e) =>
                            handleUpdateRenfeConfig({ coachNumber: e.target.value })
                          }
                          placeholder="1"
                          className="font-mono-tabular w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <span className="text-neutral-500">Idioma etiquetas:</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRenfeConfig({
                            headerLine1: 'Propera parada:',
                            headerLine2: 'Próxima parada:',
                            destLabel1: 'Destinació',
                            destLabel2: 'Destino',
                            coachLabel1: 'Cotxe',
                            coachLabel2: 'Coche',
                          })
                        }
                        className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                          renfeConfig.destLabel1 === 'Destinació'
                            ? 'bg-neutral-900 text-white'
                            : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        Català + Español
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRenfeConfig({
                            headerLine1: '',
                            headerLine2: 'Próxima parada:',
                            destLabel1: '',
                            destLabel2: 'Destino',
                            coachLabel1: '',
                            coachLabel2: 'Coche',
                          })
                        }
                        className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                          renfeConfig.destLabel1 === ''
                            ? 'bg-neutral-900 text-white'
                            : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        Solo Español
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Temp, Clock, Service Label */}
                <div data-tour="renfe-derecha" className="space-y-4 lg:col-span-5">
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="renfe-temp"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Temperatura
                        </label>
                        <input
                          id="renfe-temp"
                          type="text"
                          value={renfeConfig.temperatureText}
                          onChange={(e) =>
                            handleUpdateRenfeConfig({ temperatureText: e.target.value })
                          }
                          placeholder="+21°C"
                          className="font-mono-tabular w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="renfe-clock"
                            className="text-xs font-medium text-neutral-700"
                          >
                            Hora
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-neutral-600 select-none">
                            <input
                              type="checkbox"
                              checked={renfeConfig.useLiveClock}
                              onChange={(e) =>
                                handleUpdateRenfeConfig({
                                  useLiveClock: e.target.checked,
                                })
                              }
                              className="h-3.5 w-3.5 rounded border-neutral-300 text-[#7E0063]"
                            />
                            <span>Actual</span>
                          </label>
                        </div>
                        <input
                          id="renfe-clock"
                          type="text"
                          value={renfeConfig.clockText}
                          disabled={renfeConfig.useLiveClock}
                          onChange={(e) =>
                            handleUpdateRenfeConfig({ clockText: e.target.value })
                          }
                          placeholder="16:56"
                          className="font-mono-tabular w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500 focus:border-[#7E0063] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="renfe-service"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Subtítulo junto al logo
                      </label>
                      <input
                        id="renfe-service"
                        type="text"
                        value={renfeConfig.serviceLabel}
                        onChange={(e) =>
                          handleUpdateRenfeConfig({ serviceLabel: e.target.value })
                        }
                        placeholder="Media Distancia"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 select-none">
                        <input
                          type="checkbox"
                          checked={renfeConfig.blinkClockColon}
                          onChange={(e) =>
                            handleUpdateRenfeConfig({
                              blinkClockColon: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-neutral-300 text-[#7E0063]"
                        />
                        <span>Parpadeo de «:» en reloj</span>
                      </label>

                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-neutral-500">MP4:</span>
                        <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
                          {(
                            [
                              { value: 1, label: '1 ciclo' },
                              { value: 2, label: '2 ciclos' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setVideoLoops(opt.value)}
                              className={`min-h-[30px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                videoLoops === opt.value
                                  ? 'bg-white text-neutral-900 shadow-sm'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scrolling notice line below station name */}
              <div data-tour="renfe-aviso" className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <label
                    htmlFor="renfe-ticker"
                    className="text-xs font-semibold text-neutral-800"
                  >
                    Texto en movimiento debajo de la estación (ej: Final de trajecte / trayecto)
                  </label>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRenfeConfig({ animateTicker: true })
                        }
                        className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          renfeConfig.animateTicker
                            ? 'bg-white text-neutral-900 shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Se mueve ←
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRenfeConfig({ animateTicker: false })
                        }
                        className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          !renfeConfig.animateTicker
                            ? 'bg-white text-neutral-900 shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Fijo
                      </button>
                    </div>

                    {renfeConfig.animateTicker && (
                      <div className="flex items-center gap-2">
                        <span className="text-neutral-500">Velocidad:</span>
                        <input
                          type="range"
                          min={50}
                          max={240}
                          step={5}
                          value={renfeConfig.tickerSpeedPxPerSec}
                          onChange={(e) =>
                            handleUpdateRenfeConfig({
                              tickerSpeedPxPerSec: Number(e.target.value),
                            })
                          }
                          aria-label="Velocidad del texto en movimiento"
                          className="w-24 accent-[#7E0063] cursor-pointer"
                        />
                        <span className="font-mono-tabular w-12 text-neutral-700">
                          {renfeConfig.tickerSpeedPxPerSec} px/s
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <input
                  id="renfe-ticker"
                  type="text"
                  value={renfeConfig.tickerText}
                  onChange={(e) =>
                    handleUpdateRenfeConfig({ tickerText: e.target.value })
                  }
                  placeholder="Final de trajecte   Final de trayecto (déjalo vacío para ocultarlo)"
                  className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-900 focus:border-[#7E0063] focus:outline-none"
                />
              </div>
              <PlantillasGaleria
                selectedId={boardPresetIds['renfe-md'] ?? null}
                onSelect={(id) => {
                  const preset = RENFE_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setBoardPresetIds((prev) => ({ ...prev, 'renfe-md': id }));
                  setRenfeConfig({ ...createDefaultRenfeConfig(), ...preset.config });
                  setRenfeElapsedSec(0);
                }}
                items={RENFE_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  meta: 'Renfe Media Distancia · Pantalla interior',
                  preview: (
                    <RenfeMediaDistanciaCanvas config={{ ...createDefaultRenfeConfig(), ...preset.config }} elapsedSec={0} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* RENFE CERCANÍAS CIVIA TRAIN LCD WORKSPACE */}
          {system === 'cercanias' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Pantalla interior de tren Renfe Cercanías (Civia)
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Personaliza la línea, el destino, el termómetro inferior de paradas y el ciclo bilingüe.
                  </p>
                </div>

              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Columna izquierda: Cabecera y zona granate */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Línea y destino
                    </span>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <div className="sm:col-span-1">
                        <label
                          htmlFor="cercanias-line"
                          className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                        >
                          Línea
                        </label>
                        <input
                          id="cercanias-line"
                          type="text"
                          value={cercaniasConfig.lineCode}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              lineCode: e.target.value,
                            }))
                          }
                          placeholder="C1"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-bold text-neutral-900 uppercase focus:border-[#58A7E5] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label
                          htmlFor="cercanias-dest"
                          className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                        >
                          Destino principal
                        </label>
                        <input
                          id="cercanias-dest"
                          type="text"
                          value={cercaniasConfig.destination}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              destination: e.target.value,
                            }))
                          }
                          placeholder="GANDIA"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 uppercase focus:border-[#8E2525] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Contenido de la franja granate central
                      </span>
                      <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5">
                        {(
                          [
                            { val: 'destination', label: 'Destino' },
                            { val: 'next-stop', label: 'Próxima estación' },
                            { val: 'at-station', label: 'En estación' },
                            { val: 'cycle', label: 'Ciclo automático' },
                            { val: 'custom', label: 'Texto libre' },
                          ] as { val: CercaniasBannerMode; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => {
                              setCercaniasConfig((prev) => ({
                                ...prev,
                                bannerMode: opt.val,
                              }));
                              setCercaniasElapsedSec(0);
                            }}
                            className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              cercaniasConfig.bannerMode === opt.val
                                ? 'bg-[#8E2525] text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(cercaniasConfig.bannerMode === 'next-stop' ||
                      cercaniasConfig.bannerMode === 'cycle') && (
                      <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2.5">
                        <div>
                          <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                            Rótulo de próxima estación
                          </span>
                          <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-neutral-50 p-0.5">
                            {(
                              [
                                { val: 'en', label: 'NEXT STOP:' },
                                { val: 'val', label: 'PROPERA PARADA:' },
                                { val: 'es', label: 'PROXIMA ESTACION:' },
                                { val: 'cycle', label: 'Ciclo ES / VAL / EN' },
                              ] as { val: CercaniasNextStopLang; label: string }[]
                            ).map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() =>
                                  setCercaniasConfig((prev) => ({
                                    ...prev,
                                    nextStopLang: opt.val,
                                  }))
                                }
                                className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                  (cercaniasConfig.nextStopLang ?? 'en') === opt.val
                                    ? 'bg-[#8E2525] text-white'
                                    : 'text-neutral-600 hover:text-neutral-900'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(cercaniasConfig.showThermometerOnNextStop)}
                            onChange={(e) =>
                              setCercaniasConfig((prev) => ({
                                ...prev,
                                showThermometerOnNextStop: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 accent-[#8E2525] cursor-pointer"
                          />
                          <span>
                            Mostrar termómetro inferior en Próxima estación (si está desmarcado muestra franja gris y blanco como el Civia real)
                          </span>
                        </label>
                      </div>
                    )}

                    {cercaniasConfig.bannerMode === 'custom' && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="cercanias-custom-label"
                            className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1"
                          >
                            Etiqueta superior
                          </label>
                          <input
                            id="cercanias-custom-label"
                            type="text"
                            value={cercaniasConfig.customBannerLabel}
                            onChange={(e) =>
                              setCercaniasConfig((prev) => ({
                                ...prev,
                                customBannerLabel: e.target.value,
                              }))
                            }
                            placeholder="AVISO:"
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 uppercase focus:border-[#8E2525] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cercanias-custom-value"
                            className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1"
                          >
                            Texto principal
                          </label>
                          <input
                            id="cercanias-custom-value"
                            type="text"
                            value={cercaniasConfig.customBannerValue}
                            onChange={(e) =>
                              setCercaniasConfig((prev) => ({
                                ...prev,
                                customBannerValue: e.target.value,
                              }))
                            }
                            placeholder="FINAL DE TRAYECTO"
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 uppercase focus:border-[#8E2525] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                          Idioma de rótulos
                        </span>
                        <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5">
                          {(
                            [
                              { val: 'alternate', label: 'ES / VAL' },
                              { val: 'trilingual', label: 'ES / VAL / EN' },
                              { val: 'es', label: 'Solo ES' },
                              { val: 'val', label: 'Solo VAL' },
                              { val: 'en', label: 'Solo EN' },
                            ] as { val: CercaniasBilingualMode; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() =>
                                setCercaniasConfig((prev) => ({
                                  ...prev,
                                  bilingualMode: opt.val,
                                }))
                              }
                              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                cercaniasConfig.bilingualMode === opt.val
                                  ? 'bg-neutral-900 text-white'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer pt-4">
                        <input
                          type="checkbox"
                          checked={cercaniasConfig.lcdTint}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              lcdTint: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#58A7E5] cursor-pointer"
                        />
                        <span>Tono azulado pantalla LCD</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Columna derecha: Esquina superior derecha y ritmo */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Esquina superior derecha
                    </span>

                    <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5">
                      {(
                        [
                          { val: 'alternate', label: 'Alternar Temp / Hora' },
                          { val: 'temp', label: 'Solo Temp' },
                          { val: 'clock', label: 'Solo Hora' },
                          { val: 'custom', label: 'Libre' },
                        ] as { val: CercaniasRightCornerMode; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              rightCornerMode: opt.val,
                            }))
                          }
                          className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            cercaniasConfig.rightCornerMode === opt.val
                              ? 'bg-[#58A7E5] text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {cercaniasConfig.rightCornerMode === 'custom' && (
                      <div>
                        <label
                          htmlFor="cercanias-right-custom"
                          className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                        >
                          Texto esquina derecha
                        </label>
                        <input
                          id="cercanias-right-custom"
                          type="text"
                          value={cercaniasConfig.rightCornerCustomText || ''}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              rightCornerCustomText: e.target.value,
                            }))
                          }
                          placeholder="Ej: 17°C, :Y, COCHE 2"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#58A7E5] focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="cercanias-temp"
                          className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                        >
                          Temperatura
                        </label>
                        <input
                          id="cercanias-temp"
                          type="text"
                          value={cercaniasConfig.temperatureText}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              temperatureText: e.target.value,
                            }))
                          }
                          placeholder="17°C"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 font-mono-tabular focus:border-[#58A7E5] focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="cercanias-clock"
                            className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                          >
                            Hora
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={cercaniasConfig.useLiveClock}
                              onChange={(e) =>
                                setCercaniasConfig((prev) => ({
                                  ...prev,
                                  useLiveClock: e.target.checked,
                                }))
                              }
                              className="h-3.5 w-3.5 accent-[#58A7E5] cursor-pointer"
                            />
                            <span>Actual</span>
                          </label>
                        </div>
                        <input
                          id="cercanias-clock"
                          type="text"
                          value={cercaniasConfig.clockText}
                          disabled={cercaniasConfig.useLiveClock}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              clockText: e.target.value,
                            }))
                          }
                          placeholder="17:35"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 font-mono-tabular disabled:bg-neutral-100 disabled:text-neutral-400 focus:border-[#58A7E5] focus:outline-none"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cercaniasConfig.blinkClockColon}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            blinkClockColon: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#58A7E5] cursor-pointer"
                      />
                      <span>Parpadeo de los dos puntos del reloj</span>
                    </label>

                    <div className="pt-2 border-t border-neutral-200 flex items-center justify-between gap-3">
                      <label
                        htmlFor="cercanias-speed"
                        className="text-xs font-medium text-neutral-700"
                      >
                        Duración por página
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="cercanias-speed"
                          type="range"
                          min={2}
                          max={10}
                          step={1}
                          value={cercaniasConfig.pageDurationSec}
                          onChange={(e) =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              pageDurationSec: Number(e.target.value),
                            }))
                          }
                          className="w-24 accent-[#8E2525] cursor-pointer"
                        />
                        <span className="font-mono-tabular text-xs font-medium text-neutral-700 w-8 text-right">
                          {cercaniasConfig.pageDurationSec}s
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Personalización completa de cabecera superior y colores */}
              <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                      Cabecera superior, colores y tipografía
                    </span>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Personaliza los textos y colores de cada zona de la pantalla (barra superior, franja central y termómetro).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCercaniasConfig((prev) => ({
                        ...prev,
                        headerLabelOverride: undefined,
                        headerValueOverride: undefined,
                        headerBgColor: undefined,
                        headerLineBgColor: undefined,
                        headerRightBgColor: undefined,
                        headerTextColor: undefined,
                        headerLineTextColor: undefined,
                        headerDividerColor: undefined,
                        headerDividerWidth: 2,
                        bannerBgColor: undefined,
                        bannerTextColor: undefined,
                        thermometerColor: undefined,
                        bottomBgColor: undefined,
                        bottomTextColor: undefined,
                        frameSquareColor: undefined,
                        fontFamily: 'jakarta',
                      }))
                    }
                    className="cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Restablecer colores
                  </button>
                </div>

                {/* Textos independientes de cabecera y divisorias */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="cercanias-header-label-ov"
                      className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1"
                    >
                      Rótulo cabecera (opcional)
                    </label>
                    <input
                      id="cercanias-header-label-ov"
                      type="text"
                      value={cercaniasConfig.headerLabelOverride || ''}
                      onChange={(e) =>
                        setCercaniasConfig((prev) => ({
                          ...prev,
                          headerLabelOverride: e.target.value,
                        }))
                      }
                      placeholder="Auto (DESTINO:)"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 uppercase focus:border-[#58A7E5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cercanias-header-val-ov"
                      className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1"
                    >
                      Destino cabecera (opcional)
                    </label>
                    <input
                      id="cercanias-header-val-ov"
                      type="text"
                      value={cercaniasConfig.headerValueOverride || ''}
                      onChange={(e) =>
                        setCercaniasConfig((prev) => ({
                          ...prev,
                          headerValueOverride: e.target.value,
                        }))
                      }
                      placeholder="Auto (igual que destino)"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 uppercase focus:border-[#58A7E5] focus:outline-none"
                    />
                  </div>
                  <div className="rounded-md border border-neutral-200 bg-white px-3 py-2 flex flex-col justify-center">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label
                        htmlFor="cercanias-divider-w"
                        className="font-medium text-neutral-700"
                      >
                        Líneas divisorias
                      </label>
                      <span className="font-mono-tabular text-neutral-600">
                        {cercaniasConfig.headerDividerWidth ?? 2} px
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color de líneas divisorias de cabecera"
                        disabled={(cercaniasConfig.headerDividerWidth ?? 2) === 0}
                        value={cercaniasConfig.headerDividerColor || '#1F2937'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerDividerColor: e.target.value,
                          }))
                        }
                        className="h-6 w-8 shrink-0 cursor-pointer rounded border border-neutral-300 bg-white p-0.5 disabled:opacity-40"
                      />
                      <input
                        id="cercanias-divider-w"
                        type="range"
                        min={0}
                        max={6}
                        step={1}
                        value={cercaniasConfig.headerDividerWidth ?? 2}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerDividerWidth: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#58A7E5] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Paleta rápida para cabecera */}
                <div className="flex flex-wrap items-center gap-2 rounded-md border border-neutral-200 bg-white px-3 py-2.5">
                  <span className="text-xs font-medium text-neutral-700 mr-1">
                    Color rápido cabecera:
                  </span>
                  {[
                    { label: 'C1 Celeste clásico', color: '#58A7E5' },
                    { label: 'Azul Cercanías', color: '#2187E7' },
                    { label: 'C2 Naranja', color: '#F39347' },
                    { label: 'C2 Dorado', color: '#D49E1A' },
                    { label: 'C3 Morado', color: '#9C3D95' },
                    { label: 'C4 Añil', color: '#2D3FA0' },
                    { label: 'C5 Rojo', color: '#E53935' },
                    { label: 'C6 Verde', color: '#2B9348' },
                    { label: 'Oscuro', color: '#1F2937' },
                  ].map((swatch) => (
                    <button
                      key={swatch.color}
                      type="button"
                      title={swatch.label}
                      aria-label={swatch.label}
                      onClick={() =>
                        setCercaniasConfig((prev) => ({
                          ...prev,
                          headerBgColor: swatch.color,
                        }))
                      }
                      className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                        (cercaniasConfig.headerBgColor || '#58A7E5').toLowerCase() ===
                        swatch.color.toLowerCase()
                          ? 'scale-110 border-neutral-900 ring-2 ring-neutral-900/20'
                          : 'border-neutral-300'
                      }`}
                      style={{ backgroundColor: swatch.color }}
                    />
                  ))}
                </div>

                {/* Selectores de color de toda la pantalla */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-neutral-700">
                        Fondo cabecera
                      </span>
                      {cercaniasConfig.headerBgColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              headerBgColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[10px] text-neutral-500 hover:text-neutral-900"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color fondo cabecera"
                        value={cercaniasConfig.headerBgColor || '#58A7E5'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerBgColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.headerBgColor || '#58A7E5'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-neutral-700">
                        Celda línea (C1)
                      </span>
                      {cercaniasConfig.headerLineBgColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              headerLineBgColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[10px] text-neutral-500 hover:text-neutral-900"
                        >
                          Igual
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color fondo celda línea"
                        value={
                          cercaniasConfig.headerLineBgColor ||
                          cercaniasConfig.headerBgColor ||
                          '#58A7E5'
                        }
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerLineBgColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.headerLineBgColor || 'Igual'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-neutral-700">
                        Celda derecha
                      </span>
                      {cercaniasConfig.headerRightBgColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              headerRightBgColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[10px] text-neutral-500 hover:text-neutral-900"
                        >
                          Igual
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color fondo celda derecha"
                        value={
                          cercaniasConfig.headerRightBgColor ||
                          cercaniasConfig.headerBgColor ||
                          '#58A7E5'
                        }
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerRightBgColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.headerRightBgColor || 'Igual'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <span className="block text-[11px] font-medium text-neutral-700">
                      Texto cabecera
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color texto cabecera"
                        value={cercaniasConfig.headerTextColor || '#FFFFFF'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerTextColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.headerTextColor || '#FFFFFF'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-neutral-700">
                        Texto línea (C1)
                      </span>
                      {cercaniasConfig.headerLineTextColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              headerLineTextColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[10px] text-neutral-500 hover:text-neutral-900"
                        >
                          Igual
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color texto línea"
                        value={
                          cercaniasConfig.headerLineTextColor ||
                          cercaniasConfig.headerTextColor ||
                          '#FFFFFF'
                        }
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            headerLineTextColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.headerLineTextColor || 'Igual'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <span className="block text-[11px] font-medium text-neutral-700">
                      Fondo franja central
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color fondo franja central"
                        value={cercaniasConfig.bannerBgColor || '#8E2525'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            bannerBgColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.bannerBgColor || '#8E2525'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <span className="block text-[11px] font-medium text-neutral-700">
                      Texto franja central
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color texto franja central"
                        value={cercaniasConfig.bannerTextColor || '#FFFFFF'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            bannerTextColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.bannerTextColor || '#FFFFFF'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <span className="block text-[11px] font-medium text-neutral-700">
                      Barra termómetro
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color barra termómetro"
                        value={cercaniasConfig.thermometerColor || '#F59E0B'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            thermometerColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.thermometerColor || '#F59E0B'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <span className="block text-[11px] font-medium text-neutral-700">
                      Cuadro marcador
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color cuadro marcador"
                        value={cercaniasConfig.frameSquareColor || '#000000'}
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            frameSquareColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.frameSquareColor || '#000000'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-neutral-700">
                        Fondo inferior
                      </span>
                      {cercaniasConfig.bottomBgColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              bottomBgColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[10px] text-neutral-500 hover:text-neutral-900"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color fondo inferior"
                        value={
                          cercaniasConfig.bottomBgColor ||
                          (cercaniasConfig.lcdTint ? '#AFC5DC' : '#FFFFFF')
                        }
                        onChange={(e) =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            bottomBgColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 truncate">
                        {cercaniasConfig.bottomBgColor || 'Auto'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-neutral-700">
                      Texto paradas:
                    </span>
                    <input
                      type="color"
                      aria-label="Color texto de paradas"
                      value={cercaniasConfig.bottomTextColor || '#111827'}
                      onChange={(e) =>
                        setCercaniasConfig((prev) => ({
                          ...prev,
                          bottomTextColor: e.target.value,
                        }))
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-neutral-700">
                      Tipografía:
                    </span>
                    <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                      {(
                        [
                          { val: 'jakarta', label: 'Jakarta' },
                          { val: 'inter', label: 'Inter' },
                          { val: 'arial', label: 'Arial' },
                        ] as { val: CercaniasFontFamily; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              fontFamily: opt.val,
                            }))
                          }
                          className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                            (cercaniasConfig.fontFamily || 'jakarta') === opt.val
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Termómetro inferior de paradas */}
              <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Termómetro de paradas (4 visibles por página)
                    </span>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Haz clic en una parada para marcarla como estación actual (recuadro negro).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            autoPaginateStops: true,
                          }))
                        }
                        className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                          cercaniasConfig.autoPaginateStops
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Paginación automática
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCercaniasConfig((prev) => ({
                            ...prev,
                            autoPaginateStops: false,
                          }))
                        }
                        className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                          !cercaniasConfig.autoPaginateStops
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Página fija
                      </button>
                    </div>

                    {!cercaniasConfig.autoPaginateStops && cercaniasTotalStopPages > 1 && (
                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {Array.from({ length: cercaniasTotalStopPages }).map((_, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() =>
                              setCercaniasConfig((prev) => ({
                                ...prev,
                                pinnedStopPage: pIdx,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                              Math.min(
                                cercaniasConfig.pinnedStopPage,
                                cercaniasTotalStopPages - 1
                              ) === pIdx
                                ? 'bg-amber-600 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            Pág. {pIdx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-neutral-200 bg-white px-3 py-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cercaniasConfig.frameFinalStop !== false}
                      onChange={(e) =>
                        setCercaniasConfig((prev) => ({
                          ...prev,
                          frameFinalStop: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-neutral-900 cursor-pointer"
                    />
                    <span>Cuadro negro en la última parada (ej. Gandia)</span>
                  </label>
                  <span className="text-[11px] text-neutral-500">
                    También puedes fijar el cuadro negro manualmente en cualquier parada con el botón □.
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {cercaniasConfig.stops.map((stop, idx) => {
                    const isCurrent = idx === cercaniasConfig.currentStopIndex;
                    const isFinalStop =
                      cercaniasConfig.stops.length > 1 &&
                      idx === cercaniasConfig.stops.length - 1;
                    const isExtraFramed =
                      cercaniasConfig.extraFramedStops?.includes(idx) ?? false;
                    const hasBlackFrame =
                      isCurrent ||
                      (cercaniasConfig.frameFinalStop !== false && isFinalStop) ||
                      isExtraFramed;

                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 rounded-md border bg-white px-2.5 py-1.5 ${
                          hasBlackFrame
                            ? 'border-neutral-900 ring-1 ring-neutral-900/15'
                            : 'border-neutral-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              currentStopIndex: idx,
                            }))
                          }
                          title="Marcar como estación actual"
                          className={`h-6 w-6 shrink-0 cursor-pointer rounded text-[11px] font-bold transition-colors ${
                            isCurrent
                              ? 'bg-neutral-900 text-amber-400'
                              : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                          }`}
                        >
                          {idx + 1}
                        </button>
                        <input
                          type="text"
                          value={stop}
                          aria-label={`Parada ${idx + 1}`}
                          onChange={(e) => {
                            const nextStops = [...cercaniasConfig.stops];
                            nextStops[idx] = e.target.value;
                            setCercaniasConfig((prev) => ({
                              ...prev,
                              stops: nextStops,
                            }));
                          }}
                          className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-neutral-900 uppercase focus:outline-none"
                        />
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isFinalStop && !isExtraFramed && cercaniasConfig.frameFinalStop !== false) {
                                setCercaniasConfig((prev) => ({
                                  ...prev,
                                  frameFinalStop: false,
                                }));
                                return;
                              }
                              setCercaniasConfig((prev) => {
                                const current = prev.extraFramedStops ?? [];
                                const exists = current.includes(idx);
                                return {
                                  ...prev,
                                  extraFramedStops: exists
                                    ? current.filter((i) => i !== idx)
                                    : [...current, idx],
                                };
                              });
                            }}
                            title={
                              hasBlackFrame
                                ? 'Quitar cuadro negro de esta parada'
                                : 'Mostrar cuadro negro en esta parada'
                            }
                            className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-bold transition-colors shrink-0 ${
                              hasBlackFrame
                                ? 'border-neutral-900 bg-neutral-900 text-amber-400'
                                : 'border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-400 hover:text-neutral-800'
                            }`}
                          >
                            □
                          </button>
                        )}
                        {cercaniasConfig.stops.length > 2 && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextStops = cercaniasConfig.stops.filter(
                                (_, i) => i !== idx
                              );
                              setCercaniasConfig((prev) => ({
                                ...prev,
                                stops: nextStops,
                                currentStopIndex: Math.min(
                                  prev.currentStopIndex,
                                  Math.max(0, nextStops.length - 1)
                                ),
                                extraFramedStops: (prev.extraFramedStops ?? [])
                                  .filter((i) => i !== idx)
                                  .map((i) => (i > idx ? i - 1 : i)),
                              }));
                            }}
                            aria-label={`Eliminar parada ${stop}`}
                            className="cursor-pointer rounded p-1 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      setCercaniasConfig((prev) => ({
                        ...prev,
                        stops: [...prev.stops, 'NUEVA EST.'],
                      }))
                    }
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir parada</span>
                  </button>
                </div>
              </div>
              <PlantillasGaleria
                selectedId={boardPresetIds['cercanias-tren'] ?? null}
                onSelect={(id) => {
                  const preset = CERCANIAS_TRAIN_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setBoardPresetIds((prev) => ({ ...prev, 'cercanias-tren': id }));
                  setCercaniasConfig({ ...createDefaultCercaniasConfig(), ...preset.config });
                  setCercaniasElapsedSec(0);
                }}
                items={CERCANIAS_TRAIN_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  meta: 'Renfe Cercanías · Pantalla de tren Civia',
                  preview: (
                    <RenfeCercaniasTrainCanvas config={{ ...createDefaultCercaniasConfig(), ...preset.config }} elapsedSec={0} withFrame={false} className="w-full" />
                  ),
                }))}
              />
            </div>
          )}

          {/* RENFE CERCANÍAS STATION SIGNAGE WORKSPACE */}
          {system === 'renfe-cartel' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Cartelería de estación · Renfe Cercanías
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Personaliza completamente textos, colores, tamaño del cartel, fuente, alineación, flechas y bordes.
                  </p>
                </div>

              </div>

              {/* Selector de tipo de cartel */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-neutral-200 bg-neutral-50/70 p-4">
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                    Tipo de cartel
                  </span>
                  <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5">
                    {(
                      [
                        { val: 'lines', label: 'Blanco · Líneas' },
                        { val: 'badges', label: 'Blanco · Pastillas' },
                        { val: 'station', label: 'Rojo · Estación' },
                        { val: 'split', label: 'Mixto Rojo + Blanco' },
                        { val: 'wayfinding', label: 'Gris · Salida' },
                      ] as { val: RenfeSignKind; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            signKind: opt.val,
                          }))
                        }
                        className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          renfeSignConfig.signKind === opt.val
                            ? 'bg-[#EE3228] text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {renfeSignConfig.signKind !== 'station' &&
                  renfeSignConfig.signKind !== 'split' && (
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={renfeSignConfig.redSideCaps}
                      onChange={(e) =>
                        setRenfeSignConfig((prev) => ({
                          ...prev,
                          redSideCaps: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#EE3228] cursor-pointer"
                    />
                    <span>Franjas laterales Cercanías</span>
                  </label>
                )}
              </div>

              {/* Editor para Cartel blanco de líneas */}
              {renfeSignConfig.signKind === 'lines' && (
                <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Líneas y destinos (hasta 4 filas)
                    </span>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'left', label: 'Izquierda' },
                            { val: 'center', label: 'Centrado' },
                            { val: 'right', label: 'Derecha' },
                          ] as { val: RenfeSignAlign; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                linesAlign: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                              renfeSignConfig.linesAlign === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'none', label: 'Sin flecha' },
                            { val: 'left', label: '←' },
                            { val: 'right', label: '→' },
                          ] as { val: RenfeSignArrow; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                linesArrow: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                              renfeSignConfig.linesArrow === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {renfeSignConfig.lines.map((row, idx) => (
                      <div
                        key={row.id}
                        className="flex flex-col gap-2.5 rounded-md border border-neutral-200 bg-white p-3 sm:flex-row sm:items-center"
                      >
                        <input
                          type="text"
                          value={row.lineCode}
                          aria-label={`Línea fila ${idx + 1}`}
                          onChange={(e) => {
                            const next = [...renfeSignConfig.lines];
                            next[idx] = { ...row, lineCode: e.target.value };
                            setRenfeSignConfig((prev) => ({ ...prev, lines: next }));
                          }}
                          placeholder="C-1"
                          className="w-full sm:w-24 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-bold text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={row.destination}
                          aria-label={`Destino fila ${idx + 1}`}
                          onChange={(e) => {
                            const next = [...renfeSignConfig.lines];
                            next[idx] = { ...row, destination: e.target.value };
                            setRenfeSignConfig((prev) => ({ ...prev, lines: next }));
                          }}
                          placeholder="València Nord"
                          className="flex-1 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          {CERCANIAS_LINE_COLOR_PRESETS.map((swatch) => (
                            <button
                              key={swatch.color}
                              type="button"
                              title={swatch.label}
                              aria-label={swatch.label}
                              onClick={() => {
                                const next = [...renfeSignConfig.lines];
                                next[idx] = { ...row, color: swatch.color };
                                setRenfeSignConfig((prev) => ({ ...prev, lines: next }));
                              }}
                              className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                                row.color.toLowerCase() === swatch.color.toLowerCase()
                                  ? 'scale-110 border-neutral-900 ring-2 ring-neutral-900/20'
                                  : 'border-neutral-300'
                              }`}
                              style={{ backgroundColor: swatch.color }}
                            />
                          ))}
                          <input
                            type="color"
                            value={row.color}
                            aria-label={`Color personalizado fila ${idx + 1}`}
                            onChange={(e) => {
                              const next = [...renfeSignConfig.lines];
                              next[idx] = { ...row, color: e.target.value };
                              setRenfeSignConfig((prev) => ({ ...prev, lines: next }));
                            }}
                            className="h-7 w-7 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                          />
                          {renfeSignConfig.lines.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setRenfeSignConfig((prev) => ({
                                  ...prev,
                                  lines: prev.lines.filter((_, i) => i !== idx),
                                }))
                              }
                              aria-label="Eliminar fila"
                              className="cursor-pointer rounded p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {renfeSignConfig.lines.length < 4 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            lines: [
                              ...prev.lines,
                              {
                                id: `l-${Date.now()}`,
                                lineCode: `C-${prev.lines.length + 1}`,
                                destination: 'València Nord',
                                color:
                                  CERCANIAS_LINE_COLOR_PRESETS[
                                    prev.lines.length %
                                      CERCANIAS_LINE_COLOR_PRESETS.length
                                  ].color,
                              },
                            ],
                          }))
                        }
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Añadir línea</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Editor para Cartel blanco con pastillas ovaladas ([C-1][C-2] València Nord) */}
              {renfeSignConfig.signKind === 'badges' && (
                <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/60 p-4">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div>
                      <label
                        htmlFor="renfe-badges-dest"
                        className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                      >
                        Destino común
                      </label>
                      <input
                        id="renfe-badges-dest"
                        type="text"
                        value={renfeSignConfig.badgesDestination}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            badgesDestination: e.target.value,
                          }))
                        }
                        placeholder="València Nord"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Alineación
                      </span>
                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'left', label: 'Izquierda' },
                            { val: 'center', label: 'Centrado' },
                            { val: 'right', label: 'Derecha' },
                          ] as { val: RenfeSignAlign; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                badgesAlign: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1.5 font-medium transition-colors ${
                              (renfeSignConfig.badgesAlign || 'center') === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Flecha direccional
                      </span>
                      <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'none', label: 'Sin' },
                            { val: 'left', label: '←' },
                            { val: 'right', label: '→' },
                            { val: 'up', label: '↑' },
                            { val: 'down', label: '↓' },
                          ] as { val: RenfeSignArrow; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                badgesArrow: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1.5 font-medium transition-colors ${
                              renfeSignConfig.badgesArrow === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Pastillas de línea (hasta 6)
                    </span>
                    {renfeSignConfig.badges.map((badge, idx) => (
                      <div
                        key={badge.id}
                        className="flex flex-wrap items-center gap-2.5 rounded-md border border-neutral-200 bg-white p-2.5"
                      >
                        <input
                          type="text"
                          value={badge.code}
                          aria-label={`Pastilla ${idx + 1}`}
                          onChange={(e) => {
                            const next = [...renfeSignConfig.badges];
                            next[idx] = { ...badge, code: e.target.value };
                            setRenfeSignConfig((prev) => ({ ...prev, badges: next }));
                          }}
                          placeholder="C-1"
                          className="w-24 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-bold text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          {CERCANIAS_LINE_COLOR_PRESETS.map((swatch) => (
                            <button
                              key={swatch.color}
                              type="button"
                              title={swatch.label}
                              aria-label={swatch.label}
                              onClick={() => {
                                const next = [...renfeSignConfig.badges];
                                next[idx] = {
                                  ...badge,
                                  bgColor: swatch.color,
                                  textColor: swatch.text,
                                };
                                setRenfeSignConfig((prev) => ({ ...prev, badges: next }));
                              }}
                              className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                                badge.bgColor.toLowerCase() === swatch.color.toLowerCase()
                                  ? 'scale-110 border-neutral-900 ring-2 ring-neutral-900/20'
                                  : 'border-neutral-300'
                              }`}
                              style={{ backgroundColor: swatch.color }}
                            />
                          ))}
                          <input
                            type="color"
                            value={badge.bgColor}
                            aria-label={`Color pastilla ${idx + 1}`}
                            onChange={(e) => {
                              const next = [...renfeSignConfig.badges];
                              next[idx] = { ...badge, bgColor: e.target.value };
                              setRenfeSignConfig((prev) => ({ ...prev, badges: next }));
                            }}
                            className="h-7 w-7 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...renfeSignConfig.badges];
                            next[idx] = {
                              ...badge,
                              textColor:
                                badge.textColor === '#FFFFFF' ? '#2E2A24' : '#FFFFFF',
                            };
                            setRenfeSignConfig((prev) => ({ ...prev, badges: next }));
                          }}
                          className="cursor-pointer rounded border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                        >
                          Texto: {badge.textColor === '#FFFFFF' ? 'Blanco' : 'Oscuro'}
                        </button>
                        {renfeSignConfig.badges.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                badges: prev.badges.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Eliminar pastilla"
                            className="cursor-pointer rounded p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 ml-auto"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ))}
                    {renfeSignConfig.badges.length < 6 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            badges: [
                              ...prev.badges,
                              {
                                id: `b-${Date.now()}`,
                                code: `C-${prev.badges.length + 1}`,
                                bgColor: '#E5B73B',
                                textColor: '#2E2A24',
                              },
                            ],
                          }))
                        }
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Añadir pastilla de línea</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Editor para Cartel mixto Rojo + Blanco (El Romani | C-1 Gandia) */}
              {renfeSignConfig.signKind === 'split' && (
                <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/60 p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="renfe-split-station"
                        className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                      >
                        Estación (mitad izquierda)
                      </label>
                      <input
                        id="renfe-split-station"
                        type="text"
                        value={renfeSignConfig.splitStationName}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            splitStationName: e.target.value,
                          }))
                        }
                        placeholder="El Romani"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="renfe-split-dest"
                        className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                      >
                        Destino (mitad derecha)
                      </label>
                      <input
                        id="renfe-split-dest"
                        type="text"
                        value={renfeSignConfig.splitDestination}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            splitDestination: e.target.value,
                          }))
                        }
                        placeholder="Gandia"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-900 focus:border-[#59A9E6] focus:outline-none"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="renfe-split-ratio"
                          className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                        >
                          Proporción izquierda
                        </label>
                        <span className="font-mono-tabular text-xs text-neutral-600">
                          {renfeSignConfig.splitRatioPercent}%
                        </span>
                      </div>
                      <input
                        id="renfe-split-ratio"
                        type="range"
                        min={25}
                        max={75}
                        step={1}
                        value={renfeSignConfig.splitRatioPercent}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            splitRatioPercent: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#EE3228] cursor-pointer mt-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-3">
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Flecha en zona destino
                      </span>
                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'none', label: 'Sin flecha' },
                            { val: 'left', label: '← Izq' },
                            { val: 'right', label: '→ Der' },
                          ] as { val: RenfeSignArrow; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                splitArrow: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                              (renfeSignConfig.splitArrow || 'none') === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={renfeSignConfig.showSplitRightEdge !== false}
                          onChange={(e) =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              showSplitRightEdge: e.target.checked,
                            }))
                          }
                          className="h-3.5 w-3.5 accent-neutral-900 cursor-pointer"
                        />
                        <span>Ribete vertical derecho</span>
                      </label>
                      {renfeSignConfig.showSplitRightEdge !== false && (
                        <input
                          type="color"
                          value={renfeSignConfig.splitRightEdgeColor || '#525558'}
                          aria-label="Color ribete derecho"
                          onChange={(e) =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              splitRightEdgeColor: e.target.value,
                            }))
                          }
                          className="h-7 w-7 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Pastilla(s) en la mitad derecha (hasta 4)
                    </span>
                    {renfeSignConfig.splitBadges.map((badge, idx) => (
                      <div
                        key={badge.id}
                        className="flex flex-wrap items-center gap-2.5 rounded-md border border-neutral-200 bg-white p-2.5"
                      >
                        <input
                          type="text"
                          value={badge.code}
                          aria-label={`Pastilla mixta ${idx + 1}`}
                          onChange={(e) => {
                            const next = [...renfeSignConfig.splitBadges];
                            next[idx] = { ...badge, code: e.target.value };
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              splitBadges: next,
                            }));
                          }}
                          placeholder="C-1"
                          className="w-24 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-bold text-neutral-900 focus:border-[#59A9E6] focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          {CERCANIAS_LINE_COLOR_PRESETS.map((swatch) => (
                            <button
                              key={swatch.color}
                              type="button"
                              title={swatch.label}
                              aria-label={swatch.label}
                              onClick={() => {
                                const next = [...renfeSignConfig.splitBadges];
                                next[idx] = {
                                  ...badge,
                                  bgColor: swatch.color,
                                  textColor: swatch.text,
                                };
                                setRenfeSignConfig((prev) => ({
                                  ...prev,
                                  splitBadges: next,
                                }));
                              }}
                              className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                                badge.bgColor.toLowerCase() === swatch.color.toLowerCase()
                                  ? 'scale-110 border-neutral-900 ring-2 ring-neutral-900/20'
                                  : 'border-neutral-300'
                              }`}
                              style={{ backgroundColor: swatch.color }}
                            />
                          ))}
                          <input
                            type="color"
                            value={badge.bgColor}
                            aria-label={`Color pastilla mixta ${idx + 1}`}
                            onChange={(e) => {
                              const next = [...renfeSignConfig.splitBadges];
                              next[idx] = { ...badge, bgColor: e.target.value };
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                splitBadges: next,
                              }));
                            }}
                            className="h-7 w-7 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...renfeSignConfig.splitBadges];
                            next[idx] = {
                              ...badge,
                              textColor:
                                badge.textColor === '#FFFFFF' ? '#2E2A24' : '#FFFFFF',
                            };
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              splitBadges: next,
                            }));
                          }}
                          className="cursor-pointer rounded border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                        >
                          Texto: {badge.textColor === '#FFFFFF' ? 'Blanco' : 'Oscuro'}
                        </button>
                        {renfeSignConfig.splitBadges.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                splitBadges: prev.splitBadges.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            aria-label="Eliminar pastilla"
                            className="cursor-pointer rounded p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 ml-auto"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ))}
                    {renfeSignConfig.splitBadges.length < 4 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            splitBadges: [
                              ...prev.splitBadges,
                              {
                                id: `sb-${Date.now()}`,
                                code: `C-${prev.splitBadges.length + 1}`,
                                bgColor: '#E5B73B',
                                textColor: '#2E2A24',
                              },
                            ],
                          }))
                        }
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Añadir pastilla</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Editor para Cartel rojo de estación */}
              {renfeSignConfig.signKind === 'station' && (
                <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/60 p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="renfe-sign-station"
                        className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                      >
                        Nombre de la estación
                      </label>
                      <input
                        id="renfe-sign-station"
                        type="text"
                        value={renfeSignConfig.stationName}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            stationName: e.target.value,
                          }))
                        }
                        placeholder="Alfafar-Benetússer"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="renfe-sign-subtitle"
                        className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                      >
                        Subtítulo opcional
                      </label>
                      <input
                        id="renfe-sign-subtitle"
                        type="text"
                        value={renfeSignConfig.stationSubtitle}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            stationSubtitle: e.target.value,
                          }))
                        }
                        placeholder="(Opcional, ej: Cercanías)"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-3">
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Alineación
                      </span>
                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'left', label: 'Izquierda' },
                            { val: 'center', label: 'Centrado' },
                            { val: 'right', label: 'Derecha' },
                          ] as { val: RenfeSignAlign; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                stationAlign: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                              (renfeSignConfig.stationAlign || 'center') === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Flecha direccional
                      </span>
                      <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'none', label: 'Sin' },
                            { val: 'left', label: '←' },
                            { val: 'right', label: '→' },
                            { val: 'up', label: '↑' },
                            { val: 'down', label: '↓' },
                          ] as { val: RenfeSignArrow; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                stationArrow: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                              (renfeSignConfig.stationArrow || 'none') === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Editor para Cartel gris de salida / dirección */}
              {renfeSignConfig.signKind === 'wayfinding' && (
                <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/60 p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="renfe-sign-primary"
                        className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5"
                      >
                        Texto principal (negrita)
                      </label>
                      <input
                        id="renfe-sign-primary"
                        type="text"
                        value={renfeSignConfig.wayfindingPrimary}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            wayfindingPrimary: e.target.value,
                          }))
                        }
                        placeholder="Eixida"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-bold text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="renfe-sign-secondary"
                          className="block text-xs font-semibold uppercase tracking-wide text-neutral-500"
                        >
                          Traducciones / secundario
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={renfeSignConfig.wayfindingSecondaryItalic !== false}
                            onChange={(e) =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                wayfindingSecondaryItalic: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 accent-neutral-900 cursor-pointer"
                          />
                          <span>Cursiva</span>
                        </label>
                      </div>
                      <input
                        id="renfe-sign-secondary"
                        type="text"
                        value={renfeSignConfig.wayfindingSecondary}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            wayfindingSecondary: e.target.value,
                          }))
                        }
                        placeholder="/Salida/Exit"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm italic text-neutral-900 focus:border-[#EE3228] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Flecha direccional
                      </span>
                      <div className="inline-flex flex-wrap rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'left', label: '← Izq' },
                            { val: 'right', label: '→ Der' },
                            { val: 'up', label: '↑ Arriba' },
                            { val: 'down', label: '↓ Abajo' },
                            { val: 'none', label: 'Sin flecha' },
                          ] as { val: RenfeSignArrow; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                wayfindingArrow: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                              renfeSignConfig.wayfindingArrow === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
                        Alineación
                      </span>
                      <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5 text-xs">
                        {(
                          [
                            { val: 'left', label: 'Izquierda' },
                            { val: 'center', label: 'Centrado' },
                            { val: 'right', label: 'Derecha' },
                          ] as { val: RenfeSignAlign; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                wayfindingAlign: opt.val,
                              }))
                            }
                            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                              renfeSignConfig.wayfindingAlign === opt.val
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Panel de personalización visual completa */}
              <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
                      Personalización completa (colores, tamaño, fuente y bordes)
                    </span>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Ajusta cada detalle visual del cartel para descarga PNG en alta resolución.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRenfeSignConfig((prev) => ({
                        ...prev,
                        signWidth: 960,
                        signHeight: 156,
                        customBgColor: undefined,
                        customBgColor2: undefined,
                        customTextColor: undefined,
                        sideCapColor: '#EE3228',
                        sideCapWidth: 14,
                        fontFamily: 'jakarta',
                        fontSizeScale: 1,
                        borderRadius: 0,
                        borderWidth: 0,
                        borderColor: '#18181B',
                        textOffsetX: 0,
                        textOffsetY: 0,
                        showSplitRightEdge: true,
                        splitRightEdgeColor: '#525558',
                        wayfindingSecondaryItalic: true,
                      }))
                    }
                    className="cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    Restablecer estilo
                  </button>
                </div>

                {/* Dimensiones */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Tamaño del cartel
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Estándar 960×156', w: 960, h: 156 },
                        { label: 'Largo 1200×156', w: 1200, h: 156 },
                        { label: 'Compacto 720×156', w: 720, h: 156 },
                        { label: 'Alto 960×220', w: 960, h: 220 },
                      ].map((dim) => (
                        <button
                          key={dim.label}
                          type="button"
                          onClick={() =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              signWidth: dim.w,
                              signHeight: dim.h,
                            }))
                          }
                          className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                            (renfeSignConfig.signWidth || 960) === dim.w &&
                            (renfeSignConfig.signHeight || 156) === dim.h
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                          }`}
                        >
                          {dim.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-md border border-neutral-200 bg-white p-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label
                          htmlFor="renfe-sign-width"
                          className="font-medium text-neutral-700"
                        >
                          Ancho
                        </label>
                        <span className="font-mono-tabular font-semibold text-neutral-900">
                          {renfeSignConfig.signWidth || 960} px
                        </span>
                      </div>
                      <input
                        id="renfe-sign-width"
                        type="range"
                        min={480}
                        max={1600}
                        step={20}
                        value={renfeSignConfig.signWidth || 960}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            signWidth: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#EE3228] cursor-pointer"
                      />
                    </div>

                    <div className="rounded-md border border-neutral-200 bg-white p-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label
                          htmlFor="renfe-sign-height"
                          className="font-medium text-neutral-700"
                        >
                          Alto
                        </label>
                        <span className="font-mono-tabular font-semibold text-neutral-900">
                          {renfeSignConfig.signHeight || 156} px
                        </span>
                      </div>
                      <input
                        id="renfe-sign-height"
                        type="range"
                        min={100}
                        max={420}
                        step={4}
                        value={renfeSignConfig.signHeight || 156}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            signHeight: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#EE3228] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Colores */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-700">
                        {renfeSignConfig.signKind === 'split'
                          ? 'Fondo izquierdo'
                          : 'Color de fondo'}
                      </span>
                      {renfeSignConfig.customBgColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              customBgColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[11px] font-medium text-neutral-500 hover:text-neutral-900"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color de fondo principal"
                        value={
                          renfeSignConfig.customBgColor ||
                          (renfeSignConfig.signKind === 'station'
                            ? '#EE3228'
                            : renfeSignConfig.signKind === 'split'
                            ? '#EC160C'
                            : renfeSignConfig.signKind === 'wayfinding'
                            ? '#4C4F52'
                            : '#FFFFFF')
                        }
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            customBgColor: e.target.value,
                          }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-xs text-neutral-500">
                        {renfeSignConfig.customBgColor || 'Automático'}
                      </span>
                    </div>
                  </div>

                  {renfeSignConfig.signKind === 'split' && (
                    <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-neutral-700">
                          Fondo derecho
                        </span>
                        {renfeSignConfig.customBgColor2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setRenfeSignConfig((prev) => ({
                                ...prev,
                                customBgColor2: undefined,
                              }))
                            }
                            className="cursor-pointer text-[11px] font-medium text-neutral-500 hover:text-neutral-900"
                          >
                            Auto
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label="Color de fondo derecho"
                          value={renfeSignConfig.customBgColor2 || '#FFFFFF'}
                          onChange={(e) =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              customBgColor2: e.target.value,
                            }))
                          }
                          className="h-8 w-10 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                        />
                        <span className="font-mono-tabular text-xs text-neutral-500">
                          {renfeSignConfig.customBgColor2 || 'Automático'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-700">
                        Color del texto
                      </span>
                      {renfeSignConfig.customTextColor && (
                        <button
                          type="button"
                          onClick={() =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              customTextColor: undefined,
                            }))
                          }
                          className="cursor-pointer text-[11px] font-medium text-neutral-500 hover:text-neutral-900"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color del texto principal"
                        value={
                          renfeSignConfig.customTextColor ||
                          (renfeSignConfig.signKind === 'station' ||
                          renfeSignConfig.signKind === 'wayfinding'
                            ? '#FFFFFF'
                            : '#3A3B3E')
                        }
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            customTextColor: e.target.value,
                          }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                      />
                      <span className="font-mono-tabular text-xs text-neutral-500">
                        {renfeSignConfig.customTextColor || 'Automático'}
                      </span>
                    </div>
                  </div>

                  {renfeSignConfig.signKind !== 'station' &&
                    renfeSignConfig.signKind !== 'split' && (
                    <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-neutral-700">
                          Franjas laterales
                        </span>
                        <span className="font-mono-tabular text-[11px] text-neutral-500">
                          {renfeSignConfig.redSideCaps
                            ? `${renfeSignConfig.sideCapWidth ?? 14} px`
                            : 'Desactivadas'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label="Color de franjas laterales"
                          disabled={!renfeSignConfig.redSideCaps}
                          value={renfeSignConfig.sideCapColor || '#EE3228'}
                          onChange={(e) =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              sideCapColor: e.target.value,
                            }))
                          }
                          className="h-8 w-9 shrink-0 cursor-pointer rounded border border-neutral-300 bg-white p-0.5 disabled:opacity-40"
                        />
                        <input
                          type="range"
                          aria-label="Ancho de franjas laterales"
                          disabled={!renfeSignConfig.redSideCaps}
                          min={0}
                          max={48}
                          step={2}
                          value={renfeSignConfig.sideCapWidth ?? 14}
                          onChange={(e) =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              sideCapWidth: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[#EE3228] cursor-pointer disabled:opacity-40"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Tipografía, escala, posición y bordes */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-2">
                    <span className="block text-xs font-medium text-neutral-700">
                      Tipografía
                    </span>
                    <div className="inline-flex w-full rounded-md border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
                      {(
                        [
                          { val: 'jakarta', label: 'Jakarta' },
                          { val: 'inter', label: 'Inter' },
                          { val: 'arial', label: 'Arial' },
                        ] as { val: RenfeSignFont; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            setRenfeSignConfig((prev) => ({
                              ...prev,
                              fontFamily: opt.val,
                            }))
                          }
                          className={`flex-1 cursor-pointer rounded px-2 py-1 font-medium transition-colors ${
                            (renfeSignConfig.fontFamily || 'jakarta') === opt.val
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="renfe-sign-fontscale"
                        className="font-medium text-neutral-700"
                      >
                        Escala de letra
                      </label>
                      <span className="font-mono-tabular font-semibold text-neutral-900">
                        {Math.round((renfeSignConfig.fontSizeScale ?? 1) * 100)}%
                      </span>
                    </div>
                    <input
                      id="renfe-sign-fontscale"
                      type="range"
                      min={0.6}
                      max={1.4}
                      step={0.05}
                      value={renfeSignConfig.fontSizeScale ?? 1}
                      onChange={(e) =>
                        setRenfeSignConfig((prev) => ({
                          ...prev,
                          fontSizeScale: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#EE3228] cursor-pointer"
                    />
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="renfe-sign-radius"
                        className="font-medium text-neutral-700"
                      >
                        Esquinas redondeadas
                      </label>
                      <span className="font-mono-tabular font-semibold text-neutral-900">
                        {renfeSignConfig.borderRadius ?? 0} px
                      </span>
                    </div>
                    <input
                      id="renfe-sign-radius"
                      type="range"
                      min={0}
                      max={32}
                      step={2}
                      value={renfeSignConfig.borderRadius ?? 0}
                      onChange={(e) =>
                        setRenfeSignConfig((prev) => ({
                          ...prev,
                          borderRadius: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="renfe-sign-offsetx"
                        className="font-medium text-neutral-700"
                      >
                        Posición horizontal (X)
                      </label>
                      <span className="font-mono-tabular font-semibold text-neutral-900">
                        {renfeSignConfig.textOffsetX ?? 0} px
                      </span>
                    </div>
                    <input
                      id="renfe-sign-offsetx"
                      type="range"
                      min={-100}
                      max={100}
                      step={2}
                      value={renfeSignConfig.textOffsetX ?? 0}
                      onChange={(e) =>
                        setRenfeSignConfig((prev) => ({
                          ...prev,
                          textOffsetX: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="renfe-sign-offsety"
                        className="font-medium text-neutral-700"
                      >
                        Posición vertical (Y)
                      </label>
                      <span className="font-mono-tabular font-semibold text-neutral-900">
                        {renfeSignConfig.textOffsetY ?? 0} px
                      </span>
                    </div>
                    <input
                      id="renfe-sign-offsety"
                      type="range"
                      min={-60}
                      max={60}
                      step={2}
                      value={renfeSignConfig.textOffsetY ?? 0}
                      onChange={(e) =>
                        setRenfeSignConfig((prev) => ({
                          ...prev,
                          textOffsetY: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  <div className="rounded-md border border-neutral-200 bg-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="renfe-sign-borderw"
                        className="font-medium text-neutral-700"
                      >
                        Borde exterior
                      </label>
                      <span className="font-mono-tabular font-semibold text-neutral-900">
                        {renfeSignConfig.borderWidth ?? 0} px
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Color del borde exterior"
                        disabled={(renfeSignConfig.borderWidth ?? 0) === 0}
                        value={renfeSignConfig.borderColor || '#18181B'}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            borderColor: e.target.value,
                          }))
                        }
                        className="h-7 w-9 shrink-0 cursor-pointer rounded border border-neutral-300 bg-white p-0.5 disabled:opacity-40"
                      />
                      <input
                        id="renfe-sign-borderw"
                        type="range"
                        min={0}
                        max={8}
                        step={1}
                        value={renfeSignConfig.borderWidth ?? 0}
                        onChange={(e) =>
                          setRenfeSignConfig((prev) => ({
                            ...prev,
                            borderWidth: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-neutral-900 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <PlantillasGaleria
                selectedId={renfeSignPresetId}
                onSelect={(id) => {
                  const preset = RENFE_STATION_SIGN_PRESETS.find((p) => p.id === id);
                  if (!preset) return;
                  setRenfeSignPresetId(id);
                  setRenfeSignConfig({ ...createDefaultRenfeSignConfig(), ...preset.config });
                }}
                items={RENFE_STATION_SIGN_PRESETS.map((preset) => ({
                  id: preset.id,
                  title: preset.label,
                  description: RENFE_SIGN_KIND_LABELS[preset.config.signKind ?? 'lines'],
                  meta: `Renfe Cercanías · ${preset.config.signWidth ?? 960} × ${preset.config.signHeight ?? 156} px`,
                  preview: (
                    <RenfeStationSignCanvas
                      config={{ ...createDefaultRenfeSignConfig(), ...preset.config }}
                      withFrame={false}
                      className="w-full"
                    />
                  ),
                }))}
              />
            </div>
          )}

          {/* METRO MADRID STATION LED WORKSPACE */}
          {system === 'madrid' && madridStyle === 'station' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Teleindicador tricolor de andén · Metro de Madrid
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Configura la pantalla de cuenta atrás y el aviso de tren entrando con mensaje rojo en movimiento.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {MADRID_STATION_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        handleUpdateMadridStationConfig(preset.config);
                        setMadridStationElapsedSec(0);
                      }}
                      className="cursor-pointer rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modo de visualización y orden de ciclo */}
              <div data-tour="anden-modo" className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Pantalla visible
                    </span>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      Muestra una pantalla fija o alterna ambas en ciclo automático.
                    </p>
                  </div>

                  <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5">
                    {(
                      [
                        { id: 'countdown', label: 'Cuenta atrás' },
                        { id: 'arriving', label: 'Tren entrando' },
                        { id: 'cycle', label: 'Ciclo (ambas)' },
                      ] as { id: MadridStationViewMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          handleUpdateMadridStationConfig({ viewMode: opt.id });
                          setMadridStationElapsedSec(0);
                        }}
                        className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          madridStationConfig.viewMode === opt.id
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {madridStationConfig.viewMode === 'cycle' && (
                  <div className="border-t border-neutral-200/80 pt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="block text-xs font-semibold text-neutral-800">
                        ¿Qué pantalla va primero en el ciclo?
                      </span>
                      <p className="text-[11px] text-neutral-500">
                        Elige si empieza por Cuenta atrás (Andén sentido) o por Tren entrando en la estación.
                      </p>
                    </div>
                    <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5">
                      {(
                        [
                          {
                            id: 'countdown',
                            label: '1º Cuenta atrás → 2º Tren entrando',
                          },
                          {
                            id: 'arriving',
                            label: '1º Tren entrando → 2º Cuenta atrás',
                          },
                        ] as { id: MadridStationScreenId; label: string }[]
                      ).map((opt) => {
                        const activeFirst =
                          (madridStationConfig.firstScreen ?? 'countdown') ===
                          opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              handleUpdateMadridStationConfig({
                                firstScreen: opt.id,
                              });
                              setMadridStationElapsedSec(0);
                            }}
                            className={`cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              activeFirst
                                ? 'bg-[#E1251B] text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Dos bloques editables: Cuenta atrás + Tren entrando */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Bloque Cuenta atrás */}
                <div data-tour="anden-cuenta" className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {madridStationConfig.viewMode === 'cycle'
                        ? (madridStationConfig.firstScreen ?? 'countdown') ===
                          'countdown'
                          ? '1º · Cuenta atrás (Andén sentido)'
                          : '2º · Cuenta atrás (Andén sentido)'
                        : 'Cuenta atrás (Andén sentido)'}
                    </h3>
                    <div className="flex items-center gap-3">
                      {madridStationConfig.viewMode === 'cycle' && (
                        <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                          <label htmlFor="mad-cd-sec">Duración:</label>
                          <input
                            id="mad-cd-sec"
                            type="number"
                            min={2}
                            max={20}
                            step={0.5}
                            value={madridStationConfig.countdownDurationSec}
                            onChange={(e) =>
                              handleUpdateMadridStationConfig({
                                countdownDurationSec: Math.max(
                                  2,
                                  Number(e.target.value) || 3.5
                                ),
                              })
                            }
                            className="w-14 rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-mono-tabular text-neutral-900"
                          />
                          <span>s</span>
                        </div>
                      )}
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={madridStationConfig.blinkCountdownMinutes}
                          onChange={(e) =>
                            handleUpdateMadridStationConfig({
                              blinkCountdownMinutes: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded accent-[#E1251B] cursor-pointer"
                        />
                        <span>Parpadear min</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="mad-st-top"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Línea superior (verde)
                    </label>
                    <input
                      id="mad-st-top"
                      type="text"
                      value={madridStationConfig.countdownTopLine}
                      onChange={(e) =>
                        handleUpdateMadridStationConfig({
                          countdownTopLine: e.target.value,
                        })
                      }
                      placeholder="ANDEN SENTIDO"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-8">
                      <label
                        htmlFor="mad-st-dest"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Destino grande (central)
                      </label>
                      <input
                        id="mad-st-dest"
                        type="text"
                        value={madridStationConfig.destinationLine}
                        onChange={(e) =>
                          handleUpdateMadridStationConfig({
                            destinationLine: e.target.value,
                          })
                        }
                        placeholder="CUATRO CAMINOS"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <span className="block text-xs font-medium text-neutral-700 mb-1">
                        Color destino
                      </span>
                      <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5">
                        {(
                          [
                            { id: 'red', label: 'Rojo' },
                            { id: 'amber', label: 'Ámbar' },
                            { id: 'green', label: 'Verde' },
                          ] as { id: MadridLedColor; label: string }[]
                        ).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              handleUpdateMadridStationConfig({
                                destinationColor: c.id,
                              })
                            }
                            className={`flex-1 cursor-pointer rounded py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                              madridStationConfig.destinationColor === c.id
                                ? 'bg-neutral-900 text-white'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="mad-st-bot"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Línea inferior (verde)
                    </label>
                    <input
                      id="mad-st-bot"
                      type="text"
                      value={madridStationConfig.countdownBottomLine}
                      onChange={(e) =>
                        handleUpdateMadridStationConfig({
                          countdownBottomLine: e.target.value,
                        })
                      }
                      placeholder="PROXIMO TREN EN 05 min"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Bloque Tren entrando */}
                <div data-tour="anden-entrando" className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {madridStationConfig.viewMode === 'cycle'
                        ? (madridStationConfig.firstScreen ?? 'countdown') ===
                          'arriving'
                          ? '1º · Tren entrando en la estación'
                          : '2º · Tren entrando en la estación'
                        : 'Tren entrando en la estación'}
                    </h3>
                    {madridStationConfig.viewMode === 'cycle' && (
                      <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                        <span>Duración:</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateMadridStationConfig({
                              arrivingDurationSec:
                                (madridStationConfig.arrivingDurationSec ?? 0) >
                                0
                                  ? 0
                                  : 6,
                            })
                          }
                          className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            (madridStationConfig.arrivingDurationSec ?? 0) <= 0
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                          }`}
                        >
                          Auto
                        </button>
                        {(madridStationConfig.arrivingDurationSec ?? 0) > 0 && (
                          <>
                            <input
                              id="mad-arr-sec"
                              type="number"
                              min={2}
                              max={25}
                              step={0.5}
                              aria-label="Duración tren entrando"
                              value={madridStationConfig.arrivingDurationSec}
                              onChange={(e) =>
                                handleUpdateMadridStationConfig({
                                  arrivingDurationSec: Math.max(
                                    2,
                                    Number(e.target.value) || 6
                                  ),
                                })
                              }
                              className="w-14 rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-mono-tabular text-neutral-900"
                            />
                            <span>s</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="mad-arr-top"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Línea superior (verde)
                    </label>
                    <input
                      id="mad-arr-top"
                      type="text"
                      value={madridStationConfig.arrivingTopLine}
                      onChange={(e) =>
                        handleUpdateMadridStationConfig({
                          arrivingTopLine: e.target.value,
                        })
                      }
                      placeholder="PROXIMO TREN"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="mad-arr-m1"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Línea central 1 (ámbar)
                      </label>
                      <input
                        id="mad-arr-m1"
                        type="text"
                        value={madridStationConfig.arrivingMiddleLine1}
                        onChange={(e) =>
                          handleUpdateMadridStationConfig({
                            arrivingMiddleLine1: e.target.value,
                          })
                        }
                        placeholder="VA A EFECTUAR SU"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="mad-arr-m2"
                        className="block text-xs font-medium text-neutral-700 mb-1"
                      >
                        Línea central 2 (ámbar)
                      </label>
                      <input
                        id="mad-arr-m2"
                        type="text"
                        value={madridStationConfig.arrivingMiddleLine2}
                        onChange={(e) =>
                          handleUpdateMadridStationConfig({
                            arrivingMiddleLine2: e.target.value,
                          })
                        }
                        placeholder="ENTRADA EN LA ESTACION"
                        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="mad-arr-bot"
                        className="text-xs font-medium text-neutral-700"
                      >
                        Aviso inferior (LED rojo)
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={madridStationConfig.animateArrivingNotice}
                            onChange={(e) =>
                              handleUpdateMadridStationConfig({
                                animateArrivingNotice: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5 rounded accent-[#E1251B] cursor-pointer"
                          />
                          <span>En movimiento</span>
                        </label>
                        {madridStationConfig.animateArrivingNotice && (
                          <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                            <input
                              type="range"
                              min={16}
                              max={60}
                              step={2}
                              value={madridStationConfig.noticeSpeedColsPerSec}
                              onChange={(e) =>
                                handleUpdateMadridStationConfig({
                                  noticeSpeedColsPerSec: Number(e.target.value),
                                })
                              }
                              aria-label="Velocidad del aviso rojo"
                              className="w-20 accent-[#E1251B] cursor-pointer"
                            />
                            <span className="font-mono-tabular w-12">
                              {madridStationConfig.noticeSpeedColsPerSec} col/s
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <input
                      id="mad-arr-bot"
                      type="text"
                      value={madridStationConfig.arrivingBottomNotice}
                      onChange={(e) =>
                        handleUpdateMadridStationConfig({
                          arrivingBottomNotice: e.target.value,
                        })
                      }
                      placeholder="POR FAVOR, DEJEN SALIR ANTES DE ENTRAR"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-[#E1251B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* METRO MADRID LCD WORKSPACE */}
          {system === 'madrid' && madridStyle === 'lcd' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div data-tour="lcd-ejemplos" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Recorrido y estaciones
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Cambia los nombres de las 3 paradas, marca la estación actual en rojo y edita el aviso inferior.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
                  <span className="text-neutral-400">Ejemplos:</span>
                  {MADRID_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        handleUpdateMadridConfig(preset.config);
                        setMadridElapsedSec(0);
                      }}
                      className="cursor-pointer py-1 font-medium text-neutral-700 transition-colors hover:text-[#E1251B] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Stations + Active Stop + Direction */}
              <div data-tour="lcd-estaciones" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-7">
                  {(
                    [
                      {
                        stop: 'top' as MadridActiveStop,
                        label: 'Estación superior',
                        value: madridConfig.topStation,
                        field: 'topStation' as const,
                      },
                      {
                        stop: 'middle' as MadridActiveStop,
                        label: 'Estación central',
                        value: madridConfig.middleStation,
                        field: 'middleStation' as const,
                      },
                      {
                        stop: 'bottom' as MadridActiveStop,
                        label: 'Estación inferior',
                        value: madridConfig.bottomStation,
                        field: 'bottomStation' as const,
                      },
                    ]
                  ).map((row) => {
                    const isRed = madridConfig.activeStop === row.stop;
                    return (
                      <div
                        key={row.stop}
                        className={`flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center ${
                          isRed
                            ? 'border-[#E1251B]/50 bg-red-50/35'
                            : 'border-neutral-200 bg-neutral-50/60'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <label
                            htmlFor={`madrid-${row.field}`}
                            className="block text-[11px] font-medium text-neutral-500 mb-1"
                          >
                            {row.label}
                          </label>
                          <input
                            id={`madrid-${row.field}`}
                            type="text"
                            value={row.value}
                            onChange={(e) =>
                              handleUpdateMadridConfig({ [row.field]: e.target.value })
                            }
                            placeholder="Nombre de la estación..."
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#0B4DA2] focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateMadridConfig({ activeStop: row.stop })
                          }
                          className={`min-h-[38px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:self-end ${
                            isRed
                              ? 'bg-[#E1251B] text-white'
                              : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                          }`}
                        >
                          {isRed ? 'Estación actual (rojo)' : 'Marcar en rojo'}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Right column: Direction, Clock, Logo */}
                <div data-tour="lcd-derecha" className="space-y-4 lg:col-span-5">
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-4">
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-2">
                        Sentido de la flecha
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
                          {(
                            [
                              { val: 'up', label: 'Subiendo ↑' },
                              { val: 'down', label: 'Bajando ↓' },
                            ] as { val: MadridDirection; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() =>
                                handleUpdateMadridConfig({ direction: opt.val })
                              }
                              className={`min-h-[36px] cursor-pointer rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                madridConfig.direction === opt.val
                                  ? 'bg-white text-neutral-900 shadow-sm'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={handleCycleMadridStop}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                        >
                          <span>Siguiente parada</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="madrid-clock"
                            className="text-xs font-medium text-neutral-700"
                          >
                            Reloj (arriba izq.)
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-neutral-600 select-none">
                            <input
                              type="checkbox"
                              checked={madridConfig.useLiveClock}
                              onChange={(e) =>
                                handleUpdateMadridConfig({
                                  useLiveClock: e.target.checked,
                                })
                              }
                              className="h-3.5 w-3.5 rounded border-neutral-300 text-[#0B4DA2]"
                            />
                            <span>Actual</span>
                          </label>
                        </div>
                        <input
                          id="madrid-clock"
                          type="text"
                          value={madridConfig.clockText}
                          disabled={madridConfig.useLiveClock}
                          onChange={(e) =>
                            handleUpdateMadridConfig({ clockText: e.target.value })
                          }
                          placeholder="09:31"
                          className="font-mono-tabular w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500 focus:border-[#0B4DA2] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="madrid-logo"
                          className="block text-xs font-medium text-neutral-700 mb-1"
                        >
                          Texto del rombo
                        </label>
                        <input
                          id="madrid-logo"
                          type="text"
                          value={madridConfig.logoText}
                          onChange={(e) =>
                            handleUpdateMadridConfig({ logoText: e.target.value })
                          }
                          placeholder="Metro"
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-[#0B4DA2] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 select-none">
                        <input
                          type="checkbox"
                          checked={madridConfig.animateArrow}
                          onChange={(e) =>
                            handleUpdateMadridConfig({
                              animateArrow: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-neutral-300 text-[#0B4DA2]"
                        />
                        <span>Animar flecha de recorrido</span>
                      </label>

                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-neutral-500">MP4:</span>
                        <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
                          {(
                            [
                              { value: 1, label: '1 ciclo' },
                              { value: 2, label: '2 ciclos' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setVideoLoops(opt.value)}
                              className={`min-h-[30px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                videoLoops === opt.value
                                  ? 'bg-white text-neutral-900 shadow-sm'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Scrolling Banner Controls */}
              <div data-tour="lcd-banner" className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <label
                    htmlFor="madrid-ticker"
                    className="text-xs font-semibold text-neutral-800"
                  >
                    Texto inferior azul (correspondencias / avisos)
                  </label>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateMadridConfig({ animateTicker: true })
                        }
                        className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          madridConfig.animateTicker
                            ? 'bg-white text-neutral-900 shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Se mueve ←
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateMadridConfig({ animateTicker: false })
                        }
                        className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          !madridConfig.animateTicker
                            ? 'bg-white text-neutral-900 shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Fijo
                      </button>
                    </div>

                    {madridConfig.animateTicker && (
                      <div className="flex items-center gap-2">
                        <span className="text-neutral-500">Velocidad:</span>
                        <input
                          type="range"
                          min={50}
                          max={260}
                          step={5}
                          value={madridConfig.tickerSpeedPxPerSec}
                          onChange={(e) =>
                            handleUpdateMadridConfig({
                              tickerSpeedPxPerSec: Number(e.target.value),
                            })
                          }
                          aria-label="Velocidad del texto inferior"
                          className="w-24 accent-[#0B4DA2] cursor-pointer"
                        />
                        <span className="font-mono-tabular w-12 text-neutral-700">
                          {madridConfig.tickerSpeedPxPerSec} px/s
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <input
                  id="madrid-ticker"
                  type="text"
                  value={madridConfig.bottomTickerText}
                  onChange={(e) =>
                    handleUpdateMadridConfig({ bottomTickerText: e.target.value })
                  }
                  placeholder="CORRESPONDENCIA CON LÍNEA 8, LÍNEA 10 Y CERCANIAS RENFE"
                  className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-900 focus:border-[#0B4DA2] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* METROVALENCIA COCHE (MATRÍCULA / FOCO REDUCIDO) WORKSPACE */}
          {isValenciaCoche && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded bg-neutral-900 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                      Coche
                    </span>
                    <h2 className="text-base font-semibold text-neutral-900">
                      {valenciaCocheConfig.part === 'foco-reducido'
                        ? 'Foco reducido'
                        : 'Matrícula'}
                    </h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {valenciaCocheConfig.part === 'foco-reducido'
                      ? 'Los bloques rojos de la izquierda del todo y derecha del todo están presentes pero sin brillar.'
                      : 'Teleindicador frontal del coche en LED ámbar con bloques rojos a la izquierda del todo y a la derecha del todo.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Partes de Coche"
                    className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100 p-1"
                  >
                    {(
                      [
                        { id: 'matricula', label: 'Matrícula' },
                        { id: 'foco-reducido', label: 'Foco reducido' },
                      ] as { id: ValenciaCochePart; label: string }[]
                    ).map((partOpt) => {
                      const active =
                        (valenciaCocheConfig.part ?? 'matricula') === partOpt.id;
                      return (
                        <button
                          key={partOpt.id}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() =>
                            handleUpdateValenciaCocheConfig({ part: partOpt.id })
                          }
                          className={`min-h-[34px] cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-white text-neutral-900 shadow-sm'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {partOpt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-neutral-500 mr-1">Ejemplos:</span>
                {VALENCIA_COCHE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setValenciaCocheConfig({
                        ...preset.config,
                        part: valenciaCocheConfig.part ?? 'matricula',
                        centerIntensity: valenciaCocheConfig.centerIntensity ?? 'normal',
                      });
                      setValenciaCocheElapsedSec(0);
                    }}
                    className="cursor-pointer rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {valenciaCocheConfig.part === 'foco-reducido'
                    ? 'Datos en foco reducido'
                    : 'Datos de la matrícula'}
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="vc-line"
                      className="block text-xs font-medium text-neutral-700 mb-1.5"
                    >
                      Línea
                    </label>
                    <input
                      id="vc-line"
                      type="text"
                      value={valenciaCocheConfig.lineNumber}
                      onChange={(e) =>
                        handleUpdateValenciaCocheConfig({
                          lineNumber: e.target.value,
                        })
                      }
                      placeholder="3"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none font-mono-tabular"
                    />
                  </div>

                  <div className="sm:col-span-9">
                    <label
                      htmlFor="vc-dest"
                      className="block text-xs font-medium text-neutral-700 mb-1.5"
                    >
                      Matrícula / Destino
                    </label>
                    <input
                      id="vc-dest"
                      type="text"
                      value={valenciaCocheConfig.destination}
                      onChange={(e) =>
                        handleUpdateValenciaCocheConfig({
                          destination: e.target.value,
                        })
                      }
                      placeholder="MACHADO"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {valenciaCocheConfig.part === 'foco-reducido'
                    ? 'Foco reducido: rojos sin brillo y movimiento'
                    : 'Laterales rojos y movimiento'}
                </h3>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="space-y-3">
                    {valenciaCocheConfig.part === 'foco-reducido' ? (
                      <div>
                        <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Texto central (ámbar)
                        </span>
                        <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5">
                          {(
                            [
                              { id: 'normal', label: 'Normal' },
                              { id: 'dim', label: 'Atenuado' },
                              { id: 'off', label: 'Apagado' },
                            ] as { id: ValenciaCenterIntensity; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                handleUpdateValenciaCocheConfig({
                                  centerIntensity: opt.id,
                                })
                              }
                              className={`flex-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                (valenciaCocheConfig.centerIntensity ?? 'normal') ===
                                opt.id
                                  ? 'bg-neutral-900 text-white'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                        <p className="mt-1.5 text-[11px] text-neutral-500">
                          En foco reducido los extremos rojos permanecen en rojo mate sin brillar.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Bloques rojos (izquierda y derecha del todo)
                        </span>
                        <div className="inline-flex w-full flex-wrap rounded-md border border-neutral-200 bg-white p-0.5 gap-0.5">
                          {(
                            [
                              { id: 'photo', label: 'Foto (tenue)' },
                              { id: 'matte', label: 'Sin brillo' },
                              { id: 'bright', label: 'Intenso' },
                              { id: 'off', label: 'Sin rojo' },
                            ] as { id: ValenciaRedSideMode; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                handleUpdateValenciaCocheConfig({
                                  redSidesMode: opt.id,
                                })
                              }
                              className={`flex-1 cursor-pointer rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                valenciaCocheConfig.redSidesMode === opt.id
                                  ? 'bg-neutral-900 text-white'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {(valenciaCocheConfig.part === 'foco-reducido' ||
                      valenciaCocheConfig.redSidesMode !== 'off') && (
                      <div className="flex items-center gap-3 text-xs text-neutral-700">
                        <label htmlFor="vc-red-cols" className="font-medium whitespace-nowrap">
                          Ancho lateral rojo
                        </label>
                        <input
                          id="vc-red-cols"
                          type="range"
                          min={6}
                          max={18}
                          step={1}
                          value={valenciaCocheConfig.redSideCols}
                          onChange={(e) =>
                            handleUpdateValenciaCocheConfig({
                              redSideCols: Number(e.target.value),
                            })
                          }
                          className="w-32 accent-red-600 cursor-pointer"
                        />
                        <span className="font-mono-tabular w-14 text-neutral-600">
                          {valenciaCocheConfig.redSideCols} cols
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Modo de visualización
                      </span>
                      <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateValenciaCocheConfig({ animateScroll: false })
                          }
                          className={`flex-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            !valenciaCocheConfig.animateScroll
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          Fijo (foto)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateValenciaCocheConfig({ animateScroll: true })
                          }
                          className={`flex-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            valenciaCocheConfig.animateScroll
                              ? 'bg-neutral-900 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          En movimiento
                        </button>
                      </div>
                    </div>

                    {valenciaCocheConfig.animateScroll && (
                      <div className="flex items-center gap-3 text-xs text-neutral-700">
                        <label htmlFor="vc-scroll-speed" className="font-medium whitespace-nowrap">
                          Velocidad
                        </label>
                        <input
                          id="vc-scroll-speed"
                          type="range"
                          min={12}
                          max={60}
                          step={2}
                          value={valenciaCocheConfig.scrollSpeedColsPerSec}
                          onChange={(e) =>
                            handleUpdateValenciaCocheConfig({
                              scrollSpeedColsPerSec: Number(e.target.value),
                            })
                          }
                          className="w-32 accent-amber-600 cursor-pointer"
                        />
                        <span className="font-mono-tabular w-14 text-neutral-600">
                          {valenciaCocheConfig.scrollSpeedColsPerSec} col/s
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* METROVALENCIA WORKSPACE */}
          {system === 'valencia' && valenciaStyle === 'station' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Teleindicador de estación · Metrovalencia
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Todo el texto en matriz de puntos LED. Marca «Llegando (parpadea)» para que parpadeen tanto el minuto como el bloque de línea y destino.
                  </p>
                </div>

                <div data-tour="mv-ejemplos" className="flex flex-wrap gap-1.5">
                  {VALENCIA_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setValenciaConfig(preset.config);
                        setValenciaElapsedSec(0);
                      }}
                      className="cursor-pointer rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reloj, Cabecera y Posición del bloque de hora */}
              <div data-tour="mv-cabecera" className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Reloj LED rojo y disposición
                  </h3>
                  <div className="flex flex-wrap items-center gap-4">
                    <label data-tour="mv-hora-actual" className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={valenciaConfig.useLiveClock}
                        onChange={(e) =>
                          handleUpdateValenciaConfig({
                            useLiveClock: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded accent-amber-600 cursor-pointer"
                      />
                      <span>Hora actual</span>
                    </label>
                    <label data-tour="mv-parpadeo" className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={valenciaConfig.blinkClockColon}
                        onChange={(e) =>
                          handleUpdateValenciaConfig({
                            blinkClockColon: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded accent-amber-600 cursor-pointer"
                      />
                      <span>Parpadear «:» del reloj</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div data-tour="mv-reloj">
                    <label
                      htmlFor="val-clock"
                      className="block text-xs font-medium text-neutral-700 mb-1.5"
                    >
                      Reloj superior
                    </label>
                    <input
                      id="val-clock"
                      type="text"
                      disabled={valenciaConfig.useLiveClock}
                      value={valenciaConfig.clockText}
                      onChange={(e) =>
                        handleUpdateValenciaConfig({ clockText: e.target.value })
                      }
                      placeholder="18:27"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500 focus:border-amber-600 focus:outline-none font-mono-tabular"
                    />
                  </div>

                  <div data-tour="mv-titulo">
                    <label
                      htmlFor="val-header"
                      className="block text-xs font-medium text-neutral-700 mb-1.5"
                    >
                      Título sobre destino
                    </label>
                    <input
                      id="val-header"
                      type="text"
                      value={valenciaConfig.headerLabel}
                      onChange={(e) =>
                        handleUpdateValenciaConfig({
                          headerLabel: e.target.value,
                        })
                      }
                      placeholder="Destinació"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>

                  <div data-tour="mv-bloque">
                    <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Bloque de tiempo/minutos
                    </span>
                    <div className="inline-flex w-full rounded-md border border-neutral-200 bg-white p-0.5">
                      <button
                        type="button"
                        data-tour="mv-bloque-izq"
                        onClick={() =>
                          handleUpdateValenciaConfig({ timePosition: 'left' })
                        }
                        className={`flex-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          valenciaConfig.timePosition === 'left'
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Izquierda
                      </button>
                      <button
                        type="button"
                        data-tour="mv-bloque-der"
                        onClick={() =>
                          handleUpdateValenciaConfig({ timePosition: 'right' })
                        }
                        className={`flex-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          valenciaConfig.timePosition === 'right'
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Derecha (foto)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filas de trenes (L + número + destino + tiempo parpadeante) */}
              <div data-tour="mv-trenes" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {([0, 1] as const).map((idx) => {
                  const row = valenciaConfig.rows[idx];
                  return (
                    <div
                      key={row.id}
                      data-tour={`mv-tren-${idx}`}
                      className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                          {idx === 0 ? 'Primer tren (arriba)' : 'Segundo tren (abajo)'}
                        </span>
                        <label data-tour={`mv-llegando-${idx}`} className="inline-flex items-center gap-2 text-xs font-medium text-amber-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={row.isArriving}
                            onChange={(e) =>
                              handleUpdateValenciaRow(idx, {
                                isArriving: e.target.checked,
                              })
                            }
                            className="h-4 w-4 rounded accent-amber-600 cursor-pointer"
                          />
                          <span>Llegando (parpadea)</span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div data-tour={`mv-linea-${idx}`} className="sm:col-span-3">
                          <label
                            htmlFor={`val-line-${idx}`}
                            className="block text-xs font-medium text-neutral-700 mb-1"
                          >
                            Línea
                          </label>
                          <input
                            id={`val-line-${idx}`}
                            type="text"
                            value={row.lineNumber}
                            onChange={(e) =>
                              handleUpdateValenciaRow(idx, {
                                lineNumber: e.target.value,
                              })
                            }
                            placeholder="3"
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none font-mono-tabular"
                          />
                        </div>

                        <div data-tour={`mv-destino-${idx}`} className="sm:col-span-6">
                          <label
                            htmlFor={`val-dest-${idx}`}
                            className="block text-xs font-medium text-neutral-700 mb-1"
                          >
                            Destinación
                          </label>
                          <input
                            id={`val-dest-${idx}`}
                            type="text"
                            value={row.destination}
                            onChange={(e) =>
                              handleUpdateValenciaRow(idx, {
                                destination: e.target.value,
                              })
                            }
                            placeholder="AEROPORT"
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                          />
                        </div>

                        <div data-tour={`mv-min-${idx}`} className="sm:col-span-3">
                          <label
                            htmlFor={`val-time-${idx}`}
                            className="block text-xs font-medium text-neutral-700 mb-1"
                          >
                            Min / Hora
                          </label>
                          <input
                            id={`val-time-${idx}`}
                            type="text"
                            value={row.timeText}
                            onChange={(e) =>
                              handleUpdateValenciaRow(idx, {
                                timeText: e.target.value,
                              })
                            }
                            placeholder="0 min"
                            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none font-mono-tabular"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Aviso inferior rojo y pie FGV */}
              <div data-tour="mv-aviso" className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label
                    htmlFor="val-notice"
                    className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                  >
                    Franja inferior de avisos (LED rojo)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div data-tour="mv-aviso-modo" className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateValenciaConfig({ animateNotice: false })
                        }
                        className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          !valenciaConfig.animateNotice
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Fijo
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateValenciaConfig({ animateNotice: true })
                        }
                        className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          valenciaConfig.animateNotice
                            ? 'bg-neutral-900 text-white'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        En movimiento
                      </button>
                    </div>

                    {valenciaConfig.animateNotice && (
                      <div className="flex items-center gap-2 text-xs text-neutral-600">
                        <label htmlFor="val-notice-speed" className="font-medium">
                          Velocidad
                        </label>
                        <input
                          id="val-notice-speed"
                          type="range"
                          min={16}
                          max={72}
                          step={2}
                          value={valenciaConfig.noticeSpeedColsPerSec}
                          onChange={(e) =>
                            handleUpdateValenciaConfig({
                              noticeSpeedColsPerSec: Number(e.target.value),
                            })
                          }
                          className="w-24 accent-amber-600 cursor-pointer"
                        />
                        <span className="font-mono-tabular w-14 text-neutral-700">
                          {valenciaConfig.noticeSpeedColsPerSec} col/s
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <input
                  data-tour="mv-aviso-texto"
                  id="val-notice"
                  type="text"
                  value={valenciaConfig.noticeText}
                  onChange={(e) =>
                    handleUpdateValenciaConfig({ noticeText: e.target.value })
                  }
                  placeholder="Sense avisos nous de moment."
                  className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                />

                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3 items-end">
                  <div data-tour="mv-pie" className="sm:col-span-2">
                    <label
                      htmlFor="val-footer"
                      className="block text-xs font-medium text-neutral-700 mb-1"
                    >
                      Texto inferior del operador
                    </label>
                    <input
                      id="val-footer"
                      type="text"
                      value={valenciaConfig.footerText}
                      onChange={(e) =>
                        handleUpdateValenciaConfig({ footerText: e.target.value })
                      }
                      placeholder="Ferrocarrils de la Generalitat Valenciana"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                  <label data-tour="mv-fgv" className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={valenciaConfig.showFgvLogo}
                      onChange={(e) =>
                        handleUpdateValenciaConfig({
                          showFgvLogo: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded accent-amber-600 cursor-pointer"
                    />
                    <span>Mostrar icono FGV</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* MODE 1: CARTEL SENCILLO */}
          {system === 'led' && mode === 'simple' && (
            <div data-tour="led-sencillo" className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Textos en el cartel
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Escribe tu texto, muévelo con las flechas Izq / Der o añade varios textos a la vez.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Flechas del cartel"
                    className="inline-flex rounded-lg bg-neutral-100 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setArrowsEnabled(true)}
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        arrowsEnabled
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Con flechas
                    </button>
                    <button
                      type="button"
                      onClick={() => setArrowsEnabled(false)}
                      className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        !arrowsEnabled
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Sin flechas
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddSimpleItem}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-amber-600 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir otro texto a la vez</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {simpleItems.map((item, idx) => (
                  <ItemRowEditor
                    key={item.id}
                    item={item}
                    index={idx}
                    canDelete={simpleItems.length > 1}
                    onChange={(patch) => handleUpdateSimpleItem(item.id, patch)}
                    onDelete={() => handleDeleteSimpleItem(item.id)}
                  />
                ))}
              </div>

              {/* Quick 1-click examples */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
                  <span>Ejemplos:</span>
                  {PRESET_EXAMPLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setSimpleItems([
                          {
                            id: simpleItems[0]?.id || 'simple-1',
                            kind: 'text',
                            text: preset,
                            align: 'center',
                            offsetCols: 0,
                            motion: 'static',
                            speedColsPerSec: 14,
                          },
                        ])
                      }
                      className="cursor-pointer py-1 transition-colors hover:text-neutral-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {!simpleHasDynamicItem && (
                  <div className="flex items-center gap-2 text-xs text-neutral-600">
                    <span>Duración en MP4:</span>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.5}
                      value={simpleStaticDurationSec}
                      onChange={(e) =>
                        setSimpleStaticDurationSec(Number(e.target.value))
                      }
                      className="w-24 accent-amber-600 cursor-pointer"
                    />
                    <span className="font-mono-tabular w-9">
                      {simpleStaticDurationSec.toFixed(1)}s
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 2: VÍDEO POR PANTALLAS */}
          {system === 'led' && mode === 'video' && (
            <div data-tour="led-video" className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Pantallas del vídeo ({scenes.length})
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Cada pantalla puede tener uno o varios textos a la vez y salir en orden en el MP4.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddScene('normal')}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir pantalla</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddScene('pause')}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                  >
                    <span>+ Pausa apagada</span>
                  </button>
                </div>
              </div>

              {scenes.length === 0 ? (
                <div className="rounded-lg border border-dashed border-neutral-300 py-8 text-center">
                  <p className="text-sm text-neutral-600">
                    No hay pantallas en el vídeo.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAddScene('normal')}
                    className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir primera pantalla</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {scenes.map((scene, sIdx) => {
                    const isCurrent = videoEval.segmentIndex === sIdx;
                    const seg = videoTimeline.segments[sIdx];
                    const hasScrolling =
                      !scene.isPause &&
                      scene.items.some((it) => it.motion !== 'static');

                    return (
                      <div
                        key={scene.id}
                        className={`rounded-xl border p-4 transition-colors ${
                          isCurrent
                            ? 'border-amber-500 bg-amber-50/25'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        {/* Scene Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200/80">
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleJumpToScene(sIdx)}
                              className={`font-mono-tabular inline-flex h-8 px-2.5 cursor-pointer items-center justify-center rounded-md text-xs font-semibold transition-colors ${
                                isCurrent
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                              }`}
                            >
                              Pantalla {sIdx + 1}
                            </button>
                            {seg && (
                              <span className="font-mono-tabular text-xs text-neutral-500">
                                {seg.durationSec.toFixed(1)} s
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!scene.isPause && (
                              <>
                                <div className="inline-flex rounded-md bg-neutral-100 p-0.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateScene(scene.id, {
                                        arrowPlacement: 'none',
                                      })
                                    }
                                    className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                      scene.arrowPlacement === 'none'
                                        ? 'bg-white text-neutral-900 shadow-sm'
                                        : 'text-neutral-600 hover:text-neutral-900'
                                    }`}
                                  >
                                    Sin flechas
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateScene(scene.id, {
                                        arrowPlacement: 'both',
                                      })
                                    }
                                    className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                      scene.arrowPlacement !== 'none'
                                        ? 'bg-white text-neutral-900 shadow-sm'
                                        : 'text-neutral-600 hover:text-neutral-900'
                                    }`}
                                  >
                                    Con flechas
                                  </button>
                                </div>

                                {scene.arrowPlacement !== 'none' && (
                                  <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 px-1 text-xs text-neutral-700 select-none">
                                    <input
                                      type="checkbox"
                                      checked={scene.blinkArrows}
                                      onChange={(e) =>
                                        handleUpdateScene(scene.id, {
                                          blinkArrows: e.target.checked,
                                        })
                                      }
                                      className="h-3.5 w-3.5 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                                    />
                                    <span>Parpadeo</span>
                                  </label>
                                )}
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() => handleMoveScene(sIdx, -1)}
                              disabled={sIdx === 0}
                              aria-label={`Subir pantalla ${sIdx + 1}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 disabled:opacity-35"
                            >
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveScene(sIdx, 1)}
                              disabled={sIdx === scenes.length - 1}
                              aria-label={`Bajar pantalla ${sIdx + 1}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 disabled:opacity-35"
                            >
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteScene(scene.id)}
                              aria-label={`Eliminar pantalla ${sIdx + 1}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* Scene Body */}
                        {scene.isPause ? (
                          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
                            <span>Pantalla apagada (transición limpia)</span>
                            <div className="flex items-center gap-2">
                              <span>Duración:</span>
                              <input
                                type="range"
                                min={0.2}
                                max={3}
                                step={0.1}
                                value={scene.durationSec}
                                onChange={(e) =>
                                  handleUpdateScene(scene.id, {
                                    durationSec: Number(e.target.value),
                                  })
                                }
                                className="w-28 accent-amber-600 cursor-pointer"
                              />
                              <span className="font-mono-tabular w-9">
                                {scene.durationSec.toFixed(1)}s
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-3 space-y-3">
                            {scene.items.map((item, iIdx) => (
                              <ItemRowEditor
                                key={item.id}
                                item={item}
                                index={iIdx}
                                canDelete={scene.items.length > 1}
                                onChange={(patch) =>
                                  handleUpdateSceneItem(scene.id, item.id, patch)
                                }
                                onDelete={() =>
                                  handleDeleteSceneItem(scene.id, item.id)
                                }
                              />
                            ))}

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => handleAddItemToScene(scene.id)}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 whitespace-nowrap shrink-0"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Añadir otro texto en esta pantalla</span>
                              </button>

                              {!hasScrolling && (
                                <div className="flex items-center gap-2 text-xs text-neutral-600">
                                  <span>Duración en pantalla:</span>
                                  <input
                                    type="range"
                                    min={0.5}
                                    max={12}
                                    step={0.5}
                                    value={scene.durationSec}
                                    onChange={(e) =>
                                      handleUpdateScene(scene.id, {
                                        durationSec: Number(e.target.value),
                                      })
                                    }
                                    className="w-28 accent-amber-600 cursor-pointer"
                                  />
                                  <span className="font-mono-tabular w-10 text-neutral-800 font-medium">
                                    {scene.durationSec.toFixed(1)}s
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MODE 3: VARIOS A LA VEZ (ZIP) */}
          {system === 'led' && mode === 'batch' && (
            <div data-tour="led-zip" className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900">
                    Lista de indicadores ({batchItems.length})
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Edita cada fila o pega varios nombres abajo para descargarlos todos juntos en un ZIP.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddSingleBatchRow}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Añadir fila</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={validBatchCount === 0 || zipProgress !== null}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <FolderArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {zipProgress
                        ? `Empaquetando ${zipProgress.done}/${zipProgress.total}...`
                        : `Descargar ZIP (${validBatchCount} PNG)`}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <label
                    htmlFor="bulk-lines"
                    className="block text-xs font-medium text-neutral-700 mb-1.5"
                  >
                    Pegar varios nombres a la vez (uno por línea)
                  </label>
                  <textarea
                    id="bulk-lines"
                    rows={3}
                    value={bulkDraft}
                    onChange={(e) => setBulkDraft(e.target.value)}
                    placeholder={'DIAGONAL\nPASSEIG DE GRÀCIA\nMARÍA\nANDÉN 2'}
                    className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-amber-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddBatchLines}
                  disabled={bulkDraft.trim().length === 0}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-600 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Añadir líneas</span>
                </button>
              </div>

              {batchItems.length > 0 && (
                <div className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 overflow-hidden">
                  {batchItems.map((row, index) => {
                    const rowArrows: ArrowPlacement =
                      row.arrowOverride === 'both'
                        ? 'both'
                        : row.arrowOverride === 'none'
                        ? 'none'
                        : globalArrowPlacement;
                    const rowBuilt = buildLedMatrix({
                      text: row.text,
                      uppercase,
                      arrowPlacement: rowArrows,
                      arrowDirection,
                      minColumns,
                      autoExpand,
                    });
                    const isSelected = activeBatchItem?.id === row.id;

                    return (
                      <div
                        key={row.id}
                        onClick={() => setSelectedBatchId(row.id)}
                        className={`flex flex-col gap-3 p-3.5 transition-colors lg:flex-row lg:items-center ${
                          isSelected ? 'bg-amber-50/50' : 'bg-white hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="font-mono-tabular w-6 text-xs font-medium text-neutral-400 shrink-0">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            value={row.text}
                            onChange={(e) =>
                              handleUpdateBatchRow(row.id, { text: e.target.value })
                            }
                            placeholder="Nombre..."
                            aria-label={`Texto del indicador ${index + 1}`}
                            className="w-full min-w-0 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-amber-600 focus:outline-none"
                          />
                        </div>

                        <div className="w-full lg:w-[320px] xl:w-[380px] shrink-0 overflow-hidden rounded-sm">
                          <LedBoardCanvas
                            grid={rowBuilt.grid}
                            theme={theme}
                            withBottomLip={true}
                            withHousing={false}
                            className="w-full"
                          />
                        </div>

                        <div
                          className="flex items-center justify-between gap-2 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex rounded-md bg-neutral-100 p-0.5">
                            {(
                              [
                                { val: 'inherit', label: 'Global' },
                                { val: 'both', label: 'Con flechas' },
                                { val: 'none', label: 'Sin flechas' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() =>
                                  handleUpdateBatchRow(row.id, {
                                    arrowOverride: opt.val,
                                  })
                                }
                                className={`min-h-[34px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                  row.arrowOverride === opt.val
                                    ? 'bg-white text-neutral-900 shadow-sm'
                                    : 'text-neutral-600 hover:text-neutral-900'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveBatchRow(row.id)}
                            aria-label={`Eliminar indicador ${index + 1}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Collapsible Panel Appearance & Hardware Options (LED only) */}
          {system === 'led' && mode !== 'coche' && (
          <div data-tour="led-hardware" className="pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => setShowHardwareOptions((prev) => !prev)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-700 hover:text-neutral-900"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>
                {showHardwareOptions
                  ? 'Ocultar ajustes del panel (color, tamaño, flechas)'
                  : 'Ajustes del panel (color LED, tamaño, dirección de flechas, mayúsculas)'}
              </span>
              {showHardwareOptions ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {showHardwareOptions && (
              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-2">
                      Color de los LEDs
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(LED_COLOR_THEMES).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setThemeId(item.id)}
                          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            themeId === item.id
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full ring-1 ring-black/15 shrink-0"
                            style={{ backgroundColor: item.swatch }}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-2">
                      Ancho del panel
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { value: 'auto', label: 'Automático (mín. 97)' },
                          { value: '97', label: '97 cols (foto)' },
                          { value: '72', label: '72 cols' },
                          { value: '128', label: '128 cols' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setWidthPreset(opt.value)}
                          className={`min-h-[40px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            widthPreset === opt.value
                              ? 'border-amber-600 bg-amber-50 text-amber-900'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-2">
                      Dirección de las flechas
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {DIRECTION_OPTIONS.map(({ value, label, Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setArrowDirection(value)}
                          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            arrowDirection === value
                              ? 'border-amber-600 bg-amber-50 text-amber-900'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {mode !== 'video' && (
                    <div>
                      <span className="block text-xs font-medium text-neutral-700 mb-2">
                        Posición de las flechas
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { value: 'both', label: 'Ambos lados' },
                            { value: 'left', label: 'Solo izquierda' },
                            { value: 'right', label: 'Solo derecha' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setArrowSide(opt.value)}
                            className={`min-h-[40px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              arrowSide === opt.value
                                ? 'border-amber-600 bg-amber-50 text-amber-900'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 select-none">
                      <input
                        type="checkbox"
                        checked={uppercase}
                        onChange={(e) => setUppercase(e.target.checked)}
                        className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                      />
                      <span>Mayúsculas automáticas</span>
                    </label>

                    {mode !== 'video' && (
                      <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 select-none">
                        <input
                          type="checkbox"
                          checked={blinkArrows}
                          onChange={(e) => setBlinkArrows(e.target.checked)}
                          className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-600"
                        />
                        <span>Parpadeo de flechas</span>
                      </label>
                    )}

                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-neutral-500">MP4:</span>
                      <div className="inline-flex rounded-md bg-neutral-100 p-0.5">
                        {(
                          [
                            { value: 1, label: '1 ciclo' },
                            { value: 2, label: '2 ciclos' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setVideoLoops(opt.value)}
                            className={`min-h-[32px] cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              videoLoops === opt.value
                                ? 'bg-white text-neutral-900 shadow-sm'
                                : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          )}
        </section>
        </>
        )}
      </main>

      {/* Créditos */}
      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-neutral-600 sm:flex-row sm:px-6">
          <p>
            <span className="font-semibold text-neutral-900">MetroLED</span> · Creado por{' '}
            <span className="font-semibold text-neutral-900">Aitor</span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => setVerCreditos(true)} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-1.5 font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
              Créditos
            </button>
            <a href={URL_REPO} target="_blank" rel="noopener noreferrer" className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-1.5 font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600">
              <Github className="h-4 w-4" aria-hidden="true" />
              Repositorio
            </a>
            <a href={URL_GITHUB} target="_blank" rel="noopener noreferrer" className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-1.5 font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600">
              <Github className="h-4 w-4" aria-hidden="true" />
              Mi GitHub
            </a>
            <a
            href="https://www.tiktok.com/@aitor2010aitor"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-1.5 font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
          >
            <Music2 className="h-4 w-4" aria-hidden="true" />
            Sígueme en TikTok · @aitor2010aitor
            </a>
          </div>
        </div>
      </footer>

      {verCreditos && <Creditos onClose={() => setVerCreditos(false)} />}

      {/* Real MP4 Video Preview Modal */}
      {previewVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Previsualización del vídeo generado"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-4xl rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-800">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Previsualización del vídeo ({previewVideo.extension.toUpperCase()})
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5 font-mono-tabular">
                  Duración: {previewVideo.durationSec.toFixed(1)} s · 30 fps
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                aria-label="Cerrar previsualización"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg bg-black border border-neutral-800">
              <video
                src={previewVideo.url}
                controls
                autoPlay
                loop
                playsInline
                className="block w-full h-auto"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800 whitespace-nowrap shrink-0"
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={() => triggerDownload(previewVideo.blob, previewVideo.filename)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Descargar {previewVideo.extension.toUpperCase()}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Station View */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Indicador a pantalla completa"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-4 sm:p-10"
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="absolute right-4 top-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            <span>Salir</span>
          </button>

          <div className="w-full max-w-[1400px]">
            {isValenciaCoche ? (
              <MetrovalenciaCocheCanvas
                config={valenciaCocheConfig}
                elapsedSec={valenciaCocheElapsedSec}
                withFrame={valenciaCocheWithFrame}
                className="w-full max-w-[1160px] mx-auto"
              />
            ) : system === 'valencia' ? (
              <MetrovalenciaCanvas
                config={valenciaConfig}
                elapsedSec={valenciaElapsedSec}
                withFrame={valenciaWithFrame}
                className="w-full max-w-[1040px] mx-auto"
              />
            ) : system === 'atocha' ? (
              <AtochaCercaniasCanvas
                config={atochaConfig}
                elapsedSec={atochaElapsedSec}
                withFrame={atochaWithFrame}
                className="w-full max-w-[1040px] mx-auto"
              />
            ) : system === 'adif' ? (
              adifStyle === 'classic' ? (
                <AdifYellowBoardCanvas
                  config={adifYellowConfig}
                  elapsedSec={adifYellowElapsedSec}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[1040px] mx-auto"
                />
              ) : adifStyle === 'platform' ? (
                <AdifPlatformCanvas
                  config={adifPlatformConfig}
                  elapsedSec={adifPlatformElapsedSec}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[1160px] mx-auto"
                />
              ) : adifStyle === 'station' ? (
                <AdifStationSignCanvas
                  config={adifStationConfig}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[1160px] mx-auto"
                />
              ) : (
                <AdifAltaVelocidadCanvas
                  config={adifConfig}
                  elapsedSec={adifElapsedSec}
                  withFrame={adifWithFrame}
                  className="w-full max-w-[1160px] mx-auto"
                />
              )
            ) : system === 'renfe' ? (
              <RenfeMediaDistanciaCanvas
                config={renfeConfig}
                elapsedSec={renfeElapsedSec}
                withFrame={renfeWithFrame}
                className="w-full max-w-[920px] mx-auto"
              />
            ) : system === 'cercanias' ? (
              <RenfeCercaniasTrainCanvas
                config={cercaniasConfig}
                elapsedSec={cercaniasElapsedSec}
                withFrame={renfeWithFrame}
                className="w-full max-w-[920px] mx-auto"
              />
            ) : system === 'renfe-cartel' ? (
              <RenfeStationSignCanvas
                config={renfeSignConfig}
                withFrame={renfeWithFrame}
                className="w-full max-w-[1160px] mx-auto"
              />
            ) : system === 'madrid' ? (
              madridStyle === 'station' ? (
                <MetroMadridStationCanvas
                  config={madridStationConfig}
                  elapsedSec={madridStationElapsedSec}
                  withFrame={madridWithFrame}
                  className="w-full max-w-[1160px] mx-auto"
                />
              ) : (
                <MetroMadridCanvas
                  config={madridConfig}
                  elapsedSec={madridElapsedSec}
                  withFrame={madridWithFrame}
                  className="w-full max-w-[920px] mx-auto"
                />
              )
            ) : (
              <LedBoardCanvas
                grid={built.grid}
                theme={theme}
                withBottomLip={true}
                withHousing={withHousing}
                className="w-full"
              />
            )}
          </div>
        </div>
      )}
    </div>
    <Tutorial
      key="tutorial"
      startSignal={tutorialSignal}
      onStart={handleTutorialStart}
      onAction={handleTutorialAction}
      onEnd={handleTutorialEnd}
    />
    </>
  );
}
