import React, { useState, useEffect, useMemo, useRef } from "react";
import { isQuickLookupSelection } from "../features/dictionary/quickLookupPrefs";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import { lessonSpeechChunks } from "../lib/lessonSpeech";
import LessonQRCode from "./LessonQRCode";
import { richMathRemarkPlugins, mathRehypePlugins, normalizeMathInText } from "../lib/mathFormatter";
import { ArrowLeft, BookOpen, CheckCircle, Sparkles, PenTool, Printer, X, ChevronLeft, ChevronRight, Sliders, Clock, FileDown, Download, CheckCircle2, Loader2, FileText, Check, Copy, Play, Pause, Volume2, VolumeX, RotateCcw, Share2, QrCode, Ellipsis } from "lucide-react";
import { Lesson } from "../types";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { useReactToPrint } from "react-to-print";
import { buildPublicLessonUrl } from "../lib/shareLink";
import EasyReadPanel from "./support/EasyReadPanel";
import { LessonAudios, LessonImages, LessonVideos, useLessonMedia } from "./LessonMedia";
import { isSgkId } from "../lib/sgk";
import { apiUrl } from "../lib/apiBase";
import { loudAudio } from "../lib/loudAudio";
import { speakVi } from "../features/tools/conversation/speakVi";
import { speak as speakEnglish } from "../features/dictionary/pronunciation";
import { hasEnglishSegment, speakBilingual, stopBilingualSpeech } from "../lib/voice/bilingualTts";
import {
  claimAudioChannel,
  releaseAudioChannel,
  unlockAudioOnUserGesture,
} from "../lib/voice/audioCoordinator";
import {
  MIN_LESSON_READ_SECONDS,
  isLessonReadReady,
  isStudyVerified,
} from "../lib/knowledgeRewards";

// Natural AI voices read by the server (/api/podcast-tts); the device voices stay in the list for offline use
const AI_VOICES = [
  { id: "ai:Lan", label: "Cô Lan – Nữ chuẩn Việt Nam (Hoài My)" },
  { id: "ai:Mai", label: "Cô Mai – Nữ đọc chậm rõ chữ (dễ hiểu)" },
  { id: "ai:Minh", label: "Thầy Minh – Nam chuẩn Việt Nam (Nam Minh)" },
  { id: "ai:Emma", label: "Cô Emma – Song ngữ Việt–Anh mượt mà" },
  { id: "ai:Andrew", label: "Thầy Andrew – Nam song ngữ Việt–Anh" },
  { id: "ai:Google", label: "Google Tiếng Việt – Anh (nhanh, chuẩn từ)" },
];
const isAiVoice = (id: string) => id.startsWith("ai:");

