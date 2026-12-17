import mathBgImg from "../assets/images/math_map_bg_1797503182028.jpg";
import literatureBgImg from "../assets/images/literature_map_bg_1797503181752.jpg";
import englishBgImg from "../assets/images/english_map_bg_1797503185875.jpg";
import scienceBgImg from "../assets/images/science_map_bg_1797503183636.jpg";
import historyGeoBgImg from "../assets/images/history_geo_map_bg_1797503186731.jpg";
import informaticsBgImg from "../assets/images/informatics_map_bg_1797503187384.jpg";
import graphOverviewBgImg from "../assets/images/kmap_bg_graph_1797489246918.jpg";

export type SubjectThemeKey =
  | "math"
  | "literature"
  | "english"
  | "science"
  | "social"
  | "informatics"
  | "civic"
  | "all";

export interface SubjectThemePalette {
  accent: string;
  accentSoft: string;
  nodeSurface: string;
  nodeBorder: string;
  activeRing: string;
  pathStroke: string;
  pathActiveStroke: string;
  textPrimary: string;
  textSecondary: string;
}

export interface SubjectTheme {
  id: SubjectThemeKey;
  key: SubjectThemeKey;
  /** Canonical Vietnamese subject display label used in Knowledge Map & filters */
  label: string;
  emoji: string;
  /** Bundled generated high-resolution 16:9 artwork (zero broken links) */
  imageUrl: string;
  /** Standard drop-in path documented in /assets/backgrounds/PROMPTS.md */
  imagePath: string;
  /** Alias preserved for backward compatibility */
  customAssetPath: string;
  /** Layered CSS gradient fallback when image is loading or unavailable */
  fallbackBackground: string;
  /** Subtle SVG data-URI motif layered over the fallback gradient */
  svgOverlayPattern: string;
  /** Calibrated translucent scrim for Light mode (>= 4.5:1 WCAG AA contrast) */
  scrimLight: string;
  /** Calibrated translucent scrim for Dark mode (>= 4.5:1 WCAG AA contrast) */
  scrimDark: string;
  /** Default active scrim alias */
  scrimBackground: string;
  /** Structured palette tokens for nodes, borders, rings, paths, and text */
  palette: SubjectThemePalette;
  /** Header bar gradient inside JourneyPath section */
  headerGradient: string;
  /** Header shadow ledge color */
  headerShadowColor: string;
  /** Primary accent color for nodes, borders & active chips */
  accentHex: string;
  /** Darker accent for strokes & shadows */
  accentDarkHex: string;
  /** Calm accent highlight for completed links & badges */
  glowHex: string;
  /** Whether the underlying artwork is visually dark (controls D3 grid/link contrast) */
  isDarkBackdrop: boolean;
  /** Border tint for the map stage container */
  borderClass: string;
  /** Glass label pill style for node titles over this backdrop */
  labelBg: string;
  labelBorder: string;
  labelText: string;
}

