import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import type { Lesson, LessonAudio, LessonImage, LessonVideo } from "../types";
import { apiUrl } from "../lib/apiBase";
import { isSgkId } from "../lib/sgk";

// Pictures and videos of a lesson. Textbook lessons carry checked ones (scripts/sgk-build.cjs); for other lessons
// the server looks them up once (/api/lesson-media) and the result is kept with the lesson.

/** Pictures with caption, author and licence (Wikimedia Commons requires the credit). Click to enlarge. */
export function LessonImages({ images }: { images?: LessonImage[] }) {
  const [big, setBig] = useState<LessonImage | null>(null);
  const [broken, setBroken] = useState<Set<string>>(new Set());
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (big) dialog.current?.showModal();
  }, [big]);
  const shown = (images || []).filter((x) => !broken.has(x.src));
  if (!shown.length) return null;
  const strip = shown.length > 2; // many pictures: one row to swipe or scroll, so the lesson text stays close
  return (
    <div data-no-speech className="not-prose my-6">
      {strip && <p className="mb-2 text-[15px] font-semibold text-[#0f766e]">{shown.length} ảnh minh hoạ, kéo ngang để xem hết</p>}
      <div
        {...(strip ? { tabIndex: 0, role: "group", "aria-label": `${shown.length} ảnh minh hoạ` } : {})}
        className={strip ? "flex snap-x gap-4 overflow-x-auto pb-3 focus-visible:outline-3 focus-visible:outline-[#fbbf24]" : `grid gap-4 ${shown.length > 1 ? "sm:grid-cols-2" : ""}`}
      >
      {shown.map((img) => (
        <figure key={img.src} className={`m-0 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white ${strip ? "w-[84%] shrink-0 snap-start sm:w-[46%]" : ""}`}>
          <button type="button" onClick={() => setBig(img)} aria-label={`Phóng to ảnh: ${img.caption}`} className="flex flex-1 cursor-zoom-in items-center justify-center bg-white p-2">
            <img
              src={img.src}
              alt={img.caption}
              width={img.width}
              height={img.height}
              loading="lazy"
              className="h-auto max-h-72 w-auto max-w-full object-contain"
              onError={() => setBroken((b) => new Set(b).add(img.src))}
            />
          </button>
          <figcaption className="border-t border-slate-100 px-3 py-2 text-[15px] leading-snug text-slate-800">
            {img.caption}
            <Credit img={img} />
          </figcaption>
        </figure>
      ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setBig(null)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto max-h-[92vh] w-[min(94vw,1100px)] rounded-2xl bg-white p-3 backdrop:bg-black/70"
      >
        {big && (
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Đóng ảnh" className="flex size-11 items-center justify-center self-end rounded-lg text-slate-700 hover:bg-slate-100">
              <X aria-hidden="true" className="size-5" />
            </button>
            <img src={big.src} alt={big.caption} className="mx-auto max-h-[74vh] w-auto max-w-full object-contain" />
            <p className="px-1 text-base text-slate-800">
              {big.caption}
              <Credit img={big} />
            </p>
          </div>
        )}
      </dialog>
    </div>
  );
}

function Credit({ img }: { img: LessonImage }) {
  return (
    <a href={img.page} target="_blank" rel="noreferrer" className="mt-0.5 block text-sm text-slate-600 underline-offset-2 hover:underline">
      Ảnh: {img.author}, {img.license}
    </a>
  );
}

/** One video: only its picture until the student presses play, so opening a lesson never loads the YouTube player. */
function Video({ video }: { video: LessonVideo }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="relative aspect-video bg-slate-900">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&hl=vi`}
            title={video.title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            // no allow-popups: the logo and title inside the player cannot take the student out to YouTube
            sandbox="allow-scripts allow-same-origin allow-presentation"
            // YouTube refuses to play without a referrer (error 153)
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Xem video: ${video.title}`} className="group absolute inset-0 size-full">
            <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0f766e] text-white shadow-lg transition-transform group-hover:scale-105">
              <Play className="ml-1 size-7 fill-current" />
            </span>
          </button>
        )}
      </div>
      <div className="px-3 py-2">
        <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900">{video.title}</p>
        <p className="text-sm text-slate-600">{video.channel}</p>
        {video.note && <p className="mt-1 text-[15px] text-slate-800">{video.note}</p>}
      </div>
    </div>
  );
}

