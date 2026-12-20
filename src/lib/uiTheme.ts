import { useSyncExternalStore } from "react";

export type UiThemeId = "teal" | "paper" | "sky" | "sage" | "lavender" | "coral";
export type UiStyleId = "clay" | "minimal" | "notebook";
export type UiFontId = "vietnam" | "rounded" | "serif";

export interface UiDesignPrefs {
  theme: UiThemeId;
  style: UiStyleId;
  font: UiFontId;
}

export interface UiThemeMeta {
  id: UiThemeId;
  name: string;
  tagline: string;
  canvas: string;
  surface: string;
  accent: string;
  deep: string;
  soft: string;
  border: string;
}

export interface UiStyleMeta {
  id: UiStyleId;
  name: string;
  tagline: string;
}

export interface UiFontMeta {
  id: UiFontId;
  name: string;
  tagline: string;
  sampleFont: string;
}

export const UI_THEMES: UiThemeMeta[] = [
  {
    id: "teal",
    name: "Ngọc lam Smile",
    tagline: "Tươi mát, cân bằng (mặc định)",
    canvas: "#f6fcfb",
    surface: "#ffffff",
    accent: "#0f766e",
    deep: "#134e4a",
    soft: "#f0fdfa",
    border: "#b2ebe2",
  },
  {
    id: "paper",
    name: "Giấy kem Sổ tay",
    tagline: "Nền giấy ấm, dịu mắt đọc lâu",
    canvas: "#faf6ee",
    surface: "#fffdf9",
    accent: "#b45309",
    deep: "#78350f",
    soft: "#fef7e7",
    border: "#eadbc0",
  },
  {
    id: "sky",
    name: "Bầu trời Trong xanh",
    tagline: "Xanh biển sáng, dễ tập trung",
    canvas: "#f2f8ff",
    surface: "#ffffff",
    accent: "#0369a1",
    deep: "#0c4a6e",
    soft: "#eff6ff",
    border: "#bfdbfe",
  },
  {
    id: "sage",
    name: "Lá xanh Tự nhiên",
    tagline: "Xanh lá dịu, nhẹ nhàng thư thái",
    canvas: "#f2faf5",
    surface: "#ffffff",
    accent: "#15803d",
    deep: "#14532d",
    soft: "#ecfdf3",
    border: "#bbf7d0",
  },
  {
    id: "lavender",
    name: "Oải hương Thanh lịch",
    tagline: "Tím nhạt trong trẻo, sáng tạo",
    canvas: "#f7f5ff",
    surface: "#ffffff",
    accent: "#6d28d9",
    deep: "#4c1d95",
    soft: "#f3efff",
    border: "#ddd6fe",
  },
  {
    id: "coral",
    name: "San hô Năng động",
    tagline: "Cam đất ấm áp, nhiều năng lượng",
    canvas: "#fff7f4",
    surface: "#ffffff",
    accent: "#c2410c",
    deep: "#7c2d12",
    soft: "#fff1eb",
    border: "#fed7c3",
  },
];

export const UI_STYLES: UiStyleMeta[] = [
  {
    id: "clay",
    name: "Nổi khối học tập",
    tagline: "Thẻ có viền rõ & gờ nổi sinh động",
  },
  {
    id: "minimal",
    name: "Tối giản Hiện đại",
    tagline: "Viền mảnh, bóng mềm gọn gàng",
  },
  {
    id: "notebook",
    name: "Sổ tay Sách giáo khoa",
    tagline: "Nền chấm vở kẻ nhẹ, góc gọn sắc nét",
  },
];

export const UI_FONTS: UiFontMeta[] = [
  {
    id: "vietnam",
    name: "Chuẩn dễ đọc",
    tagline: "Be Vietnam Pro — rõ dấu tiếng Việt",
    sampleFont: '"Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "rounded",
    name: "Tròn trịa thân thiện",
    tagline: "Nunito — nét chữ mềm, dễ thương",
    sampleFont: '"Nunito", "Be Vietnam Pro", ui-sans-serif, sans-serif',
  },
  {
    id: "serif",
    name: "Sách giáo khoa",
    tagline: "Lora — trang nhã khi đọc Ngữ văn, Sử",
    sampleFont: '"Lora", Georgia, serif',
  },
];