const BLUEPRINT_GRID_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cpath d='M52 0H0v52' fill='none' stroke='rgba(147,197,253,0.16)' stroke-width='1'/%3E%3Cpath d='M0 52 A52 52 0 0 1 52 0' fill='none' stroke='rgba(191,219,254,0.1)' stroke-width='1'/%3E%3Ccircle cx='26' cy='26' r='1.3' fill='rgba(191,219,254,0.22)'/%3E%3C/svg%3E")`;
const PARCHMENT_WAVES_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='68' height='68' viewBox='0 0 68 68'%3E%3Cpath d='M0 34 Q17 20 34 34 T68 34' fill='none' stroke='rgba(180,83,9,0.11)' stroke-width='1.1'/%3E%3Cpath d='M22 18 Q28 12 34 18 Q28 24 22 18 Z' fill='none' stroke='rgba(217,119,6,0.14)' stroke-width='1'/%3E%3Ccircle cx='52' cy='18' r='1.6' fill='rgba(217,119,6,0.16)'/%3E%3C/svg%3E")`;
const MERIDIAN_ARC_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='76' height='76' viewBox='0 0 76 76'%3E%3Ccircle cx='38' cy='38' r='30' fill='none' stroke='rgba(59,130,246,0.12)' stroke-width='1' stroke-dasharray='4 4'/%3E%3Cellipse cx='38' cy='38' rx='15' ry='30' fill='none' stroke='rgba(99,102,241,0.1)' stroke-width='1'/%3E%3C/svg%3E")`;
const HEX_MOLECULE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='48' viewBox='0 0 56 48'%3E%3Cpolygon points='28,2 52,14 52,34 28,46 4,34 4,14' fill='none' stroke='rgba(167,243,208,0.18)' stroke-width='1'/%3E%3Ccircle cx='28' cy='24' r='2' fill='rgba(167,243,208,0.22)'/%3E%3C/svg%3E")`;
const TOPO_CONTOUR_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='84' height='84' viewBox='0 0 84 84'%3E%3Cellipse cx='42' cy='42' rx='34' ry='21' fill='none' stroke='rgba(146,64,14,0.12)' stroke-width='1.1'/%3E%3Cellipse cx='42' cy='42' rx='19' ry='11' fill='none' stroke='rgba(146,64,14,0.09)' stroke-width='1'/%3E%3Cpath d='M42 10 v6 M42 68 v6 M10 42 h6 M68 42 h6' stroke='rgba(180,83,9,0.14)' stroke-width='1'/%3E%3C/svg%3E")`;
const CIRCUIT_MATRIX_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cpath d='M0 26h16l6-6h30' fill='none' stroke='rgba(34,211,238,0.15)' stroke-width='1'/%3E%3Ccircle cx='16' cy='26' r='2' fill='rgba(34,211,238,0.25)'/%3E%3Ccircle cx='38' cy='10' r='1.2' fill='rgba(148,163,184,0.24)'/%3E%3C/svg%3E")`;
const CIVIC_STAR_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Ccircle cx='28' cy='28' r='16' fill='none' stroke='rgba(13,148,136,0.12)' stroke-width='1'/%3E%3Ccircle cx='28' cy='28' r='2' fill='rgba(13,148,136,0.2)'/%3E%3C/svg%3E")`;

