import React, { useEffect, useRef, useState } from "react";
import { useWordbookDueCount } from "../features/dictionary/useDueCount";
import { createPortal } from "react-dom";
import { MessageSquareText, Home, Compass, BookOpen, Gamepad2, Trophy, ClipboardList, Layers, Zap, Headphones, ShoppingBag, Settings, User, GraduationCap, ShieldCheck, MessageSquare, Plus, Sparkles, X, Download, PencilRuler, Languages, Medal, ChevronDown, Wrench, LogOut } from "lucide-react";
import { isDesktopApp, isNativeMobileApp } from "../firebase";
import { UserProgress } from "../types";
import { useSupportMode, useSupportNeed } from "../lib/support/profile";
import { openTool } from "../features/tools/openTool";
import { SyncStatus } from "../hooks/useFirestoreSync";
import { useHoverPill, useSlidingIndicator } from "../lib/effects";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  progress: UserProgress;
  user?: any;
  syncStatus?: SyncStatus;
  onOpenAuthPortal?: () => void;
  selectedAvatarIdx?: number;
  onOpenAIChat?: () => void;
  onOpenSettings?: () => void;
  onLogOut?: () => void;
  lessonsCount?: number;
  gamesCount?: number;
  isOpen?: boolean;
  onClose?: () => void;
  /** "top": the desktop (>= 1024px) tab strip inside the top bar; default: the phone/tablet "Thêm" sheet */
  variant?: "top" | "sheet";
}

interface QuestoraNavItem {
  id: string;
  label: string;
  countBadge?: number | string;
  icon: React.ComponentType<{ className?: string }>;
  isAction?: "settings" | "ai-chat";
}

// Menu kiểu "khung công cụ xổ xuống" (giống IOE): mục cha bấm vào thì mở/thu các mục con.
interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: QuestoraNavItem[];
}
type NavEntry = { kind: "item"; item: QuestoraNavItem } | { kind: "group"; group: NavGroup };

const GROUPS_KEY = "smartstudy_sidebar_groups_v1";
const DEFAULT_OPEN_GROUPS = ["hoc-tap", "luyen-tap"];

function loadOpenGroups(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(GROUPS_KEY) || "null");
    if (Array.isArray(v) && v.every((x) => typeof x === "string")) return v;
  } catch {
    // bộ nhớ bị chặn: dùng mặc định
  }
  return DEFAULT_OPEN_GROUPS;
}