export const DEFAULT_UI_DESIGN_PREFS: UiDesignPrefs = {
  theme: "teal",
  style: "clay",
  font: "vietnam",
};

const STORAGE_KEY = "smart_study_ui_design_v1";
const listeners = new Set<() => void>();

let cachedPrefs: UiDesignPrefs | null = null;

function normalizePrefs(raw: unknown): UiDesignPrefs {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const theme = UI_THEMES.some((t) => t.id === obj.theme)
    ? (obj.theme as UiThemeId)
    : DEFAULT_UI_DESIGN_PREFS.theme;
  const style = UI_STYLES.some((s) => s.id === obj.style)
    ? (obj.style as UiStyleId)
    : DEFAULT_UI_DESIGN_PREFS.style;
  const font = UI_FONTS.some((f) => f.id === obj.font)
    ? (obj.font as UiFontId)
    : DEFAULT_UI_DESIGN_PREFS.font;
  return { theme, style, font };
}

export function getUiDesignPrefs(): UiDesignPrefs {
  if (cachedPrefs) return cachedPrefs;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      cachedPrefs = normalizePrefs(JSON.parse(raw));
      return cachedPrefs;
    }
  } catch {
    // ignore storage errors
  }
  cachedPrefs = { ...DEFAULT_UI_DESIGN_PREFS };
  return cachedPrefs;
}

export type ColorMode = "light" | "dark";
const COLOR_MODE_KEY = "smartstudy_theme";
const colorModeListeners = new Set<() => void>();

export function getColorMode(): ColorMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem(COLOR_MODE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // ignore
  }
  return "light";
}

export function applyColorMode(mode: ColorMode = getColorMode()): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.dataset.theme = mode;
  const metaEl = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaEl) {
    metaEl.content = mode === "dark" ? "#0B1219" : (UI_THEMES.find((t) => t.id === getUiDesignPrefs().theme)?.accent || "#0f766e");
  }
}

export function setColorMode(mode: ColorMode): ColorMode {
  try {
    localStorage.setItem(COLOR_MODE_KEY, mode);
  } catch {
    // ignore
  }
  applyColorMode(mode);
  colorModeListeners.forEach((fn) => fn());
  return mode;
}

export function toggleColorMode(): ColorMode {
  return setColorMode(getColorMode() === "dark" ? "light" : "dark");
}

function subscribeColorMode(cb: () => void): () => void {
  colorModeListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === COLOR_MODE_KEY) {
      applyColorMode(getColorMode());
      cb();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    colorModeListeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function useColorMode(): [ColorMode, (m: ColorMode) => void, () => void] {
  const mode = useSyncExternalStore<ColorMode>(subscribeColorMode, getColorMode, () => "light");
  return [mode, setColorMode, toggleColorMode];
}

export function applyUiDesignPrefs(prefs: UiDesignPrefs = getUiDesignPrefs()): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("ss-dark");

  if (prefs.theme === "teal") root.removeAttribute("data-ui-theme");
  else root.setAttribute("data-ui-theme", prefs.theme);

  if (prefs.style === "clay") root.removeAttribute("data-ui-style");
  else root.setAttribute("data-ui-style", prefs.style);

  if (prefs.font === "vietnam") root.removeAttribute("data-ui-font");
  else root.setAttribute("data-ui-font", prefs.font);

  applyColorMode(getColorMode());
}

export function updateUiDesignPrefs(patch: Partial<UiDesignPrefs>): UiDesignPrefs {
  const next = normalizePrefs({ ...getUiDesignPrefs(), ...patch });
  cachedPrefs = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  applyUiDesignPrefs(next);
  listeners.forEach((fn) => fn());
  return next;
}

export function resetUiDesignPrefs(): UiDesignPrefs {
  setColorMode("light");
  return updateUiDesignPrefs(DEFAULT_UI_DESIGN_PREFS);
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useUiDesignPrefs(): UiDesignPrefs {
  return useSyncExternalStore(subscribe, getUiDesignPrefs, () => DEFAULT_UI_DESIGN_PREFS);
}