export const SUBJECT_THEMES: Record<SubjectThemeKey, SubjectTheme> = {
  math: {
    id: "math",
    key: "math",
    label: "Toán học",
    emoji: "📐",
    imageUrl: mathBgImg,
    imagePath: "/assets/backgrounds/math-bg.webp",
    customAssetPath: "/assets/backgrounds/math-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 18% 18%, rgba(56, 189, 248, 0.28), transparent 46%), radial-gradient(circle at 84% 78%, rgba(99, 102, 241, 0.34), transparent 50%), linear-gradient(135deg, #0f172a 0%, #172554 48%, #1e3a8a 100%)",
    svgOverlayPattern: BLUEPRINT_GRID_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(15, 23, 42, 0.22) 0%, rgba(15, 23, 42, 0.44) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(2, 6, 23, 0.42) 0%, rgba(2, 6, 23, 0.68) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(15, 23, 42, 0.22) 0%, rgba(15, 23, 42, 0.44) 100%)",
    palette: {
      accent: "#2563eb",
      accentSoft: "rgba(37, 99, 235, 0.14)",
      nodeSurface: "rgba(255, 255, 255, 0.96)",
      nodeBorder: "rgba(191, 219, 254, 0.92)",
      activeRing: "rgba(96, 165, 250, 0.55)",
      pathStroke: "rgba(226, 232, 240, 0.55)",
      pathActiveStroke: "#60a5fa",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
    },
    headerGradient: "linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)",
    headerShadowColor: "#172554",
    accentHex: "#2563eb",
    accentDarkHex: "#1d4ed8",
    glowHex: "#60a5fa",
    isDarkBackdrop: true,
    borderClass: "border-blue-300/70",
    labelBg: "rgba(255, 255, 255, 0.95)",
    labelBorder: "rgba(191, 219, 254, 0.92)",
    labelText: "#0f172a",
  },
  literature: {
    id: "literature",
    key: "literature",
    label: "Ngữ văn",
    emoji: "📖",
    imageUrl: literatureBgImg,
    imagePath: "/assets/backgrounds/literature-bg.webp",
    customAssetPath: "/assets/backgrounds/literature-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 15% 20%, rgba(251, 191, 36, 0.22), transparent 48%), radial-gradient(circle at 86% 80%, rgba(217, 119, 6, 0.16), transparent 52%), linear-gradient(135deg, #fdf8ef 0%, #f7ebd7 52%, #efe0c6 100%)",
    svgOverlayPattern: PARCHMENT_WAVES_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(255, 251, 243, 0.42) 0%, rgba(250, 240, 224, 0.64) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(41, 27, 14, 0.48) 0%, rgba(28, 19, 10, 0.72) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(255, 251, 243, 0.42) 0%, rgba(250, 240, 224, 0.64) 100%)",
    palette: {
      accent: "#b45309",
      accentSoft: "rgba(180, 83, 9, 0.14)",
      nodeSurface: "rgba(255, 253, 248, 0.96)",
      nodeBorder: "rgba(253, 230, 138, 0.95)",
      activeRing: "rgba(245, 158, 11, 0.52)",
      pathStroke: "rgba(180, 83, 9, 0.34)",
      pathActiveStroke: "#b45309",
      textPrimary: "#451a03",
      textSecondary: "#78350f",
    },
    headerGradient: "linear-gradient(135deg, #b45309 0%, #78350f 100%)",
    headerShadowColor: "#451a03",
    accentHex: "#b45309",
    accentDarkHex: "#92400e",
    glowHex: "#f59e0b",
    isDarkBackdrop: false,
    borderClass: "border-amber-200/90",
    labelBg: "rgba(255, 253, 248, 0.96)",
    labelBorder: "rgba(253, 230, 138, 0.95)",
    labelText: "#451a03",
  },
  english: {
    id: "english",
    key: "english",
    label: "Tiếng Anh",
    emoji: "🌍",
    imageUrl: englishBgImg,
    imagePath: "/assets/backgrounds/english-bg.webp",
    customAssetPath: "/assets/backgrounds/english-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 20% 22%, rgba(125, 211, 252, 0.34), transparent 48%), radial-gradient(circle at 82% 76%, rgba(129, 140, 248, 0.28), transparent 52%), linear-gradient(135deg, #eef6ff 0%, #e0ebff 50%, #e6e4ff 100%)",
    svgOverlayPattern: MERIDIAN_ARC_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(248, 251, 255, 0.4) 0%, rgba(236, 243, 255, 0.62) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(15, 23, 42, 0.5) 0%, rgba(15, 23, 42, 0.74) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(248, 251, 255, 0.4) 0%, rgba(236, 243, 255, 0.62) 100%)",
    palette: {
      accent: "#4f46e5",
      accentSoft: "rgba(79, 70, 229, 0.14)",
      nodeSurface: "rgba(255, 255, 255, 0.96)",
      nodeBorder: "rgba(199, 210, 254, 0.95)",
      activeRing: "rgba(129, 140, 248, 0.52)",
      pathStroke: "rgba(79, 70, 229, 0.32)",
      pathActiveStroke: "#4f46e5",
      textPrimary: "#1e1b4b",
      textSecondary: "#4338ca",
    },
    headerGradient: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
    headerShadowColor: "#312e81",
    accentHex: "#4f46e5",
    accentDarkHex: "#4338ca",
    glowHex: "#818cf8",
    isDarkBackdrop: false,
    borderClass: "border-indigo-200/90",
    labelBg: "rgba(255, 255, 255, 0.96)",
    labelBorder: "rgba(199, 210, 254, 0.95)",
    labelText: "#1e1b4b",
  },
  science: {
    id: "science",
    key: "science",
    label: "Khoa học tự nhiên",
    emoji: "🔬",
    imageUrl: scienceBgImg,
    imagePath: "/assets/backgrounds/science-bg.webp",
    customAssetPath: "/assets/backgrounds/science-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 18% 18%, rgba(45, 212, 191, 0.28), transparent 46%), radial-gradient(circle at 85% 75%, rgba(16, 185, 129, 0.24), transparent 50%), linear-gradient(135deg, #042f2e 0%, #0f4c4c 48%, #0d6e6e 100%)",
    svgOverlayPattern: HEX_MOLECULE_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(4, 47, 46, 0.22) 0%, rgba(4, 47, 46, 0.44) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(2, 24, 23, 0.42) 0%, rgba(2, 24, 23, 0.68) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(4, 47, 46, 0.22) 0%, rgba(4, 47, 46, 0.44) 100%)",
    palette: {
      accent: "#0d9488",
      accentSoft: "rgba(13, 148, 136, 0.16)",
      nodeSurface: "rgba(255, 255, 255, 0.96)",
      nodeBorder: "rgba(153, 246, 228, 0.92)",
      activeRing: "rgba(45, 212, 191, 0.55)",
      pathStroke: "rgba(204, 251, 241, 0.52)",
      pathActiveStroke: "#2dd4bf",
      textPrimary: "#042f2e",
      textSecondary: "#115e59",
    },
    headerGradient: "linear-gradient(135deg, #0d9488 0%, #115e59 100%)",
    headerShadowColor: "#134e4a",
    accentHex: "#0d9488",
    accentDarkHex: "#0f766e",
    glowHex: "#2dd4bf",
    isDarkBackdrop: true,
    borderClass: "border-teal-300/70",
    labelBg: "rgba(255, 255, 255, 0.96)",
    labelBorder: "rgba(153, 246, 228, 0.92)",
    labelText: "#042f2e",
  },
  social: {
    id: "social",
    key: "social",
    label: "Lịch sử và Địa lí",
    emoji: "🧭",
    imageUrl: historyGeoBgImg,
    imagePath: "/assets/backgrounds/history-geo-bg.webp",
    customAssetPath: "/assets/backgrounds/history-geo-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 18% 20%, rgba(245, 158, 11, 0.2), transparent 46%), radial-gradient(circle at 82% 80%, rgba(194, 65, 12, 0.16), transparent 50%), linear-gradient(135deg, #fbf3e4 0%, #f3e2c3 52%, #e8cea8 100%)",
    svgOverlayPattern: TOPO_CONTOUR_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(253, 247, 236, 0.42) 0%, rgba(245, 232, 210, 0.64) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(44, 22, 10, 0.48) 0%, rgba(30, 15, 7, 0.72) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(253, 247, 236, 0.42) 0%, rgba(245, 232, 210, 0.64) 100%)",
    palette: {
      accent: "#c2410c",
      accentSoft: "rgba(194, 65, 12, 0.14)",
      nodeSurface: "rgba(255, 252, 245, 0.96)",
      nodeBorder: "rgba(254, 215, 170, 0.95)",
      activeRing: "rgba(251, 146, 60, 0.52)",
      pathStroke: "rgba(194, 65, 12, 0.34)",
      pathActiveStroke: "#c2410c",
      textPrimary: "#431407",
      textSecondary: "#9a3412",
    },
    headerGradient: "linear-gradient(135deg, #c2410c 0%, #9a3412 100%)",
    headerShadowColor: "#7c2d12",
    accentHex: "#c2410c",
    accentDarkHex: "#9a3412",
    glowHex: "#fb923c",
    isDarkBackdrop: false,
    borderClass: "border-orange-200/90",
    labelBg: "rgba(255, 252, 245, 0.96)",
    labelBorder: "rgba(254, 215, 170, 0.95)",
    labelText: "#431407",
  },
  informatics: {
    id: "informatics",
    key: "informatics",
    label: "Tin học",
    emoji: "💻",
    imageUrl: informaticsBgImg,
    imagePath: "/assets/backgrounds/informatics-bg.webp",
    customAssetPath: "/assets/backgrounds/informatics-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 18% 20%, rgba(34, 211, 238, 0.24), transparent 46%), radial-gradient(circle at 82% 78%, rgba(59, 130, 246, 0.28), transparent 52%), linear-gradient(135deg, #0b1120 0%, #0f172a 50%, #1e1b4b 100%)",
    svgOverlayPattern: CIRCUIT_MATRIX_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(11, 17, 32, 0.26) 0%, rgba(11, 17, 32, 0.5) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(2, 6, 23, 0.44) 0%, rgba(2, 6, 23, 0.72) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(11, 17, 32, 0.26) 0%, rgba(11, 17, 32, 0.5) 100%)",
    palette: {
      accent: "#0891b2",
      accentSoft: "rgba(8, 145, 178, 0.16)",
      nodeSurface: "rgba(255, 255, 255, 0.96)",
      nodeBorder: "rgba(165, 243, 252, 0.92)",
      activeRing: "rgba(34, 211, 238, 0.55)",
      pathStroke: "rgba(207, 250, 254, 0.5)",
      pathActiveStroke: "#22d3ee",
      textPrimary: "#083344",
      textSecondary: "#155e75",
    },
    headerGradient: "linear-gradient(135deg, #0891b2 0%, #155e75 100%)",
    headerShadowColor: "#164e63",
    accentHex: "#0891b2",
    accentDarkHex: "#0e7490",
    glowHex: "#22d3ee",
    isDarkBackdrop: true,
    borderClass: "border-cyan-300/70",
    labelBg: "rgba(255, 255, 255, 0.96)",
    labelBorder: "rgba(165, 243, 252, 0.92)",
    labelText: "#083344",
  },
  civic: {
    id: "civic",
    key: "civic",
    label: "GDCD",
    emoji: "⚖️",
    imageUrl: graphOverviewBgImg,
    imagePath: "/assets/backgrounds/civic-bg.webp",
    customAssetPath: "/assets/backgrounds/civic-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 20% 20%, rgba(20, 184, 166, 0.2), transparent 48%), radial-gradient(circle at 82% 80%, rgba(56, 189, 248, 0.18), transparent 52%), linear-gradient(135deg, #f0fdfa 0%, #e6f7f5 52%, #e0f2fe 100%)",
    svgOverlayPattern: CIVIC_STAR_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(248, 253, 252, 0.52) 0%, rgba(238, 249, 247, 0.72) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(4, 32, 30, 0.52) 0%, rgba(4, 32, 30, 0.76) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(248, 253, 252, 0.52) 0%, rgba(238, 249, 247, 0.72) 100%)",
    palette: {
      accent: "#0f766e",
      accentSoft: "rgba(15, 118, 110, 0.14)",
      nodeSurface: "rgba(255, 255, 255, 0.96)",
      nodeBorder: "rgba(153, 246, 228, 0.95)",
      activeRing: "rgba(20, 184, 166, 0.5)",
      pathStroke: "rgba(15, 118, 110, 0.3)",
      pathActiveStroke: "#0f766e",
      textPrimary: "#134e4a",
      textSecondary: "#0f766e",
    },
    headerGradient: "linear-gradient(135deg, #0f766e 0%, #134e4a 100%)",
    headerShadowColor: "#042f2e",
    accentHex: "#0f766e",
    accentDarkHex: "#115e59",
    glowHex: "#14b8a6",
    isDarkBackdrop: false,
    borderClass: "border-teal-200/90",
    labelBg: "rgba(255, 255, 255, 0.96)",
    labelBorder: "rgba(153, 246, 228, 0.95)",
    labelText: "#134e4a",
  },
  all: {
    id: "all",
    key: "all",
    label: "Tất cả môn",
    emoji: "🗺️",
    imageUrl: graphOverviewBgImg,
    imagePath: "/assets/backgrounds/overview-bg.webp",
    customAssetPath: "/assets/backgrounds/overview-bg.webp",
    fallbackBackground:
      "radial-gradient(circle at 20% 15%, rgba(56, 189, 248, 0.2), transparent 46%), radial-gradient(circle at 84% 82%, rgba(99, 102, 241, 0.18), transparent 48%), linear-gradient(135deg, #f8fafc 0%, #eef4ff 52%, #f0fdfa 100%)",
    svgOverlayPattern: BLUEPRINT_GRID_SVG,
    scrimLight:
      "radial-gradient(ellipse at 50% 45%, rgba(248, 250, 252, 0.52) 0%, rgba(241, 245, 249, 0.72) 100%)",
    scrimDark:
      "radial-gradient(ellipse at 50% 45%, rgba(15, 23, 42, 0.56) 0%, rgba(15, 23, 42, 0.78) 100%)",
    scrimBackground:
      "radial-gradient(ellipse at 50% 45%, rgba(248, 250, 252, 0.52) 0%, rgba(241, 245, 249, 0.72) 100%)",
    palette: {
      accent: "#0f766e",
      accentSoft: "rgba(15, 118, 110, 0.14)",
      nodeSurface: "rgba(255, 255, 255, 0.96)",
      nodeBorder: "rgba(203, 213, 225, 0.95)",
      activeRing: "rgba(15, 118, 110, 0.45)",
      pathStroke: "rgba(100, 116, 139, 0.34)",
      pathActiveStroke: "#0f766e",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
    },
    headerGradient: "linear-gradient(135deg, #0f766e 0%, #115e59 100%)",
    headerShadowColor: "#134e4a",
    accentHex: "#0f766e",
    accentDarkHex: "#115e59",
    glowHex: "#2dd4bf",
    isDarkBackdrop: false,
    borderClass: "border-slate-200/90",
    labelBg: "rgba(255, 255, 255, 0.96)",
    labelBorder: "rgba(203, 213, 225, 0.95)",
    labelText: "#0f172a",
  },
};

function stripDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/**
 * Normalize any subject label, slug, or book name (Vietnamese/English, with or without diacritics/grade)
 * into a canonical SubjectThemeKey.
 */
export function resolveSubjectKey(input?: string | null): SubjectThemeKey {
  if (!input) return "all";
  const raw = input.trim().toLowerCase();
  const s = stripDiacritics(raw);
  if (!s || s === "all" || s.includes("tat ca")) return "all";
  if (s === "math" || s.includes("toan") || s.includes("so hoc") || s.includes("hinh hoc") || s.includes("dai so")) {
    return "math";
  }
  if (s === "literature" || s.includes("ngu van") || s === "van" || /\bvan\b/.test(s) || s.includes("van hoc")) {
    return "literature";
  }
  if (s === "english" || s.includes("tieng anh") || s.includes("english") || /\banh\b/.test(s)) {
    return "english";
  }
  if (
    s === "science" ||
    s.includes("khoa hoc") ||
    s.includes("khtn") ||
    s.includes("vat li") ||
    s.includes("vat ly") ||
    s.includes("hoa hoc") ||
    s.includes("sinh hoc")
  ) {
    return "science";
  }
  if (
    s === "social" ||
    s.includes("lich su") ||
    s.includes("dia li") ||
    s.includes("dia ly") ||
    s.includes("su - dia") ||
    s.includes("su dia") ||
    s.includes("history") ||
    s.includes("geography")
  ) {
    return "social";
  }
  if (
    s === "informatics" ||
    s.includes("tin hoc") ||
    /\btin\b/.test(s) ||
    s.includes("lap trinh") ||
    s.includes("may tinh") ||
    s.includes("computer")
  ) {
    return "informatics";
  }
  if (s === "civic" || s.includes("gdcd") || s.includes("cong dan") || s.includes("dao duc")) {
    return "civic";
  }
  return "all";
}

export function getSubjectTheme(subjectOrKey?: string | null): SubjectTheme {
  return SUBJECT_THEMES[resolveSubjectKey(subjectOrKey)];
}

export function getCanonicalSubjectLabel(subjectOrBookName?: string | null): string {
  const key = resolveSubjectKey(subjectOrBookName);
  if (key === "all") return "Môn học khác";
  return SUBJECT_THEMES[key].label;
}