function Sidebar({
  activeTab,
  setActiveTab,
  progress,
  onOpenAIChat,
  onOpenSettings,
  onLogOut,
  user,
  lessonsCount = 10,
  gamesCount = 8,
  isOpen = false,
  onClose,
  variant = "sheet",
}: SidebarProps) {
  // Keep the latest onClose without re-running the open/close effect on every parent render
  // (re-running it would call history.back() and instantly close the sheet).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || variant === "top") return;
    const onClose = () => onCloseRef.current?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    let pushedState = false;
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      window.history.pushState({ mobileSheet: "sidebar-more" }, "");
      pushedState = true;
    }

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopState);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
      if (pushedState && window.history.state?.mobileSheet === "sidebar-more") {
        window.history.back();
      }
    };
  }, [isOpen, variant]);

  const wordsDue = useWordbookDueCount();
  const supportMode = useSupportMode();
  const supportNeed = useSupportNeed();
  const navItems: QuestoraNavItem[] = [
    {
      id: "dashboard",
      label: "Trang chủ",
      icon: Home,
    },
    {
      id: "knowledge-map",
      label: "Khám phá",
      countBadge: 328,
      icon: Compass,
    },
    {
      id: "review",
      label: "Thư viện",
      countBadge: lessonsCount,
      icon: BookOpen,
    },
    {
      id: "games",
      label: "Trò chơi",
      countBadge: gamesCount,
      icon: Gamepad2,
    },
    {
      id: "quiz",
      label: "Luyện đề",
      icon: Trophy,
    },
    {
      id: "flashcards",
      label: "Flashcard",
      icon: Layers,
    },
    {
      id: "dictionary",
      label: "Tra từ và Dịch",
      countBadge: wordsDue > 0 ? wordsDue : undefined,
      icon: Languages,
    },
    {
      id: "geomath",
      label: "Vẽ hình nháp",
      icon: PencilRuler,
    },
    {
      id: "tools",
      label: "Hộp công cụ",
      countBadge: 12,
      icon: Wrench,
    },
    {
      id: "study-lock",
      label: "Khoá học tập",
      icon: ShieldCheck,
    },
    {
      id: "pk",
      label: "Đấu trường",
      icon: Zap,
    },
    {
      id: "podcast",
      label: "Podcast",
      icon: Headphones,
    },
    {
      id: "shop",
      label: "Cửa hàng quà",
      icon: ShoppingBag,
    },
    {
      id: "parent-teacher",
      label: "Báo cáo Học tập",
      icon: GraduationCap,
    },
    // Only offered on the website: inside the installed apps there is nothing to download
    ...(isNativeMobileApp() || isDesktopApp()
      ? []
      : [{ id: "download-app", label: "Tải app về máy", icon: Download } as QuestoraNavItem]),
    {
      id: "settings-trigger",
      label: "Cài đặt",
      icon: Settings,
      isAction: "settings",
    },
    // hard of hearing: type instead of talk, face to face (the two-way conversation board)
    {
      id: "talk-tool",
      label: "Gõ thay nói",
      icon: MessageSquareText,
    },
    {
      id: "ai-chat-trigger",
      label: "Trợ lý AI",
      icon: MessageSquare,
      isAction: "ai-chat",
    },
    {
      id: "profile",
      label: "Tài khoản",
      icon: User,
    },
    {
      id: "leaderboard",
      label: "Bảng vàng",
      icon: Medal,
    },
  ];

  const handleItemClick = (item: QuestoraNavItem) => {
    if (item.id === "talk-tool") {
      openTool("conversation");
      if (onClose) onClose();
      return;
    }
    if (item.isAction === "settings" && onOpenSettings) {
      if (onClose) onClose();
      // the phone sheet closes with history.back(); its popstate would also close Settings, so open it after
      window.setTimeout(onOpenSettings, onClose && window.innerWidth <= 768 ? 300 : 0);
      return;
    }
    if (item.isAction === "ai-chat" && onOpenAIChat) {
      onOpenAIChat();
      if (onClose) onClose();
      return;
    }
    setActiveTab(item.id);
    if (onClose) onClose();
  };

  const isItemActive = (item: QuestoraNavItem) =>
    !item.isAction &&
    (item.id === "review" ? ["review", "reading", "essay"].includes(activeTab) : activeTab === item.id);

  // Gom các mục thành nhóm (giữ nguyên id tab; mục nào không có thì nhóm tự bỏ qua).
  const byId = new Map(navItems.map((i) => [i.id, i] as const));
  // "Học bài và Ôn tập": first item of the Học tập group (support mode: right under Trang chủ)
  const learnItem: QuestoraNavItem = { id: "learn", label: "Học bài và Ôn tập", icon: Sparkles };
  const pick = (...ids: string[]) => ids.map((id) => byId.get(id)).filter((i): i is QuestoraNavItem => !!i);
  // Support mode: one short flat list of the core study screens, no games / shop / ranking / extra tools
  const navEntries: NavEntry[] = supportMode
    ? pick(
        "dashboard", "review", "quiz", "flashcards",
        // hard of hearing: no audio podcast, the typing board instead
        ...(supportNeed === "hearing" ? ["talk-tool"] : ["podcast"]),
        "ai-chat-trigger", "profile", "settings-trigger"
      ).map(
        (item): NavEntry => ({ kind: "item", item })
      )
    : (
    [
      { kind: "item", item: byId.get("dashboard")! },
      { kind: "group", group: { id: "hoc-tap", label: "Học tập", icon: BookOpen, items: [learnItem, ...pick("knowledge-map", "review", "podcast", "ai-chat-trigger")] } },
      { kind: "group", group: { id: "luyen-tap", label: "Luyện tập", icon: ClipboardList, items: pick("quiz", "flashcards", "pk", "leaderboard") } },
      { kind: "group", group: { id: "giai-tri", label: "Giải trí", icon: Gamepad2, items: pick("games", "shop") } },
      { kind: "group", group: { id: "cong-cu", label: "Công cụ", icon: Wrench, items: pick("tools", "dictionary", "geomath") } },
      { kind: "group", group: { id: "phu-huynh", label: "Phụ huynh", icon: GraduationCap, items: pick("parent-teacher", "study-lock") } },
      { kind: "group", group: { id: "tai-khoan", label: "Tài khoản", icon: User, items: pick("profile", "settings-trigger") } }, // Tải app lives in the top bar, next to Tiện ích
    ] as NavEntry[]
  ).filter((e) => (e.kind === "item" ? !!e.item : e.group.items.length > 0));

  const [openGroups, setOpenGroups] = useState<string[]>(loadOpenGroups);
  useEffect(() => {
    try {
      localStorage.setItem(GROUPS_KEY, JSON.stringify(openGroups));
    } catch {
      // bỏ qua
    }
  }, [openGroups]);
  // Nhóm chứa trang đang mở luôn được xổ ra.
  const activeGroup = navEntries.find(
    (e): e is { kind: "group"; group: NavGroup } => e.kind === "group" && e.group.items.some(isItemActive)
  );
  const activeGroupId = activeGroup ? activeGroup.group.id : null;
  useEffect(() => {
    if (activeGroupId) setOpenGroups((g) => (g.includes(activeGroupId) ? g : [...g, activeGroupId]));
  }, [activeGroupId]);
  const toggleGroup = (id: string) => setOpenGroups((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));

  // desktop tab strip: which dropdown is open; click/tap outside closes it
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const topRef = useRef<HTMLElement>(null);
  useSlidingIndicator(topRef, activeTab, '.ss-tn:is([aria-current="page"], [data-active="true"])');
  useHoverPill(topRef, ".ss-tn");
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!topRef.current?.contains(e.target as Node)) setMenuOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuOpen]);
  // a tab change (shortcut, other button) closes any open dropdown
  useEffect(() => setMenuOpen(null), [activeTab]);

  // ---- Mục trong bảng "Thêm" trên điện thoại (nền trắng) ----
  const renderMobileItem = (item: QuestoraNavItem, nested: boolean) => {
    const Icon = item.icon;
    const isActive = isItemActive(item);
    return (
      <button
        key={item.id}
        data-tour={item.id}
        type="button"
        onClick={() => handleItemClick(item)}
        aria-current={isActive ? "page" : undefined}
        className={`ss-nav ss-nav-m ${nested ? "ss-nav-sub min-h-[44px]" : "min-h-[48px]"} w-full px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer`}
      >
        <div className="flex items-center gap-3 min-w-0 text-left">
          <Icon className="w-5 h-5 shrink-0" />
          <span className="leading-snug">{item.label}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {item.countBadge !== undefined && (
            <span className="ss-nav-badge px-2.5 py-0.5 rounded-full text-sm font-mono font-bold tabular-nums shrink-0">
              {item.countBadge}
            </span>
          )}
        </div>
      </button>
    );
  };

  // ---- Danh sách có nhóm xổ xuống (bảng "Thêm" trên điện thoại / máy tính bảng, Alt+M trên máy tính) ----
  const renderHomeCta = (item: QuestoraNavItem) => {
    const Icon = item.icon;
    const isActive = isItemActive(item);
    return (
      <button
        key={item.id}
        data-tour={item.id}
        type="button"
        onClick={() => handleItemClick(item)}
        aria-current={isActive ? "page" : undefined}
        className="ss-nav ss-nav-m min-h-[52px] w-full px-3.5 py-2.5 flex items-center gap-3 cursor-pointer"
      >
        <Icon className="w-5 h-5 shrink-0" />
        <span>{item.label}</span>
      </button>
    );
  };
  const renderNav = () =>
    navEntries.flatMap((entry, i) =>
      i === 0 && entry.kind === "item" && entry.item.id === "dashboard"
        ? [renderHomeCta(entry.item), ...(supportMode ? [<div key="learn-gap" />, renderMobileItem(learnItem, false)] : [])]
        : [renderEntry(entry)]
    );
  const renderEntry = (entry: NavEntry) => {
      if (entry.kind === "item") return renderMobileItem(entry.item, false);
      const { group } = entry;
      const open = openGroups.includes(group.id);
      const hasActive = group.items.some(isItemActive);
      const panelId = `sb-group-${group.id}-m`;
      const GroupIcon = group.icon;
      return (
        <div key={group.id}>
          <button
            type="button"
            data-tour={`group-${group.id}`}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => toggleGroup(group.id)}
            data-has-active={hasActive && !open ? "true" : undefined}
            className="ss-nav ss-nav-m w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <GroupIcon className="w-5 h-5 shrink-0" />
              <span className="min-w-0 text-left leading-tight break-words">{group.label}</span>
            </div>
            <ChevronDown
              className={`w-5 h-5 opacity-70 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          {/* Xổ xuống mượt bằng grid-rows; khi thu lại thì inert (không Tab vào được, trình đọc màn hình bỏ qua) */}
          <div
            id={panelId}
            inert={!open}
            className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          >
            <div className="overflow-hidden">
              <div className="ss-nav-tree pt-2 pb-1 pl-4 ml-2 border-l-2 space-y-2">
                {group.items.map((item) => renderMobileItem(item, true))}
              </div>
            </div>
          </div>
        </div>
      );
  };

  // ---- Máy tính (>= 1024px): dải tab viên thuốc trên thanh trên cùng; nhóm có mục con = menu thả xuống ----
  const menuItems = (groupId: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(`#tn-${groupId} [role="menuitem"]`));
  const openMenuAndFocus = (groupId: string, which: "first" | "last") => {
    setMenuOpen(groupId);
    requestAnimationFrame(() => {
      const items = menuItems(groupId);
      (which === "first" ? items[0] : items[items.length - 1])?.focus();
    });
  };
  const onMenuKeyDown = (e: React.KeyboardEvent, groupId: string) => {
    const items = menuItems(groupId);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      items[(n + items.length) % items.length]?.focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      setMenuOpen(null);
      document.getElementById(`tn-btn-${groupId}`)?.focus();
    } else if (e.key === "Tab") setMenuOpen(null);
  };
  const renderTopPill = (item: QuestoraNavItem) => {
    const Icon = item.icon;
    const isActive = isItemActive(item);
    return (
      <button
        key={item.id}
        type="button"
        data-tour={item.id}
        data-nav-button={item.id}
        onClick={() => handleItemClick(item)}
        aria-current={isActive ? "page" : undefined}
        aria-label={item.label}
        title={item.label}
        className="ss-tn"
      >
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="ss-tn-label">{item.label}</span>
      </button>
    );
  };
  const renderTopGroup = (group: NavGroup) => {
    const GroupIcon = group.icon;
    const open = menuOpen === group.id;
    const hasActive = group.items.some(isItemActive);
    // Đăng xuất used to sit at the bottom of the left column; on desktop it lives in the Tài khoản menu
    const showLogOut = group.id === "tai-khoan" && !!user && !!onLogOut;
    return (
      <div key={group.id} className="relative shrink-0">
        <button
          id={`tn-btn-${group.id}`}
          type="button"
          data-tour={`group-${group.id}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={`tn-${group.id}`}
          aria-label={group.label}
          title={group.label}
          data-active={hasActive ? "true" : undefined}
          onClick={(e) => {
            if (open) setMenuOpen(null);
            // keyboard Enter/Space (detail 0) moves focus into the menu like a menu button should
            else if (e.detail === 0) openMenuAndFocus(group.id, "first");
            else setMenuOpen(group.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              openMenuAndFocus(group.id, "first");
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              openMenuAndFocus(group.id, "last");
            }
          }}
          className="ss-tn"
        >
          <GroupIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="ss-tn-label">{group.label}</span>
          <ChevronDown className={`w-3 h-3 -ml-0.5 shrink-0 opacity-80 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        {open && (
          <div
            id={`tn-${group.id}`}
            role="menu"
            aria-labelledby={`tn-btn-${group.id}`}
            onKeyDown={(e) => onMenuKeyDown(e, group.id)}
            className={`ss-tn-menu absolute top-full mt-2 left-0 w-max min-w-[230px] max-w-[300px] flex flex-col gap-1`}
          >
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = isItemActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  data-tour={item.id}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => {
                    setMenuOpen(null);
                    handleItemClick(item);
                  }}
                  className="ss-nav ss-nav-sub min-h-[42px] w-full px-3 py-2 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-left leading-tight">{item.label}</span>
                  </span>
                  {item.countBadge !== undefined && (
                    <span className="ss-nav-badge px-2 py-0.5 rounded-full text-[11px] font-mono font-bold tabular-nums shrink-0">
                      {item.countBadge}
                    </span>
                  )}
                </button>
              );
            })}
            {showLogOut && (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  setMenuOpen(null);
                  onLogOut!();
                }}
                className="ss-nav ss-nav-sub ss-tn-logout min-h-[42px] w-full px-3 py-2 flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                Đăng xuất
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  if (variant === "top") {
    // support mode puts "Học bài và Ôn tập" right after Trang chủ (same as the sheet)
    const flat: NavEntry[] = supportMode
      ? navEntries.flatMap((e, i) => (i === 0 ? [e, { kind: "item", item: learnItem } as NavEntry] : [e]))
      : navEntries;
    return (
      <nav ref={topRef} aria-label="Danh mục chính" className="ss-topnav ss-ind-box flex flex-nowrap items-center gap-1 shrink-0">
        {flat.map((entry) =>
          entry.kind === "item" ? renderTopPill(entry.item) : renderTopGroup(entry.group)
        )}
      </nav>
    );
  }

  // Bottom sheet "Thêm" (phone/tablet bottom bar; Alt+M on desktop)
  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-end justify-center">
      <div
        className="fixed inset-0 bg-slate-950/70 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Mobile / Touch Bottom Sheet (works seamlessly across 100%, 75%, 50% zoom) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Danh mục tính năng mở rộng"
        className="relative z-10 w-full max-w-2xl mx-auto max-h-[85dvh] bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 shrink-0 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <img src="/logo-mark.png" alt="" width={36} height={36} draggable={false} className="w-9 h-9 rounded-xl shrink-0" />
            <div>
              <h2 className="font-display font-black text-base text-slate-900 leading-tight">
                Thêm tính năng và Công cụ
              </h2>
              <p className="text-sm text-slate-600 font-medium">
                Lv.{progress.level || 1} · {progress.points || 0} XP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng Thêm"
            className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Single scroll container for mobile bottom sheet */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="grid grid-cols-1 gap-2">{renderNav()}</div>
          {user && onLogOut && (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onLogOut();
              }}
              className="w-full min-h-[52px] px-4 rounded-2xl flex items-center gap-3 text-base font-bold border border-rose-200 bg-rose-50 text-rose-700 active:scale-[0.99] cursor-pointer"
            >
              <LogOut className="w-5 h-5 shrink-0" aria-hidden />
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default React.memo(Sidebar);