interface LessonReaderProps {
  lesson: Lesson;
  onBack: () => void;
  onUpdateNotes: (lessonId: string, notes: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onStartQuizFromLesson: (lesson: Lesson) => void;
  onMediaFound?: (lessonId: string, media: Pick<Lesson, "images" | "videos">) => void;
  verifiedStudyIds?: string[];
  onStudyVerified?: (lessonId: string) => void;
}

type FontSize = "small" | "normal" | "large" | "xlarge" | "huge";
type ReadingSpeed = 0.5 | 1 | 1.5 | 2;

const READING_SPEED_OPTIONS: ReadingSpeed[] = [0.5, 1, 1.5, 2];

const FONT_SIZE_STEPS: { id: FontSize; label: string; scaleLabel: string }[] = [
  { id: "small", label: "Nhỏ", scaleLabel: "90%" },
  { id: "normal", label: "Chuẩn", scaleLabel: "100%" },
  { id: "large", label: "Lớn", scaleLabel: "115%" },
  { id: "xlarge", label: "Rất lớn", scaleLabel: "130%" },
  { id: "huge", label: "Cực đại", scaleLabel: "150%" },
];

const READER_FONT_SIZE_STORAGE_KEY = "smart_study_reader_font_size_v1";
const READER_VOICE_STORAGE_KEY = "smart_study_reader_voice_v1";

function loadSavedReaderVoice(): string {
  try {
    const saved = window.localStorage.getItem(READER_VOICE_STORAGE_KEY);
    if (saved && saved.trim()) return saved;
  } catch {
    // ignore storage errors
  }
  return "ai:Lan";
}

interface SavedLessonScrollPosition {
  lessonId: string;
  scrollTop: number;
  scrollRatio: number;
  updatedAt: number;
}

const LAST_LESSON_SCROLL_STORAGE_KEY = "smart_study_last_lesson_scroll_v1";
const LESSON_SCROLL_MAP_STORAGE_KEY = "smart_study_lesson_scroll_map_v1";

let inMemoryLastLessonScroll: SavedLessonScrollPosition | null = null;
const inMemoryLessonScrollMap: Record<string, SavedLessonScrollPosition> = {};

function readSavedScrollPosition(lessonId: string): SavedLessonScrollPosition | null {
  try {
    const rawLast = localStorage.getItem(LAST_LESSON_SCROLL_STORAGE_KEY);
    if (rawLast) {
      const parsedLast = JSON.parse(rawLast) as SavedLessonScrollPosition;
      if (parsedLast && parsedLast.lessonId === lessonId && typeof parsedLast.scrollTop === "number") {
        return parsedLast;
      }
    }
    const rawMap = localStorage.getItem(LESSON_SCROLL_MAP_STORAGE_KEY);
    if (rawMap) {
      const parsedMap = JSON.parse(rawMap) as Record<string, SavedLessonScrollPosition>;
      if (parsedMap && parsedMap[lessonId] && typeof parsedMap[lessonId].scrollTop === "number") {
        return parsedMap[lessonId];
      }
    }
  } catch {
    // Fallback to in-memory storage when localStorage is unavailable
  }

  if (inMemoryLastLessonScroll && inMemoryLastLessonScroll.lessonId === lessonId) {
    return inMemoryLastLessonScroll;
  }
  return inMemoryLessonScrollMap[lessonId] || null;
}

function writeSavedScrollPosition(entry: SavedLessonScrollPosition): void {
  inMemoryLastLessonScroll = entry;
  inMemoryLessonScrollMap[entry.lessonId] = entry;
  try {
    localStorage.setItem(LAST_LESSON_SCROLL_STORAGE_KEY, JSON.stringify(entry));
    const rawMap = localStorage.getItem(LESSON_SCROLL_MAP_STORAGE_KEY);
    const parsedMap: Record<string, SavedLessonScrollPosition> = rawMap ? JSON.parse(rawMap) : {};
    parsedMap[entry.lessonId] = entry;
    localStorage.setItem(LESSON_SCROLL_MAP_STORAGE_KEY, JSON.stringify(parsedMap));
  } catch {
    // Fallback to in-memory storage when localStorage is unavailable
  }
}

export default function LessonReader({ 
  lesson, 
  onBack, 
  onUpdateNotes, 
  onToggleComplete,
  onStartQuizFromLesson,
  onMediaFound,
  verifiedStudyIds = [],
  onStudyVerified,
}: LessonReaderProps) {
  const media = useLessonMedia(lesson, onMediaFound);
  // textbook lessons show the pictures right after the explanation, before the worked examples
  const imagesInText = isSgkId(lesson.id) && /^## Ví dụ/m.test(lesson.content || "");
  const [notes, setNotes] = useState(lesson.notes || "");
  const [isPrinting, setIsPrinting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [maxScrollRatio, setMaxScrollRatio] = useState(0);
  const [hasShortContent, setHasShortContent] = useState(false);
  const [readSeconds, setReadSeconds] = useState(0);
  const [restoredScrollInfo, setRestoredScrollInfo] = useState<{ scrollTop: number; percent: number } | null>(null);

  const readerShellRef = useRef<HTMLDivElement>(null);
  const isRestoringScrollRef = useRef<boolean>(false);
  const latestScrollMetricsRef = useRef<{ scrollTop: number; ratio: number }>({ scrollTop: 0, ratio: 0 });
  const verifiedNotifiedForLessonRef = useRef<string | null>(null);

  // PDF Export & Printing states
  const [showExportModal, setShowExportModal] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportPdfProgress, setExportPdfProgress] = useState("");
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [includeNotesInExport, setIncludeNotesInExport] = useState(true);
  const [includeCoverHeader, setIncludeCoverHeader] = useState(true);
  const [includeSummaryCard, setIncludeSummaryCard] = useState(true);

  const printableContentRef = useRef<HTMLDivElement>(null);

  // Reader Typography & Font Size customizations (persisted in localStorage)
  const [fontSize, setFontSize] = useState<FontSize>(() => {
    try {
      const saved = localStorage.getItem(READER_FONT_SIZE_STORAGE_KEY) as FontSize | null;
      if (saved && FONT_SIZE_STEPS.some((s) => s.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors in sandbox
    }
    return "normal";
  });
  const [showAppearanceMenu, setShowAppearanceMenu] = useState(false);

  const handleSelectFontSize = (nextSize: FontSize) => {
    setFontSize(nextSize);
    try {
      localStorage.setItem(READER_FONT_SIZE_STORAGE_KEY, nextSize);
    } catch {
      // Ignore storage access errors in sandbox
    }
  };


  const [speechStatus, setSpeechStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [speechRate, setSpeechRate] = useState<ReadingSpeed>(1);
  const [speechVolume, setSpeechVolume] = useState<number>(1);
  // Phones show only the play controls; voice, speed and volume open on demand
  const readerMoreRef = useRef<HTMLDetailsElement>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>(() => loadSavedReaderVoice());
  const [currentChunkIdx, setCurrentChunkIdx] = useState<number>(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(0);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const speechStatusRef = useRef<"idle" | "playing" | "paused">("idle");
  const speechRateRef = useRef<ReadingSpeed>(1);
  const speechVolumeRef = useRef<number>(1);
  const previousVolumeRef = useRef<number>(1);
  const selectedVoiceURIRef = useRef<string>(loadSavedReaderVoice());
  const aiAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentChunkIdxRef = useRef<number>(0);
  const activeWordIdxRef = useRef<number>(0);
  const boundarySupportedRef = useRef<boolean>(false);
  const wordTimerRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const markdownContainerRef = useRef<HTMLDivElement>(null);

  const clearWordTimer = () => {
    if (wordTimerRef.current !== null) {
      window.clearInterval(wordTimerRef.current);
      wordTimerRef.current = null;
    }
  };

  const isEnglishLesson = lesson.subjectId === "english" || /tiếng anh|english/i.test(lesson.bookName || "") || /^anh-/.test(lesson.id);
  const speechChunks = useMemo(() => {
    const chunks = lessonSpeechChunks(lesson.title || "", lesson.content || "");
    return chunks.length ? chunks : ["Nội dung bài học trống."];
  }, [lesson.title, lesson.content]);

  // Tokenize current speech chunk into words with character offsets for real-time highlighting
  const activeChunkWordTokens = useMemo(() => {
    const text = speechChunks[currentChunkIdx] || "";
    const tokens: { word: string; start: number; end: number }[] = [];
    const regex = /\S+/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      tokens.push({
        word: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
    return tokens;
  }, [speechChunks, currentChunkIdx]);

  // Detect Web Speech API support & load available system voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setSpeechSupported(false);
      return;
    }
    setSpeechSupported(true);

    const loadSystemVoices = () => {
      try {
        const rawVoices = window.speechSynthesis.getVoices();
        if (!rawVoices || rawVoices.length === 0) return;

        // Deduplicate by voiceURI and sort Vietnamese voices first, then default/local voices
        const seen = new Set<string>();
        const uniqueVoices = rawVoices.filter((v) => {
          const key = v.voiceURI || `${v.name}-${v.lang}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        const targetPrefix = isEnglishLesson ? "en" : "vi";
        const sortedVoices = [...uniqueVoices].sort((a, b) => {
          const aMatch = a.lang.toLowerCase().startsWith(targetPrefix) ? 1 : 0;
          const bMatch = b.lang.toLowerCase().startsWith(targetPrefix) ? 1 : 0;
          if (aMatch !== bMatch) return bMatch - aMatch;
          if (a.default !== b.default) return a.default ? -1 : 1;
          if (a.localService !== b.localService) return a.localService ? -1 : 1;
          return a.name.localeCompare(b.name);
        });

        setAvailableVoices(sortedVoices);

        const currentURI = selectedVoiceURIRef.current;
        const matchedExisting = currentURI
          ? sortedVoices.find((v) => v.voiceURI === currentURI && v.lang.toLowerCase().startsWith(targetPrefix))
          : null;

        if (matchedExisting) {
          preferredVoiceRef.current = matchedExisting;
        } else {
          const defaultVoice = isEnglishLesson
            ? (
                sortedVoices.find((v) => /^en[-_]US/i.test(v.lang) && /google|natural|aria|samantha/i.test(v.name)) ||
                sortedVoices.find((v) => /^en[-_]US/i.test(v.lang)) ||
                sortedVoices.find((v) => /^en[-_]GB/i.test(v.lang)) ||
                sortedVoices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
                null
              )
            : (
                sortedVoices.find((v) => v.lang.toLowerCase() === "vi-vn" && v.localService) ||
                sortedVoices.find((v) => v.lang.toLowerCase().startsWith("vi")) ||
                null
              );
          preferredVoiceRef.current = defaultVoice;
          if (!isAiVoice(currentURI)) {
            const nextURI = defaultVoice?.voiceURI || "";
            selectedVoiceURIRef.current = nextURI;
            setSelectedVoiceURI(nextURI);
          }
        }
      } catch {
        // Ignore sandbox voice enumeration errors
      }
    };

    loadSystemVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadSystemVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadSystemVoices);
    };
  }, [isEnglishLesson]);

  const stopAiAudio = () => {
    const a = aiAudioRef.current;
    aiAudioRef.current = null;
    if (a) {
      a.onended = a.onerror = a.onloadedmetadata = null;
      a.pause();
    }
  };

  const audioGenRef = useRef(0);

  const stopSpeechPlayback = () => {
    clearWordTimer();
    stopAiAudio();
    releaseAudioChannel("lesson-reader", audioGenRef.current);
    stopBilingualSpeech();
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore synthesis cancel errors
    }
    activeUtteranceRef.current = null;
    speechStatusRef.current = "idle";
    currentChunkIdxRef.current = 0;
    activeWordIdxRef.current = 0;
    setSpeechStatus("idle");
    setCurrentChunkIdx(0);
    setActiveWordIdx(0);
  };

  // Chromium Web Speech workaround: prevent silent stall after ~14-15s on long lesson paragraphs
  useEffect(() => {
    if (speechStatus !== "playing" || aiAudioRef.current) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const keepAlive = window.setInterval(() => {
      try {
        if (speechStatusRef.current === "playing" && !aiAudioRef.current && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        }
      } catch {
        // ignore
      }
    }, 10_000);
    return () => window.clearInterval(keepAlive);
  }, [speechStatus]);

  const ttsUrl = (text: string) => {
    const speakerId = isAiVoice(selectedVoiceURIRef.current) ? selectedVoiceURIRef.current.slice(3) || "Lan" : "Lan";
    return apiUrl(`/api/podcast-tts?speaker=${encodeURIComponent(speakerId)}&slow=0&mixed=${isEnglishLesson ? "1" : "0"}&text=${encodeURIComponent(text)}`);
  };

  // Plays one chunk with the server's AI voice; if it cannot load, this chunk falls back to the device voice
  const speakChunkWithAi = (index: number, chunkText: string, rate: number, volume: number) => {
    const words = chunkText.match(/\S+/g)?.length || 0;
    const a = loudAudio(ttsUrl(chunkText));
    aiAudioRef.current = a;
    a.playbackRate = rate;
    a.volume = volume;
    activeWordIdxRef.current = 0;
    setActiveWordIdx(0);
    a.onloadedmetadata = () => {
      // no word timings from the server: move the highlight evenly over the audio length
      if (words > 1 && Number.isFinite(a.duration)) {
        clearWordTimer();
        wordTimerRef.current = window.setInterval(() => {
          if (speechStatusRef.current !== "playing") return;
          const next = Math.min(words - 1, Math.floor((a.currentTime / a.duration) * words));
          if (next !== activeWordIdxRef.current) {
            activeWordIdxRef.current = next;
            setActiveWordIdx(next);
          }
        }, 120);
      }
    };
    a.onended = () => {
      clearWordTimer();
      if (aiAudioRef.current !== a || speechStatusRef.current !== "playing") return;
      const nextIdx = index + 1;
      if (nextIdx < speechChunks.length) {
        currentChunkIdxRef.current = nextIdx;
        setCurrentChunkIdx(nextIdx);
        speakChunkAt(nextIdx);
      } else {
        stopSpeechPlayback();
      }
    };
    const fallback = () => {
      if (aiAudioRef.current !== a) return;
      stopAiAudio();
      speakChunkAt(index, rate as ReadingSpeed, volume, preferredVoiceRef.current);
    };
    a.onerror = fallback;
    // the AI voice is sometimes slow to arrive: after 8 s this chunk is read by the device voice instead
    const startGuard = window.setTimeout(() => {
      if (speechStatusRef.current === "playing" && a.currentTime === 0 && a.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) fallback();
    }, 8000);
    a.addEventListener("playing", () => window.clearTimeout(startGuard), { once: true });
    currentChunkIdxRef.current = index;
    speechStatusRef.current = "playing";
    setCurrentChunkIdx(index);
    setSpeechStatus("playing");
    setSpeechError(null);
    a.play().catch(fallback);
    // warm the next chunk so there is no gap between chunks
    if (index + 1 < speechChunks.length) void fetch(ttsUrl(speechChunks[index + 1])).catch(() => undefined);
  };

  const speakChunkAt = (
    index: number,
    rateOverride?: ReadingSpeed,
    volumeOverride?: number,
    voiceOverride?: SpeechSynthesisVoice | null
  ) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setSpeechSupported(false);
      return;
    }

    if (index >= speechChunks.length) {
      stopSpeechPlayback();
      return;
    }

    clearWordTimer();
    stopAiAudio();
    stopBilingualSpeech();
    unlockAudioOnUserGesture();
    audioGenRef.current = claimAudioChannel("lesson-reader", () => {
      clearWordTimer();
      stopAiAudio();
      stopBilingualSpeech();
      try {
        window.speechSynthesis?.cancel();
      } catch {}
      activeUtteranceRef.current = null;
      speechStatusRef.current = "idle";
      setSpeechStatus("idle");
    });

    try {
      window.speechSynthesis.cancel();
      const chunkText = speechChunks[index];
      const effectiveRate = rateOverride ?? speechRateRef.current;
      const effectiveVolume = Math.max(0, Math.min(1, volumeOverride ?? speechVolumeRef.current));
      const requestedVoice = voiceOverride !== undefined ? voiceOverride : preferredVoiceRef.current;
      const allSysVoices = window.speechSynthesis.getVoices();
      const defaultLang: "en" | "vi" = isEnglishLesson ? "en" : "vi";
      const needsBilingual = isEnglishLesson || hasEnglishSegment(chunkText, defaultLang);

      // For English lessons or mixed EN-VI chunks (e.g. vocab rows "uniform; đồng phục"),
      // split into ordered en-US and vi-VN segments instead of reading English with a Vietnamese voice.
      if (needsBilingual) {
        const tokens = chunkText.match(/\S+/g) || [];
        activeWordIdxRef.current = 0;
        setActiveWordIdx(0);
        currentChunkIdxRef.current = index;
        speechStatusRef.current = "playing";
        setCurrentChunkIdx(index);
        setSpeechStatus("playing");
        setSpeechError(null);

        if (tokens.length > 1) {
          const msPerWord = Math.max(120, Math.round(320 / effectiveRate));
          wordTimerRef.current = window.setInterval(() => {
            if (speechStatusRef.current !== "playing") return;
            const nextWord = activeWordIdxRef.current + 1;
            if (nextWord < tokens.length) {
              activeWordIdxRef.current = nextWord;
              setActiveWordIdx(nextWord);
            }
          }, msPerWord);
        }

        const preferredEn = requestedVoice?.lang.toLowerCase().startsWith("en") ? requestedVoice : null;
        const preferredVi = requestedVoice?.lang.toLowerCase().startsWith("vi") ? requestedVoice : null;

        void speakBilingual(chunkText, {
          rate: effectiveRate,
          volume: effectiveVolume,
          defaultLang,
          preferredEnVoice: preferredEn,
          preferredViVoice: preferredVi,
          skipChannelClaim: true,
          onEnd: () => {
            clearWordTimer();
            if (speechStatusRef.current !== "playing") return;
            const nextIdx = index + 1;
            if (nextIdx < speechChunks.length) {
              currentChunkIdxRef.current = nextIdx;
              setCurrentChunkIdx(nextIdx);
              speakChunkAt(nextIdx);
            } else {
              stopSpeechPlayback();
            }
          },
          onError: (msg) => {
            clearWordTimer();
            setSpeechError(msg);
            stopSpeechPlayback();
          },
        });
        return;
      }

      const targetPrefix = isEnglishLesson ? "en" : "vi";
      const effectiveVoice =
        requestedVoice?.lang.toLowerCase().startsWith(targetPrefix)
          ? requestedVoice
          : (isEnglishLesson
              ? allSysVoices.find(v => /^en[-_]US/i.test(v.lang)) || allSysVoices.find(v => /^en[-_]GB/i.test(v.lang)) || allSysVoices.find(v => v.lang.toLowerCase().startsWith("en"))
              : allSysVoices.find(v => v.lang.toLowerCase().startsWith("vi"))
            ) || null;

      if (voiceOverride === undefined && isAiVoice(selectedVoiceURIRef.current)) {
        speakChunkWithAi(index, chunkText, effectiveRate, effectiveVolume);
        return;
      }

      if (!effectiveVoice && !isEnglishLesson) {
        speechStatusRef.current = "paused";
        setSpeechStatus("paused");
        setSpeechError("Không tìm thấy giọng đọc tiếng Việt trên thiết bị. Hãy thử lại giọng Lan hoặc Minh.");
        return;
      }

      // Tokenize chunk for word boundary tracking
      const tokens: { word: string; start: number; end: number }[] = [];
      const regex = /\S+/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(chunkText)) !== null) {
        tokens.push({
          word: match[0],
          start: match.index,
          end: match.index + match[0].length,
        });
      }

      const utterance = new SpeechSynthesisUtterance(chunkText);
      utterance.lang = effectiveVoice?.lang || (isEnglishLesson ? "en-US" : "vi-VN");
      utterance.rate = effectiveRate;
      utterance.volume = effectiveVolume;
      utterance.pitch = 1;
      if (effectiveVoice) {
        utterance.voice = effectiveVoice;
      }

      boundarySupportedRef.current = false;
      activeWordIdxRef.current = 0;
      setActiveWordIdx(0);

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (typeof event.charIndex === "number" && tokens.length > 0) {
          boundarySupportedRef.current = true;
          let matchedIdx = 0;
          for (let i = 0; i < tokens.length; i++) {
            if (event.charIndex >= tokens[i].start && event.charIndex < tokens[i].end) {
              matchedIdx = i;
              break;
            }
            if (tokens[i].start <= event.charIndex) {
              matchedIdx = i;
            }
          }
          activeWordIdxRef.current = matchedIdx;
          setActiveWordIdx(matchedIdx);
        }
      };

      // Synchronized fallback word progression when the system TTS voice does not emit onboundary events
      if (tokens.length > 1) {
        const msPerWord = Math.max(115, Math.round(310 / effectiveRate));
        wordTimerRef.current = window.setInterval(() => {
          if (speechStatusRef.current !== "playing" || boundarySupportedRef.current) return;
          const nextWord = activeWordIdxRef.current + 1;
          if (nextWord < tokens.length) {
            activeWordIdxRef.current = nextWord;
            setActiveWordIdx(nextWord);
          }
        }, msPerWord);
      }

      utterance.onend = () => {
        clearWordTimer();
        if (speechStatusRef.current !== "playing") return;
        const nextIdx = index + 1;
        if (nextIdx < speechChunks.length) {
          currentChunkIdxRef.current = nextIdx;
          setCurrentChunkIdx(nextIdx);
          speakChunkAt(nextIdx);
        } else {
          stopSpeechPlayback();
        }
      };

      utterance.onerror = (event) => {
        clearWordTimer();
        if (event.error === "canceled" || event.error === "interrupted") {
          return;
        }
        setSpeechError("Không thể phát âm thanh bài học trên trình duyệt này.");
        stopSpeechPlayback();
      };

      activeUtteranceRef.current = utterance;
      currentChunkIdxRef.current = index;
      speechStatusRef.current = "playing";
      setCurrentChunkIdx(index);
      setSpeechStatus("playing");
      setSpeechError(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      clearWordTimer();
      setSpeechError("Trình duyệt không hỗ trợ đọc văn bản lúc này.");
      stopSpeechPlayback();
    }
  };

  const handleToggleSpeech = () => {
    if (!speechSupported) return;

    if (speechStatus === "playing") {
      if (aiAudioRef.current) {
        aiAudioRef.current.pause();
        speechStatusRef.current = "paused";
        setSpeechStatus("paused");
        return;
      }
      try {
        window.speechSynthesis.pause();
        speechStatusRef.current = "paused";
        setSpeechStatus("paused");
      } catch {
        stopSpeechPlayback();
      }
      return;
    }

    if (speechStatus === "paused") {
      if (aiAudioRef.current) {
        speechStatusRef.current = "playing";
        setSpeechStatus("playing");
        void aiAudioRef.current.play().catch(() => speakChunkAt(currentChunkIdxRef.current));
        return;
      }
      try {
        if (window.speechSynthesis.paused && window.speechSynthesis.speaking) {
          window.speechSynthesis.resume();
          speechStatusRef.current = "playing";
          setSpeechStatus("playing");
        } else {
          speakChunkAt(currentChunkIdxRef.current);
        }
      } catch {
        speakChunkAt(currentChunkIdxRef.current);
      }
      return;
    }

    // Start from current chunk or beginning
    speakChunkAt(currentChunkIdxRef.current < speechChunks.length ? currentChunkIdxRef.current : 0);
  };

  const handleStepSpeechChunk = (delta: -1 | 1) => {
    if (!speechSupported || speechChunks.length === 0) return;
    const nextIdx = Math.max(0, Math.min(speechChunks.length - 1, currentChunkIdxRef.current + delta));
    speakChunkAt(nextIdx);
  };

  const handleSpeakFromSegmentText = (segmentText: string) => {
    if (!speechSupported || speechChunks.length === 0) return;
    const normalizedTarget = segmentText
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    if (!normalizedTarget) {
      handleToggleSpeech();
      return;
    }
    const targetPrefix = normalizedTarget.slice(0, 48);
    const matchedIdx = speechChunks.findIndex((chunk) => {
      const normChunk = chunk.replace(/\s+/g, " ").trim().toLowerCase();
      return (
        normChunk.includes(targetPrefix) ||
        targetPrefix.includes(normChunk.slice(0, 36))
      );
    });
    if (matchedIdx >= 0) {
      if (speechStatus === "playing" && currentChunkIdx === matchedIdx) {
        handleToggleSpeech();
      } else {
        speakChunkAt(matchedIdx);
      }
    } else {
      handleToggleSpeech();
    }
  };

  const handleSelectSpeechRate = (nextRate: ReadingSpeed) => {
    speechRateRef.current = nextRate;
    setSpeechRate(nextRate);
    if (speechStatusRef.current === "playing") {
      speakChunkAt(currentChunkIdxRef.current, nextRate);
    }
  };


  const handleSelectVoice = (voiceURI: string) => {
    selectedVoiceURIRef.current = voiceURI;
    setSelectedVoiceURI(voiceURI);
    try {
      window.localStorage.setItem(READER_VOICE_STORAGE_KEY, voiceURI);
    } catch {
      // ignore storage errors
    }
    if (isAiVoice(voiceURI)) {
      if (speechStatusRef.current === "playing") speakChunkAt(currentChunkIdxRef.current);
      return;
    }
    const chosenVoice = availableVoices.find((v) => v.voiceURI === voiceURI) || null;
    preferredVoiceRef.current = chosenVoice;
    if (speechStatusRef.current === "playing") {
      speakChunkAt(currentChunkIdxRef.current, undefined, undefined, chosenVoice);
    }
  };

  const handleChangeSpeechVolume = (nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVolume.toFixed(2))));
    if (clamped > 0) {
      previousVolumeRef.current = clamped;
    }
    speechVolumeRef.current = clamped;
    setSpeechVolume(clamped);
    if (activeUtteranceRef.current) {
      activeUtteranceRef.current.volume = clamped;
    }
    if (aiAudioRef.current) {
      aiAudioRef.current.volume = clamped; // audio changes volume live, no need to restart the chunk
      return;
    }
    if (speechStatusRef.current === "playing") {
      speakChunkAt(currentChunkIdxRef.current, undefined, clamped);
    }
  };

  const handleToggleSpeechMute = () => {
    if (speechVolumeRef.current > 0) {
      previousVolumeRef.current = speechVolumeRef.current;
      handleChangeSpeechVolume(0);
    } else {
      handleChangeSpeechVolume(previousVolumeRef.current > 0 ? previousVolumeRef.current : 1);
    }
  };

  // Auto-scroll the active highlighted sentence inside the lesson reader view
  useEffect(() => {
    if (speechStatus === "idle" || !markdownContainerRef.current) return;
    const activeEl = markdownContainerRef.current.querySelector('[data-active-speech-block="true"]');
    if (activeEl instanceof HTMLElement) {
      const rect = activeEl.getBoundingClientRect();
      const inView = rect.top >= 110 && rect.bottom <= window.innerHeight - 90;
      if (!inView) {
        activeEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [currentChunkIdx, speechStatus]);

  // Helpers to match and underline the active sentence & current spoken word directly inside ReactMarkdown blocks
  const extractPlainText = (node: React.ReactNode): string => {
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(extractPlainText).join("");
    if (React.isValidElement(node)) {
      const props = node.props as { children?: React.ReactNode };
      return extractPlainText(props.children);
    }
    return "";
  };

  // Copy to Clipboard states & helpers for the main lesson content area
  const [copiedSegmentKey, setCopiedSegmentKey] = useState<string | null>(null);
  const [copyFeedbackMessage, setCopyFeedbackMessage] = useState<string | null>(null);
  const [selectedTextSegment, setSelectedTextSegment] = useState<string>("");
  const copyFeedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyFeedbackTimerRef.current !== null) {
        window.clearTimeout(copyFeedbackTimerRef.current);
      }
    };
  }, []);

  const copyTextToClipboard = async (
    rawText: string,
    segmentKey: string,
    appendToNotes: boolean = false
  ) => {
    const cleanText = rawText.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (!cleanText) return;

    let copiedOk = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(cleanText);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }

    if (!copiedOk) {
      try {
        const tempTextArea = document.createElement("textarea");
        tempTextArea.value = cleanText;
        tempTextArea.setAttribute("readonly", "");
        tempTextArea.style.position = "fixed";
        tempTextArea.style.top = "-9999px";
        tempTextArea.style.left = "-9999px";
        document.body.appendChild(tempTextArea);
        tempTextArea.focus();
        tempTextArea.select();
        document.execCommand("copy");
        document.body.removeChild(tempTextArea);
        copiedOk = true;
      } catch {
        // Ignore fallback error in strict sandbox
      }
    }

    if (appendToNotes) {
      const formattedSnippet = `• ${cleanText}`;
      const nextNotes = notes.trim() ? `${notes.trim()}\n\n${formattedSnippet}` : formattedSnippet;
      setNotes(nextNotes);
      onUpdateNotes(lesson.id, nextNotes);
      setSaveStatus("saved");
    }

    setCopiedSegmentKey(segmentKey);
    const preview = cleanText.length > 48 ? `${cleanText.slice(0, 48).trim()}…` : cleanText;
    setCopyFeedbackMessage(
      appendToNotes
        ? `Đã sao chép và lưu vào Sổ tay: "${preview}"`
        : `Đã sao chép vào bộ nhớ tạm: "${preview}"`
    );

    if (copyFeedbackTimerRef.current !== null) {
      window.clearTimeout(copyFeedbackTimerRef.current);
    }
    copyFeedbackTimerRef.current = window.setTimeout(() => {
      setCopiedSegmentKey(null);
      setCopyFeedbackMessage(null);
      copyFeedbackTimerRef.current = null;
    }, 2400);
  };

  // LessonReader Share & Dynamic QR Code Popover state & handlers
  const [sharePopoverState, setSharePopoverState] = useState<{
    open: boolean;
    shareUrl: string;
    markerTag: string;
  }>({
    open: false,
    shareUrl: "",
    markerTag: "",
  });

  const sharePopoverRef = useRef<HTMLDivElement>(null);

  const buildLessonDeepLink = (): {
    isValid: boolean;
    shareUrl: string;
    markerTag: string;
  } => {
    const rawId = String(lesson?.id || "").trim();
    if (!rawId) {
      return {
        isValid: false,
        shareUrl: "",
        markerTag: "",
      };
    }

    const cleanId = rawId.replace(/^lesson-/, "");
    const normalizedId = `lesson-${cleanId}`;
    const slug = String(lesson?.title || "bai-hoc")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 28);
    const markerTag = slug ? `${normalizedId}-${slug}` : normalizedId;

    const shareUrl = buildPublicLessonUrl(cleanId, markerTag);
    return { isValid: true, shareUrl, markerTag };
  };

  const handleToggleSharePopover = () => {
    if (sharePopoverState.open) {
      setSharePopoverState((prev) => ({ ...prev, open: false }));
      return;
    }
    const { isValid, shareUrl, markerTag } = buildLessonDeepLink();
    setSharePopoverState({
      open: true,
      shareUrl: isValid ? shareUrl : "",
      markerTag,
    });
    if (isValid && shareUrl) {
      try {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}?lessonId=${encodeURIComponent(
            String(lesson.id).replace(/^lesson-/, "")
          )}#${markerTag}`
        );
      } catch {
        // Ignore history state update issues in sandboxed iframes
      }
    }
  };

  // Close Share Popover on outside click or Escape key
  useEffect(() => {
    if (!sharePopoverState.open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        sharePopoverRef.current &&
        sharePopoverRef.current.contains(e.target as Node)
      ) {
        return;
      }
      setSharePopoverState((prev) => ({ ...prev, open: false }));
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSharePopoverState((prev) => ({ ...prev, open: false }));
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sharePopoverState.open]);

  // Reset Share Popover when lesson changes
  useEffect(() => {
    setSharePopoverState((prev) => ({
      ...prev,
      open: false,
    }));
  }, [lesson.id]);

  // AI Lesson Summary (Bullet-Point Key Concepts) state & handler
  const [aiSummaryState, setAiSummaryState] = useState<{
    open: boolean;
    loading: boolean;
    error: string | null;
    copied: boolean;
    savedToNotes: boolean;
    data: {
      overview: string;
      keyBullets: Array<{ title: string; detail: string }>;
      quickTipOrFormula: string;
    } | null;
  }>({
    open: false,
    loading: false,
    error: null,
    copied: false,
    savedToNotes: false,
    data: null,
  });

  const aiSummaryCacheRef = useRef<
    Record<
      string,
      {
        overview: string;
        keyBullets: Array<{ title: string; detail: string }>;
        quickTipOrFormula: string;
      }
    >
  >({});

  // Reset AI Summary open state when switching lessons
  useEffect(() => {
    setAiSummaryState((prev) => ({
      ...prev,
      open: false,
      loading: false,
      error: null,
      copied: false,
      savedToNotes: false,
      data: aiSummaryCacheRef.current[lesson.id] || null,
    }));
  }, [lesson.id]);

  const handleToggleAISummary = async (forceRefresh: boolean = false) => {
    if (!forceRefresh && aiSummaryState.open && aiSummaryState.data) {
      setAiSummaryState((prev) => ({ ...prev, open: false }));
      return;
    }

    const cached = aiSummaryCacheRef.current[lesson.id];
    if (!forceRefresh && cached) {
      setAiSummaryState({
        open: true,
        loading: false,
        error: null,
        copied: false,
        savedToNotes: false,
        data: cached,
      });
      return;
    }

    setAiSummaryState((prev) => ({
      ...prev,
      open: true,
      loading: true,
      error: null,
      copied: false,
      savedToNotes: false,
    }));

    try {
      const response = await fetch("/api/ai-lesson-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          lessonTitle: lesson.title || "",
          subject: (lesson as any)?.subject || (lesson as any)?.category || lesson.bookName || "",
          topic: lesson.topic || "",
          content: lesson.content || "",
        }),
      });
      if (!response.ok) {
        throw new Error("Không thể tạo bản tóm tắt AI lúc này.");
      }
      const result = await response.json();
      const summaryData = result?.summary;
      if (!summaryData || !Array.isArray(summaryData.keyBullets)) {
        throw new Error("Dữ liệu tóm tắt chưa đầy đủ.");
      }
      aiSummaryCacheRef.current[lesson.id] = summaryData;
      setAiSummaryState({
        open: true,
        loading: false,
        error: null,
        copied: false,
        savedToNotes: false,
        data: summaryData,
      });
    } catch (err: any) {
      setAiSummaryState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || "Không thể kết nối AI Summary. Bạn hãy thử lại nhé.",
      }));
    }
  };

