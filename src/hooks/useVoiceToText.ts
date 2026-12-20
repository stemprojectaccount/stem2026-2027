import { useState, useRef, useCallback, useEffect } from "react";
import { stopAllAudio, unlockAudioOnUserGesture } from "../lib/voice/audioCoordinator";

interface UseVoiceToTextOptions {
  lang?: string;
  onTranscript: (text: string) => void;
  /** Maximum inactivity window before auto-releasing mic so UI never stays stuck on "Đang nghe..." */
  inactivityTimeoutMs?: number;
}

export interface UseVoiceToTextReturn {
  isListening: boolean;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  clearError: () => void;
}

export function useVoiceToText({
  lang = "vi-VN",
  onTranscript,
  inactivityTimeoutMs = 30_000,
}: UseVoiceToTextOptions): UseVoiceToTextReturn {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const sessionIdRef = useRef<number>(0);
  const watchdogRef = useRef<number | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const isSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    sessionIdRef.current += 1;
    clearWatchdog();
    const active = recognitionRef.current;
    recognitionRef.current = null;
    if (active) {
      try {
        active.onstart = null;
        active.onresult = null;
        active.onerror = null;
        active.onaudioend = null;
        active.onend = null;
        active.abort();
      } catch {
        try { active.stop(); } catch {}
      }
    }
    setIsListening(false);
    setInterimTranscript("");
  }, [clearWatchdog]);

  const startListening = useCallback(() => {
    unlockAudioOnUserGesture();
    stopAllAudio();
    setError(null);

    if (!isSupported) {
      setError(
        "Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói (Web Speech API). Hãy thử dùng Chrome hoặc Edge nhé!"
      );
      return;
    }

    // Abort any existing instance cleanly to prevent InvalidStateError on rapid double-click
    const prev = recognitionRef.current;
    recognitionRef.current = null;
    if (prev) {
      try {
        prev.onstart = null;
        prev.onresult = null;
        prev.onerror = null;
        prev.onaudioend = null;
        prev.onend = null;
        prev.abort();
      } catch {}
    }

    clearWatchdog();
    const mySessionId = ++sessionIdRef.current;

    const resetWatchdog = () => {
      clearWatchdog();
      watchdogRef.current = window.setTimeout(() => {
        if (sessionIdRef.current !== mySessionId) return;
        stopListening();
      }, inactivityTimeoutMs);
    };

    try {
      const SpeechRecognitionCtor =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognitionCtor();
      recognitionRef.current = recognition;

      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (sessionIdRef.current !== mySessionId) return;
        setIsListening(true);
        setInterimTranscript("");
        setError(null);
        resetWatchdog();
      };

      recognition.onresult = (event: any) => {
        if (sessionIdRef.current !== mySessionId) return;
        resetWatchdog();
        let finalChunk = "";
        let interimChunk = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcriptText = result[0]?.transcript || "";
          if (result.isFinal) {
            finalChunk += transcriptText;
          } else {
            interimChunk += transcriptText;
          }
        }

        if (finalChunk.trim()) {
          onTranscriptRef.current(finalChunk.trim());
        }
        setInterimTranscript(interimChunk);
      };

      recognition.onerror = (event: any) => {
        if (sessionIdRef.current !== mySessionId) return;
        clearWatchdog();
        const errCode = event?.error;
        if (errCode === "not-allowed" || errCode === "service-not-allowed") {
          setError(
            "Chưa có quyền truy cập Micro. Bạn hãy cho phép quyền Micro trên thanh địa chỉ trình duyệt nhé!"
          );
        } else if (errCode === "no-speech") {
          setError("Không nghe thấy giọng nói. Bạn hãy nói gần Micro hơn nhé!");
        } else if (errCode === "network") {
          setError("Lỗi kết nối mạng khi nhận diện giọng nói. Kiểm tra Internet rồi thử lại nhé!");
        } else if (errCode === "audio-capture") {
          setError("Không tìm thấy Micro trên thiết bị. Hãy kiểm tra lại tai nghe hoặc Micro nhé!");
        } else if (errCode !== "aborted") {
          setError("Tạm dừng nhận diện giọng nói. Nhấn biểu tượng Micro để thử lại.");
        }
        recognitionRef.current = null;
        setIsListening(false);
        setInterimTranscript("");
      };

      recognition.onaudioend = () => {
        if (sessionIdRef.current !== mySessionId) return;
        // Short grace period after audio capture stops so final onresult can arrive, then guarantee state unlock
        clearWatchdog();
        watchdogRef.current = window.setTimeout(() => {
          if (sessionIdRef.current !== mySessionId) return;
          setIsListening(false);
          setInterimTranscript("");
        }, 2000);
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== mySessionId) return;
        clearWatchdog();
        recognitionRef.current = null;
        setIsListening(false);
        setInterimTranscript("");
      };

      recognition.start();
      resetWatchdog();
    } catch {
      clearWatchdog();
      recognitionRef.current = null;
      setError("Không thể khởi động Micro. Vui lòng kiểm tra thiết bị âm thanh.");
      setIsListening(false);
    }
  }, [clearWatchdog, inactivityTimeoutMs, isSupported, lang, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Restart cleanly if target language changes while not listening; stop cleanly on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    toggleListening,
    clearError,
  };
}
