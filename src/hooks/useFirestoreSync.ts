import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  db,
  signInWithGoogleSmart,
  signInWithGoogleRedirect,
  signInWithGooglePopup,
  handleRedirectResult,
  logOutUser
} from '../firebase';
import { Lesson, UserProgress } from '../types';
import {
  handleFirestoreError,
  isFirestoreQuotaError,
  checkIsQuotaExhausted,
  markQuotaExhausted,
  OperationType
} from '../lib/firestoreError';
import { getSupportProfile, setSupportProfile, useSupportProfile } from '../lib/support/profile';
import { cleanTitle } from '../lib/cleanTitle';
import { compactLessons } from '../lib/sgk';
import {
  LAST_SYNCED_UID_KEY,
  createDefaultProgress,
  getOrCreateGuestSessionId,
  hasMergedGuestSession,
  markMergedGuestSession,
  mergeGuestAndCloudLessons,
  mergeGuestAndCloudProgress,
  purgeAccountScopedStorage,
  safeParseJson,
  safeStorageSet,
  sanitizeLessons,
  sanitizeProgress,
} from '../lib/progressSafe';

// "Hỗ trợ học tập" travels with the account; only sent once the student has changed it
const supportField = () => {
  const s = getSupportProfile();
  return s.updatedAt ? { support: s } : {};
};

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'quota-exhausted';

