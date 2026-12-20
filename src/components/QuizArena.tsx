import React, { useState, useMemo, useEffect, useRef } from "react";
import { MathText } from "./MathText";
import { prefetchVi, speakVi, stopSpeaking } from "../features/tools/conversation/speakVi";
import { speak as speakEnglish, stopAll as stopEnglish } from "../features/dictionary/pronunciation";
import { GraduationCap, Volume2, CheckCircle2, XCircle, ArrowRight, Trophy, RotateCcw, BookOpen, ArrowLeft, Flame, Award, Zap, Target, AlertTriangle, Lightbulb, Compass, ArrowUpRight, Clock, Key } from "lucide-react";
import { Question, QuizSession, Lesson, WeakTopicRecommendation } from "../types";
import { loadQuizHistory, identifyWeakTopics } from "../lib/quizAnalytics";
import { signalFeedback } from "../lib/support/feedback";
import { getTrialCode, logTrial, rateLastTrial } from "../lib/support/trialLog";
import { supportSeconds, useSupportProfile } from "../lib/support/profile";
import { SUBJECT_DEFINITIONS, renderSubjectBadgeIcon } from "./LessonLibraryFilterBar";
import { burstConfetti, effectsAllowed } from "../lib/effects";

import {
  hasEnglishSegment,
  prepareSpeechText,
  speakBilingual,
  stopBilingualSpeech,
} from "../lib/voice/bilingualTts";