export function LessonVideos({ videos }: { videos?: LessonVideo[] }) {
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine !== false);
    window.addEventListener("online", on);
    window.addEventListener("offline", on);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", on);
    };
  }, []);
  if (!videos?.length) return null;
  return (
    <section data-no-speech aria-labelledby="lesson-videos" className="not-prose mt-10">
      <h2 id="lesson-videos" className="mb-3 text-xl font-bold text-slate-900">Video bài giảng</h2>
      {online ? (
        <div className={`grid gap-4 ${videos.length > 1 ? "sm:grid-cols-2" : "max-w-2xl"}`}>
          {videos.map((v) => <Video key={v.id} video={v} />)}
        </div>
      ) : (
        <p className="text-base text-slate-700">Cần có mạng để xem video.</p>
      )}
    </section>
  );
}

/** Listening practice of English lessons. One track plays at a time. */
export function LessonAudios({ audio }: { audio?: LessonAudio[] }) {
  const box = useRef<HTMLElement>(null);
  if (!audio?.length) return null;
  return (
    <section ref={box} data-no-speech aria-labelledby="lesson-audio" className="not-prose mt-10">
      <h2 id="lesson-audio" className="mb-1 text-xl font-bold text-slate-900">Luyện nghe tiếng Anh</h2>
      <p className="mb-3 text-base text-slate-700">Nghe một, hai lần trước khi xem lời trong bài. Giọng đọc do máy tạo.</p>
      <ul className="m-0 grid list-none gap-3 p-0">
        {audio.map((a) => (
          <li key={a.src} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="mb-2 text-base font-semibold text-slate-900">{a.title}</p>
            <audio
              controls
              preload="none"
              src={a.src}
              aria-label={`Nghe: ${a.title}`}
              className="w-full"
              onPlay={(e) => box.current?.querySelectorAll("audio").forEach((x) => x !== e.currentTarget && x.pause())}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Media of the open lesson. A lesson the student made has none yet: look it up once, quietly, and hand the result
 * to `onFound` so it is saved with the lesson. Nothing found is saved as empty lists and not asked again.
 */
export function useLessonMedia(lesson: Lesson, onFound?: (id: string, media: { images: LessonImage[]; videos: LessonVideo[] }) => void) {
  const [found, setFound] = useState<{ id: string; images: LessonImage[]; videos: LessonVideo[] } | null>(null);
  const [looking, setLooking] = useState(false);
  const save = useRef(onFound);
  save.current = onFound;
  const known = isSgkId(lesson.id) || lesson.images !== undefined;
  useEffect(() => {
    if (known || navigator.onLine === false) return;
    const stop = new AbortController();
    setLooking(true);
    fetch(apiUrl("/api/lesson-media"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: stop.signal,
      body: JSON.stringify({ title: lesson.title.replace(/^Bài học:\s*/i, ""), subject: lesson.bookName, grade: lesson.grade, summary: (lesson.content || "").replace(/[#*$>|`]/g, " ").slice(0, 600) }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.success) return; // busy or no key: ask again next time the lesson is opened
        const media = { images: d.images || [], videos: d.videos || [] };
        setFound({ id: lesson.id, ...media });
        save.current?.(lesson.id, media);
      })
      .catch(() => undefined)
      .finally(() => !stop.signal.aborted && setLooking(false));
    return () => stop.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, known]);
  const own = found?.id === lesson.id ? found : null;
  return { images: lesson.images ?? own?.images, videos: lesson.videos ?? own?.videos, looking: looking && !own };
}
