import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { CheckCircle2, Clock, ZoomIn, ZoomOut, RotateCcw, Trophy, ChevronRight, X, Play, Check, Zap, Info, Search, Map as MapIcon, Share2 } from "lucide-react";
import { Lesson, UserProgress, DailyQuest } from "../types";
import JourneyPath from "./knowledge/JourneyPath";
import { getSubjectTheme, getCanonicalSubjectLabel, resolveSubjectKey } from "../lib/subjectThemes";
import { LIBRARY_LESSONS } from "../data/libraryLessons";
import { LIBRARY_LESSONS_HK2 } from "../data/libraryLessonsHk2";
import { canMarkAsCompleted, type KnowledgeChestSpec } from "../lib/knowledgeRewards";

export interface KnowledgeNode extends d3.SimulationNodeDatum {
  id: string;
  lessonId?: string;
  title: string;
  subject: string;
  grade: string;
  topic: string;
  summary: string;
  completed: boolean;
  isCustom?: boolean;
  order: number;
  level: number;
  prerequisites: string[]; // IDs of prerequisite nodes
  color: string;
  iconText: string;
}

export interface KnowledgeLink extends d3.SimulationLinkDatum<KnowledgeNode> {
  source: string | KnowledgeNode;
  target: string | KnowledgeNode;
  isCompletedPath: boolean;
}

interface KnowledgeMapProps {
  lessons: Lesson[];
  progress: UserProgress;
  onSelectLesson: (lesson: Lesson, sourceNodeId?: string) => void;
  onNavigateTab: (tab: string) => void;
  onToggleLessonComplete?: (lessonId: string) => void;
  /** Toggle completion for a Knowledge Map curriculum node (persisted to progress.completedNodeIds). */
  onToggleNodeComplete?: (nodeId: string, lessonId?: string) => void;
  /** Claim a Knowledge Map milestone or subject-completion chest. */
  onClaimChest?: (spec: KnowledgeChestSpec) => void;
  /** Claim a completed daily quest right from the Knowledge Map sidebar. */
  onClaimQuest?: (questId: string) => void;
  /** IDs of lessons/nodes whose study or quiz has been verified complete. */
  verifiedStudyIds?: string[];
  /** Launch a quiz linked to a specific Knowledge Map stage. */
  onStartQuizForNode?: (node: KnowledgeNode) => void;
  /** Pre-selected subject filter (e.g. jumping from Dashboard subject card). */
  initialSubject?: string;
  /** Today's quests from App, shown as "Kế hoạch hôm nay" in the journey view. */
  dailyQuests?: DailyQuest[];
}

