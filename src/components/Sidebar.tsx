import React, { useEffect, useRef, useState } from "react";
import { useWordbookDueCount } from "../features/dictionary/useDueCount";
import { createPortal } from "react-dom";
import { MessageSquareText, Home, Compass, BookOpen, Gamepad2, Trophy, Layers, Zap, Headphones, ShoppingBag, Settings, GraduationCap, ShieldCheck, MessageSquare, Sparkles, X, PencilRuler, Languages, Medal, ChevronDown, Wrench, LogOut, Mic, HelpCircle, HeartHandshake } from "lucide-react";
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
  onOpenVoice?: () => void;
  onOpenHelp?: () => void;
  onOpenSupport?: () => void;
  initialGroup?: string | null;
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
  isAction?: "settings" | "ai-chat" | "voice" | "help" | "support" | "utilities";
}

// Menu kiểu "khung công cụ xổ xuống" (giống IOE): mục cha bấm vào thì mở/thu các mục con.
interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: QuestoraNavItem[];
}
type NavEntry = { kind: "item"; item: QuestoraNavItem } | { kind: "group"; group: NavGroup };

const GROUPS_KEY = "smartstudy_sidebar_groups_v2";
const DEFAULT_OPEN_GROUPS: string[] = [];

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
  onOpenVoice,
  onOpenHelp,
  onOpenSupport,
  initialGroup,
  onLogOut,
  user,
  lessonsCount = 10,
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
      label: "Bản đồ tri thức",
      icon: Compass,
    },
    {
      id: "games",
      label: "Trò chơi",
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
      label: "Tiện ích",
      icon: Wrench,
      isAction: "utilities",
    },
    {
      id: "study-lock",
      label: "Khóa học tập",
      icon: ShieldCheck,
    },
    {
      id: "pk",
      label: "Đấu trường PK",
      icon: Zap,
    },
    {
      id: "podcast",
      label: "Podcast",
      icon: Headphones,
    },
    {
      id: "shop",
      label: "Cửa hàng",
      icon: ShoppingBag,
    },
    {
      id: "parent-teacher",
      label: "Báo cáo Học tập",
      icon: GraduationCap,
    },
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
      id: "leaderboard",
      label: "Bảng vàng",
      icon: Medal,
    },
  ];

  const handleItemClick = (item: QuestoraNavItem) => {
    const afterClose = (action?: () => void) => {
      onClose?.();
      if (action) window.setTimeout(action, onClose && window.innerWidth <= 768 ? 300 : 0);
    };
    if (item.id === "talk-tool") {
      afterClose(() => openTool("conversation"));
      return;
    }
    if (item.isAction) {
      const actions = {
        settings: onOpenSettings,
        "ai-chat": onOpenAIChat,
        voice: onOpenVoice,
        help: onOpenHelp,
        support: onOpenSupport,
        utilities: () => { setActiveTab("tools"); openTool(""); },
      };
      afterClose(actions[item.isAction]);
      return;
    }
    setActiveTab(item.id);
    if (onClose) onClose();
  };

  const isItemActive = (item: QuestoraNavItem) =>
    (!item.isAction || item.isAction === "utilities") &&
    (item.id === "learn" ? ["learn", "review", "reading", "essay"].includes(activeTab) : activeTab === item.id);

  // Gom các mục thành nhóm (giữ nguyên id tab; mục nào không có thì nhóm tự bỏ qua).
  const byId = new Map(navItems.map((i) => [i.id, i] as const));
  // "Học bài và Ôn tập": first item of the Học tập group (support mode: right under Trang chủ)
  const learnItem: QuestoraNavItem = { id: "learn", label: "Học bài và ôn tập", icon: Sparkles };
  const pick = (...ids: string[]) => ids.map((id) => byId.get(id)).filter((i): i is QuestoraNavItem => !!i);
  // Support mode: one short flat list of the core study screens, no games / shop / ranking / extra tools
  const navEntries: NavEntry[] = ([
      { kind: "item", item: byId.get("dashboard")! },
      { kind: "group", group: { id: "hoc-tap", label: "Học tập", icon: BookOpen, items: [learnItem, ...pick(...(supportMode ? [] : ["knowledge-map"]), ...(supportNeed === "hearing" ? [] : ["podcast"]))] } },
      { kind: "group", group: { id: "luyen-tap", label: "Luyện tập", icon: Trophy, items: pick("quiz", "flashcards") } },
      ...(!supportMode ? [{ kind: "group", group: { id: "cong-cu", label: "Công cụ", icon: Wrench, items: pick("dictionary", "geomath", "tools") } }] : []),
      ...(!supportMode ? [
        { kind: "group", group: { id: "giai-tri", label: "Giải trí", icon: Gamepad2, items: pick("games", "pk", "leaderboard", "shop") } },
        { kind: "group", group: { id: "phu-huynh", label: "Phụ huynh", icon: GraduationCap, items: pick("parent-teacher", "study-lock") } },
      ] : []),
      { kind: "group", group: { id: "tro-ly", label: "Trợ lý", icon: MessageSquare, items: [...pick("ai-chat-trigger", "talk-tool"), { id: "voice-trigger", label: "Điều khiển bằng giọng nói", icon: Mic, isAction: "voice" }, { id: "support-trigger", label: "Hỗ trợ học tập", icon: HeartHandshake, isAction: "support" }, { id: "help-trigger", label: "Hướng dẫn và phím tắt", icon: HelpCircle, isAction: "help" }] } },
      ...(supportMode ? pick("tools").map((item) => ({ kind: "item" as const, item })) : []),
      ...pick("settings-trigger").map((item) => ({ kind: "item" as const, item })),
    ] as NavEntry[]);

  const [openGroups, setOpenGroups] = useState<string[]>(loadOpenGroups);
  useEffect(() => {
    if (isOpen && initialGroup) {
      setOpenGroups([initialGroup]);
      const timer = window.setTimeout(() => {
        document.querySelector(`[role="dialog"] [data-tour="group-${initialGroup}"]`)?.scrollIntoView({ block: "start" });
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, initialGroup]);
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

  // desktop tab strip: which dropdown is open; click/tap outside or Escape closes it
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const topRef = useRef<HTMLElement>(null);
  useSlidingIndicator(topRef, activeTab, '.ss-tn:is([aria-current="page"], [data-active="true"])');
  useHoverPill(topRef, ".ss-tn");
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!topRef.current?.contains(e.target as Node)) setMenuOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const closingId = menuOpen;
        setMenuOpen(null);
        requestAnimationFrame(() => {
          document.getElementById(`tn-btn-${closingId}`)?.focus();
        });
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);
  // a tab change (shortcut, other button) closes any open dropdown
  useEffect(() => setMenuOpen(null), [activeTab]);
  useEffect(() => {
    const closeAll = () => setMenuOpen(null);
    const onChatState = (ev: Event) => {
      const detail = (ev as CustomEvent<{ open?: boolean }>).detail;
      if (detail?.open) setMenuOpen(null);
    };
    window.addEventListener("smartstudy:close-menus", closeAll);
    window.addEventListener("smartstudy:chat-state", onChatState);
    return () => {
      window.removeEventListener("smartstudy:close-menus", closeAll);
      window.removeEventListener("smartstudy:chat-state", onChatState);
    };
  }, []);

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
        ? [renderHomeCta(entry.item)]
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
        <span className="ss-tn-label">{item.label}</span>
      </button>
    );
  };
  const renderTopGroup = (group: NavGroup) => {
    const open = menuOpen === group.id;
    const hasActive = group.items.some(isItemActive);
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
          <span className="ss-tn-label">{group.label}</span>
          <ChevronDown className={`ss-chevron-rot w-3.5 h-3.5 shrink-0 opacity-75 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        {open && (
          <div
            id={`tn-${group.id}`}
            role="menu"
            aria-labelledby={`tn-btn-${group.id}`}
            onKeyDown={(e) => onMenuKeyDown(e, group.id)}
            className={`ss-tn-menu ss-popover-origin ss-dropdown-cascade absolute top-full mt-2 ${["tro-ly", "phu-huynh", "giai-tri"].includes(group.id) ? "right-0" : "left-0"} w-max min-w-[228px] max-w-[min(300px,calc(100vw-24px))] max-h-[70dvh] overflow-y-auto flex flex-col gap-1`}
          >
            {group.items.map((item, idx) => {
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
                  style={{ "--dd-i": idx } as React.CSSProperties}
                  onClick={() => {
                    setMenuOpen(null);
                    handleItemClick(item);
                  }}
                  className="ss-nav ss-nav-sub min-h-[40px] w-full px-3 py-2 rounded-[10px] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0 opacity-75" aria-hidden="true" />
                    <span className="text-left text-[13.5px] leading-tight">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {item.countBadge !== undefined && (
                      <span className="ss-nav-badge ss-notif-pop px-2 py-0.5 rounded-full text-[11px] font-mono font-bold tabular-nums shrink-0">
                        {item.countBadge}
                      </span>
                    )}
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary-interactive,#0f766e)]" aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  if (variant === "top") {
    // support mode puts "Học bài và Ôn tập" right after Trang chủ (same as the sheet)
    const flat = navEntries;
    return (
      <nav ref={topRef} aria-label="Danh mục chính" className="ss-topnav ss-ind-box flex flex-nowrap items-center shrink-0">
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
        className="ss-modal-backdrop fixed inset-0 bg-slate-950/65"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Mobile / Touch Bottom Sheet (works seamlessly across 100%, 75%, 50% zoom) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Danh mục tính năng mở rộng"
        className="ss-modal-surface relative z-10 w-full max-w-2xl mx-auto max-h-[85dvh] bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl flex flex-col overflow-hidden"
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
            <X className="w-5 h-5" aria-hidden="true" />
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