export function useFirestoreSync(
  localLessons: Lesson[],
  setLocalLessons: (lessons: Lesson[]) => void,
  localProgress: UserProgress,
  setLocalProgress: (progress: UserProgress) => void
) {
  const [user, loading, authError] = useAuthState(auth);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => {
    return checkIsQuotaExhausted() ? 'quota-exhausted' : 'idle';
  });
  const [lastSyncedTime, setLastSyncedTime] = useState<Date | null>(null);
  const [syncErrorMessage, setSyncErrorMessage] = useState<string | null>(null);

  // Circuit breaker: When Firestore quota limit is exceeded, switch to local storage mode
  const [isQuotaExhausted, setIsQuotaExhausted] = useState<boolean>(() => {
    return checkIsQuotaExhausted();
  });

  const isInitialLoad = useRef(true);
  const skipNextLocalSync = useRef(false);
  const lastSavedPayloadRef = useRef<string>('');
  const pendingSyncRef = useRef<boolean>(false);
  const latestLessonsRef = useRef<Lesson[]>(localLessons);
  const latestProgressRef = useRef<UserProgress>(localProgress);
  const lastLocalAvatarUpdateAtRef = useRef<number>(0);
  const supportStamp = useSupportProfile().updatedAt || 0;
  const supportSavedRef = useRef<number>(0);

  // Keep refs synchronized with the latest React state on every render
  useEffect(() => {
    latestLessonsRef.current = localLessons;
  }, [localLessons]);

  useEffect(() => {
    if (latestProgressRef.current.avatarUrl !== localProgress.avatarUrl) {
      lastLocalAvatarUpdateAtRef.current = Date.now();
    }
    latestProgressRef.current = localProgress;
  }, [localProgress]);

  // Listen for quota exhaustion events triggered globally
  useEffect(() => {
    const handleExhausted = () => {
      setIsQuotaExhausted(true);
      setSyncStatus('quota-exhausted');
      setSyncErrorMessage('Đám mây đạt hạn mức miễn phí hôm nay. Dữ liệu đang được lưu trữ an toàn trên máy!');
    };

    window.addEventListener('smartstudy_quota_exhausted', handleExhausted);
    return () => {
      window.removeEventListener('smartstudy_quota_exhausted', handleExhausted);
    };
  }, []);

  // Check for Google redirect sign-in result on mount (essential for mobile browsers)
  useEffect(() => {
    handleRedirectResult()
      .then((redirectUser) => {
        if (redirectUser) {
          console.info("Đã khôi phục phiên đăng nhập từ Redirect:", redirectUser.email);
        }
      })
      .catch((err) => {
        console.error("Lỗi khi kiểm tra Redirect Result:", err);
      });
  }, []);

  // Compute canonical JSON string for payload comparison (includes Knowledge Map nodes & reward guards)
  const getPayloadFingerprint = useCallback((lessons: Lesson[], prog: UserProgress) => {
    return JSON.stringify({
      lessonIds: lessons.map(l => `${l.id}:${l.completed ? 1 : 0}:${l.notes?.length || 0}`).sort(),
      lessonCount: lessons.length,
      points: prog.points,
      level: prog.level,
      streak: prog.streak,
      lastActive: prog.lastActive || '',
      coins: prog.coins,
      lessonsCompletedCount: prog.lessonsCompletedCount,
      testsTakenCount: prog.testsTakenCount,
      completedNodeIds: [...(prog.completedNodeIds || [])].sort(),
      rewardedLessonIds: [...(prog.rewardedLessonIds || [])].sort(),
      displayName: prog.displayName || '',
      avatarUrl: prog.avatarUrl || '',
      nickname: prog.nickname || '',
      titleBadge: prog.titleBadge || '',
      grade: prog.grade || '',
      school: prog.school || '',
      equippedOutfit: prog.equippedOutfit || ''
    });
  }, []);

  // Helper to get a Firestore-rule-safe top-level photoURL (firestore.rules limits top-level photoURL to <= 1000 chars)
  const getSafeTopLevelPhotoURL = (avatarUrl?: string, fallbackPhotoURL?: string | null) => {
    const candidate = avatarUrl || fallbackPhotoURL || '';
    return candidate.length <= 950 ? candidate : (fallbackPhotoURL && fallbackPhotoURL.length <= 950 ? fallbackPhotoURL : '');
  };

  // Shared write helper: only updates lastSavedPayloadRef AFTER setDoc succeeds; marks pendingSyncRef on failure
  const writeUserDoc = useCallback(async (
    activeUser: { uid: string; email: string | null; displayName: string | null; photoURL: string | null },
    lessonsToSave: Lesson[],
    progToSave: UserProgress,
    opType: OperationType
  ): Promise<boolean> => {
    if (isQuotaExhausted || checkIsQuotaExhausted()) {
      setSyncStatus('quota-exhausted');
      return false;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      pendingSyncRef.current = true;
      setSyncStatus('error');
      setSyncErrorMessage('Đang ngoại tuyến — tiến độ đã lưu cục bộ và sẽ tự đồng bộ khi có mạng.');
      return false;
    }

    const userDocPath = `users/${activeUser.uid}`;
    const fingerprint = getPayloadFingerprint(lessonsToSave, progToSave);
    const supportAtWrite = getSupportProfile().updatedAt || 0;

    skipNextLocalSync.current = true;
    setSyncStatus('syncing');
    try {
      await setDoc(
        doc(db, 'users', activeUser.uid),
        {
          uid: activeUser.uid,
          displayName: progToSave.displayName || activeUser.displayName || 'Học sinh Smile',
          email: activeUser.email || '',
          photoURL: getSafeTopLevelPhotoURL(progToSave.avatarUrl, activeUser.photoURL),
          grade: progToSave.grade || 'Lớp 6',
          school: progToSave.school || 'THCS Smile',
          lessons: compactLessons(lessonsToSave),
          progress: progToSave,
          ...supportField(),
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
      // Mark saved ONLY after Firestore confirms write!
      lastSavedPayloadRef.current = fingerprint;
      supportSavedRef.current = supportAtWrite;
      pendingSyncRef.current = false;
      setSyncErrorMessage(null);
      setSyncStatus('synced');
      setLastSyncedTime(new Date());
      return true;
    } catch (err) {
      skipNextLocalSync.current = false;
      if (isFirestoreQuotaError(err)) {
        markQuotaExhausted();
        setIsQuotaExhausted(true);
        pendingSyncRef.current = false;
        setSyncStatus('quota-exhausted');
        setSyncErrorMessage('Hạn ngạch Cloud miễn phí đạt giới hạn hôm nay. Đã chuyển sang lưu trữ cục bộ an toàn!');
      } else {
        pendingSyncRef.current = true;
        setSyncStatus('error');
        setSyncErrorMessage('Chưa đồng bộ được — sẽ tự thử lại khi kết nối ổn định.');
      }
      handleFirestoreError(err, opType, userDocPath);
      return false;
    }
  }, [getPayloadFingerprint, isQuotaExhausted]);

  // 1. Load & reconcile data when user logs in or switches accounts
  useEffect(() => {
    if (!user) {
      setSyncStatus('idle');
      isInitialLoad.current = true;
      pendingSyncRef.current = false;
      lastSavedPayloadRef.current = '';
      return;
    }

    if (isQuotaExhausted || checkIsQuotaExhausted()) {
      setSyncStatus('quota-exhausted');
      setSyncErrorMessage('Đám mây đạt hạn mức miễn phí hôm nay. Dữ liệu đang được lưu trữ an toàn trên máy!');
      isInitialLoad.current = false;
      return;
    }

    // Determine whether local state came from a Guest session or from a DIFFERENT logged-in account
    let previousUid: string | null = null;
    try {
      previousUid = localStorage.getItem(LAST_SYNCED_UID_KEY);
    } catch {}

    const isAccountSwitch = Boolean(previousUid && previousUid !== user.uid);
    const isGuestUpgrade = !previousUid;

    if (isAccountSwitch) {
      // Account B signing in after Account A without clean logout: purge Account A's local cache immediately!
      purgeAccountScopedStorage();
      const freshProgress = createDefaultProgress();
      latestLessonsRef.current = [];
      latestProgressRef.current = freshProgress;
      setLocalLessons([]);
      setLocalProgress(freshProgress);
    }

    try {
      localStorage.setItem(LAST_SYNCED_UID_KEY, user.uid);
    } catch {}

    const userDocPath = `users/${user.uid}`;
    const userDocRef = doc(db, 'users', user.uid);
    setSyncStatus('syncing');

    let didFirstSnapshot = false;

    const unsubscribe = onSnapshot(
      userDocRef,
      async (docSnap) => {
        if (skipNextLocalSync.current) {
          skipNextLocalSync.current = false;
          setSyncStatus('synced');
          setLastSyncedTime(new Date());
          return;
        }

        const currentLocalLessons = latestLessonsRef.current;
        const currentLocalProgress = latestProgressRef.current;

        if (docSnap.exists()) {
          const data = docSnap.data();
          const remoteSupport = data.support;
          if (remoteSupport && (remoteSupport.updatedAt || 0) > (getSupportProfile().updatedAt || 0)) {
            setSupportProfile(remoteSupport);
          }
          supportSavedRef.current = remoteSupport?.updatedAt || 0;

          const cloudLessons = sanitizeLessons(
            Array.isArray(data.lessons)
              ? data.lessons.map((l: any) => (l && typeof l.title === 'string' ? { ...l, title: cleanTitle(l.title) } : l))
              : []
          );

          // On Guest -> Logged-in Account first load, MERGE highest progress & union lessons once per guest session
          const guestSessionId = getOrCreateGuestSessionId();
          const shouldMergeGuest = !didFirstSnapshot && isGuestUpgrade && !hasMergedGuestSession(user.uid, guestSessionId) && (
            currentLocalProgress.points > 0 ||
            currentLocalProgress.lessonsCompletedCount > 0 ||
            (currentLocalProgress.completedNodeIds?.length || 0) > 0 ||
            currentLocalLessons.some(l => l.completed || !l.id.startsWith('sample-'))
          );

          const resolvedLessons = shouldMergeGuest
            ? mergeGuestAndCloudLessons(currentLocalLessons, cloudLessons)
            : cloudLessons;

          setLocalLessons(resolvedLessons);
          latestLessonsRef.current = resolvedLessons;
          safeStorageSet('smart_study_lessons_v2', compactLessons(resolvedLessons));

          const cloudProgress = sanitizeProgress(data.progress);
          const recentlyUpdatedAvatarLocally = Date.now() - lastLocalAvatarUpdateAtRef.current < 15000;
          let cachedCustomAvatar: string | null = null;
          try {
            cachedCustomAvatar = localStorage.getItem('smart_study_custom_avatar_data_v1');
          } catch {}

          const serverAvatarUrl = data.progress?.avatarUrl || '';
          const resolvedAvatarUrl =
            (recentlyUpdatedAvatarLocally && currentLocalProgress.avatarUrl)
              ? currentLocalProgress.avatarUrl
              : (cachedCustomAvatar && cachedCustomAvatar.startsWith('data:image/') && (!serverAvatarUrl || !serverAvatarUrl.startsWith('data:image/')))
              ? cachedCustomAvatar
              : (serverAvatarUrl || (!isAccountSwitch ? currentLocalProgress.avatarUrl : '') || data.photoURL || (user.photoURL || ''));

          const baseProgress = shouldMergeGuest
            ? mergeGuestAndCloudProgress(currentLocalProgress, cloudProgress)
            : cloudProgress;

          const resolvedProgress: UserProgress = {
            ...baseProgress,
            displayName: data.displayName || baseProgress.displayName || (!isAccountSwitch ? currentLocalProgress.displayName : '') || (user.displayName || 'Học sinh Smile'),
            avatarUrl: resolvedAvatarUrl || 'mascot:0',
            grade: data.grade || baseProgress.grade || (!isAccountSwitch ? currentLocalProgress.grade : '') || 'Lớp 6',
            school: data.school || baseProgress.school || (!isAccountSwitch ? currentLocalProgress.school : '') || 'THCS Smile'
          };

          latestProgressRef.current = resolvedProgress;
          setLocalProgress(resolvedProgress);
          safeStorageSet('smart_study_progress_v2', resolvedProgress);
          if (resolvedProgress.avatarUrl && resolvedProgress.avatarUrl.startsWith('mascot:')) {
            const parsedIdx = parseInt(resolvedProgress.avatarUrl.replace('mascot:', ''), 10);
            if (!isNaN(parsedIdx) && parsedIdx >= 0 && parsedIdx < 6) {
              safeStorageSet('smart_study_avatar_idx_v2', parsedIdx.toString());
            }
          }

          if (shouldMergeGuest) {
            // Persist merged Guest + Cloud progress back to Firestore once and mark merged idempotently
            markMergedGuestSession(user.uid, guestSessionId);
            didFirstSnapshot = true;
            isInitialLoad.current = false;
            await writeUserDoc(user, resolvedLessons, resolvedProgress, OperationType.UPDATE);
            return;
          }

          lastSavedPayloadRef.current = getPayloadFingerprint(resolvedLessons, resolvedProgress);
          setSyncStatus('synced');
          setLastSyncedTime(new Date());
        } else {
          // New user document on Firestore: initialize with guest progress (or clean defaults if switched accounts)
          const guestSessionId = getOrCreateGuestSessionId();
          const seedLessons = isAccountSwitch ? [] : currentLocalLessons;
          const seedProgress = isAccountSwitch
            ? {
                ...createDefaultProgress(),
                displayName: user.displayName || 'Học sinh Smile',
                avatarUrl: user.photoURL || 'mascot:0',
              }
            : sanitizeProgress({
                ...currentLocalProgress,
                displayName: currentLocalProgress.displayName || user.displayName || 'Học sinh Smile',
                avatarUrl: currentLocalProgress.avatarUrl || user.photoURL || 'mascot:0',
              });

          latestLessonsRef.current = seedLessons;
          latestProgressRef.current = seedProgress;
          setLocalLessons(seedLessons);
          setLocalProgress(seedProgress);
          if (!isAccountSwitch) {
            markMergedGuestSession(user.uid, guestSessionId);
          }

          await writeUserDoc(user, seedLessons, seedProgress, OperationType.CREATE);
        }

        didFirstSnapshot = true;
        isInitialLoad.current = false;
      },
      (error) => {
        if (isFirestoreQuotaError(error)) {
          markQuotaExhausted();
          setIsQuotaExhausted(true);
          setSyncStatus('quota-exhausted');
          setSyncErrorMessage('Hạn ngạch Cloud miễn phí đạt giới hạn hôm nay. Đã lưu trữ cục bộ an toàn!');
        } else {
          setSyncStatus('error');
          setSyncErrorMessage('Lỗi đọc dữ liệu đám mây — đang dùng dữ liệu đã lưu trên máy.');
        }
        isInitialLoad.current = false;
        handleFirestoreError(error, OperationType.GET, userDocPath);
      }
    );

    return () => unsubscribe();
  }, [user, isQuotaExhausted, getPayloadFingerprint, writeUserDoc]);

  // 2. Debounced auto-sync local changes to cloud (with loop prevention & offline queue)
  useEffect(() => {
    if (!user || isInitialLoad.current || loading || isQuotaExhausted) return;

    const currentFingerprint = getPayloadFingerprint(localLessons, localProgress);
    if (currentFingerprint === lastSavedPayloadRef.current && supportStamp === supportSavedRef.current) {
      return;
    }

    const timeout = setTimeout(() => {
      void writeUserDoc(user, latestLessonsRef.current, latestProgressRef.current, OperationType.UPDATE);
    }, 4000);
    return () => clearTimeout(timeout);
  }, [localLessons, localProgress, supportStamp, user, loading, isQuotaExhausted, getPayloadFingerprint, writeUserDoc]);

  // 2c. Cross-tab storage listener to keep multiple tabs consistent
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.newValue) return;
      if (e.key === 'smart_study_progress_v2') {
        const parsed = safeParseJson<Record<string, unknown> | null>(e.newValue, null);
        if (parsed) {
          const next = sanitizeProgress(parsed);
          latestProgressRef.current = next;
          setLocalProgress(next);
        }
      } else if (e.key === 'smart_study_lessons_v2') {
        const parsed = safeParseJson<unknown>(e.newValue, null);
        if (Array.isArray(parsed)) {
          const next = sanitizeLessons(parsed);
          latestLessonsRef.current = next;
          setLocalLessons(next);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [setLocalLessons, setLocalProgress]);

  // 2b. Automatic reconnect retry when browser comes back online
  useEffect(() => {
    if (!user || isQuotaExhausted) return;
    const handleOnline = () => {
      if (isInitialLoad.current) return;
      const currentFingerprint = getPayloadFingerprint(latestLessonsRef.current, latestProgressRef.current);
      if (pendingSyncRef.current || currentFingerprint !== lastSavedPayloadRef.current) {
        void writeUserDoc(user, latestLessonsRef.current, latestProgressRef.current, OperationType.UPDATE);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [user, isQuotaExhausted, getPayloadFingerprint, writeUserDoc]);

  // 3. Force manual sync on demand
  const forceSync = useCallback(async (overrideProgress?: UserProgress, overrideLessons?: Lesson[]) => {
    if (!user) return;
    const progToSave = overrideProgress || latestProgressRef.current;
    const lessonsToSave = overrideLessons || latestLessonsRef.current;
    if (overrideProgress) {
      if (latestProgressRef.current.avatarUrl !== overrideProgress.avatarUrl) {
        lastLocalAvatarUpdateAtRef.current = Date.now();
      }
      latestProgressRef.current = overrideProgress;
    }
    if (overrideLessons) {
      latestLessonsRef.current = overrideLessons;
    }
    await writeUserDoc(user, lessonsToSave, progToSave, OperationType.WRITE);
  }, [user, writeUserDoc]);

  return {
    user,
    loading,
    authError,
    syncStatus,
    lastSyncedTime,
    syncErrorMessage,
    isQuotaExhausted,
    forceSync,
    logInWithGoogle: signInWithGoogleSmart,
    logInWithGoogleRedirect: signInWithGoogleRedirect,
    logInWithGooglePopup: signInWithGooglePopup,
    logOut: logOutUser
  };
}