// Stable ref (module level) so the pop runs once per mount (key={combo}), not on every timer re-render.
const popIn = (el: HTMLElement | null) => {
  if (el && effectsAllowed()) el.animate([{ transform: "scale(0.7)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 400, easing: "ease-out" });
};

/** What "Nghe câu hỏi" reads: the question, then each choice; math LaTeX and IPA converted cleanly for speech. */
const listenText = (q: Question) =>
  prepareSpeechText(
    [q.question, ...q.options.map((o, i) => `${"ABCD"[i] ?? i + 1}. ${o}`)].join(". ")
  );

// English-only vs mixed EN-VI vs pure Vietnamese playback
const isEnglish = (t: string) => /[a-z]{2}/i.test(t) && /^[ -~’‘“”]+$/.test(t);
const speakQuestion = (t: string) => {
  const normalized = prepareSpeechText(t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"'));
  if (!normalized) return;
  if (isEnglish(normalized)) {
    void speakEnglish(normalized);
  } else if (hasEnglishSegment(normalized, "vi")) {
    stopSpeaking();
    stopEnglish();
    void speakBilingual(normalized, { defaultLang: "vi" });
  } else {
    void speakVi(normalized);
  }
};
const stopQuestion = () => {
  stopBilingualSpeech();
  stopSpeaking();
  stopEnglish();
};

// Loads the AI voice for the question ahead of time; with "Đọc to tự động" on, reads it at once.
function VoicePrefetch({ text }: { text: string }) {
  const auto = useSupportProfile().readAloud;
  useEffect(() => {
    if (!auto) return;
    speakQuestion(text);
    return stopQuestion;
  }, [text, auto]);
  useEffect(() => (isEnglish(text) || hasEnglishSegment(text, "vi") ? undefined : prefetchVi(text)), [text]);
  return null;
}

// Trial only: one tap "dễ / vừa / khó" after a quiz, the student's own view next to time and score.
function TrialFeel() {
  const [done, setDone] = useState(false);
  if (!getTrialCode()) return null;
  if (done) return <p role="status" className="text-center text-sm font-bold text-[#0e7f62]">Cảm ơn bạn đã cho biết!</p>;
  const options: [1 | 2 | 3, string, string][] = [[1, "🙂", "Dễ"], [2, "😐", "Vừa"], [3, "😣", "Khó"]];
  return (
    <div role="group" aria-labelledby="trial-feel-q" className="rounded-2xl border-2 border-[#b2ebe2] bg-[#f0fdfa] p-4 text-center">
      <p id="trial-feel-q" className="text-sm font-black text-[#134e4a]">Bạn thấy bài vừa rồi thế nào?</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {options.map(([v, icon, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => {
              rateLastTrial(v);
              setDone(true);
            }}
            className="flex min-h-[64px] flex-col items-center justify-center rounded-2xl border-2 border-[#b2ebe2] bg-white text-sm font-bold text-slate-800 hover:border-[#0f766e]"
          >
            <span aria-hidden className="text-2xl">{icon}</span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface QuizArenaProps {
  session: QuizSession | null;
  loading: boolean;
  onSelectAnswer: (index: number) => void;
  onNextQuestion: () => void;
  onFinishQuiz: () => void;
  onRestartQuiz: () => void;
  onBackToDashboard: () => void;
  onTriggerFireworks?: () => void;
  recommendations?: WeakTopicRecommendation[];
  onStartRecommendedQuiz?: (rec: WeakTopicRecommendation) => void;
  onSelectLesson?: (lessonId: string) => void;
  lessons?: Lesson[];
}

export default function QuizArena({
  session,
  loading,
  onSelectAnswer,
  onNextQuestion,
  onFinishQuiz,
  onRestartQuiz,
  onBackToDashboard,
  onTriggerFireworks,
  recommendations,
  onStartRecommendedQuiz,
  onSelectLesson,
  lessons = []
}: QuizArenaProps) {

  // Tự động phân tích các lỗ hổng kiến thức và đề xuất chủ đề yếu nhất từ lịch sử kiểm tra
  const effectiveRecommendations = useMemo(() => {
    if (recommendations && recommendations.length > 0) {
      return recommendations;
    }
    const history = loadQuizHistory();
    return identifyWeakTopics(history, lessons);
  }, [recommendations, lessons]);

  const topWeakTopic = effectiveRecommendations[0];
  const secondaryWeakTopics = effectiveRecommendations.slice(1, 4);

  // Metacognitive Error Reflection state (Top 20 Improvement #2)
  const [expandedQuestionIdx, setExpandedQuestionIdx] = useState<number | null>(null);
  const [reflectedReasons, setReflectedReasons] = useState<Record<number, string>>({});

  // Chế độ làm lại các câu trả lời sai (Review Missed Questions)
  const [retrySession, setRetrySession] = useState<QuizSession | null>(null);
  const [retryRound, setRetryRound] = useState<number>(0);

  // Khi đề gốc từ bên ngoài thay đổi, đặt lại phiên làm lại câu sai
  const startedAtRef = useRef(Date.now());
  const [combo, setCombo] = useState(0); // correct answers in a row
  useEffect(() => {
    setRetrySession(null);
    setRetryRound(0);
    setCombo(0);
    startedAtRef.current = Date.now();
  }, [session?.lessonId, session?.topic, session?.questions]);

  const activeSession = retrySession ?? session;
  const isReviewingMissed = retrySession !== null;

  useEffect(() => () => stopQuestion(), []);

  const handleEffectiveSelectAnswer = (index: number) => {
    // "Hỗ trợ học tập": right / wrong also as a frame + ✓ ✗ and vibration (only when turned on)
    const shownQ = activeSession?.questions?.[activeSession.currentQuestionIndex];
    stopQuestion();
    if (shownQ && activeSession.selectedAnswer === null) {
      const right = index === shownQ.correctIndex;
      signalFeedback(right ? "correct" : "wrong", right ? undefined : `Chưa đúng. Đáp án đúng là ${"ABCD"[shownQ.correctIndex] ?? ""}.`);
      setCombo((c) => (right ? c + 1 : 0));
    }
    if (retrySession) {
      setRetrySession((prev) => {
        if (!prev || prev.selectedAnswer !== null) return prev;
        const currentQ = prev.questions[prev.currentQuestionIndex];
        const isCorrect = index === currentQ.correctIndex;
        const updatedAnswers = [...prev.answers];
        updatedAnswers[prev.currentQuestionIndex] = index;
        return {
          ...prev,
          selectedAnswer: index,
          answers: updatedAnswers,
          score: isCorrect ? prev.score + 1 : prev.score,
        };
      });
    } else {
      onSelectAnswer(index);
    }
  };

  const handleEffectiveNextQuestion = () => {
    if (retrySession) {
      setRetrySession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentQuestionIndex: prev.currentQuestionIndex + 1,
          selectedAnswer: null,
        };
      });
    } else {
      onNextQuestion();
    }
  };

  const handleEffectiveFinishQuiz = () => {
    // A perfect retry round already gets the old fireworks below; don't stack confetti on top.
    const retryFireworks = !!retrySession && !!onTriggerFireworks && retrySession.score === retrySession.questions.length;
    if (activeSession && !activeSession.completed && activeSession.questions.length > 0 && activeSession.score / activeSession.questions.length >= 0.8 && !retryFireworks) burstConfetti();
    if (retrySession) {
      setRetrySession((prev) => {
        if (!prev) return prev;
        if (prev.score === prev.questions.length && prev.questions.length > 0 && onTriggerFireworks) {
          onTriggerFireworks();
        }
        return {
          ...prev,
          completed: true,
        };
      });
    } else {
      if (session) {
        logTrial({
          kind: "quiz",
          topic: session.topic || session.lessonTitle || "",
          total: session.questions.length,
          correct: session.score,
          seconds: (Date.now() - startedAtRef.current) / 1000,
        });
      }
      onFinishQuiz();
    }
  };

  const handleStartMissedQuestionsReview = () => {
    if (!activeSession) return;
    const missedQuestions = activeSession.questions.filter(
      (q, idx) => activeSession.answers[idx] !== q.correctIndex
    );
    if (missedQuestions.length === 0) return;

    const baseTopic = (session?.topic || activeSession.topic || "Bài luyện tập").replace(/\s*•\s*Ôn lại.*$/, "");
    const nextRound = retryRound + 1;
    setRetryRound(nextRound);
    setRetrySession({
      lessonId: activeSession.lessonId,
      topic: `${baseTopic} • Ôn lại ${missedQuestions.length} câu sai`,
      questions: missedQuestions,
      currentQuestionIndex: 0,
      selectedAnswer: null,
      answers: new Array(missedQuestions.length).fill(null),
      completed: false,
      score: 0,
    });
    setExpandedQuestionIdx(null);
    setReflectedReasons({});
    setCombo(0);
    const reviewBase = Math.max(180, missedQuestions.length * 120);
    setSecondsLeft(supportSeconds(reviewBase) ?? reviewBase);
    setTimerActive(true);
    setConfirmingEarlySubmit(false);
  };

  // Đồng hồ đếm ngược phòng thi (Countdown Timer: 10 phút = 600 giây)
  // "Hỗ trợ học tập": gấp đôi thời gian hoặc bỏ đồng hồ
  const noClock = useSupportProfile().timeMode === "off";
  // không đồng hồ thì vẫn giữ 600 giây dự phòng, để bật lại đồng hồ giữa bài không bị nộp ngay
  const [secondsLeft, setSecondsLeft] = useState<number>(() => supportSeconds(600) ?? 600);
  const [timerActive, setTimerActive] = useState<boolean>(true);
  const [confirmingEarlySubmit, setConfirmingEarlySubmit] = useState<boolean>(false);

  // Hiệu ứng chuyển tiếp mượt mà cho thanh tiến độ khi chuyển câu hỏi hoặc hoàn thành câu trả lời
  const [isProgressTransitioning, setIsProgressTransitioning] = useState<boolean>(false);

  useEffect(() => {
    if (!activeSession || activeSession.completed) return;
    setIsProgressTransitioning(true);
    const timer = window.setTimeout(() => {
      setIsProgressTransitioning(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [activeSession?.currentQuestionIndex, activeSession?.selectedAnswer, activeSession?.completed]);

  const deadlineRef = useRef<number | null>(null);
  const quizDeadlineStorageKey = activeSession
    ? `smart_study_quiz_deadline_v1:${activeSession.lessonId || "all"}:${activeSession.topic || "default"}:${activeSession.questions.length}`
    : null;

  useEffect(() => {
    if (!activeSession || activeSession.completed) {
      deadlineRef.current = null;
      if (quizDeadlineStorageKey) {
        try {
          sessionStorage.removeItem(quizDeadlineStorageKey);
        } catch {}
      }
      return;
    }
    const baseSec = isReviewingMissed
      ? supportSeconds(Math.max(180, activeSession.questions.length * 120)) ??
        Math.max(180, activeSession.questions.length * 120)
      : supportSeconds(600) ?? 600;
    let restoredDeadline: number | null = null;
    if (quizDeadlineStorageKey && !isReviewingMissed) {
      try {
        const raw = sessionStorage.getItem(quizDeadlineStorageKey);
        const parsed = raw ? Number(raw) : NaN;
        if (Number.isFinite(parsed) && parsed > Date.now()) {
          restoredDeadline = parsed;
        }
      } catch {}
    }
    const nextDeadline = restoredDeadline ?? Date.now() + baseSec * 1000;
    deadlineRef.current = nextDeadline;
    if (quizDeadlineStorageKey && !isReviewingMissed) {
      try {
        sessionStorage.setItem(quizDeadlineStorageKey, String(nextDeadline));
      } catch {}
    }
    setSecondsLeft(Math.max(0, Math.ceil((nextDeadline - Date.now()) / 1000)));
    setTimerActive(true);
    setConfirmingEarlySubmit(false);
  }, [activeSession?.lessonId, activeSession?.topic, activeSession?.completed, activeSession?.questions?.length, isReviewingMissed, quizDeadlineStorageKey]);

  useEffect(() => {
    if (!activeSession || activeSession.completed || !timerActive || noClock) return;
    if (!deadlineRef.current) {
      deadlineRef.current = Date.now() + secondsLeft * 1000;
    }
    const syncRemaining = () => {
      if (!deadlineRef.current) return;
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        deadlineRef.current = null;
        if (quizDeadlineStorageKey) {
          try {
            sessionStorage.removeItem(quizDeadlineStorageKey);
          } catch {}
        }
        handleEffectiveFinishQuiz();
      }
    };
    const interval = setInterval(syncRemaining, 500);
    return () => clearInterval(interval);
  }, [activeSession, timerActive, noClock, quizDeadlineStorageKey]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Hỗ trợ phím tắt A/B/C/D hoặc 1/2/3/4 và Enter để chọn nhanh
  useEffect(() => {
    if (!activeSession || activeSession.completed) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === "n" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const q = activeSession.questions[activeSession.currentQuestionIndex];
        if (q) speakQuestion(listenText(q));
        return;
      }
      if (activeSession.selectedAnswer === null) {
        if (key === "1" || key === "a") handleEffectiveSelectAnswer(0);
        else if (key === "2" || key === "b") handleEffectiveSelectAnswer(1);
        else if (key === "3" || key === "c") handleEffectiveSelectAnswer(2);
        else if (key === "4" || key === "d") handleEffectiveSelectAnswer(3);
      } else {
        if (e.key === "Enter") {
          if (activeSession.currentQuestionIndex < activeSession.questions.length - 1) {
            handleEffectiveNextQuestion();
          } else {
            handleEffectiveFinishQuiz();
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSession]);

  if (loading) {
    return (
      <div data-quiz className="max-w-2xl mx-auto ss-card bg-white p-8 md:p-12 text-center space-y-8 animate-pulse-slow">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
          <div className="absolute inset-2 bg-blue-600 rounded-full flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-white animate-bounce" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h3 className="font-display font-bold text-slate-900 text-lg">Đang tạo bộ câu hỏi luyện đề...</h3>
          <p className="text-slate-600 font-semibold text-sm">
            Hệ thống Smile đang thiết kế bộ 5 câu hỏi trắc nghiệm chuẩn mực theo chuyên đề bạn cần củng cố...
          </p>
        </div>

        <div className="w-full max-w-xs bg-slate-100 h-2 rounded-full mx-auto overflow-hidden">
          <div className="bg-blue-600 h-full animate-pulse" style={{ width: "75%" }} />
        </div>
      </div>
    );
  }

  // 1. MÀN HÌNH CHỜ / TRANG CHỦ LUYỆN ĐỀ KÈM TÍNH NĂNG GỢI Ý ÔN LUYỆN TRỌNG TÂM
  if (!session) {
    return (
      <div data-quiz className="space-y-6 animate-fade-in">
        {/* Page title (template "luyen-de") */}
        <div className="ss-page-head">
          <div>
            <h1 className="ss-page-title">Luyện đề</h1>
          </div>
        </div>

        {/* weak topic (2/3) + general quiz card (1/3) side by side on wide screens */}
        <div className="grid gap-5 lg:grid-cols-3 items-start">

        {/* no attempts yet: say so instead of recommending from made-up data */}
        {!topWeakTopic && (
          <div className="ss-card bg-white p-6 md:p-8 space-y-2 lg:col-span-2">
            <h3 className="font-display font-black text-lg text-[#134e4a]">Chưa có lượt làm bài nào</h3>
            <p className="text-base text-slate-600 leading-relaxed">Làm một đề bất kỳ (ví dụ đề tổng hợp bên cạnh). Sau đó Smile sẽ chỉ ra chủ đề em còn sai nhiều để ôn tiếp.</p>
          </div>
        )}

        {/* KHỐI GỢI Ý ĐẶC BIỆT: AI RECOMMENDED NEXT QUIZ DỰA TRÊN CHỦ ĐỀ YẾU NHẤT */}
        {topWeakTopic && (
          <div className="ss-card bg-white p-6 md:p-8 space-y-5 lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-200/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#0f766e] text-white flex items-center justify-center shadow-xs shrink-0">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500">Nên ôn tiếp</span>
                  <h3 className="font-display font-black text-lg md:text-xl text-sky-950">{topWeakTopic.topic}</h3>
                </div>
              </div>

              <span className="self-start sm:self-auto px-3 py-1 rounded-xl bg-sky-100 text-sky-900 font-extrabold text-xs border border-sky-300/80">
                {topWeakTopic.subjectName}
              </span>
            </div>

            {/* Last result: numbers only; the comment sits in its own fold below */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
              {topWeakTopic.untested ? (
                <p className="text-base text-slate-700">Em chưa làm bài kiểm tra nào cho bài này. Làm 5 câu để biết mình nắm bài tới đâu.</p>
              ) : (<>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div>
                  <p className="text-xs font-bold text-slate-500">Câu đúng</p>
                  <p className="font-display text-2xl font-black text-slate-900">
                    {topWeakTopic.correctCount}/{topWeakTopic.totalTested}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500">Tỉ lệ đúng</p>
                  <p className={`font-display text-2xl font-black ${topWeakTopic.accuracy < 50 ? "text-rose-700" : "text-[#0f766e]"}`}>
                    {topWeakTopic.accuracy}%
                  </p>
                </div>
              </div>
              <div>
                <div className="ss-progress-track w-full bg-slate-100 h-2 border border-slate-200">
                  <div
                    className={`ss-progress-fill ${
                      topWeakTopic.accuracy < 50 ? "bg-rose-500" : "bg-[#0f766e]"
                    }`}
                    style={{ transform: `scaleX(${Math.max(0.08, Math.min(1, topWeakTopic.accuracy / 100))})` }}
                  />
                </div>
              </div>
              </>)}
              {topWeakTopic.reason && !topWeakTopic.untested && (
                <details className="text-sm">
                  <summary className="cursor-pointer font-bold text-[#0f766e]">Nhận xét</summary>
                  <p className="mt-1.5 leading-relaxed text-slate-600">{topWeakTopic.reason}</p>
                </details>
              )}
            </div>

            {/* Action buttons for recommended weak topic */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (onStartRecommendedQuiz) {
                    onStartRecommendedQuiz(topWeakTopic);
                  } else {
                    onRestartQuiz();
                  }
                }}
                className="btn-base ss-btn-primary flex-1 min-h-12 py-3 px-4 sm:px-5 font-extrabold rounded-[14px] cursor-pointer"
              >
                <Zap className="w-4 h-4 text-teal-200" aria-hidden="true" />
                <span>Làm 5 câu củng cố</span>
                <ArrowRight className="w-4 h-4 ss-icon-next" aria-hidden="true" />
              </button>

              {topWeakTopic.lessonId && onSelectLesson && (
                <button
                  type="button"
                  onClick={() => onSelectLesson(topWeakTopic.lessonId!)}
                  className="btn-base ss-btn-secondary min-h-12 py-3 px-4 sm:px-5 font-extrabold rounded-[14px] cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#0f766e]" aria-hidden="true" />
                  <span>Đọc lại bài</span>
                </button>
              )}
            </div>

            {/* Secondary weak topics chips */}
            {secondaryWeakTopics.length > 0 && (
              <div className="pt-3 border-t border-sky-200/60 space-y-2">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                  Chuyên đề khác cần ôn
                </span>
                <div className="flex flex-wrap gap-2">
                  {secondaryWeakTopics.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (onStartRecommendedQuiz) {
                          onStartRecommendedQuiz(item);
                        } else {
                          onRestartQuiz();
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 flex items-center gap-2 transition-all cursor-pointer shadow-2xs group"
                    >
                      <span className="shrink-0 text-xs font-extrabold">{(() => {
                        const sub = SUBJECT_DEFINITIONS.find(s => s.id === item.subjectId);
                        return sub ? renderSubjectBadgeIcon(sub) : "📚";
                      })()}</span>
                      <span className="min-w-0 text-left group-hover:text-blue-600">{item.topic}</span>
                      <span className="shrink-0 whitespace-nowrap text-[11px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-extrabold">
                        {item.untested ? "Chưa làm" : `${item.accuracy}% đúng`}
                      </span>
                      <ArrowUpRight className="w-3 h-3 shrink-0 text-blue-500 opacity-60 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* General options buttons */}
        <div className={`ss-card ss-card-elevate bg-white p-5 md:p-6 flex flex-col gap-3 ${topWeakTopic ? "" : "lg:col-span-3 sm:flex-row sm:flex-wrap sm:items-center"}`}>
          <div className={topWeakTopic ? "" : "sm:flex-1 sm:min-w-[220px]"}>
            <h2 className="font-display font-extrabold text-lg text-slate-900">Đề tổng hợp</h2>
            <p className="mt-1 text-sm text-slate-600">Một đề ngẫu nhiên trộn nhiều môn để kiểm tra nhanh.</p>
          </div>
          <button
            type="button"
            onClick={onRestartQuiz}
            className="btn-base ss-btn-primary min-h-12 px-4 sm:px-5 py-3 font-extrabold rounded-[14px] cursor-pointer"
          >
            <Compass className="w-4 h-4 ss-icon-spin" aria-hidden="true" />
            <span>Luyện đề ngẫu nhiên</span>
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="btn-base ss-btn-secondary min-h-12 px-4 sm:px-5 py-3 font-extrabold rounded-[14px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 ss-icon-back" aria-hidden="true" />
            <span>Quay lại Tổng quan</span>
          </button>
        </div>
        </div>
      </div>
    );
  }

  if (!activeSession) return null;
  const { questions, currentQuestionIndex, selectedAnswer, answers, completed, score } = activeSession;

  // 2. MÀN HÌNH KẾT QUẢ KHI HOÀN THÀNH BÀI THI (RESULTS VIEW)
  if (completed) {
    const totalXP = score * 20;
    
    let commentTitle = "Cố lên bạn nhé!";
    let commentText = "Luyện tập nhiều hơn sẽ giúp bạn nhớ bài cực dai. Đừng nản lòng nha!";
    let bgGradient = "from-sky-100/80 to-blue-100/80 text-[#0c4a6e] border border-sky-200/80";
    let emoji = "💡";
 
    const isPerfect = score === questions.length && questions.length > 0;

    if (isPerfect) {
      commentTitle = isReviewingMissed ? "Đã sửa hết lỗi sai!" : "Đẳng cấp Thần Đồng!";
      commentText = isReviewingMissed
        ? `Tuyệt vời! Bạn đã trả lời đúng toàn bộ ${score}/${questions.length} câu từng làm sai trước đó!`
        : `Bạn trả lời đúng tuyệt đối ${score}/${questions.length} câu! Xứng danh là chiến thần tri thức thế hệ mới!`;
      bgGradient = "from-amber-400 via-orange-400 to-yellow-300 text-white shadow-lg shadow-amber-400/20";
      emoji = "🏆";
    } else if (score >= Math.ceil(questions.length * 0.6)) {
      commentTitle = "Cực kỳ xuất sắc!";
      commentText = "Kiến thức của bạn rất vững vàng. Tiếp tục giữ vững phong độ siêu phàm này nhé!";
      bgGradient = "from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20";
      emoji = "🔥";
    }

    // Identify incorrect questions from this session
    const missedQuestions = questions.filter((q, idx) => answers[idx] !== q.correctIndex);
    const wrongCount = missedQuestions.length;

    const pct = questions.length ? Math.round((score / questions.length) * 100) : 0;
    return (
      <div data-quiz className="space-y-5">
      <header className="ss-page-head">
        <div>
            <h1 className="ss-page-title">{isReviewingMissed ? `Kết quả ôn câu sai · Lượt ${retryRound}` : "Kết quả bài làm"}</h1>
          <p className="ss-page-sub break-words">
            {activeSession.topic ? `${activeSession.topic} · ` : ""}{score}/{questions.length} câu đúng
          </p>
        </div>
      </header>
      {isReviewingMissed && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200/90 text-xs">
            <span className="font-extrabold text-amber-900 flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
              <span>Kết quả Lượt Ôn Lại Câu Sai #{retryRound}</span>
            </span>
            <button
              type="button"
              onClick={() => setRetrySession(null)}
              className="font-bold text-sky-700 hover:text-sky-900 underline cursor-pointer text-[11px]"
            >
              Xem kết quả toàn bộ đề gốc
            </button>
          </div>
        )}


      {/* Desktop: score + actions on the left (stays in view), review list on the right. Phone: stacked. */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-5 items-start">
      <div className="ss-card bg-white p-5 sm:p-6 space-y-5 animate-scale-up lg:sticky lg:top-2">
        {/* Colorful result card: big score */}
        <div className={`rounded-3xl bg-gradient-to-r ${bgGradient} p-6 text-center space-y-3 shadow-sm relative overflow-hidden`}>
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-20 h-20 bg-sky-300/20 rounded-full blur-xl" />
          <span className="ss-badge-pop text-5xl inline-block" aria-hidden>{emoji}</span>
          {/* div, not p: phone CSS pins every <p> in main to 15px */}
          {/* score ring: arc = % right, draws in (ss-score-arc); the "2/5" stays in the middle */}
          <div className="relative w-[156px] h-[156px] mx-auto">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="10" />
              <circle
                className="ss-score-arc"
                cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="10"
                strokeLinecap={pct > 0 ? "round" : "butt"}
                pathLength={100} strokeDasharray="100" strokeDashoffset={100 - pct}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-display font-black text-5xl leading-none tabular-nums">
                {score}<span className="text-2xl opacity-80">/{questions.length}</span>
              </div>
              <div className="mt-1 text-sm font-extrabold tabular-nums">{pct}%</div>
            </div>
          </div>
          <div className="space-y-1">
            <h2 className="font-display font-extrabold text-2xl">{commentTitle}</h2>
            <p className="text-sm opacity-90 max-w-sm mx-auto">{commentText}</p>
          </div>
        </div>

        {!isReviewingMissed && <TrialFeel />}

        {/* Perfect Score Celebration Banner */}
        {isPerfect && (
          <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col items-center justify-between gap-3 text-center shadow-xs">
            <div className="flex items-center gap-3">
              <span className="text-3xl animate-pulse">🎆</span>
              <div>
                <p className="font-black text-amber-950 text-sm">Điểm tuyệt đối 100%!</p>
                <p className="text-xs text-amber-800">Thưởng lớn: Bắn pháo hoa vinh danh rực rỡ và +30 Xu Trí Tuệ</p>
              </div>
            </div>
            {onTriggerFireworks && (
              <button
                type="button"
                onClick={onTriggerFireworks}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer shrink-0 hover:scale-105 active:scale-95 flex items-center gap-1.5"
              >
                <span>Bắn lại pháo hoa</span>
              </button>
            )}
          </div>
        )}

        {/* Actions: one "làm lại câu sai" (was repeated three times) */}
        <div className="space-y-2.5 pt-1">
          {wrongCount > 0 && (
            <button
              type="button"
              onClick={handleStartMissedQuestionsReview}
              aria-label={`Làm lại ${wrongCount} câu sai`}
              className="btn-base ss-press ss-spot ss-btn-grad w-full min-h-12 px-4 sm:px-5 rounded-[14px] font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Làm lại {wrongCount} câu sai</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRestartQuiz}
            className="btn-base ss-btn-primary w-full min-h-12 px-4 sm:px-5 rounded-[14px] font-extrabold cursor-pointer"
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>{wrongCount > 0 ? "Tạo đề củng cố mới" : "Thử sức đề khác"}</span>
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="btn-base ss-btn-secondary w-full min-h-12 px-4 sm:px-5 rounded-[14px] font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 ss-icon-back" aria-hidden="true" />
            <span>Quay lại Tổng quan</span>
          </button>
        </div>
      </div>

      <div className="ss-card bg-white p-5 sm:p-6 space-y-5 min-w-0">
        {/* Stats (moved here from the score card so both columns end closer together) */}
        <dl className="grid grid-cols-3 gap-2.5 text-center">
          {([
            ["Tỉ lệ đúng", `${pct}%`],
            ["Câu sai", String(wrongCount)],
            ["Phần thưởng", `+${totalXP} XP`],
          ] as const).map(([label, value]) => (
            <div key={label} className="rounded-2xl border-2 border-[#ccfbf1] bg-[#f0fdfa] px-2 py-3">
              <dt className="text-xs font-bold leading-tight text-slate-600">{label}</dt>
              <dd className="mt-1 font-display text-lg font-black text-slate-900 tabular-nums whitespace-nowrap">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Recap review section with Metacognitive Error Reflection Loop */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="font-display font-extrabold text-slate-900 text-lg flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" aria-hidden />
              <span>Xem lại bài làm</span>
            </h2>
            <span className="text-xs font-semibold text-slate-600">
              Chạm vào câu sai để tìm nguyên nhân
            </span>
          </div>

          {/* one dot per question (green right, red wrong); a dot jumps to its row */}
          <div role="group" className="flex flex-wrap gap-1.5" aria-label="Đi tới câu">
            {questions.map((q, idx) => {
              const ok = answers[idx] === q.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => document.getElementById(`quiz-review-${idx}`)?.scrollIntoView({ block: "center" })}
                  aria-label={`Câu ${idx + 1}: ${ok ? "đúng" : "sai"}`}
                  className={`w-8 h-8 rounded-full grid place-items-center text-xs font-black text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FBBF24] ${ok ? "bg-[#15803D]" : "bg-[#b91c1c]"}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {questions.map((q, idx) => {
              const studentAnswer = answers[idx];
              const isCorrect = studentAnswer === q.correctIndex;
              const isExpanded = expandedQuestionIdx === idx;
              const recordedReason = reflectedReasons[idx];

              return (
                <div 
                  key={idx} 
                  id={`quiz-review-${idx}`}
                  className={`border rounded-2xl overflow-hidden transition-all duration-200 scroll-mt-4 ${
                    isCorrect 
                      ? "border-emerald-200/80 bg-emerald-50/40" 
                      : isExpanded 
                      ? "border-sky-400 bg-white shadow-xs" 
                      : "border-rose-200/80 bg-rose-50/30 hover:border-rose-300"
                  }`}
                >
                  <div 
                    onClick={() => setExpandedQuestionIdx(isExpanded ? null : idx)}
                    className="flex items-center justify-between gap-2 min-h-[48px] p-3.5 cursor-pointer text-sm font-semibold"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden mr-2 min-w-0">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                      )}
                      <span className="text-slate-800 truncate font-medium">
                        Câu {idx + 1}: <MathText content={q.question} className="inline!" />
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {recordedReason && (
                        <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded">
                          ✓ Đã phản tư (+10 XP)
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded font-bold text-[10px] uppercase ${
                        isCorrect ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                      }`}>
                        {isCorrect ? "Đúng" : "Xem lỗi sai ▼"}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Metacognitive Calibration Drawer */}
                  {isExpanded && (
                    <div className="p-4 pt-1 border-t border-slate-100 bg-slate-50/70 space-y-3 text-xs animate-fade-in">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Nội dung câu hỏi:
                        </span>
                        <div className="text-slate-900 font-semibold">
                          <MathText content={q.question} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-white border border-rose-200 space-y-1">
                          <span className="text-[10px] font-bold text-rose-600 uppercase block">
                            Lựa chọn của bạn:
                          </span>
                          <span className="font-medium text-slate-800">
                            {studentAnswer !== null && studentAnswer !== undefined && q.options[studentAnswer] ? (
                              <MathText content={q.options[studentAnswer]} />
                            ) : "Chưa chọn"}
                          </span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-white border border-emerald-200 space-y-1">
                          <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                            Đáp án chuẩn xác:
                          </span>
                          <span className="font-medium text-slate-800">
                            <MathText content={q.options[q.correctIndex]} />
                          </span>
                        </div>
                      </div>

                      {q.explanation && (
                        <div className="p-2.5 rounded-xl bg-sky-50/80 border border-sky-200/70 space-y-1">
                          <span className="text-[10px] font-bold text-sky-800 uppercase block">
                            Lời giải thích:
                          </span>
                          <div className="text-slate-700 leading-relaxed text-[11px]">
                            <MathText content={q.explanation} />
                          </div>
                        </div>
                      )}

                      {!isCorrect && (
                        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2">
                          <span className="text-[11px] font-bold text-amber-900 block flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-amber-600" />
                            <span>Phân tích nguyên nhân: Vì sao bạn chưa làm đúng câu này?</span>
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                            {[
                              { id: "formula", label: "Nhầm công thức", desc: "Cần ôn lại lý thuyết" },
                              { id: "trap", label: "Bị bẫy câu hỏi", desc: "Đọc lướt sót điều kiện" },
                              { id: "rush", label: "Tính toán vội", desc: "Sơ suất khi bấm máy/nhẩm" },
                            ].map((reason) => (
                              <button
                                key={reason.id}
                                type="button"
                                onClick={() => {
                                  setReflectedReasons(prev => ({ ...prev, [idx]: reason.label }));
                                }}
                                className={`p-2 rounded-lg text-left border transition-all cursor-pointer ${
                                  recordedReason === reason.label
                                    ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                                    : "bg-white hover:bg-amber-100/70 border-amber-200 text-slate-800"
                                }`}
                              >
                                <span className="font-bold text-[11px] block">{reason.label}</span>
                                <span className={`text-[9px] block ${recordedReason === reason.label ? "text-amber-100" : "text-slate-400"}`}>
                                  {reason.desc}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Growth Mindset Reflection Bonus Celebration */}
          {Object.keys(reflectedReasons).length > 0 && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-200 flex items-center justify-between text-xs animate-fade-in">
              <span className="text-emerald-800 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Xuất sắc! Bạn đã chủ động phản tư {Object.keys(reflectedReasons).length} lỗi sai</span>
              </span>
              <span className="font-mono font-black text-emerald-700 tabular-nums">
                +{Object.keys(reflectedReasons).length * 10} XP Phản Tư
              </span>
            </div>
          )}
        </div>

        {/* Next step: the weakest old topic, once this quiz has no mistakes */}
        {wrongCount === 0 && topWeakTopic && (
        <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-3">
          <div className="flex items-center gap-2">
            <Target className="w-4.5 h-4.5 text-[#0f766e]" aria-hidden />
            <h3 className="font-display font-black text-sm text-slate-900">Gợi ý đề tiếp theo</h3>
          </div>
            <div className="space-y-2">
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                Xuất sắc! Bạn đã hoàn toàn làm chủ đề thi này. Bước tiếp theo, hãy chinh phục chuyên đề yếu nhất trước đây: <strong className="text-sky-950">{topWeakTopic.topic} ({topWeakTopic.subjectName})</strong>!
              </p>
              <button
                type="button"
                onClick={() => {
                  if (onStartRecommendedQuiz) {
                    onStartRecommendedQuiz(topWeakTopic);
                  } else {
                    onRestartQuiz();
                  }
                }}
                className="btn-base ss-btn-primary w-full min-h-11 py-2.5 px-4 font-extrabold rounded-xl cursor-pointer"
              >
                <Target className="w-4 h-4" aria-hidden="true" />
                <span>Luyện chuyên đề này</span>
                <ArrowRight className="w-4 h-4 ss-icon-next" aria-hidden="true" />
              </button>
            </div>
        </div>
        )}
      </div>
      </div>
      </div>
    );
  }

  // 3. MÀN HÌNH ĐANG LÀM BÀI TRẮC NGHIỆM (ACTIVE QUIZ VIEW)
  const currentQuestion: Question = questions[currentQuestionIndex];
  if (!currentQuestion) return <div className="p-8 text-center text-red-500 font-bold">Lỗi tải câu hỏi. Vui lòng thử lại.</div>;
  const answered = selectedAnswer !== null;

  const totalQuestionsCount = Math.max(1, questions.length);
  const completedSteps = currentQuestionIndex + (answered ? 1 : 0);
  const activeStepProgress = Math.min(
    100,
    Math.round(((currentQuestionIndex + (answered ? 1 : 0.5)) / totalQuestionsCount) * 100)
  );
  const completionPercentLabel = Math.min(
    100,
    Math.round(((currentQuestionIndex + (answered ? 1 : 0)) / totalQuestionsCount) * 100)
  );

  return (
    <div data-quiz className="space-y-5 animate-fade-in">
      {isReviewingMissed && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-amber-100/90 border border-amber-300 text-amber-950 text-xs">
          <span className="font-extrabold flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
            <span>Ôn câu sai: làm lại {questions.length} câu trả lời sai (lượt {retryRound})</span>
          </span>
          <button
            type="button"
            onClick={() => setRetrySession(null)}
            className="text-[11px] font-bold text-amber-900 hover:text-rose-700 underline cursor-pointer"
          >
            Thoát về kết quả
          </button>
        </div>
      )}

      {/* Page title: shared header (kicker + two-tone title) like the other tabs */}
      <header className="ss-page-head">
        <div>
          <h1 className="ss-page-title">{isReviewingMissed ? "Ôn câu sai" : "Đang làm bài"}</h1>
          <p className="ss-page-sub break-words">
            {activeSession.topic ? `${activeSession.topic} · ` : ""}{questions.length} câu
          </p>
        </div>
      </header>

      {/* question in the main column, progress/time panel on the right (stays in view on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        {/* Question card */}
        <div className="ss-card bg-white p-5 sm:p-7 space-y-5 min-w-0">
          {/* one segment per question: done teal, current yellow, upcoming light (the squares on the right carry right/wrong) */}
          <div aria-hidden className="flex gap-1">
            {questions.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  idx < currentQuestionIndex || (idx === currentQuestionIndex && answered)
                    ? "bg-[#0d9488]"
                    : idx === currentQuestionIndex
                      ? "bg-[#fbbf24]"
                      : "bg-[#ccfbf1]"
                }`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-display font-bold text-slate-600 flex items-center gap-2.5">
              <span aria-hidden className="ss-q-num font-display text-4xl font-black leading-none tabular-nums">{String(currentQuestionIndex + 1).padStart(2, "0")}</span>
              <span>Câu số <span className="font-mono text-base font-black text-[#0f766e]">{currentQuestionIndex + 1}</span> / {questions.length}</span>
            </span>
            {/* aria-hidden: signalFeedback already announces right / wrong */}
            {combo >= 2 && (
              <span
                key={combo}
                aria-hidden
                ref={popIn}
                className="px-2.5 py-1 rounded-lg bg-[#fbbf24] text-[#713f12] font-display font-black text-xs tabular-nums"
              >
                COMBO ×{combo}
              </span>
            )}
            {/* Real-time countdown timer */}
            {noClock ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-xs border bg-sky-100/90 text-sky-950 border-sky-300/80">
                <Clock className="w-3.5 h-3.5 text-sky-600" />
                <span>Không giới hạn giờ</span>
              </div>
            ) : (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono font-black text-xs border ${
              secondsLeft <= 60
                ? "bg-rose-100 text-rose-700 border-rose-300 animate-pulse"
                : "bg-sky-100/90 text-sky-950 border-sky-300/80"
            }`}>
              <Clock className={`w-3.5 h-3.5 ${secondsLeft <= 60 ? "text-rose-600" : "text-sky-600"}`} />
              <span>{formatTimer(secondsLeft)}</span>
              {secondsLeft <= 60 && <span className="text-[10px] uppercase font-bold text-rose-600">Sắp hết giờ</span>}
            </div>
            )}
          </div>

          <div>
            <h2 key={currentQuestionIndex} className="ss-gin font-display font-bold text-slate-900 text-lg md:text-[22px] leading-relaxed">
              <MathText content={currentQuestion.question} />
            </h2>
            {/* read-aloud for low vision / dyslexia: question then each choice */}
            <VoicePrefetch text={listenText(currentQuestion)} />
            <button
              type="button"
              onClick={() => speakQuestion(listenText(currentQuestion))}
              className="ss-press mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-sky-200 bg-white px-4 text-sm font-bold text-sky-800 hover:bg-sky-50"
            >
              <Volume2 className="h-4 w-4" aria-hidden /> Nghe câu hỏi
            </button>
          </div>

          {/* Option Buttons: big, letter in a rounded square; no hover motion (test inputs) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrectAnswer = idx === currentQuestion.correctIndex;

              let btnClass = "bg-white text-slate-800";
              let tileClass = "bg-[#f0fdfa] text-[#0f766e]";
              let icon = null;

              if (answered) {
                if (isCorrectAnswer) {
                  btnClass = "ss-da-dung text-[#14532d]";
                  tileClass = "bg-[#15803D] text-white";
                  icon = <CheckCircle2 className="ss-check-pop w-5 h-5 text-[#15803D] shrink-0" />;
                } else if (isSelected) {
                  btnClass = "ss-da-sai text-[#7f1d1d]";
                  tileClass = "bg-[#b91c1c] text-white";
                  icon = <XCircle className="w-5 h-5 text-[#b91c1c] shrink-0" />;
                } else {
                  btnClass = "ss-da-mo cursor-not-allowed";
                }
              } else if (isSelected) {
                btnClass = "ss-da-chon text-blue-950";
              }

              return (
                <button
                  key={idx}
                  disabled={answered}
                  onClick={() => handleEffectiveSelectAnswer(idx)}
                  className={`ss-da ss-press w-full min-h-[64px] text-left p-3.5 sm:p-4 rounded-2xl font-semibold text-sm md:text-base flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24] ${btnClass}`}
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <span className={`w-[38px] h-[38px] rounded-xl font-extrabold text-base flex items-center justify-center shrink-0 ${tileClass}`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="min-w-0 break-words">
                      <MathText content={option} />
                    </span>
                  </span>
                  {icon}
                </button>
              );
            })}
          </div>

          {/* Sliding Explanation Panel */}
          {answered && (
            <div className="p-4 bg-blue-50/80 border border-blue-200/80 rounded-2xl animate-fade-in space-y-2">
              <div className="flex items-center gap-2 text-blue-800 font-bold text-xs">
                <Award className="w-4 h-4 text-blue-600" />
                <span>Mẹo và lời giải chi tiết</span>
              </div>
              <div className="text-sm text-slate-700 font-medium leading-relaxed">
                <MathText content={currentQuestion.explanation} />
              </div>
            </div>
          )}

          {/* Advance Control */}
          {answered && (
            <div className="pt-4 border-t border-slate-200 flex justify-end">
              {currentQuestionIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleEffectiveNextQuestion}
                  className="btn-base ss-btn-primary min-h-12 px-5 rounded-[14px] font-bold cursor-pointer"
                >
                  <span>Câu hỏi tiếp theo</span>
                  <ArrowRight className="w-4 h-4 ss-icon-next" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEffectiveFinishQuiz}
                  className="btn-base ss-btn-primary min-h-12 px-5 rounded-[14px] font-bold cursor-pointer"
                  style={{ backgroundColor: "#15803D", borderColor: "#166534" }}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Hoàn thành bài làm</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Progress panel: right on desktop, below on phone (template .so-cau) */}
        <aside className="ss-card bg-white p-5 space-y-4 lg:sticky lg:top-2" aria-label="Tiến độ bài làm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-extrabold text-lg text-slate-900">Tiến độ</h2>
            <span className="font-bold text-[#0f766e] tabular-nums">{completedSteps}/{questions.length}</span>
          </div>

          {/* Smooth GPU scaleX Spring Progress Bar (Motion #9) */}
          <div
            role="progressbar"
            aria-label="Tiến độ hoàn thành bài luyện tập"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={activeStepProgress}
            className="ss-progress-track w-full h-3 bg-teal-50 border border-teal-200/90 shadow-inner"
          >
            <div
              className={`ss-progress-fill ${
                completionPercentLabel === 100
                  ? "bg-emerald-600"
                  : "bg-[#0f766e]"
              } ${isProgressTransitioning ? "brightness-105" : ""}`}
              style={{ transform: `scaleX(${Math.max(0.08, Math.min(1, activeStepProgress / 100))})` }}
            />
          </div>

          {/* Question squares: green right, red wrong, yellow current (was the segmented timeline) */}
          <div className="grid grid-cols-5 gap-2">
            {questions.map((_, idx) => {
              let colorClass = "bg-white border-[#b2ebe2] text-[#0f766e]";
              let state = "chưa làm";
              if (idx === currentQuestionIndex && !answered) {
                colorClass = "bg-[#FBBF24] border-[#FBBF24] text-[#1F2937]";
                state = "đang làm";
              } else if (idx <= currentQuestionIndex) {
                const right = answers[idx] === questions[idx].correctIndex;
                colorClass = right ? "bg-[#15803D] border-[#15803D] text-white" : "bg-[#b91c1c] border-[#b91c1c] text-white";
                state = right ? "đúng" : "sai";
              }
              return (
                <span
                  key={idx}
                  title={`Câu ${idx + 1}: ${state}`}
                  className={`aspect-square rounded-[10px] border-[1.5px] grid place-items-center font-bold text-sm transition-colors duration-500 ${colorClass}`}
                >
                  {idx + 1}
                </span>
              );
            })}
          </div>

          {/* Early submit button (inline confirmation - works in sandboxed iframes without window.confirm) */}
          {confirmingEarlySubmit ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmingEarlySubmit(false);
                  handleEffectiveFinishQuiz();
                }}
                className="ss-press min-h-11 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm cursor-pointer"
              >
                Xác nhận nộp
              </button>
              <button
                type="button"
                onClick={() => setConfirmingEarlySubmit(false)}
                className="ss-press min-h-11 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm border border-slate-200 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingEarlySubmit(true)}
              className="ss-press ss-btn-line ss-btn-line-strong w-full min-h-11 px-3 rounded-xl font-extrabold text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              Nộp bài sớm
            </button>
          )}

          <p className="hidden sm:flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500 bg-slate-100 px-2.5 py-2 rounded-lg">
            <Key className="w-3 h-3 mt-0.5 shrink-0" />
            <span>Phím tắt: 1–4 hoặc A–D để chọn, N để nghe câu hỏi, Enter để sang câu tiếp</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