// Complete curriculum knowledge tree covering ALL 7 core subjects in Smile
const BASE_CURRICULUM_NODES: Omit<KnowledgeNode, "x" | "y" | "vx" | "vy" | "index">[] = [
  // 1. Toán học
  {
    id: "math-1",
    lessonId: "sample-1",
    title: "Vũ trụ số tự nhiên (N và N*)",
    subject: "Toán học",
    grade: "Lớp 6",
    topic: "Số học và Đại số",
    summary: "Hiểu bản chất tập hợp số tự nhiên N và N*, biểu diễn số trên tia số.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#2563eb",
    iconText: "ℕ"
  },
  {
    id: "math-2",
    title: "Phép tính số tự nhiên và lũy thừa",
    subject: "Toán học",
    grade: "Lớp 6",
    topic: "Số học và Đại số",
    summary: "Quy tắc nhân, chia cùng cơ số, thứ tự thực hiện các phép toán phức hợp.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["math-1"],
    color: "#2563eb",
    iconText: "aⁿ"
  },
  {
    id: "math-3",
    title: "Dấu hiệu chia hết và số nguyên tố",
    subject: "Toán học",
    grade: "Lớp 6",
    topic: "Lý thuyết số",
    summary: "Nhận biết chia hết cho 2, 3, 5, 9; sàng nguyên tố Eratosthenes.",
    completed: false,
    order: 3,
    level: 3,
    prerequisites: ["math-2"],
    color: "#2563eb",
    iconText: "⋮"
  },
  {
    id: "math-4",
    title: "ƯCLN, BCNN và bài toán ứng dụng",
    subject: "Toán học",
    grade: "Lớp 6",
    topic: "Lý thuyết số",
    summary: "Thuật toán tìm ước chung lớn nhất, bội chung nhỏ nhất giải toán thực tế.",
    completed: false,
    order: 4,
    level: 4,
    prerequisites: ["math-3"],
    color: "#2563eb",
    iconText: "ƯC"
  },
  {
    id: "math-5",
    title: "Hình học trực quan: tam giác đều và lục giác",
    subject: "Toán học",
    grade: "Lớp 6",
    topic: "Hình học",
    summary: "Tính đối xứng, tính chất cạnh và góc của các hình đa giác đều.",
    completed: false,
    order: 5,
    level: 3,
    prerequisites: ["math-2"],
    color: "#2563eb",
    iconText: "△"
  },

  // 2. Ngữ văn
  {
    id: "lit-1",
    title: "Truyền thuyết và Cổ tích Việt Nam",
    subject: "Ngữ văn",
    grade: "Lớp 6",
    topic: "Văn học dân gian",
    summary: "Nhận diện cốt truyện, nhân vật kỳ ảo và bài học nhân văn trong Thánh Gióng, Thạch Sanh.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#b45309",
    iconText: "V1"
  },
  {
    id: "lit-2",
    title: "Thơ lục bát và biện pháp tu từ",
    subject: "Ngữ văn",
    grade: "Lớp 6",
    topic: "Thơ ca & Tiếng Việt",
    summary: "Nhịp điệu, gieo vần thơ lục bát và cách phân tích ẩn dụ, nhân hóa, so sánh.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["lit-1"],
    color: "#b45309",
    iconText: "6/8"
  },
  {
    id: "lit-3",
    title: "Văn bản nghị luận và kể chuyện sáng tạo",
    subject: "Ngữ văn",
    grade: "Lớp 6",
    topic: "Viết & Trình bày",
    summary: "Xây dựng luận điểm, dẫn chứng rõ ràng và viết bài văn tự sự giàu cảm xúc.",
    completed: false,
    order: 3,
    level: 3,
    prerequisites: ["lit-2"],
    color: "#b45309",
    iconText: "NL"
  },

  // 3. Tiếng Anh
  {
    id: "eng-1",
    title: "My New School & Present Simple",
    subject: "Tiếng Anh",
    grade: "Lớp 6",
    topic: "Grammar & Vocab",
    summary: "Thì Hiện tại đơn, thói quen học tập và từ vựng đồ dùng trường lớp.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#4f46e5",
    iconText: "EN1"
  },
  {
    id: "eng-2",
    title: "My House & Prepositions of Place",
    subject: "Tiếng Anh",
    grade: "Lớp 6",
    topic: "Grammar & Spatial",
    summary: "Giới từ chỉ vị trí (in, on, under, behind, next to) và mô tả phòng ốc.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["eng-1"],
    color: "#4f46e5",
    iconText: "EN2"
  },
  {
    id: "eng-3",
    title: "My Friends & Personality Adjectives",
    subject: "Tiếng Anh",
    grade: "Lớp 6",
    topic: "Communication",
    summary: "Tính từ miêu tả tính cách, ngoại hình và thì Hiện tại tiếp diễn chỉ hoạt động.",
    completed: false,
    order: 3,
    level: 3,
    prerequisites: ["eng-2"],
    color: "#4f46e5",
    iconText: "EN3"
  },

  // 4. Khoa học tự nhiên
  {
    id: "sci-1",
    lessonId: "sample-2",
    title: "Chu trình nước trong tự nhiên",
    subject: "Khoa học tự nhiên",
    grade: "Lớp 6",
    topic: "Trái Đất và Môi trường",
    summary: "Quá trình bay hơi, ngưng tụ, tạo mây và mưa luân chuyển năng lượng.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#0d9488",
    iconText: "H₂O"
  },
  {
    id: "sci-2",
    title: "Các thể của chất và sự chuyển thể",
    subject: "Khoa học tự nhiên",
    grade: "Lớp 6",
    topic: "Vật lý và Hóa chất",
    summary: "Rắn, lỏng, khí và các chuyển hóa thăng hoa, đông đặc, nóng chảy.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["sci-1"],
    color: "#0d9488",
    iconText: "RLK"
  },
  {
    id: "sci-3",
    title: "Oxygen và không khí quanh ta",
    subject: "Khoa học tự nhiên",
    grade: "Lớp 6",
    topic: "Hóa học cơ bản",
    summary: "Thành phần khí quyển, vai trò của O₂ đối với sự sống và sự cháy.",
    completed: false,
    order: 3,
    level: 3,
    prerequisites: ["sci-2"],
    color: "#0d9488",
    iconText: "O₂"
  },
  {
    id: "sci-4",
    title: "Tế bào - đơn vị cơ bản của sự sống",
    subject: "Khoa học tự nhiên",
    grade: "Lớp 6",
    topic: "Sinh học tế bào",
    summary: "Cấu tạo tế bào nhân sơ và nhân thực, màng sinh chất và nhân di truyền.",
    completed: false,
    order: 4,
    level: 3,
    prerequisites: ["sci-2"],
    color: "#0d9488",
    iconText: "TB"
  },

  // 5. Lịch sử và Địa lí
  {
    id: "hist-1",
    title: "Khám phá lịch sử và cách tính thời gian",
    subject: "Lịch sử và Địa lí",
    grade: "Lớp 6",
    topic: "Lịch sử cổ đại",
    summary: "Phân biệt tư liệu gốc, dương lịch, âm lịch và trục thời gian Công lịch.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#c2410c",
    iconText: "LS1"
  },
  {
    id: "hist-2",
    title: "Hệ thống kinh vĩ tuyến và bản đồ Trái Đất",
    subject: "Lịch sử và Địa lí",
    grade: "Lớp 6",
    topic: "Địa lí đại cương",
    summary: "Xác định tọa độ địa lí, tỉ lệ bản đồ và các chuyển động của Trái Đất.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["hist-1"],
    color: "#c2410c",
    iconText: "ĐL"
  },
  {
    id: "hist-3",
    title: "Nước Văn Lang - Âu Lạc thời dựng nước",
    subject: "Lịch sử và Địa lí",
    grade: "Lớp 6",
    topic: "Lịch sử Việt Nam",
    summary: "Đời sống văn hóa Đông Sơn, trống đồng và tinh thần giữ nước của tổ tiên.",
    completed: false,
    order: 3,
    level: 3,
    prerequisites: ["hist-2"],
    color: "#c2410c",
    iconText: "VL"
  },

  // 6. Tin học
  {
    id: "cs-1",
    title: "Thông tin và xử lý dữ liệu số",
    subject: "Tin học",
    grade: "Lớp 6",
    topic: "Kỹ thuật số",
    summary: "Cách máy tính số hóa văn bản, hình ảnh và âm thanh thành dãy bit 0 và 1.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#0891b2",
    iconText: "0/1"
  },
  {
    id: "cs-2",
    title: "Mạng máy tính và thế giới Internet",
    subject: "Tin học",
    grade: "Lớp 6",
    topic: "Mạng và Web",
    summary: "Cấu trúc mạng LAN, WAN và kỹ năng tìm kiếm thông tin an toàn trên mạng.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["cs-1"],
    color: "#0891b2",
    iconText: "NET"
  },
  {
    id: "cs-3",
    title: "Thuật toán và sơ đồ khối cơ bản",
    subject: "Tin học",
    grade: "Lớp 6",
    topic: "Tư duy lập trình",
    summary: "Xây dựng các bước giải quyết vấn đề tuần tự, rẽ nhánh và lặp.",
    completed: false,
    order: 3,
    level: 3,
    prerequisites: ["cs-1", "math-2"],
    color: "#0891b2",
    iconText: "ALG"
  },

  // 7. GDCD
  {
    id: "civic-1",
    title: "Tự hào truyền thống gia đình và yêu thương con người",
    subject: "GDCD",
    grade: "Lớp 6",
    topic: "Đạo đức & Kỹ năng sống",
    summary: "Giữ gìn nề nếp tốt đẹp, biết sẻ chia và tôn trọng mọi người xung quanh.",
    completed: false,
    order: 1,
    level: 1,
    prerequisites: [],
    color: "#0f766e",
    iconText: "CD1"
  },
  {
    id: "civic-2",
    title: "Quyền trẻ em và ứng phó tình huống nguy hiểm",
    subject: "GDCD",
    grade: "Lớp 6",
    topic: "Pháp luật & An toàn",
    summary: "Hiểu bổn phận công dân nhỏ tuổi và kỹ năng tự bảo vệ bản thân an toàn.",
    completed: false,
    order: 2,
    level: 2,
    prerequisites: ["civic-1"],
    color: "#0f766e",
    iconText: "CD2"
  }
];