  // AI Dictionary Tooltip state & cache
  const [aiDictState, setAiDictState] = useState<{
    open: boolean;
    word: string;
    contextText: string;
    x: number;
    y: number;
    placement: "top" | "bottom";
    loading: boolean;
    error: string | null;
    savedToNote: boolean;
    copiedDef: boolean;
    data: {
      term: string;
      partOfSpeechOrType: string;
      shortDefinition: string;
      contextExplanation: string;
      exampleOrFormula: string;
    } | null;
  }>({
    open: false,
    word: "",
    contextText: "",
    x: 0,
    y: 0,
    placement: "top",
    loading: false,
    error: null,
    savedToNote: false,
    copiedDef: false,
    data: null,
  });

  const aiDictCacheRef = useRef<
    Record<
      string,
      {
        term: string;
        partOfSpeechOrType: string;
        shortDefinition: string;
        contextExplanation: string;
        exampleOrFormula: string;
      }
    >
  >({});
  const aiDictRequestIdRef = useRef<number>(0);
  const aiDictTooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aiDictState.open) return;
    const handlePointerDownOutside = (e: MouseEvent) => {
      if (
        aiDictTooltipRef.current &&
        aiDictTooltipRef.current.contains(e.target as Node)
      ) {
        return;
      }
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.toString().trim()) {
        setAiDictState((prev) => ({ ...prev, open: false }));
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAiDictState((prev) => ({ ...prev, open: false }));
      }
    };
    document.addEventListener("mousedown", handlePointerDownOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDownOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [aiDictState.open]);

  const lookupAIDictionary = async (
    rawTerm: string,
    rawContext: string,
    rect?: { left: number; top: number; bottom: number; width: number }
  ) => {
    const cleanTerm = rawTerm
      .trim()
      .replace(/^[.,;:!?"'()\[\]{}«»„“”‘’]+|[.,;:!?"'()\[\]{}«»„“”‘’]+$/g, "")
      .trim();
    if (!cleanTerm) return;

    const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
    const vh = typeof window !== "undefined" ? window.innerHeight : 768;

    let centerX = vw / 2;
    let anchorY = 140;
    let placement: "top" | "bottom" = "bottom";

    if (rect && (rect.width > 0 || rect.top > 0)) {
      centerX = Math.min(Math.max(rect.left + rect.width / 2, 185), vw - 185);
      const spaceAbove = rect.top;
      if (spaceAbove > 250) {
        placement = "top";
        anchorY = Math.max(rect.top - 10, 16);
      } else {
        placement = "bottom";
        anchorY = Math.min(rect.bottom + 10, vh - 24);
      }
    }

    const cacheKey = `${lesson?.id || "lesson"}::${cleanTerm.toLowerCase()}`;
    const cached = aiDictCacheRef.current[cacheKey];
    if (cached) {
      setAiDictState({
        open: true,
        word: cleanTerm,
        contextText: rawContext,
        x: centerX,
        y: anchorY,
        placement,
        loading: false,
        error: null,
        savedToNote: false,
        copiedDef: false,
        data: cached,
      });
      return;
    }

    const reqId = ++aiDictRequestIdRef.current;
    setAiDictState({
      open: true,
      word: cleanTerm,
      contextText: rawContext,
      x: centerX,
      y: anchorY,
      placement,
      loading: true,
      error: null,
      savedToNote: false,
      copiedDef: false,
      data: null,
    });

    try {
      const response = await fetch("/api/ai-dictionary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: cleanTerm,
          context: rawContext,
          lessonTitle: lesson?.title || "",
          subject: (lesson as any)?.subject || (lesson as any)?.category || "",
        }),
      });
      if (!response.ok) {
        throw new Error("Không thể tra cứu thuật ngữ lúc này.");
      }
      const result = await response.json();
      if (reqId !== aiDictRequestIdRef.current) return;
      const entry = {
        term: result.term || cleanTerm,
        partOfSpeechOrType: result.partOfSpeechOrType || "Thuật ngữ bài học",
        shortDefinition:
          result.shortDefinition ||
          `Khái niệm "${cleanTerm}" trong bài "${lesson?.title || "Bản đọc"}".`,
        contextExplanation:
          result.contextExplanation ||
          `Trong ngữ cảnh đoạn văn đang chọn, "${cleanTerm}" giúp làm rõ nội dung trọng tâm của bài học.`,
        exampleOrFormula: result.exampleOrFormula || "",
      };
      aiDictCacheRef.current[cacheKey] = entry;
      setAiDictState((prev) => ({
        ...prev,
        loading: false,
        error: null,
        data: entry,
      }));
    } catch (err: any) {
      if (reqId !== aiDictRequestIdRef.current) return;
      setAiDictState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || "Không thể kết nối Từ điển AI. Bạn hãy thử lại nhé.",
      }));
    }
  };

  const handleCaptureSelectionInLesson = () => {
    try {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        setSelectedTextSegment("");
        return;
      }
      const text = selection.toString().trim();
      if (!text) {
        setSelectedTextSegment("");
        return;
      }
      const container = markdownContainerRef.current;
      const anchorNode = selection.anchorNode;
      const focusNode = selection.focusNode;
      if (
        container &&
        ((anchorNode && container.contains(anchorNode)) ||
          (focusNode && container.contains(focusNode)))
      ) {
        setSelectedTextSegment(text);

        try {
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          let contextText = "";
          const anchorEl =
            anchorNode?.nodeType === Node.ELEMENT_NODE
              ? (anchorNode as HTMLElement)
              : anchorNode?.parentElement;
          const blockEl = anchorEl?.closest("p, li, blockquote, td, h1, h2, h3, h4");
          if (blockEl && blockEl.textContent) {
            contextText = blockEl.textContent.trim().slice(0, 420);
          } else if (anchorNode?.textContent) {
            contextText = anchorNode.textContent.trim().slice(0, 420);
          }

          const words = text.split(/\s+/).filter(Boolean);
          // Short English words are handled by "Tra nhanh" (dictionary); the AI explainer keeps Vietnamese terms
          if (isQuickLookupSelection(text)) return;
          if (words.length >= 1 && words.length <= 8 && text.length <= 65 && !text.includes("\n")) {
            lookupAIDictionary(text, contextText, {
              left: rect.left,
              top: rect.top,
              bottom: rect.bottom,
              width: rect.width,
            });
          }
        } catch {
          // Ignore range measurement issues
        }
      }
    } catch {
      // Ignore selection API errors
    }
  };

  const getFullPlainLessonText = (): string => {
    const cleanBody = speechChunks.join("\n\n");
    return lesson.title ? `${lesson.title}\n\n${cleanBody}` : cleanBody;
  };

  const normalizeSpeechCompare = (text: string): string =>
    text
      .replace(/[*_~`#>|-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

  const isNodeMatchingActiveSpeech = (children: React.ReactNode): boolean => {
    if (speechStatus === "idle") return false;
    const activeChunk = speechChunks[currentChunkIdx];
    if (!activeChunk) return false;
    const blockNorm = normalizeSpeechCompare(extractPlainText(children));
    const chunkNorm = normalizeSpeechCompare(activeChunk);
    if (!blockNorm || !chunkNorm || blockNorm.length < 3) return false;
    return blockNorm.includes(chunkNorm) || chunkNorm.includes(blockNorm);
  };

  const stripWordPunctuation = (w: string): string =>
    w.replace(/[.,!?;:()[\]"'“”‘’«»—–-]/g, "").trim();

  const highlightSpokenWordInChildren = (children: React.ReactNode): React.ReactNode => {
    const activeWordObj = activeChunkWordTokens[activeWordIdx];
    const cleanWord = activeWordObj ? stripWordPunctuation(activeWordObj.word) : "";
    if (!cleanWord) return children;

    const cleanWordLower = cleanWord.toLowerCase();
    let targetOccurrence = 0;
    for (let i = 0; i <= activeWordIdx && i < activeChunkWordTokens.length; i++) {
      if (stripWordPunctuation(activeChunkWordTokens[i].word).toLowerCase() === cleanWordLower) {
        targetOccurrence++;
      }
    }
    if (targetOccurrence < 1) targetOccurrence = 1;

    let seenOccurrences = 0;
    let highlightedOnce = false;

    const renderTextSegmentWithWordOpacity = (text: string): React.ReactNode => {
      const parts = text.split(/(\s+)/);
      return parts.map((part, idx) => {
        if (!part) return null;
        if (/^\s+$/.test(part)) return part;

        const strippedPart = stripWordPunctuation(part).toLowerCase();
        if (
          !highlightedOnce &&
          strippedPart &&
          (strippedPart === cleanWordLower || strippedPart.includes(cleanWordLower))
        ) {
          seenOccurrences++;
          if (seenOccurrences === targetOccurrence) {
            highlightedOnce = true;
            return (
              <mark
                key={idx}
                data-active-spoken-word="true"
                className="opacity-100 inline-block bg-amber-300 text-sky-950 font-black underline decoration-sky-700 decoration-[3px] underline-offset-4 rounded-md px-1.5 py-0.5 shadow-xs scale-[1.04] transition-all duration-150"
              >
                {part}
              </mark>
            );
          }
        }

        return (
          <span
            key={idx}
            className="opacity-100 transition-opacity duration-150"
          >
            {part}
          </span>
        );
      });
    };

    const processNode = (node: React.ReactNode): React.ReactNode => {
      if (typeof node === "string" || typeof node === "number") {
        return renderTextSegmentWithWordOpacity(String(node));
      }
      if (Array.isArray(node)) {
        return node.map((child, idx) => <React.Fragment key={idx}>{processNode(child)}</React.Fragment>);
      }
      if (React.isValidElement(node)) {
        const elProps = node.props as { className?: string; children?: React.ReactNode };
        const classNameStr = typeof elProps.className === "string" ? elProps.className : "";
        if (classNameStr.includes("katex")) {
          return (
            <span className="opacity-40 transition-opacity duration-150 inline-block">
              {node}
            </span>
          );
        }
        if (elProps.children !== undefined) {
          return React.cloneElement(node, {
            ...elProps,
            children: processNode(elProps.children)
          } as any);
        }
      }
      return node;
    };

    const processed = processNode(children);

    if (!highlightedOnce) {
      seenOccurrences = 0;
      targetOccurrence = 1;
      return processNode(children);
    }

    return processed;
  };

  const getScrollableContainer = (): HTMLElement | null => {
    if (typeof document === "undefined") return null;
    const mainScroll = document.getElementById("main_content_scroll");
    if (mainScroll) return mainScroll;
    let el: HTMLElement | null = readerShellRef.current?.parentElement || null;
    while (el && el !== document.body && el !== document.documentElement) {
      const style = window.getComputedStyle(el);
      if (style.overflowY === "auto" || style.overflowY === "scroll") {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  };

  const getScrollMetrics = () => {
    const container = getScrollableContainer();
    const containerScrollTop = container ? container.scrollTop : 0;
    const containerMaxScroll = container ? Math.max(0, container.scrollHeight - container.clientHeight) : 0;
    const winScrollTop = typeof window !== "undefined" ? window.scrollY || document.documentElement.scrollTop : 0;
    const winMaxScroll =
      typeof document !== "undefined"
        ? Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight)
        : 0;

    if (container && (containerScrollTop > 0 || containerMaxScroll >= winMaxScroll)) {
      const ratio = containerMaxScroll > 0 ? Math.min(1, Math.max(0, containerScrollTop / containerMaxScroll)) : 0;
      return { scrollTop: containerScrollTop, maxScroll: containerMaxScroll, ratio };
    }

    const ratio = winMaxScroll > 0 ? Math.min(1, Math.max(0, winScrollTop / winMaxScroll)) : 0;
    return { scrollTop: winScrollTop, maxScroll: winMaxScroll, ratio };
  };

  const scrollToOffset = (targetTop: number, behavior: ScrollBehavior = "smooth") => {
    const safeTop = Math.max(0, Math.round(targetTop));
    const container = getScrollableContainer();
    if (container) {
      container.scrollTo({ top: safeTop, behavior });
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: safeTop, behavior });
    }
  };

  const persistCurrentScrollPosition = () => {
    const { scrollTop, ratio } = getScrollMetrics();
    const effectiveTop = scrollTop > 0 ? scrollTop : latestScrollMetricsRef.current.scrollTop;
    const effectiveRatio = scrollTop > 0 ? ratio : latestScrollMetricsRef.current.ratio;
    writeSavedScrollPosition({
      lessonId: lesson.id,
      scrollTop: Math.max(0, Math.round(effectiveTop)),
      scrollRatio: Math.min(1, Math.max(0, Number(effectiveRatio.toFixed(4)))),
      updatedAt: Date.now()
    });
  };

  const handleBackWithScrollSave = () => {
    if (!isRestoringScrollRef.current) {
      persistCurrentScrollPosition();
    }
    onBack();
  };

  const handleResetScrollToTop = () => {
    isRestoringScrollRef.current = true;
    setRestoredScrollInfo(null);
    setScrollProgress(0);
    latestScrollMetricsRef.current = { scrollTop: 0, ratio: 0 };
    writeSavedScrollPosition({
      lessonId: lesson.id,
      scrollTop: 0,
      scrollRatio: 0,
      updatedAt: Date.now()
    });
    scrollToOffset(0, "smooth");
    window.setTimeout(() => {
      isRestoringScrollRef.current = false;
    }, 350);
  };

  // Reset notes & speech when lesson changes, and restore saved scroll position if re-opening the same lesson
  useEffect(() => {
    setNotes(lesson.notes || "");
    stopSpeechPlayback();
    setSpeechError(null);

    const saved = readSavedScrollPosition(lesson.id);
    const shouldRestore = Boolean(saved && (saved.scrollTop > 32 || saved.scrollRatio > 0.02));

    if (!shouldRestore || !saved) {
      isRestoringScrollRef.current = true;
      setRestoredScrollInfo(null);
      setScrollProgress(0);
      latestScrollMetricsRef.current = { scrollTop: 0, ratio: 0 };
      scrollToOffset(0, "auto");
      writeSavedScrollPosition({
        lessonId: lesson.id,
        scrollTop: 0,
        scrollRatio: 0,
        updatedAt: Date.now()
      });
      const releaseTimer = window.setTimeout(() => {
        isRestoringScrollRef.current = false;
      }, 150);
      return () => window.clearTimeout(releaseTimer);
    }

    isRestoringScrollRef.current = true;
    const performRestore = (behavior: ScrollBehavior) => {
      const { maxScroll } = getScrollMetrics();
      let targetTop = saved.scrollTop;
      if (maxScroll > 0 && (targetTop > maxScroll || targetTop === 0)) {
        targetTop = Math.round(saved.scrollRatio * maxScroll);
      }
      const computedRatio =
        maxScroll > 0 ? Math.min(1, Math.max(0, targetTop / maxScroll)) : saved.scrollRatio;
      const pct = Math.min(100, Math.max(1, Math.round(computedRatio * 100)));

      latestScrollMetricsRef.current = { scrollTop: targetTop, ratio: computedRatio };
      setScrollProgress(pct);
      setRestoredScrollInfo({ scrollTop: targetTop, percent: pct });
      scrollToOffset(targetTop, behavior);
    };

    const rafId = window.requestAnimationFrame(() => {
      performRestore("auto");
    });
    const settleTimer1 = window.setTimeout(() => {
      performRestore("smooth");
    }, 90);
    const settleTimer2 = window.setTimeout(() => {
      performRestore("smooth");
      isRestoringScrollRef.current = false;
    }, 260);
    const dismissNoticeTimer = window.setTimeout(() => {
      setRestoredScrollInfo(null);
    }, 6500);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer1);
      window.clearTimeout(settleTimer2);
      window.clearTimeout(dismissNoticeTimer);
      isRestoringScrollRef.current = false;
    };
  }, [lesson.id]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      clearWordTimer();
      try {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  // Track reading scroll progress and remember scroll position for the active lesson
  useEffect(() => {
    setReadSeconds(0);
    setMaxScrollRatio(0);
    setHasShortContent(false);
    verifiedNotifiedForLessonRef.current = null;

    const scrollContainer = getScrollableContainer();
    const initialMetrics = getScrollMetrics();
    if (initialMetrics.maxScroll <= 24) {
      setHasShortContent(true);
    }

    const handleScroll = () => {
      const { scrollTop, maxScroll, ratio } = getScrollMetrics();
      if (maxScroll > 0) {
        const pct = Math.min(100, Math.max(0, Math.round(ratio * 100)));
        setScrollProgress(pct);
        setMaxScrollRatio((prev) => Math.max(prev, ratio));
      } else {
        setScrollProgress(0);
        setHasShortContent(true);
      }

      if (isRestoringScrollRef.current) return;

      latestScrollMetricsRef.current = { scrollTop, ratio };
      writeSavedScrollPosition({
        lessonId: lesson.id,
        scrollTop: Math.max(0, Math.round(scrollTop)),
        scrollRatio: Math.min(1, Math.max(0, Number(ratio.toFixed(4)))),
        updatedAt: Date.now()
      });
    };

    const readTimer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      const metrics = getScrollMetrics();
      if (metrics.maxScroll <= 24) {
        setHasShortContent(true);
      }
      setReadSeconds((prev) => (prev >= MIN_LESSON_READ_SECONDS ? prev : prev + 1));
    }, 1000);

    window.addEventListener("scroll", handleScroll, { passive: true });
    scrollContainer?.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.clearInterval(readTimer);
      window.removeEventListener("scroll", handleScroll);
      scrollContainer?.removeEventListener("scroll", handleScroll);
      if (!isRestoringScrollRef.current && latestScrollMetricsRef.current.scrollTop > 0) {
        writeSavedScrollPosition({
          lessonId: lesson.id,
          scrollTop: Math.max(0, Math.round(latestScrollMetricsRef.current.scrollTop)),
          scrollRatio: Math.min(1, Math.max(0, Number(latestScrollMetricsRef.current.ratio.toFixed(4)))),
          updatedAt: Date.now()
        });
      }
    };
  }, [lesson.id]);

  const isStudyReady = Boolean(
    lesson.completed ||
      isStudyVerified(verifiedStudyIds, [lesson.id]) ||
      isLessonReadReady({
        elapsedSeconds: readSeconds,
        scrollRatio: maxScrollRatio,
        hasShortContent,
      })
  );

  useEffect(() => {
    if (isStudyReady && verifiedNotifiedForLessonRef.current !== lesson.id) {
      verifiedNotifiedForLessonRef.current = lesson.id;
      if (!isStudyVerified(verifiedStudyIds, [lesson.id])) {
        onStudyVerified?.(lesson.id);
      }
    }
  }, [isStudyReady, lesson.id, verifiedStudyIds, onStudyVerified]);

  // Estimated reading time
  const readingTimeMinutes = useMemo(() => {
    const wordCount = (lesson.content || "").trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / 180));
  }, [lesson.content]);

  // Handle in ấn qua react-to-print
  const handlePrintViaLibrary = useReactToPrint({
    contentRef: printableContentRef,
    documentTitle: `GiaoAn_${lesson.title.replace(/[\s/\\?%*:|"<>]/g, "_")}`,
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 12mm 14mm 16mm 14mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          background: #ffffff !important;
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
        }
        .no-print {
          display: none !important;
        }
        .printable-lesson-container {
          display: block !important;
          position: static !important;
          width: 100% !important;
        }
      }
    `,
    onAfterPrint: () => {
      setIsPrinting(false);
    },
    onPrintError: (errorLocation, error) => {
      console.error("Lỗi khi in ấn:", errorLocation, error);
      setIsPrinting(false);
    }
  });

  const handleTriggerPrint = () => {
    setIsPrinting(true);
    handlePrintViaLibrary();
  };

  // Xuất file PDF tải về máy trực tiếp bằng jsPDF & html2canvas
  const handleDownloadDirectPdf = async () => {
    if (!printableContentRef.current) return;
    setIsExportingPdf(true);
    setExportPdfProgress("Đang khởi tạo định dạng trang A4...");

    try {
      const element = printableContentRef.current;
      setExportPdfProgress("Đang kết xuất nội dung sắc nét (2x DPI)...");

      const canvas = await html2canvas(element, {
        scale: 2, // 2x scale for sharp text and formulas
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        windowWidth: 800,
      });

      setExportPdfProgress("Đang phân trang tài liệu PDF...");
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      // Trang 1
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
      heightLeft -= pdfHeight;

      // Các trang kế tiếp nếu bài học dài
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
        heightLeft -= pdfHeight;
      }

      const safeTitle = lesson.title.replace(/[\s/\\?%*:|"<>]/g, "_").substring(0, 35);
      pdf.save(`GiaoAn_${safeTitle}_Smile.pdf`);
      
      setExportSuccessMessage(`Đã xuất và tải về "GiaoAn_${safeTitle}_Smile.pdf" thành công!`);
      setTimeout(() => {
        setExportSuccessMessage(null);
      }, 4000);
    } catch (error) {
      console.error("Lỗi xuất PDF:", error);
      setExportSuccessMessage("Có lỗi khi tạo PDF trực tiếp. Bạn hãy dùng chức năng 'In / Lưu PDF hệ thống' thay thế nhé!");
      setTimeout(() => {
        setExportSuccessMessage(null);
      }, 4500);
    } finally {
      setIsExportingPdf(false);
      setExportPdfProgress("");
    }
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNotes(value);
    setSaveStatus("saving");
    
    // Auto save simulation
    const delayDebounce = setTimeout(() => {
      onUpdateNotes(lesson.id, value);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 800);

    return () => clearTimeout(delayDebounce);
  };

  // Typography CSS classes mapped to user fontSize choice
  const typographyClasses = useMemo(() => {
    let bodySize = "[--lesson-body-size:17px] md:[--lesson-body-size:18px]";
    let h1Size = "text-2xl md:text-3xl";
    let h2Size = "text-xl md:text-2xl";
    let h3Size = "text-lg md:text-xl";
    let quoteSize = "text-[17px] md:text-[18px]";

    if (fontSize === "small") {
      bodySize = "[--lesson-body-size:16px]";
      h1Size = "text-xl md:text-2xl";
      h2Size = "text-lg md:text-xl";
      h3Size = "text-base md:text-lg";
      quoteSize = "text-[16px]";
    } else if (fontSize === "large") {
      bodySize = "[--lesson-body-size:18px] md:[--lesson-body-size:19px]";
      h1Size = "text-3xl md:text-4xl";
      h2Size = "text-2xl md:text-3xl";
      h3Size = "text-xl md:text-2xl";
      quoteSize = "text-lg md:text-[19px]";
    } else if (fontSize === "xlarge") {
      bodySize = "[--lesson-body-size:20px] md:[--lesson-body-size:22px]";
      h1Size = "text-3xl md:text-[40px]";
      h2Size = "text-2xl md:text-3xl";
      h3Size = "text-xl md:text-2xl";
      quoteSize = "text-xl md:text-[22px]";
    } else if (fontSize === "huge") {
      bodySize = "[--lesson-body-size:24px] md:[--lesson-body-size:25px]";
      h1Size = "text-4xl md:text-5xl";
      h2Size = "text-3xl md:text-4xl";
      h3Size = "text-2xl md:text-3xl";
      quoteSize = "text-2xl md:text-[25px]";
    }

    const bodyColor = "text-slate-700";
    const h1Color = "text-slate-900 border-slate-200";
    const h2Color = "text-slate-900";
    const h3Color = "text-slate-800";

      return {
        body: `${bodySize} leading-[1.75] ${bodyColor} transition-all duration-150`,
        h1: `${h1Size} font-display font-black leading-tight ${h1Color} mb-4 mt-6 transition-all duration-150`,
        h2: `${h2Size} font-display font-extrabold leading-snug ${h2Color} mb-3 mt-6 transition-all duration-150`,
        h3: `${h3Size} font-display font-bold leading-snug ${h3Color} mb-2 mt-5 transition-all duration-150`,
        li: `${bodySize} leading-[1.75] ${bodyColor} transition-all duration-150`,
        pMargin: "mb-4",
        blockquote: `my-6 p-4 md:p-5 ${quoteSize} leading-relaxed transition-all duration-150`
      };
  }, [fontSize]);

  const readerAction = "inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-40";
  const readerSelect = "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-2 text-base text-slate-900";
  const closeReaderActions = () => {
    if (readerMoreRef.current) readerMoreRef.current.open = false;
  };
  const speechTextForCopy = speechStatus !== "idle" ? speechChunks[currentChunkIdx] : "";
  const readerCopyLabel = selectedTextSegment ? "Sao chép đoạn đã chọn" : speechTextForCopy ? "Sao chép câu đang đọc" : "Sao chép nội dung";
  const copyFromReaderToolbar = (addToNotes: boolean) => {
    const text = selectedTextSegment || speechTextForCopy || getFullPlainLessonText();
    closeReaderActions();
    void copyTextToClipboard(text, addToNotes ? "main-copy-to-notes" : "main-copy", addToNotes);
  };

  return (
    <div
      ref={readerShellRef}
      data-lesson-reader-shell="true"
      className="relative mx-auto max-w-6xl space-y-4"
    >

      {/* 1. Reading Progress Bar (Pinned to top of browser viewport) */}
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-slate-200">
        <div 
          className="h-full bg-teal-600 transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <header className="space-y-1.5 px-1">
        <button type="button" onClick={handleBackWithScrollSave} className={readerAction}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Quay lại
        </button>
        <h1 className="break-words text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
          {lesson.title}
        </h1>
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600">
          {lesson.grade && <span>{lesson.grade}</span>}
          {lesson.bookName && <span>· {lesson.bookName}</span>}
          <span>· Khoảng {readingTimeMinutes} phút đọc</span>
        </div>
      </header>

      <section
        aria-label="Công cụ đọc bài"
        className={`z-10 rounded-xl border border-slate-200 bg-white px-2 py-1.5 sm:px-3 ${speechStatus !== "idle" ? "sticky top-0 has-[section_button[aria-pressed=true]]:relative" : "relative"}`}
      >
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={handleToggleSpeech}
            disabled={!speechSupported}
            aria-label={!speechSupported ? "Trình duyệt không hỗ trợ đọc thành tiếng" : undefined}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-600"
          >
            {speechStatus === "playing" ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            {speechStatus === "playing" ? "Tạm dừng" : speechStatus === "paused" ? "Tiếp tục" : "Nghe bài"}
          </button>
          <button
            type="button"
            onClick={() => handleToggleAISummary(false)}
            aria-expanded={aiSummaryState.open}
            className={readerAction}
          >
            {aiSummaryState.loading && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
            Tóm tắt
          </button>
          <details name="lesson-toolbar" className="sm:relative">
            <summary className={`${readerAction} list-none [&::-webkit-details-marker]:hidden`}>
              <Sliders aria-hidden="true" className="hidden size-4 sm:block" />
              Cài đặt
            </summary>
            <div className="absolute right-2 top-full z-10 mt-1 grid max-h-[60vh] w-[min(17rem,75vw)] gap-3 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 shadow-lg sm:left-0 sm:right-auto">
              <label className="grid gap-1 font-semibold">
                Cỡ chữ <span className="sr-only">bài học</span>
                <select
                  value={fontSize}
                  onChange={(event) => handleSelectFontSize(event.target.value as typeof fontSize)}
                  className={readerSelect}
                >
                  {FONT_SIZE_STEPS.map(({ id, label, scaleLabel }) => <option key={id} value={id}>{label} ({scaleLabel})</option>)}
                </select>
              </label>
              {speechSupported && (
                <>
                  <label className="grid gap-1 font-semibold">
                    Giọng đọc
                    <select value={selectedVoiceURI} onChange={(event) => handleSelectVoice(event.target.value)} className={readerSelect}>
                      {AI_VOICES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                      {!availableVoices.some(voice => voice.lang.toLowerCase().startsWith("vi")) && <option value="">Giọng mặc định (vi-VN)</option>}
                      {availableVoices.filter(voice => voice.lang.toLowerCase().startsWith("vi")).map((voice) => (
                        <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1 font-semibold">
                    Tốc độ đọc
                    <select
                      value={speechRate}
                      onChange={(event) => {
                        const rate = READING_SPEED_OPTIONS.find((option) => option === Number(event.target.value));
                        if (rate !== undefined) handleSelectSpeechRate(rate);
                      }}
                      className={readerSelect}
                    >
                      {READING_SPEED_OPTIONS.map((rate) => <option key={rate} value={rate}>{rate}×</option>)}
                    </select>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleSpeechMute}
                      aria-label={speechVolume === 0 ? "Bật tiếng giọng đọc" : "Tắt tiếng giọng đọc"}
                      className={readerAction}
                    >
                      {speechVolume === 0 ? <VolumeX aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={speechVolume}
                      onChange={(event) => handleChangeSpeechVolume(Number(event.target.value))}
                      aria-label="Âm lượng giọng đọc"
                      aria-valuetext={`${Math.round(speechVolume * 100)}%`}
                      className="min-w-0 flex-1 accent-teal-700"
                    />
                  </div>
                </>
              )}
            </div>
          </details>
          <details
            ref={readerMoreRef}
            name="lesson-toolbar"
            className="sm:relative"
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeReaderActions();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.stopPropagation();
                event.currentTarget.querySelector("summary")?.focus();
                closeReaderActions();
              }
            }}
          >
            <summary
              aria-label="Thao tác khác"
              title="Thao tác khác"
              className={`${readerAction} min-w-11 justify-center list-none [&::-webkit-details-marker]:hidden`}
            >
              <Ellipsis aria-hidden="true" className="size-5" />
            </summary>
            <div className="absolute right-2 top-full z-10 mt-1 grid w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg sm:right-0">
              <button type="button" className={readerAction} onClick={() => { closeReaderActions(); setShowExportModal(true); }}>
                <FileDown aria-hidden="true" className="size-4" /> Xuất PDF
              </button>
              <button type="button" className={readerAction} onClick={() => { closeReaderActions(); handleToggleSharePopover(); }}>
                <QrCode aria-hidden="true" className="size-4" /> Chia sẻ QR
              </button>
              <button type="button" className={readerAction} onClick={() => copyFromReaderToolbar(false)}>
                <Copy aria-hidden="true" className="size-4" /> {readerCopyLabel}
              </button>
              <button type="button" className={readerAction} onClick={() => copyFromReaderToolbar(true)}>
                <PenTool aria-hidden="true" className="size-4" /> Chép vào sổ tay
              </button>
            </div>
          </details>
          <div className="contents [&>section]:contents [&>section>div:first-child]:contents [&>section>div:first-child>button]:min-h-11 [&>section>div:first-child>button]:border-transparent [&>section>div:not(:first-child)]:basis-full [&>section>p]:basis-full">
            <EasyReadPanel key={lesson.id} lesson={lesson} />
          </div>
        </div>
        {speechError && <p role="alert" className="px-2 py-1 text-sm text-rose-700">{speechError}</p>}
        {speechStatus !== "idle" && (
          <div className="mt-1 space-y-1 border-t border-slate-200 pt-1">
            <div className="flex flex-wrap items-center gap-1">
              <button type="button" onClick={() => handleStepSpeechChunk(-1)} disabled={currentChunkIdx === 0} aria-label="Nghe câu trước" className={readerAction}>
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
              <span className="text-sm tabular-nums text-slate-600">Câu {currentChunkIdx + 1}/{speechChunks.length}</span>
              <button type="button" onClick={() => handleStepSpeechChunk(1)} disabled={currentChunkIdx >= speechChunks.length - 1} aria-label="Nghe câu tiếp theo" className={readerAction}>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
              <input
                type="range"
                min={0}
                max={Math.max(0, speechChunks.length - 1)}
                value={currentChunkIdx}
                disabled={speechChunks.length <= 1}
                onChange={(event) => speakChunkAt(Number(event.target.value))}
                aria-label="Tiến trình câu đang đọc"
                aria-valuetext={`Câu ${currentChunkIdx + 1} trên ${speechChunks.length}`}
                className="min-w-12 flex-1 accent-teal-700"
              />
              <button type="button" onClick={stopSpeechPlayback} className={readerAction}>Dừng</button>
            </div>
            <p className="max-h-10 overflow-y-auto px-2 pb-1 text-sm leading-snug text-slate-700">
              {activeChunkWordTokens.map((token, index) => (
                <React.Fragment key={token.start}>
                  <span className={index === activeWordIdx ? "font-semibold text-teal-800 underline decoration-2 underline-offset-2" : undefined}>
                    {token.word}
                  </span>{" "}
                </React.Fragment>
              ))}
            </p>
          </div>
        )}
      </section>

      {/* 3. Main Reading Area */}
      <div className="relative z-0 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-6">
        {/* The Main Lesson Reader Board */}
        <div
          id="lesson_reader_main"
          data-lesson-reader-main="true"
          className="lesson-reader-main-surface min-w-0 rounded-xl p-4 sm:p-7 lg:px-9 space-y-5 border relative overflow-hidden bg-white text-slate-800 border-slate-200"
        >
          <style>{`
            #lesson_reader_main .prose-custom :is(p, li) {
              font-size: var(--lesson-body-size, 17px) !important;
              line-height: 1.75 !important;
            }
            #lesson_reader_main .prose-custom > hr:first-child { display: none; }
            #lesson_reader_main .prose-custom > :is(h2, h3):first-child { margin-top: 0; }
          `}</style>

          {/* Inline Copy Confirmation & Selected Text Segment Quick-Copy Bar */}
          {(copyFeedbackMessage || selectedTextSegment) && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-teal-950 text-xs font-bold shadow-2xs"
            >
              {copyFeedbackMessage ? (
                <div className="flex items-center gap-2 min-w-0 text-teal-900">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="truncate font-extrabold">{copyFeedbackMessage}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <Copy className="w-4 h-4 text-teal-700 shrink-0" />
                  <span className="truncate">
                    Đoạn đang chọn:{" "}
                    <em className="font-semibold text-teal-900">
                      "{selectedTextSegment.length > 65 ? `${selectedTextSegment.slice(0, 65)}…` : selectedTextSegment}"
                    </em>
                  </span>
                </div>
              )}

              {selectedTextSegment && (
                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => handleSpeakFromSegmentText(selectedTextSegment)}
                    className="px-2.5 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    title="Đọc thành tiếng từ đoạn văn bản đang bôi đen"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Nghe đoạn chọn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      lookupAIDictionary(
                        selectedTextSegment.slice(0, 65),
                        selectedTextSegment
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    title="Tra nghĩa và giải thích theo ngữ cảnh bài học với Từ điển AI"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Từ điển AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyTextToClipboard(selectedTextSegment, "selection-bar-copy", false)}
                    className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Sao chép đoạn này</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyTextToClipboard(selectedTextSegment, "selection-bar-notes", true)}
                    className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <PenTool className="w-3 h-3" />
                    <span>Lưu vào ghi chú</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTextSegment("");
                      try {
                        window.getSelection()?.removeAllRanges();
                      } catch {
                        // Ignore selection clear error
                      }
                    }}
                    aria-label="Bỏ chọn đoạn văn bản"
                    className="p-1 rounded-lg text-teal-800 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Restored Scroll Position Banner when re-opening the same lesson */}
          {restoredScrollInfo && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-teal-50/95 border border-teal-300/80 text-teal-950 text-xs font-bold shadow-2xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-4 h-4 text-teal-700 shrink-0" />
                <span className="truncate">
                  Đã tự động cuộn tới vị trí đọc gần nhất ({restoredScrollInfo.percent}% bài học)
                </span>
              </div>
              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  onClick={handleResetScrollToTop}
                  className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Đọc lại từ đầu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRestoredScrollInfo(null)}
                  aria-label="Đóng thông báo vị trí đọc"
                  className="p-1 rounded-lg text-teal-800 hover:bg-teal-200/70 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* AI Summary Panel (Bullet-Point Key Concepts for Quick Review) */}
          {aiSummaryState.open && (
            <div
              role="region"
              aria-label="Bản tóm tắt ý chính bài học bằng AI"
              className="rounded-2xl border p-4 sm:p-5 space-y-3.5 shadow-md transition-all duration-300 bg-gradient-to-br from-teal-50/95 via-teal-50/80 to-white border-teal-200 text-slate-900"
            >
              {/* Panel Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-teal-200/80">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl ss-grad-brand-br text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                        Tóm tắt AI · ôn tập nhanh
                      </span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-teal-100 text-teal-800">
                        {aiSummaryState.data?.keyBullets?.length || 0} ý trọng tâm
                      </span>
                    </div>
                    <h3 className="text-sm font-black truncate text-slate-950">
                      Tóm tắt kiến thức cốt lõi: {lesson.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 ml-auto">
                  {aiSummaryState.data && !aiSummaryState.loading && (
                    <button
                      type="button"
                      onClick={() => handleToggleAISummary(true)}
                      title="Tạo lại bản tóm tắt AI mới"
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 transition-colors cursor-pointer bg-white border-teal-200 text-teal-800 hover:bg-teal-100/70"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Tạo lại</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setAiSummaryState((prev) => ({ ...prev, open: false }))
                    }
                    aria-label="Đóng bảng tóm tắt AI"
                    className="p-1.5 rounded-lg transition-colors cursor-pointer text-slate-500 hover:text-slate-800 hover:bg-teal-100/80"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Body */}
              {aiSummaryState.loading ? (
                <div className="py-6 flex flex-col items-center justify-center gap-2.5 text-center">
                  <Loader2 className="w-6 h-6 text-teal-600 animate-spin" />
                  <p className="text-xs font-bold text-slate-700">
                    AI đang chắt lọc các khái niệm và ý chính quan trọng nhất của bài học...
                  </p>
                </div>
              ) : aiSummaryState.error ? (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs font-semibold flex items-center justify-between gap-2">
                  <span>{aiSummaryState.error}</span>
                  <button
                    type="button"
                    onClick={() => handleToggleAISummary(true)}
                    className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 cursor-pointer shrink-0"
                  >
                    Thử lại
                  </button>
                </div>
              ) : (
                aiSummaryState.data && (
                  <div className="space-y-3">
                    {/* Overview */}
                    <div className="px-3.5 py-2.5 rounded-xl border text-xs leading-relaxed font-semibold bg-white/95 border-teal-200/90 text-slate-800">
                      <span className="font-black text-teal-600 uppercase text-[10px] tracking-wider block mb-0.5">
                        Tổng quan trọng tâm:
                      </span>
                      {aiSummaryState.data.overview}
                    </div>

                    {/* Bullet-Point Key Concepts */}
                    <ul className="space-y-2" aria-label="Danh sách các khái niệm trọng tâm">
                      {aiSummaryState.data.keyBullets.map((item, idx) => (
                        <li
                          key={idx}
                          className="p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors bg-white/95 border-teal-100 text-slate-800 shadow-2xs"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-[#0f766e] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 num">
                              {idx + 1}
                            </span>
                            <div className="text-xs leading-relaxed min-w-0">
                              <strong className="font-black block mb-0.5 text-teal-950">
                                {item.title}
                              </strong>
                              <span className="text-slate-700">
                                {item.detail}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              stopSpeechPlayback();
                              void speakVi(`${item.title}. ${item.detail}`, speechRate);
                            }}
                            title="Nghe đọc ý chính này"
                            aria-label={`Nghe đọc ý chính: ${item.title}`}
                            className="px-2 py-1 rounded-lg text-[11px] font-bold border shrink-0 inline-flex items-center gap-1 transition-colors cursor-pointer bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span className="hidden sm:inline">Nghe</span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    {/* Quick Tip / Formula */}
                    {aiSummaryState.data.quickTipOrFormula && (
                      <div className="px-3.5 py-2.5 rounded-xl border text-xs leading-relaxed bg-amber-50/90 border-amber-200 text-amber-950">
                        <strong className="font-black uppercase text-[10px] tracking-wider block mb-0.5">
                          Mẹo ghi nhớ / Công thức cốt lõi:
                        </strong>
                        <span className="font-semibold">
                          {aiSummaryState.data.quickTipOrFormula}
                        </span>
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="pt-1 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!aiSummaryState.data) return;
                          const fullSummarySpeech = [
                            `Tóm tắt bài học ${lesson.title}.`,
                            aiSummaryState.data.overview,
                            ...aiSummaryState.data.keyBullets.map(
                              (b, idx) => `Ý ${idx + 1}: ${b.title}. ${b.detail}`
                            ),
                            aiSummaryState.data.quickTipOrFormula,
                          ]
                            .filter(Boolean)
                            .join(" ");
                          stopSpeechPlayback();
                          void speakVi(fullSummarySpeech, speechRate);
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 transition-colors cursor-pointer bg-teal-50 border-teal-200 text-teal-900 hover:bg-teal-100"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Đọc toàn bộ tóm tắt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!aiSummaryState.data) return;
                          const formattedSummary = [
                            `[TÓM TẮT AI - ${lesson.title}]`,
                            `• Tổng quan: ${aiSummaryState.data.overview}`,
                            ...aiSummaryState.data.keyBullets.map(
                              (b, idx) => `  ${idx + 1}. ${b.title}: ${b.detail}`
                            ),
                            aiSummaryState.data.quickTipOrFormula
                              ? `Ghi nhớ: ${aiSummaryState.data.quickTipOrFormula}`
                              : "",
                          ]
                            .filter(Boolean)
                            .join("\n");
                          copyTextToClipboard(formattedSummary, "ai-summary-notes", true);
                          setAiSummaryState((prev) => ({
                            ...prev,
                            savedToNotes: true,
                          }));
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          aiSummaryState.savedToNotes
                            ? "bg-emerald-600 text-white"
                            : "bg-[#0f766e] hover:bg-[#115e59] text-white shadow-2xs"
                        }`}
                      >
                        {aiSummaryState.savedToNotes ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã chép vào Sổ tay</span>
                          </>
                        ) : (
                          <>
                            <PenTool className="w-3.5 h-3.5" />
                            <span>Lưu vào Sổ tay</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!aiSummaryState.data) return;
                          const formattedSummary = [
                            `TÓM TẮT AI: ${lesson.title}`,
                            aiSummaryState.data.overview,
                            ...aiSummaryState.data.keyBullets.map(
                              (b, idx) => `- ${b.title}: ${b.detail}`
                            ),
                            aiSummaryState.data.quickTipOrFormula
                              ? `Ghi nhớ: ${aiSummaryState.data.quickTipOrFormula}`
                              : "",
                          ]
                            .filter(Boolean)
                            .join("\n");
                          copyTextToClipboard(formattedSummary, "ai-summary-copy", false);
                          setAiSummaryState((prev) => ({
                            ...prev,
                            copied: true,
                          }));
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          aiSummaryState.copied
                            ? "bg-teal-600 text-white border-teal-700"
                            : "bg-white border-teal-200 text-slate-800 hover:bg-teal-50"
                        }`}
                      >
                        {aiSummaryState.copied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã sao chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Sao chép tóm tắt</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Dynamic Content Display with Focus Typography, Real-Time Speech Highlighting & Per-Segment Copy to Clipboard */}
          <div
            ref={markdownContainerRef}
            data-quick-lookup
            onMouseUp={handleCaptureSelectionInLesson}
            onKeyUp={handleCaptureSelectionInLesson}
            onTouchEnd={handleCaptureSelectionInLesson}
            className={"prose-custom"}
          >
            <ReactMarkdown
              remarkPlugins={richMathRemarkPlugins}
              rehypePlugins={mathRehypePlugins}
              components={{
                h1: ({node, children, ...props}) => {
                  if (extractPlainText(children).trim() === lesson.title.trim()) return null;
                  const isActive = isNodeMatchingActiveSpeech(children);
                  return (
                    <h1
                      data-active-speech-block={isActive ? "true" : undefined}
                      className={`${typographyClasses.h1} ${
                        isActive
                          ? "opacity-100 bg-slate-50 ring-2 ring-teal-400/80 rounded-xl px-3 py-1.5 -mx-3 transition-all duration-200"
                          : speechStatus !== "idle"
                          ? "opacity-100 transition-opacity duration-200"
                          : ""
                      }`}
                      {...props}
                    >
                      {isActive ? highlightSpokenWordInChildren(children) : children}
                    </h1>
                  );
                },
                h2: ({node, children, ...props}) => {
                  const isActive = isNodeMatchingActiveSpeech(children);
                  const segmentText = extractPlainText(children).trim();
                  const segmentKey = `h2-${node?.position?.start?.line ?? segmentText.slice(0, 24)}`;
                  const isCopied = copiedSegmentKey === segmentKey;
                  return (
                    <>
                    {imagesInText && segmentText === "Ví dụ" && <LessonImages images={media.images} />}
                    <h2
                      data-active-speech-block={isActive ? "true" : undefined}
                      aria-label={segmentText || undefined}
                      className={`group/segment relative pr-5 sm:pr-20 ${typographyClasses.h2} ${
                        isActive
                          ? "opacity-100 bg-slate-50 ring-2 ring-teal-400/80 rounded-xl px-3 py-1.5 -mx-3 transition-all duration-200"
                          : speechStatus !== "idle"
                          ? "opacity-100 transition-opacity duration-200"
                          : ""
                      }`}
                      {...props}
                    >
                      <span>{isActive ? highlightSpokenWordInChildren(children) : children}</span>
                      {segmentText.length > 0 && (
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(segmentText, segmentKey, false)}
                          aria-label={`Sao chép tiêu đề: ${segmentText}`}
                          title="Sao chép tiêu đề này vào bộ nhớ tạm"
                          className={`absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                            isCopied
                              ? "opacity-100 bg-teal-600 text-white border-teal-700 shadow-2xs"
                              : "opacity-0 group-hover/segment:opacity-100 focus-visible:opacity-100 bg-slate-50 hover:bg-slate-50 text-teal-900 border-slate-200 shadow-2xs"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              <span>Đã chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-teal-700" />
                              <span>Sao chép</span>
                            </>
                          )}
                        </button>
                      )}
                    </h2>
                    </>
                  );
                },
                h3: ({node, children, ...props}) => {
                  const isActive = isNodeMatchingActiveSpeech(children);
                  const segmentText = extractPlainText(children).trim();
                  const segmentKey = `h3-${node?.position?.start?.line ?? segmentText.slice(0, 24)}`;
                  const isCopied = copiedSegmentKey === segmentKey;
                  return (
                    <h3
                      data-active-speech-block={isActive ? "true" : undefined}
                      aria-label={segmentText || undefined}
                      className={`group/segment relative pr-5 sm:pr-20 ${typographyClasses.h3} ${
                        isActive
                          ? "opacity-100 bg-slate-50 ring-2 ring-teal-400/80 rounded-xl px-3 py-1.5 -mx-3 transition-all duration-200"
                          : speechStatus !== "idle"
                          ? "opacity-100 transition-opacity duration-200"
                          : ""
                      }`}
                      {...props}
                    >
                      <span>{isActive ? highlightSpokenWordInChildren(children) : children}</span>
                      {segmentText.length > 0 && (
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(segmentText, segmentKey, false)}
                          aria-label={`Sao chép mục: ${segmentText}`}
                          title="Sao chép mục này vào bộ nhớ tạm"
                          className={`absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                            isCopied
                              ? "opacity-100 bg-teal-600 text-white border-teal-700 shadow-2xs"
                              : "opacity-0 group-hover/segment:opacity-100 focus-visible:opacity-100 bg-slate-50 hover:bg-slate-50 text-teal-900 border-slate-200 shadow-2xs"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              <span>Đã chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-teal-700" />
                              <span>Sao chép</span>
                            </>
                          )}
                        </button>
                      )}
                    </h3>
                  );
                },
                p: ({node, children, ...props}) => {
                  const isActive = isNodeMatchingActiveSpeech(children);
                  const segmentText = extractPlainText(children).trim();
                  const segmentKey = `p-${node?.position?.start?.line ?? segmentText.slice(0, 24)}`;
                  const isCopied = copiedSegmentKey === segmentKey;
                  return (
                    <p
                      data-active-speech-block={isActive ? "true" : undefined}
                      className={`group/segment relative ${typographyClasses.body} ${typographyClasses.pMargin} ${
                        isActive
                          ? "opacity-100 bg-slate-50 ring-2 ring-teal-400/80 rounded-xl px-3 py-1.5 -mx-3 transition-all duration-200"
                          : speechStatus !== "idle"
                          ? "opacity-100 transition-opacity duration-200"
                          : ""
                      }`}
                      {...props}
                    >
                      {isActive ? highlightSpokenWordInChildren(children) : children}
                      {segmentText.length > 0 && (
                        <span className="inline-flex items-center gap-1 ml-2 align-middle">
                          {speechSupported && (
                            <button
                              type="button"
                              onClick={() => handleSpeakFromSegmentText(segmentText)}
                              aria-label="Đọc thành tiếng đoạn văn này"
                              title="Nghe đọc thành tiếng từ đoạn văn này"
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                                isActive && speechStatus === "playing"
                                  ? "opacity-100 bg-teal-600 text-white border-teal-700 shadow-2xs"
                                  : "opacity-0 group-hover/segment:opacity-100 focus-visible:opacity-100 bg-teal-50/95 hover:bg-teal-100 text-teal-900 border-teal-300/90 shadow-2xs"
                              }`}
                            >
                              {isActive && speechStatus === "playing" ? (
                                <>
                                  <Pause className="w-3 h-3 fill-current" />
                                  <span>Đang đọc</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3 text-teal-700" />
                                  <span>Nghe</span>
                                </>
                              )}
                            </button>
                          )}
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(segmentText, segmentKey, false)}
                          aria-label="Sao chép đoạn văn này vào bộ nhớ tạm"
                          title="Sao chép đoạn văn này vào bộ nhớ tạm"
                          className={`ml-2 align-middle px-2 py-0.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                            isCopied
                              ? "opacity-100 bg-teal-600 text-white border-teal-700 shadow-2xs"
                              : "opacity-0 group-hover/segment:opacity-100 focus-visible:opacity-100 bg-slate-50 hover:bg-slate-50 text-teal-900 border-slate-200 shadow-2xs"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              <span>Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-teal-700" />
                              <span>Sao chép</span>
                            </>
                          )}
                        </button>
                        </span>
                      )}
                    </p>
                  );
                },
                blockquote: ({node, children, ...props}) => {
                  const isActive = isNodeMatchingActiveSpeech(children);
                  const segmentText = extractPlainText(children).trim();
                  const segmentKey = `quote-${node?.position?.start?.line ?? segmentText.slice(0, 24)}`;
                  const isCopied = copiedSegmentKey === segmentKey;
                  return (
                    <blockquote
                      data-active-speech-block={isActive ? "true" : undefined}
                      className={`group/segment relative ${typographyClasses.blockquote} border-l-2 font-medium bg-slate-50 border-teal-500 text-teal-950 ${
                        isActive
                          ? "opacity-100 ring-2 ring-teal-400 transition-all duration-200"
                          : speechStatus !== "idle"
                          ? "opacity-100 transition-opacity duration-200"
                          : ""
                      }`}
                      {...props}
                    >
                      {isActive ? highlightSpokenWordInChildren(children) : children}
                      {segmentText.length > 0 && (
                        <div className="flex items-center justify-end not-italic">
                          <button
                            type="button"
                            onClick={() => copyTextToClipboard(segmentText, segmentKey, false)}
                            aria-label="Sao chép khung ghi nhớ này"
                            title="Sao chép nội dung ghi nhớ vào bộ nhớ tạm"
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                              isCopied
                                ? "bg-teal-600 text-white border-teal-700 shadow-2xs"
                                : "opacity-0 group-hover/segment:opacity-100 focus-visible:opacity-100 hover:bg-slate-100 text-slate-700 border-transparent"
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 stroke-[2.5]" />
                                <span>Đã sao chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-teal-800" />
                                <span>Sao chép đoạn này</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </blockquote>
                  );
                },
                ul: ({node, ...props}) => <ul className={`list-disc pl-6 space-y-3 mb-6 ${typographyClasses.body}`} {...props} />,
                ol: ({node, ...props}) => <ol className={`list-decimal pl-6 space-y-3 mb-6 ${typographyClasses.body}`} {...props} />,
                li: ({node, children, ...props}) => {
                  const isActive = isNodeMatchingActiveSpeech(children);
                  const segmentText = extractPlainText(children).trim();
                  const segmentKey = `li-${node?.position?.start?.line ?? segmentText.slice(0, 24)}`;
                  const isCopied = copiedSegmentKey === segmentKey;
                  return (
                    <li
                      data-active-speech-block={isActive ? "true" : undefined}
                      className={`group/segment marker:text-teal-500 pl-1 ${typographyClasses.li} ${
                        isActive
                          ? "opacity-100 bg-slate-50 ring-1 ring-teal-400/80 rounded-xl px-2.5 py-1 -mx-2 transition-all duration-200"
                          : speechStatus !== "idle"
                          ? "opacity-100 transition-opacity duration-200"
                          : ""
                      }`}
                      {...props}
                    >
                      <span>{isActive ? highlightSpokenWordInChildren(children) : children}</span>
                      {segmentText.length > 0 && (
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(segmentText, segmentKey, false)}
                          aria-label="Sao chép ý này vào bộ nhớ tạm"
                          title="Sao chép ý này vào bộ nhớ tạm"
                          className={`ml-2 align-middle px-2 py-0.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                            isCopied
                              ? "opacity-100 bg-teal-600 text-white border-teal-700 shadow-2xs"
                              : "opacity-0 group-hover/segment:opacity-100 focus-visible:opacity-100 bg-slate-50 hover:bg-slate-50 text-teal-900 border-slate-200 shadow-2xs"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              <span>Đã chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-teal-700" />
                              <span>Sao chép</span>
                            </>
                          )}
                        </button>
                      )}
                    </li>
                  );
                },
                table: ({node, ...props}) => (
                  <div className="overflow-x-auto my-6 border rounded-2xl shadow-2xs border-slate-200">
                    <table className="w-full text-left border-collapse text-base text-slate-700" {...props} />
                  </div>
                ),
                thead: ({node, ...props}) => (
                  <thead
                    className="font-bold border-b bg-slate-50 text-teal-950 border-slate-200"
                    {...props}
                  />
                ),
                th: ({node, ...props}) => <th className="p-3.5 font-semibold" {...props} />,
                td: ({node, ...props}) => (
                  <td className="p-3.5 border-b border-slate-200" {...props} />
                ),
                hr: ({node, ...props}) => (
                  <hr className="border-t my-8 border-slate-200" {...props} />
                ),
                pre: ({node: _node, ...props}) => (
                  <pre
                    className="my-5 max-w-full overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs sm:text-sm font-mono leading-relaxed text-slate-100 border border-slate-800 shadow-xs"
                    {...props}
                  />
                ),
                code: ({node: _node, className, children, ...props}) => {
                  const isBlock = Boolean(className?.includes("language-")) || String(children ?? "").includes("\n");
                  if (isBlock) {
                    return (
                      <code className={`font-mono text-inherit whitespace-pre ${className || ""}`} {...props}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <code
                      className="font-mono text-[0.88em] px-1.5 py-0.5 rounded border bg-slate-50 text-teal-900 border-slate-200 break-words"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                }
              }}
            >
              {normalizeMathInText(lesson.content)}
            </ReactMarkdown>
          </div>

          {!imagesInText && <LessonImages images={media.images} />}
          <LessonAudios audio={lesson.audio} lessonContent={lesson.content} />
          <LessonVideos videos={media.videos} />
          {media.looking && (
            <p role="status" className="mt-8 text-base text-slate-600">Đang tìm hình ảnh và video cho bài này…</p>
          )}

          {/* End of lesson: mark it done or take its quiz */}
          <div className="not-prose mt-10 space-y-2.5 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!lesson.completed && !isStudyReady}
                aria-disabled={!lesson.completed && !isStudyReady}
                onClick={() => onToggleComplete(lesson.id)}
                className={`min-h-11 flex-1 rounded-xl px-5 text-base font-bold sm:flex-none ${
                  lesson.completed
                    ? "border border-emerald-300 bg-emerald-100 text-emerald-900 cursor-pointer"
                    : isStudyReady
                      ? "bg-[#0f766e] text-white hover:bg-[#134e4a] cursor-pointer"
                      : "bg-slate-200 text-slate-500 cursor-not-allowed"
                }`}
              >
                {lesson.completed
                  ? "✓ Đã học xong"
                  : isStudyReady
                    ? "Đánh dấu đã học"
                    : "🔒 Học xong bài để đánh dấu"}
              </button>
              <button
                type="button"
                onClick={() => onStartQuizFromLesson(lesson)}
                className="min-h-11 flex-1 rounded-xl border border-slate-300 bg-white px-5 text-base font-bold text-[#134e4a] hover:bg-[#f0fdfa] sm:flex-none cursor-pointer"
              >
                Làm kiểm tra
              </button>
            </div>
            {!lesson.completed && !isStudyReady && (
              <p role="status" className="text-xs font-medium text-slate-600">
                {readSeconds < MIN_LESSON_READ_SECONDS
                  ? `Đọc hết bài (còn ${MIN_LESSON_READ_SECONDS - readSeconds} giây) hoặc hoàn thành bài kiểm tra để mở khóa đánh dấu đã học xong.`
                  : "Kéo đọc đến cuối bài (tối thiểu 85% nội dung) hoặc hoàn thành bài kiểm tra để mở khóa đánh dấu đã học xong."}
              </p>
            )}
          </div>
        </div>

        <aside className="min-w-0 self-start rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4" aria-labelledby="lesson-notes-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="lesson-notes-title" className="font-semibold text-slate-900">
              <label htmlFor="lesson-notes">Sổ tay</label>
            </h2>
            <span role="status" className="text-sm text-slate-600">
              {saveStatus === "saving" ? "Đang lưu…" : saveStatus === "saved" ? "Đã lưu" : ""}
            </span>
          </div>
          <textarea
            id="lesson-notes"
            placeholder="Viết ghi chú của em…"
            value={notes}
            onChange={handleNotesChange}
            rows={7}
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus:bg-white focus:outline-2 focus:outline-teal-700"
          />
        </aside>
      </div>

      {/* 5. Modal Xuất giáo án sang PDF / In Ấn */}
      {showExportModal && (
        <div className="fixed inset-0 bg-sky-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl border border-sky-300 shadow-2xl max-w-lg w-full p-6 space-y-5 text-slate-800 animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-sky-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs border border-emerald-200">
                  <FileDown className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-black text-lg text-sky-950">Xuất giáo án sang PDF</h3>
                  <p className="text-xs text-slate-500 font-medium">Tải về máy để học offline hoặc in ấn chuyên nghiệp</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isExportingPdf) setShowExportModal(false);
                }}
                disabled={isExportingPdf}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lesson summary card */}
            <div className="bg-sky-50/80 rounded-2xl p-4 border border-sky-200/80 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-lg bg-sky-200 text-sky-850">
                  {lesson.bookName}
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800">
                  {lesson.grade}
                </span>
                <span className="ml-auto text-[11px] font-bold text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-sky-600" /> Khoảng {readingTimeMinutes} phút đọc
                </span>
              </div>
              <h4 className="font-display font-black text-sm text-sky-950 line-clamp-2">
                {lesson.title}
              </h4>
              {lesson.topic && (
                <p className="text-xs text-slate-600 font-medium">
                  Chủ đề: <span className="text-sky-900 font-semibold">{lesson.topic}</span>
                </p>
              )}
            </div>

            {/* Options */}
            <div className="space-y-2.5">
              <label className="text-xs font-black text-sky-950 block uppercase tracking-wider">
                Tùy chọn tài liệu xuất:
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50/60 border border-slate-200 transition-colors cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={includeCoverHeader}
                  onChange={(e) => setIncludeCoverHeader(e.target.checked)}
                  className="rounded text-sky-600 focus:ring-sky-500 w-4 h-4 cursor-pointer"
                />
                <span className="font-semibold text-slate-700">
                  Đính kèm Tiêu đề Smile và Quốc hiệu chuẩn A4
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50/60 border border-slate-200 transition-colors cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={includeSummaryCard}
                  onChange={(e) => setIncludeSummaryCard(e.target.checked)}
                  className="rounded text-sky-600 focus:ring-sky-500 w-4 h-4 cursor-pointer"
                />
                <span className="font-semibold text-slate-700">
                  Kèm khung Tóm tắt kiến thức và Khái niệm then chốt
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50/60 border border-slate-200 transition-colors cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={includeNotesInExport}
                  onChange={(e) => setIncludeNotesInExport(e.target.checked)}
                  className="rounded text-sky-600 focus:ring-sky-500 w-4 h-4 cursor-pointer"
                />
                <span className="font-semibold text-slate-700">
                  Kèm Sổ tay ghi chép cá nhân của học sinh {notes ? "(Đang có ghi chú)" : "(Khung ghi chú trống)"}
                </span>
              </label>
            </div>

            {/* Progress / Success notifications */}
            {isExportingPdf && (
              <div className="p-3 bg-sky-50 border border-sky-300 rounded-xl flex items-center gap-3 text-sky-900 text-xs font-semibold animate-pulse">
                <Loader2 className="w-5 h-5 text-sky-600 animate-spin shrink-0" />
                <span>{exportPdfProgress || "Đang xử lý tài liệu PDF..."}</span>
              </div>
            )}

            {exportSuccessMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2.5 text-emerald-900 text-xs font-bold animate-fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{exportSuccessMessage}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-3 border-t border-sky-100 flex flex-col sm:flex-row gap-3">
              {/* Primary: Direct Download PDF */}
              <button
                type="button"
                onClick={handleDownloadDirectPdf}
                disabled={isExportingPdf}
                className="flex-1 px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 active:scale-98"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang tạo PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Tải tệp PDF (.pdf)</span>
                  </>
                )}
              </button>

              {/* Secondary: In ấn qua thư viện react-to-print */}
              <button
                type="button"
                onClick={handleTriggerPrint}
                disabled={isExportingPdf}
                className="px-4 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs border border-sky-300 shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                title="Mở hộp thoại in ấn của trình duyệt hoặc máy in"
              >
                <Printer className="w-4 h-4 text-sky-700" />
                <span>In A4 / lưu PDF bằng trình duyệt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Offscreen Printable Document Container (Formatted strictly for A4 print and high-res PDF) */}
      <div 
        style={{ 
          position: "fixed", 
          left: "-9999px", 
          top: "-9999px", 
          width: "800px", 
          zIndex: -100, 
          pointerEvents: "none" 
        }}
        aria-hidden="true"
      >
        <div 
          ref={printableContentRef} 
          className="printable-lesson-container bg-white text-slate-900 p-10 font-sans leading-relaxed"
          style={{ width: "800px", minHeight: "1130px", background: "#ffffff" }}
        >
          {/* Header */}
          {includeCoverHeader && (
            <div className="border-b-2 border-slate-900 pb-4 mb-6">
              <div className="flex justify-between items-start text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                <div>
                  <p className="font-extrabold text-sky-900">SMILE THCS</p>
                  <p className="text-[9px] text-slate-500">Giáo án và ôn tập theo chuẩn kiến thức</p>
                </div>
                <div className="text-right">
                  <p>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="text-[9px] text-slate-500 lowercase">Độc lập - Tự do - Hạnh phúc</p>
                </div>
              </div>

              {/* Meta tags */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-700 mt-3 pt-2 border-t border-slate-200">
                <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-300">
                  Môn: {lesson.bookName}
                </span>
                <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-300">
                  Khối: {lesson.grade}
                </span>
                <span className="ml-auto text-slate-500 font-medium text-[10px]">
                  Ngày xuất: {new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}
                </span>
              </div>
            </div>
          )}

          {/* Lesson Title */}
          <div className="mb-6 text-center">
            <h1 className="font-display font-black text-2xl md:text-3xl text-slate-950 uppercase tracking-tight mb-2">
              {lesson.title}
            </h1>
            {lesson.topic && (
              <p className="text-sm font-bold text-sky-800">
                Chủ đề: {lesson.topic}
              </p>
            )}
          </div>

          {/* Summary Card */}
          {includeSummaryCard && (
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 mb-6 text-xs space-y-1.5 avoid-break-inside">
              <p className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                Mục tiêu Mục Tiêu và Khái Niệm Cốt Lõi: khái niệm cốt lõi:
              </p>
              <p className="text-slate-700 leading-relaxed">
                {lesson.topic ? `Nắm vững lý thuyết, phương pháp giải và các bài tập vận dụng liên quan đến "${lesson.topic}".` : "Ôn luyện kiến thức bài giảng, ghi nhớ quy tắc và áp dụng giải bài tập."}
              </p>
            </div>
          )}

          {/* Main Markdown Content formatted for print */}
          <div className="prose max-w-none text-slate-800 text-[13px] leading-relaxed space-y-4">
            <ReactMarkdown
              remarkPlugins={richMathRemarkPlugins}
              rehypePlugins={mathRehypePlugins}
              components={{
                h1: ({node, ...props}) => <h2 className="text-xl font-black text-slate-950 mt-6 mb-3 border-b pb-1 avoid-break-inside" {...props} />,
                h2: ({node, ...props}) => <h3 className="text-lg font-bold text-slate-900 mt-5 mb-2 avoid-break-inside" {...props} />,
                h3: ({node, ...props}) => <h4 className="text-base font-bold text-slate-800 mt-4 mb-2 avoid-break-inside" {...props} />,
                p: ({node, ...props}) => <p className="mb-3 text-justify" {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc pl-6 space-y-1.5 mb-3" {...props} />,
                ol: ({node, ...props}) => <ol className="list-decimal pl-6 space-y-1.5 mb-3" {...props} />,
                li: ({node, ...props}) => <li className="pl-1" {...props} />,
                blockquote: ({node, ...props}) => (
                  <blockquote className="border-l-4 border-slate-400 bg-slate-50 p-3 my-3 text-slate-800 italic rounded-r avoid-break-inside" {...props} />
                ),
                table: ({node, ...props}) => (
                  <div className="my-4 avoid-break-inside">
                    <table className="w-full border-collapse border border-slate-300 text-xs" {...props} />
                  </div>
                ),
                th: ({node, ...props}) => <th className="border border-slate-300 bg-slate-100 p-2 font-bold text-slate-900" {...props} />,
                td: ({node, ...props}) => <td className="border border-slate-300 p-2" {...props} />,
                pre: ({node: _node, ...props}) => (
                  <pre className="my-3 overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs font-mono text-slate-900 border border-slate-300 avoid-break-inside" {...props} />
                ),
                code: ({node: _node, className, children, ...props}) => {
                  const isBlock = Boolean(className?.includes("language-")) || String(children ?? "").includes("\n");
                  if (isBlock) {
                    return <code className={`font-mono text-inherit whitespace-pre-wrap ${className || ""}`} {...props}>{children}</code>;
                  }
                  return (
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono border border-slate-200" {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {normalizeMathInText(lesson.content)}
            </ReactMarkdown>
          </div>

          {/* Student Notes Section */}
          {includeNotesInExport && (
            <div className="mt-8 pt-6 border-t-2 border-dashed border-slate-300 avoid-break-inside">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Sổ tay ghi chép của học sinh:
                </h4>
                <span className="text-[10px] text-slate-500 italic">Smile THCS</span>
              </div>
              {notes ? (
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {notes}
                </div>
              ) : (
                <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center text-xs text-slate-400">
                  (Chưa có ghi chú cá nhân - Học sinh có thể dùng khoảng trống này để ghi chép tay khi in bài)
                  <div className="border-b border-slate-200 my-4"></div>
                  <div className="border-b border-slate-200 my-4"></div>
                </div>
              )}
            </div>
          )}

          {/* Document Footer */}
          <div className="mt-10 pt-4 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-500 avoid-break-inside">
            <p>Smile • Tài liệu học tập và ôn luyện Offline • Chúc bạn đạt kết quả xuất sắc!</p>
            <p>Mã bài học: #{lesson.id.substring(0, 8)}</p>
          </div>
        </div>
      </div>

      {/* LessonReader Share & QR Code Popover Portal */}
      {sharePopoverState.open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{ zIndex: 9998 }}
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              ref={sharePopoverRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Chia sẻ bài học và Mã QR: ${lesson.title}`}
              style={{
                animation: "aiDictEnterBottom 180ms cubic-bezier(0.16, 1, 0.3, 1) both",
              }}
              className="w-full max-w-[390px] rounded-3xl border shadow-2xl overflow-hidden bg-white border-sky-200/95 text-slate-900 shadow-indigo-950/25"
            >
              {/* Popover Header */}
              <div className="px-4 py-3.5 border-b flex items-center justify-between gap-2 bg-gradient-to-r from-sky-50 via-indigo-50/70 to-white border-sky-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl ss-grad-brand-br text-white flex items-center justify-center shrink-0 shadow-xs">
                    <QrCode className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 block">
                      Chia sẻ học tập và Mã QR
                    </span>
                    <h3
                      className="text-xs sm:text-sm font-black truncate text-slate-950"
                      title={lesson.title}
                    >
                      {lesson.title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSharePopoverState((prev) => ({ ...prev, open: false }))
                  }
                  aria-label="Đóng cửa sổ chia sẻ QR"
                  className="p-1.5 rounded-xl transition-colors cursor-pointer text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Popover Content via Reusable LessonQRCode */}
              <div className="p-4">
                <LessonQRCode
                  lessonId={String(lesson.id)}
                  lessonTitle={lesson.title}
                  bookName={lesson.bookName}
                  grade={lesson.grade}
                  shareUrl={sharePopoverState.shareUrl}
                  markerTag={sharePopoverState.markerTag}
                  isDark={false}
                  onCopySuccess={() => {
                    setCopyFeedbackMessage(
                      `Đã sao chép liên kết chia sẻ bài học "${lesson.title}"`
                    );
                    if (copyFeedbackTimerRef.current !== null) {
                      window.clearTimeout(copyFeedbackTimerRef.current);
                    }
                    copyFeedbackTimerRef.current = window.setTimeout(() => {
                      setCopyFeedbackMessage(null);
                      copyFeedbackTimerRef.current = null;
                    }, 2400);
                  }}
                  onDownloadSuccess={() => {
                    setCopyFeedbackMessage(
                      `Đã tải thẻ mã QR (.png) của bài "${lesson.title}"`
                    );
                    if (copyFeedbackTimerRef.current !== null) {
                      window.clearTimeout(copyFeedbackTimerRef.current);
                    }
                    copyFeedbackTimerRef.current = window.setTimeout(() => {
                      setCopyFeedbackMessage(null);
                      copyFeedbackTimerRef.current = null;
                    }, 2400);
                  }}
                />
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Keyframes for AI Dictionary & Popover Entrance Animation (180ms fade-in + subtle scale-up 0.95 -> 1.0) */}
      <style>{`
        @keyframes aiDictEnterTop {
          0% {
            opacity: 0;
            transform: translateY(4px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes aiDictEnterBottom {
          0% {
            opacity: 0;
            transform: translateY(-4px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes aiDictContentFade {
          0% {
            opacity: 0;
            transform: scale(0.98);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .ai-dict-popover-enter-top {
          transform-origin: bottom center;
          animation: aiDictEnterTop 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
          will-change: transform, opacity;
        }
        .ai-dict-popover-enter-bottom {
          transform-origin: top center;
          animation: aiDictEnterBottom 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
          will-change: transform, opacity;
        }
        .ai-dict-body-fade {
          animation: aiDictContentFade 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .ai-dict-popover-enter-top,
          .ai-dict-popover-enter-bottom,
          .ai-dict-body-fade {
            animation-duration: 120ms;
            transform: none !important;
          }
        }
      `}</style>

      {/* Floating AI Dictionary Tooltip Popover */}
      {aiDictState.open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={aiDictTooltipRef}
            role="dialog"
            aria-label={`Từ điển AI: ${aiDictState.word}`}
            style={{
              position: "fixed",
              left: `${aiDictState.x}px`,
              top: `${aiDictState.y}px`,
              transform:
                aiDictState.placement === "top"
                  ? "translate(-50%, -100%)"
                  : "translate(-50%, 0)",
              zIndex: 9999,
            }}
            className="w-[340px] sm:w-[376px] max-w-[calc(100vw-24px)] pointer-events-auto"
          >
            <div
              key={`${aiDictState.word}-${aiDictState.placement}`}
              style={{
                transformOrigin:
                  aiDictState.placement === "top"
                    ? "bottom center"
                    : "top center",
                animation: `${
                  aiDictState.placement === "top"
                    ? "aiDictEnterTop"
                    : "aiDictEnterBottom"
                } 180ms cubic-bezier(0.16, 1, 0.3, 1) both`,
                willChange: "transform, opacity",
              }}
              className={`${
                aiDictState.placement === "top"
                  ? "ai-dict-popover-enter-top"
                  : "ai-dict-popover-enter-bottom"
              } rounded-2xl border shadow-2xl bg-white/98 border-indigo-200/90 text-slate-800 shadow-indigo-950/20 backdrop-blur-md overflow-hidden`}
            >
            {/* Header */}
            <div className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-white border-indigo-100">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                      Từ điển AI
                    </span>
                    {aiDictState.data?.partOfSpeechOrType && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md truncate bg-indigo-100/80 text-indigo-700">
                        {aiDictState.data.partOfSpeechOrType}
                      </span>
                    )}
                  </div>
                  <h4
                    className="text-sm font-black truncate text-slate-900"
                    title={aiDictState.data?.term || aiDictState.word}
                  >
                    {aiDictState.data?.term || aiDictState.word}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const term = aiDictState.data?.term || aiDictState.word;
                    stopSpeechPlayback();
                    if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(aiDictState.word)) void speakVi(term);
                    else void speakEnglish(term);
                  }}
                  className="p-1.5 rounded-lg transition-colors cursor-pointer text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                  title="Nghe phát âm thuật ngữ"
                  aria-label="Nghe phát âm thuật ngữ"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAiDictState((prev) => ({ ...prev, open: false }))
                  }
                  className="p-1.5 rounded-lg transition-colors cursor-pointer text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  title="Đóng Từ điển AI (Esc)"
                  aria-label="Đóng Từ điển AI"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-3.5 space-y-2.5 text-xs leading-relaxed">
              {aiDictState.loading ? (
                <div className="py-4 flex flex-col items-center justify-center gap-2 text-center ai-dict-body-fade">
                  <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                  <p className="text-xs font-semibold text-slate-600">
                    AI đang giải nghĩa{" "}
                    <span className="font-bold text-indigo-500">
                      “{aiDictState.word}”
                    </span>{" "}
                    theo ngữ cảnh bài học...
                  </p>
                </div>
              ) : aiDictState.error ? (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 flex items-center justify-between gap-2 ai-dict-body-fade">
                  <span>{aiDictState.error}</span>
                  <button
                    type="button"
                    onClick={() =>
                      lookupAIDictionary(aiDictState.word, aiDictState.contextText)
                    }
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px] shrink-0 hover:bg-rose-700 cursor-pointer"
                  >
                    Thử lại
                  </button>
                </div>
              ) : (
                aiDictState.data && (
                  <div className="space-y-2.5 ai-dict-body-fade">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider mb-0.5 text-slate-500">
                        Định nghĩa nhanh
                      </span>
                      <p className="font-semibold text-slate-800">
                        {aiDictState.data.shortDefinition}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl border bg-indigo-50/70 border-indigo-100 text-slate-700">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 mb-0.5">
                        Giải thích theo ngữ cảnh bài học
                      </span>
                      <p className="text-[11.5px] leading-relaxed">
                        {aiDictState.data.contextExplanation}
                      </p>
                    </div>

                    {aiDictState.data.exampleOrFormula && (
                      <div className="px-2.5 py-2 rounded-lg border text-[11px] bg-amber-50/70 border-amber-200/80 text-amber-900">
                        <span className="font-extrabold">Ví dụ / Ghi nhớ: </span>
                        <span>{aiDictState.data.exampleOrFormula}</span>
                      </div>
                    )}

                    {/* Quick actions */}
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!aiDictState.data) return;
                          const formattedNote = `[Từ điển AI] ${aiDictState.data.term}: ${aiDictState.data.shortDefinition} — Ngữ cảnh: ${aiDictState.data.contextExplanation}`;
                          copyTextToClipboard(
                            formattedNote,
                            "ai-dict-note",
                            true
                          );
                          setAiDictState((prev) => ({
                            ...prev,
                            savedToNote: true,
                          }));
                        }}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          aiDictState.savedToNote
                            ? "bg-emerald-600 text-white"
                            : "bg-indigo-600 text-white hover:bg-indigo-700"
                        }`}
                      >
                        {aiDictState.savedToNote ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Đã lưu vào Ghi chú
                          </>
                        ) : (
                          <>
                            <PenTool className="w-3.5 h-3.5" />
                            Lưu vào Ghi chú
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!aiDictState.data) return;
                          const copyStr = `${aiDictState.data.term}: ${aiDictState.data.shortDefinition} (${aiDictState.data.contextExplanation})`;
                          copyTextToClipboard(
                            copyStr,
                            "ai-dict-copy",
                            false
                          );
                          setAiDictState((prev) => ({
                            ...prev,
                            copiedDef: true,
                          }));
                        }}
                        className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          aiDictState.copiedDef
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {aiDictState.copiedDef ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            Đã chép
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Sao chép
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
