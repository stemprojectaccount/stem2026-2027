import test from "node:test";
import assert from "node:assert/strict";
import {
  GUEST_SESSION_KEY,
  getHeaderAccountName,
  persistGuestSession,
  readGuestSession,
  shouldShowPortal,
  type StorageLike,
} from "./guestSession";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test("readGuestSession returns false by default and reads either local or session storage", () => {
  assert.equal(readGuestSession(createMemoryStorage(), createMemoryStorage()), false);
  assert.equal(
    readGuestSession(createMemoryStorage({ [GUEST_SESSION_KEY]: "true" }), createMemoryStorage()),
    true
  );
  assert.equal(
    readGuestSession(createMemoryStorage(), createMemoryStorage({ [GUEST_SESSION_KEY]: "true" })),
    true
  );
});

test("persistGuestSession writes and clears both local and session storage", () => {
  const local = createMemoryStorage();
  const session = createMemoryStorage();

  persistGuestSession(true, local, session);
  assert.equal(local.getItem(GUEST_SESSION_KEY), "true");
  assert.equal(session.getItem(GUEST_SESSION_KEY), "true");
  assert.equal(readGuestSession(local, session), true);

  persistGuestSession(false, local, session);
  assert.equal(local.getItem(GUEST_SESSION_KEY), null);
  assert.equal(session.getItem(GUEST_SESSION_KEY), null);
  assert.equal(readGuestSession(local, session), false);
});

test("persistGuestSession tolerates storage exceptions", () => {
  const broken: StorageLike = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
    removeItem: () => {
      throw new Error("blocked");
    },
  };
  assert.doesNotThrow(() => persistGuestSession(true, broken, broken));
  assert.equal(readGuestSession(broken, broken), false);
});

test("shouldShowPortal hides portal for guest sessions unless explicitly opened", () => {
  // Signed out, not guest -> show portal
  assert.equal(
    shouldShowPortal({
      hasUser: false,
      authLoading: false,
      isAuthModalOpen: false,
      isGuestSession: false,
      activeTab: "dashboard",
    }),
    true
  );

  // Guest session active -> hide portal
  assert.equal(
    shouldShowPortal({
      hasUser: false,
      authLoading: false,
      isAuthModalOpen: false,
      isGuestSession: true,
      activeTab: "dashboard",
    }),
    false
  );

  // Guest user explicitly opens auth portal to sign in -> show portal
  assert.equal(
    shouldShowPortal({
      hasUser: false,
      authLoading: false,
      isAuthModalOpen: true,
      isGuestSession: true,
      activeTab: "dashboard",
    }),
    true
  );

  // Signed-in user -> always hide portal
  assert.equal(
    shouldShowPortal({
      hasUser: true,
      authLoading: false,
      isAuthModalOpen: true,
      isGuestSession: false,
      activeTab: "dashboard",
    }),
    false
  );
});

test("getHeaderAccountName displays guest label unless learner set a custom name", () => {
  assert.equal(getHeaderAccountName("Học sinh SmartStudy", false, true), "Chế độ khách");
  assert.equal(getHeaderAccountName("", false, true), "Chế độ khách");
  assert.equal(getHeaderAccountName("Minh Anh", false, true), "Minh Anh");
  assert.equal(getHeaderAccountName("Học sinh SmartStudy", true, false), "Học sinh SmartStudy");
  assert.equal(getHeaderAccountName("", false, false), "Tài khoản");
});