const BUILTIN_CURRICULUM_CATALOG: Lesson[] = [...LIBRARY_LESSONS, ...LIBRARY_LESSONS_HK2];

function findMatchingCurriculumLesson(node: KnowledgeNode, userLessons: Lesson[]): Lesson | undefined {
  const titleLower = node.title.toLowerCase();
  const nodeSubjectKey = resolveSubjectKey(node.subject);

  // 1. Exact or near-exact match in user's own lessons first
  const fromUser = userLessons.find(l =>
    l.id === node.lessonId ||
    l.title.toLowerCase() === titleLower ||
    (node.lessonId === "sample-1" && l.title.toLowerCase().includes("vũ trụ số tự nhiên")) ||
    (node.lessonId === "sample-2" && /giọt nước|chu trình nước/.test(l.title.toLowerCase()))
  );
  if (fromUser) return fromUser;

  // 2. Match against built-in curriculum lessons for the same subject
  const sameSubjectCatalog = BUILTIN_CURRICULUM_CATALOG.filter(
    l => resolveSubjectKey(l.bookName) === nodeSubjectKey
  );
  if (sameSubjectCatalog.length === 0) return undefined;

  const keywords = titleLower
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(w => w.length >= 3);

  let best: Lesson | undefined;
  let bestScore = 0;
  for (const cand of sameSubjectCatalog) {
    const hay = `${cand.title} ${cand.topic || ""}`.toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (hay.includes(kw)) score += 1;
    }
    if (cand.grade === node.grade) score += 0.5;
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  return best || sameSubjectCatalog[Math.min(node.order - 1, sameSubjectCatalog.length - 1)] || sameSubjectCatalog[0];
}

export default function KnowledgeMap({
  lessons,
  progress,
  onSelectLesson,
  onNavigateTab,
  onToggleLessonComplete,
  onToggleNodeComplete,
  onClaimChest,
  onClaimQuest,
  verifiedStudyIds = [],
  onStartQuizForNode,
  initialSubject,
  dailyQuests
}: KnowledgeMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // States
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject || "all");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "pending">("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"graph" | "path">("path");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [onlyCompletedLinks, setOnlyCompletedLinks] = useState<boolean>(false);
  const [graphImgLoaded, setGraphImgLoaded] = useState<boolean>(false);
  const [graphImgFailed, setGraphImgFailed] = useState<boolean>(false);

  // Sync external initialSubject changes (e.g., jumping from Dashboard subject card)
  useEffect(() => {
    if (initialSubject) {
      setSelectedSubject(initialSubject);
    }
  }, [initialSubject]);

  // Reset graph image fade state cleanly when subject backdrop changes
  useEffect(() => {
    setGraphImgLoaded(false);
    setGraphImgFailed(false);
  }, [selectedSubject]);

  // Phase 7 A11Y: Escape key closes the node detail inspector
  useEffect(() => {
    if (!selectedNodeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNodeId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNodeId]);

  const completedNodeIdSet = useMemo(
    () => new Set(progress.completedNodeIds || []),
    [progress.completedNodeIds]
  );

  // Merge predefined nodes with lessons from state/user library
  const { allNodes, allLinks } = useMemo(() => {
    const lessonCompletionMap = new Map<string, boolean>();
    lessons.forEach(l => {
      lessonCompletionMap.set(l.id, l.completed);
      const t = l.title.toLowerCase();
      if (t.includes("vũ trụ số tự nhiên")) lessonCompletionMap.set("sample-1", l.completed);
      if (t.includes("giọt nước") || t.includes("chu trình nước")) lessonCompletionMap.set("sample-2", l.completed);
    });

    const nodes: KnowledgeNode[] = BASE_CURRICULUM_NODES.map(node => {
      const fromLesson = node.lessonId ? lessonCompletionMap.get(node.lessonId) : undefined;
      const fromNodeSet = completedNodeIdSet.has(node.id);
      const isCompleted = Boolean(fromLesson || fromNodeSet);

      return {
        ...node,
        completed: isCompleted
      };
    });

    // Append any user-created lessons that are not already in curriculum (skip materialized built-in library lessons)
    lessons.forEach((l, idx) => {
      if (l.id.startsWith("lib-")) return;
      const alreadyIncluded = nodes.some(n => n.lessonId === l.id || n.title.toLowerCase() === l.title.toLowerCase());
      if (!alreadyIncluded) {
        const canonicalSubject = getCanonicalSubjectLabel(l.bookName);
        const theme = getSubjectTheme(canonicalSubject);

        const subjectNodes = nodes.filter(n => n.subject === canonicalSubject);
        const lastInSubject = subjectNodes.length > 0 ? subjectNodes[subjectNodes.length - 1].id : "math-1";

        nodes.push({
          id: `custom-lesson-${l.id}`,
          lessonId: l.id,
          title: l.title,
          subject: canonicalSubject,
          grade: l.grade || "Lớp 6",
          topic: l.topic || "Bài học nâng cao",
          summary: l.notes || l.content.slice(0, 120) + "...",
          completed: l.completed,
          isCustom: true,
          order: 10 + idx,
          level: 4,
          prerequisites: [lastInSubject],
          color: theme.accentHex,
          iconText: "BÀI"
        });
      }
    });

    // Build links from prerequisites
    const links: KnowledgeLink[] = [];
    nodes.forEach(node => {
      node.prerequisites.forEach(prereqId => {
        const sourceNode = nodes.find(n => n.id === prereqId);
        if (sourceNode) {
          links.push({
            source: prereqId,
            target: node.id,
            isCompletedPath: sourceNode.completed && node.completed
          });
        }
      });
    });

    return { allNodes: nodes, allLinks: links };
  }, [lessons, completedNodeIdSet]);

  // Always derive selectedNode live from allNodes so completion toggles reflect immediately
  const selectedNode = useMemo(
    () => (selectedNodeId ? allNodes.find(n => n.id === selectedNodeId) ?? null : null),
    [allNodes, selectedNodeId]
  );

  // Filtered nodes and links based on UI controls
  const { filteredNodes, filteredLinks } = useMemo(() => {
    let nodes = allNodes;

    if (selectedSubject !== "all") {
      nodes = nodes.filter(n => n.subject === selectedSubject);
    }

    if (statusFilter === "completed") {
      nodes = nodes.filter(n => n.completed);
    } else if (statusFilter === "pending") {
      nodes = nodes.filter(n => !n.completed);
    }

    if (searchKeyword.trim()) {
      const q = searchKeyword.toLowerCase();
      nodes = nodes.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.topic.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q)
      );
    }

    const visibleNodeIds = new Set(nodes.map(n => n.id));
    let links = allLinks.filter(l => {
      const sId = typeof l.source === "object" ? (l.source as KnowledgeNode).id : l.source;
      const tId = typeof l.target === "object" ? (l.target as KnowledgeNode).id : l.target;
      return visibleNodeIds.has(sId) && visibleNodeIds.has(tId);
    });

    if (onlyCompletedLinks) {
      links = links.filter(l => l.isCompletedPath);
    }

    return { filteredNodes: nodes, filteredLinks: links };
  }, [allNodes, allLinks, selectedSubject, statusFilter, searchKeyword, onlyCompletedLinks]);

  // Map Statistics
  const stats = useMemo(() => {
    const total = allNodes.length;
    const completed = allNodes.filter(n => n.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const subjects = Array.from(new Set(allNodes.map(n => n.subject)));
    return { total, completed, percentage, subjects };
  }, [allNodes]);

  const activeGraphTheme = useMemo(() => getSubjectTheme(selectedSubject), [selectedSubject]);

  // Zoom behavior reference
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Render D3 Graph with subject-aware contrast
  useEffect(() => {
    if (viewMode !== "graph" || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = Math.max(540, window.innerHeight * 0.62);
    const isDark = activeGraphTheme.isDarkBackdrop;
    const accent = activeGraphTheme.accentHex;
    const accentDark = activeGraphTheme.accentDarkHex;
    const glow = activeGraphTheme.glowHex;
    const pendingStroke = isDark ? "#e2e8f0" : "#64748b";
    const pendingLink = isDark ? "rgba(226, 232, 240, 0.58)" : "#94a3b8";

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("class", "overflow-hidden select-none cursor-grab active:cursor-grabbing relative z-1");

    const defs = svg.append("defs");

    // Completed Glow Filter
    const filter = defs.append("filter")
      .attr("id", "glow-completed")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");
    filter.append("feGaussianBlur")
      .attr("stdDeviation", "3.5")
      .attr("result", "coloredBlur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Standard arrow marker
    defs.append("marker")
      .attr("id", "arrow-normal")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 26)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-4L9,0L0,4")
      .attr("fill", pendingLink);

    // Completed arrow marker
    defs.append("marker")
      .attr("id", "arrow-completed")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 28)
      .attr("refY", 0)
      .attr("markerWidth", 8)
      .attr("markerHeight", 8)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-4L9,0L0,4")
      .attr("fill", isDark ? glow : accent);

    // CSS Keyframes for completed pathways
    defs.append("style").text(`
      @keyframes pulseCompletedPath {
        0%, 100% { stroke-opacity: 0.88; stroke-width: 3px; }
        50% { stroke-opacity: 1; stroke-width: 4px; }
      }
      @keyframes flowDashes {
        from { stroke-dashoffset: 24; }
        to { stroke-dashoffset: 0; }
      }
      .completed-link-pulse {
        animation: pulseCompletedPath 2.5s ease-in-out infinite;
      }
      .completed-link-flow {
        animation: flowDashes 1.4s linear infinite;
      }
    `);

    const g = svg.append("g").attr("class", "main-zoom-group");

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 2.5])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Subtle spatial dot grid adapted to light/dark subject canvas
    const gridPattern = defs.append("pattern")
      .attr("id", "grid-dots")
      .attr("width", 26)
      .attr("height", 26)
      .attr("patternUnits", "userSpaceOnUse");
    gridPattern.append("circle")
      .attr("cx", 2)
      .attr("cy", 2)
      .attr("r", 1)
      .attr("fill", isDark ? "#e2e8f0" : "#94a3b8")
      .attr("opacity", isDark ? 0.28 : 0.45);

    g.append("rect")
      .attr("x", -width * 2)
      .attr("y", -height * 2)
      .attr("width", width * 5)
      .attr("height", height * 5)
      .attr("fill", "url(#grid-dots)");

    const simulationNodes: KnowledgeNode[] = filteredNodes.map(d => ({ ...d }));
    const simulationLinks: KnowledgeLink[] = filteredLinks.map(d => ({ ...d }));

    const simulation = d3.forceSimulation<KnowledgeNode>(simulationNodes)
      .force("link", d3.forceLink<KnowledgeNode, KnowledgeLink>(simulationLinks)
        .id(d => d.id)
        .distance(115)
      )
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(50).iterations(2));

    const linkGroup = g.append("g").attr("class", "links-layer");

    const completedGlow = linkGroup.selectAll("line.completed-glow")
      .data(simulationLinks.filter(d => d.isCompletedPath))
      .enter()
      .append("line")
      .attr("class", "completed-glow")
      .attr("stroke", glow)
      .attr("stroke-width", 6)
      .attr("stroke-opacity", 0.42)
      .attr("filter", "url(#glow-completed)");

    const link = linkGroup.selectAll("line.base-link")
      .data(simulationLinks)
      .enter()
      .append("line")
      .attr("class", d => d.isCompletedPath ? "base-link completed-link-pulse" : "base-link")
      .attr("stroke", d => d.isCompletedPath ? (isDark ? glow : accent) : pendingLink)
      .attr("stroke-width", d => d.isCompletedPath ? 3.2 : 1.85)
      .attr("stroke-dasharray", d => d.isCompletedPath ? "none" : "5,4")
      .attr("marker-end", d => d.isCompletedPath ? "url(#arrow-completed)" : "url(#arrow-normal)")
      .attr("opacity", d => d.isCompletedPath ? 0.96 : 0.8);

    const completedFlow = linkGroup.selectAll("line.completed-flow")
      .data(simulationLinks.filter(d => d.isCompletedPath))
      .enter()
      .append("line")
      .attr("class", "completed-flow completed-link-flow")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "6,14")
      .attr("opacity", 0.9);

    const nodeGroup = g.append("g").attr("class", "nodes-layer");

    const node = nodeGroup.selectAll<SVGGElement, KnowledgeNode>("g")
      .data(simulationNodes)
      .enter()
      .append("g")
      .attr("class", "knowledge-node cursor-pointer")
      .call(
        d3.drag<SVGGElement, KnowledgeNode>()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      )
      .on("click", (_event, d) => {
        setSelectedNodeId(d.id);
      });

    // 1. Outer halo for completed nodes
    node.each(function(d) {
      const elem = d3.select(this);
      if (d.completed) {
        elem.append("circle")
          .attr("r", 28)
          .attr("fill", "none")
          .attr("stroke", glow)
          .attr("stroke-width", 2.2)
          .attr("stroke-opacity", 0.55)
          .attr("class", "animate-pulse");
      }
    });

    // 2. Base circle colored by node subject
    node.append("circle")
      .attr("r", 22)
      .attr("fill", d => d.completed ? d.color : "rgba(255, 255, 255, 0.97)")
      .attr("stroke", d => d.completed ? accentDark : (isDark ? d.color : pendingStroke))
      .attr("stroke-width", 2.4)
      .attr("filter", d => d.completed ? "url(#glow-completed)" : "none")
      .attr("class", "transition-transform duration-200 hover:scale-110");

    // 3. Monogram / Academic Symbol inside node
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-family", "JetBrains Mono, Be Vietnam Pro, monospace")
      .attr("font-size", d => d.completed ? "12px" : "10.5px")
      .attr("font-weight", "700")
      .attr("fill", d => d.completed ? "#ffffff" : "#0f172a")
      .text(d => d.completed ? "✓" : d.iconText);

    // 4. Completed check badge indicator
    node.each(function(d) {
      if (d.completed) {
        const elem = d3.select(this);
        elem.append("circle")
          .attr("cx", 16)
          .attr("cy", -16)
          .attr("r", 7.5)
          .attr("fill", "#0e7f62")
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 1.5);

        elem.append("text")
          .attr("x", 16)
          .attr("y", -16)
          .attr("text-anchor", "middle")
          .attr("dominant-baseline", "central")
          .attr("font-size", "8.5px")
          .attr("font-weight", "800")
          .attr("fill", "#ffffff")
          .text("✓");
      }
    });

    // 4.5. Native SVG tooltip
    node.append("title")
      .text(d => `${d.title} · ${d.subject} (${d.grade})\nCấp độ: ${d.level} | ${d.completed ? "Đã hoàn thành ✓" : "Chưa học"}\n${d.summary}`);

    // 5. High-contrast Glass Label Pill & Text
    const labelGroup = node.append("g")
      .attr("transform", "translate(0, 34)");

    labelGroup.append("rect")
      .attr("rx", 7)
      .attr("ry", 7)
      .attr("fill", "rgba(255, 255, 255, 0.96)")
      .attr("stroke", isDark ? "rgba(226, 232, 240, 0.95)" : "#cbd5e1")
      .attr("stroke-width", 1.2)
      .attr("y", -11)
      .attr("height", 22);

    const labels = labelGroup.append("text")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-family", "Be Vietnam Pro, system-ui, sans-serif")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .attr("fill", "#0f172a")
      .text(d => d.title.length > 26 ? d.title.slice(0, 24) + "…" : d.title);

    labels.each(function() {
      const bbox = (this as SVGTextContentElement).getBBox();
      const parentG = d3.select((this as SVGElement).parentNode as SVGGElement);
      parentG.select("rect")
        .attr("x", -bbox.width / 2 - 9)
        .attr("width", bbox.width + 18);
    });

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as KnowledgeNode).x || 0)
        .attr("y1", d => (d.source as KnowledgeNode).y || 0)
        .attr("x2", d => (d.target as KnowledgeNode).x || 0)
        .attr("y2", d => (d.target as KnowledgeNode).y || 0);

      completedGlow
        .attr("x1", d => (d.source as KnowledgeNode).x || 0)
        .attr("y1", d => (d.source as KnowledgeNode).y || 0)
        .attr("x2", d => (d.target as KnowledgeNode).x || 0)
        .attr("y2", d => (d.target as KnowledgeNode).y || 0);

      completedFlow
        .attr("x1", d => (d.source as KnowledgeNode).x || 0)
        .attr("y1", d => (d.source as KnowledgeNode).y || 0)
        .attr("x2", d => (d.target as KnowledgeNode).x || 0)
        .attr("y2", d => (d.target as KnowledgeNode).y || 0);

      node.attr("transform", d => `translate(${d.x || 0},${d.y || 0})`);
    });

    svg.transition().duration(500).call(
      zoom.transform,
      d3.zoomIdentity.translate(0, 0).scale(1)
    );

    return () => {
      simulation.stop();
    };
  }, [filteredNodes, filteredLinks, viewMode, activeGraphTheme]);

  // Handle Zoom controls
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(260).call(zoomBehaviorRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(260).call(zoomBehaviorRef.current.scaleBy, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(360).call(
        zoomBehaviorRef.current.transform,
        d3.zoomIdentity
      );
    }
  };

  // Action when user clicks "Bắt đầu học bài này" / "Ôn tập lại bài học này"
  const handleOpenSelectedLesson = () => {
    if (!selectedNode) return;
    const matched = findMatchingCurriculumLesson(selectedNode, lessons);
    if (matched) {
      onSelectLesson(matched, selectedNode.id);
    } else {
      onNavigateTab("learn");
    }
  };

  const handleToggleSelectedCompletion = () => {
    if (!selectedNode) return;
    if (onToggleNodeComplete) {
      onToggleNodeComplete(selectedNode.id, selectedNode.lessonId);
    } else if (selectedNode.lessonId && onToggleLessonComplete) {
      onToggleLessonComplete(selectedNode.lessonId);
    }
  };

  const visibleIds = useMemo(() => new Set(filteredNodes.map(n => n.id)), [filteredNodes]);

  // On phones the journey's detail card sits under the path: only scroll when user explicitly taps a new node,
  // never when progress/reward updates recompute selectedNode.
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const prevSelectedNodeIdRef = useRef<string | null>(null);
  useEffect(() => {
    const prevId = prevSelectedNodeIdRef.current;
    prevSelectedNodeIdRef.current = selectedNodeId;
    if (
      viewMode === "path" &&
      selectedNodeId &&
      selectedNodeId !== prevId &&
      typeof window !== "undefined" &&
      window.innerWidth < 1024
    ) {
      inspectorRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedNodeId, viewMode]);

  const selectedTheme = selectedNode ? getSubjectTheme(selectedNode.subject) : null;
  const canMarkSelectedComplete = selectedNode
    ? canMarkAsCompleted({
        alreadyCompleted: selectedNode.completed,
        verifiedIds: verifiedStudyIds,
        candidateIds: [selectedNode.id, selectedNode.lessonId],
      })
    : false;

  const inspector = selectedNode && selectedTheme && (
    <div ref={inspectorRef} className="animate-scale-up">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-5 md:p-6 border border-slate-200/90 shadow-sm space-y-5 sticky top-20">
        {/* Header with Close */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="px-2.5 py-0.5 rounded-md text-xs font-semibold text-white"
                style={{ backgroundColor: selectedTheme.accentHex }}
              >
                {selectedTheme.emoji} {selectedNode.subject}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {selectedNode.grade}
              </span>
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900 leading-snug pt-0.5">
              {selectedNode.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setSelectedNodeId(null)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="Đóng chi tiết mốc tri thức"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Banner */}
        <div className={`p-3.5 rounded-xl flex items-center gap-3 border ${
          selectedNode.completed
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-slate-50 border-slate-200 text-slate-800"
        }`}>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0 text-white"
            style={{ backgroundColor: selectedNode.completed ? "#059669" : selectedTheme.accentHex }}
          >
            {selectedNode.completed ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-500 font-medium">Trạng thái bài học</p>
            <h5 className="font-semibold text-xs md:text-sm truncate">
              {selectedNode.completed ? "Đã nắm vững kiến thức này" : "Chưa hoàn thành — Sẵn sàng học"}
            </h5>
          </div>
        </div>

        {/* Core Summary */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-600" />
            <span>Tóm tắt nội dung cốt lõi</span>
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
            {selectedNode.summary}
          </p>
        </div>

        {/* Metadata */}
        <div className="space-y-2 text-xs pt-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>Cấp độ lộ trình:</span>
            <span className="text-slate-900 font-semibold font-mono">Bậc {selectedNode.level}</span>
          </div>
          <div className="flex items-center justify-between text-slate-500">
            <span>Chuyên đề:</span>
            <span className="text-slate-900 font-semibold">{selectedNode.topic}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleOpenSelectedLesson}
            className="btn-base ss-btn-primary w-full py-2.5 px-4 rounded-xl text-white font-semibold cursor-pointer"
            style={{ backgroundColor: selectedTheme.accentHex, borderColor: selectedTheme.accentDarkHex }}
          >
            <Play className="w-3.5 h-3.5 fill-current ss-icon-next" />
            <span>{selectedNode.completed ? "Ôn tập lại bài này" : "Bắt đầu học bài này"}</span>
          </button>

          {(onToggleNodeComplete || (selectedNode.lessonId && onToggleLessonComplete)) && (
            <div className="space-y-1.5">
              <button
                type="button"
                disabled={!canMarkSelectedComplete}
                onClick={handleToggleSelectedCompletion}
                aria-disabled={!canMarkSelectedComplete}
                className={`btn-base ss-btn-secondary w-full py-2.5 px-4 rounded-xl font-semibold border ${
                  selectedNode.completed
                    ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200 cursor-pointer"
                    : canMarkSelectedComplete
                      ? "bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-300 cursor-pointer"
                      : "bg-slate-100 text-slate-500 border-slate-200 opacity-75 cursor-not-allowed"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {selectedNode.completed
                    ? "Đã hoàn thành chặng"
                    : canMarkSelectedComplete
                      ? "Đánh dấu hoàn thành (+30 XP · +15 Xu)"
                      : "Chưa học xong để đánh dấu"}
                </span>
              </button>
              {!selectedNode.completed && !canMarkSelectedComplete && (
                <p className="text-[11px] font-medium text-slate-500 leading-snug px-1">
                  Hãy học xong bài học hoặc làm bài trắc nghiệm trước khi đánh dấu hoàn thành chặng.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => (onStartQuizForNode ? onStartQuizForNode(selectedNode) : onNavigateTab("quiz"))}
            className="btn-base ss-btn-secondary w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-teal-700" />
            <span>Làm bài trắc nghiệm</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in pb-12">
      {/* 1. Unified Academic Header & Filter Toolbar */}
      <div className="ss-page-head">
        <div>
          <h1 className="ss-page-title">Bản đồ tri thức</h1>
        </div>

        {/* Mastery Progress Summary */}
        <div className="ss-card flex items-center gap-3.5 bg-white rounded-2xl px-4 py-3 shrink-0 w-full sm:w-auto">
          <div className="relative w-13 h-13 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-200"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-blue-600 transition-all duration-1000 ease-out"
                strokeDasharray={`${stats.percentage}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute font-mono font-bold text-xs text-slate-900 tabular-nums">
              {stats.percentage}%
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Tiến trình làm chủ</p>
            <h4 className="font-mono font-bold text-base text-slate-900 tabular-nums">
              {stats.completed} / {stats.total} <span className="text-xs font-sans font-normal text-slate-500">mốc kiến thức</span>
            </h4>
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{stats.subjects.length} môn học đã sẵn sàng</span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200/90 shadow-2xs space-y-5">
        {/* Integrated Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Subject Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSubject("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedSubject === "all"
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
              }`}
            >
              🗺️ Tất cả môn ({allNodes.length})
            </button>
            {stats.subjects.map(subj => {
              const t = getSubjectTheme(subj);
              const isSelected = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "text-white shadow-2xs"
                      : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
                  }`}
                  style={isSelected ? { backgroundColor: t.accentHex } : undefined}
                >
                  {t.emoji} {subj} ({allNodes.filter(n => n.subject === subj).length})
                </button>
              );
            })}
          </div>

          {/* Status Filter & Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  statusFilter === "all" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("completed")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  statusFilter === "completed" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Đã học ({stats.completed})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("pending")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  statusFilter === "pending" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Chưa học ({stats.total - stats.completed})
              </button>
            </div>

            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200" role="group" aria-label="Kiểu xem bản đồ">
              {([["path", "Hành trình", MapIcon], ["graph", "Sơ đồ", Share2]] as const).map(([mode, label, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  aria-pressed={viewMode === mode}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    viewMode === mode ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            {viewMode === "graph" && <button
              type="button"
              onClick={() => setOnlyCompletedLinks(prev => !prev)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${
                onlyCompletedLinks
                  ? "bg-blue-50 text-blue-700 border-blue-300"
                  : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
              }`}
              title="Chỉ hiển thị các tuyến liên kết giữa những bài học đã hoàn thành"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Tuyến đã hoàn thành</span>
              <span className="sm:hidden">Tuyến đã học</span>
            </button>}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                aria-label="Tìm mốc tri thức"
                placeholder="Tìm mốc tri thức..."
                className="pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 w-40 md:w-48"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2a. Hành trình (default view) */}
      {viewMode === "path" && (
        <JourneyPath
          allNodes={allNodes}
          visibleIds={visibleIds}
          subjects={stats.subjects}
          selectedSubject={selectedSubject}
          selectedNodeId={selectedNode?.id}
          onSelectSubject={setSelectedSubject}
          onSelectNode={(n) => setSelectedNodeId(n.id)}
          onNavigateTab={onNavigateTab}
          progress={progress}
          dailyQuests={dailyQuests}
          onClaimChest={onClaimChest}
          onClaimQuest={onClaimQuest}
          inspector={inspector}
        />
      )}

      {/* 2b. Main Interactive D3 Map Stage with Subject-Specific Themed Background */}
      {viewMode === "graph" && <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`${selectedNode ? "lg:col-span-8" : "lg:col-span-12"} transition-all duration-300`}>
          <div
            ref={containerRef}
            className={`ss-jr-themed-stage rounded-2xl p-2 border ${activeGraphTheme.borderClass} shadow-xs`}
            style={{
              backgroundImage: `${activeGraphTheme.svgOverlayPattern}, ${activeGraphTheme.fallbackBackground}`,
              "--ss-scrim-light": activeGraphTheme.scrimLight,
              "--ss-scrim-dark": activeGraphTheme.scrimDark,
            } as React.CSSProperties}
          >
            {!graphImgFailed && (
              <img
                key={activeGraphTheme.key}
                src={activeGraphTheme.imageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className={`ss-jr-bg-img ${graphImgLoaded ? "is-loaded" : ""}`}
                onLoad={() => setGraphImgLoaded(true)}
                onError={() => setGraphImgFailed(true)}
              />
            )}
            <div className="ss-jr-bg-scrim" aria-hidden="true" />

            {/* Subject Badge Watermark */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-white/92 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/90 text-xs font-bold text-slate-800 shadow-2xs">
              <span>{activeGraphTheme.emoji}</span>
              <span>{selectedSubject === "all" ? "Toàn cảnh bản đồ tri thức" : selectedSubject}</span>
            </div>

            {/* Overlay Zoom Controls */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-slate-200 shadow-2xs">
              <button
                type="button"
                onClick={handleZoomIn}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Phóng to bản đồ"
                aria-label="Phóng to bản đồ"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Thu nhỏ bản đồ"
                aria-label="Thu nhỏ bản đồ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Đặt lại góc nhìn"
                aria-label="Đặt lại góc nhìn"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Stage Legend */}
            <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: activeGraphTheme.accentHex }} />
                <span>Đã hoàn thành</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-white border-2 border-slate-500" />
                <span>Chưa học (Chạm để xem)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-0.5" style={{ backgroundColor: activeGraphTheme.accentHex }} />
                <span>Lộ trình đã nối</span>
              </div>
            </div>

            {/* SVG Canvas for D3 */}
            <svg ref={svgRef} className="w-full min-h-[540px] md:min-h-[600px] rounded-xl" />
          </div>
        </div>

        {/* Node Inspector Drawer (4 Cols when a node is selected) */}
        {inspector && (
          <div className="lg:col-span-4 space-y-4">{inspector}</div>
        )}
      </div>}

      {/* 3. Recommended Next Milestones */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-slate-900">Gợi ý bài học tiếp theo</h3>
              <p className="text-xs text-slate-500">Các mốc kiến thức tiếp nối trực tiếp từ những bài bạn đã hoàn thành</p>
            </div>
          </div>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0">
          {allNodes.filter(n => !n.completed).slice(0, 3).map((milestone, idx) => {
            const mt = getSubjectTheme(milestone.subject);
            return (
              <div
                key={milestone.id}
                onClick={() => setSelectedNodeId(milestone.id)}
                style={{ "--stagger-i": idx } as React.CSSProperties}
                className="ss-card-elevate ss-stagger-item snap-start shrink-0 w-[280px] md:w-auto p-4 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-teal-400 cursor-pointer group flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-semibold text-white px-2.5 py-0.5 rounded-md whitespace-nowrap"
                      style={{ backgroundColor: mt.accentHex }}
                    >
                      {mt.emoji} {milestone.subject}
                    </span>
                    <span className="text-xs font-mono text-slate-500 whitespace-nowrap">Bậc {milestone.level}</span>
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-1 pt-0.5">
                    {milestone.title}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {milestone.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70 text-xs font-semibold text-teal-700">
                  <span>Định vị trên bản đồ</span>
                  <ChevronRight className="w-4 h-4 ss-icon-next" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
