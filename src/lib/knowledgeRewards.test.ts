import test from "node:test";
import assert from "node:assert/strict";
import {
  getMilestoneChestSpec,
  getSubjectCompleteChestSpec,
  getChestStatus,
  computeChestClaimUpdate,
  countLessonsCompletedThisWeek,
  countCompletionsOnDate,
  canMarkAsCompleted,
  isLessonReadReady,
  isStudyVerified,
  markStudyVerified,
} from "./knowledgeRewards.ts";
import type { UserProgress } from "../types.ts";

const baseProgress: UserProgress = {
  points: 100,
  level: 1,
  streak: 1,
  lastActive: null,
  lessonsCompletedCount: 0,
  testsTakenCount: 0,
  coins: 50,
  completedNodeIds: [],
  rewardedLessonIds: [],
};

test("Knowledge Map chest transitions locked -> ready -> claimed", () => {
  const milestone = getMilestoneChestSpec("Toán học", 4);
  assert.equal(milestone.id, "chest:toan-hoc:milestone-4");
  assert.equal(getChestStatus(2, 4, [], milestone.id), "locked");
  assert.equal(getChestStatus(4, 4, [], milestone.id), "ready");
  assert.equal(getChestStatus(4, 4, [milestone.id], milestone.id), "claimed");
});

test("computeChestClaimUpdate awards XP and coins once and blocks double-claim", () => {
  const milestone = getMilestoneChestSpec("Khoa học tự nhiên", 4);
  const first = computeChestClaimUpdate(baseProgress, milestone);
  assert.equal(first.alreadyClaimed, false);
  assert.equal(first.xpAwarded, 50);
  assert.equal(first.coinsAwarded, 30);
  assert.equal(first.nextProgress.points, 150);
  assert.equal(first.nextProgress.coins, 80);
  assert.ok(first.nextProgress.rewardedLessonIds?.includes(milestone.id));

  // Second claim on same chest must be idempotent
  const second = computeChestClaimUpdate(first.nextProgress, milestone);
  assert.equal(second.alreadyClaimed, true);
  assert.equal(second.xpAwarded, 0);
  assert.equal(second.coinsAwarded, 0);
  assert.equal(second.nextProgress.points, 150);
  assert.equal(second.nextProgress.coins, 80);

  // Subject complete chest awards +80 XP and +50 Coins
  const complete = getSubjectCompleteChestSpec("Khoa học tự nhiên", 4);
  const third = computeChestClaimUpdate(second.nextProgress, complete);
  assert.equal(third.alreadyClaimed, false);
  assert.equal(third.xpAwarded, 80);
  assert.equal(third.coinsAwarded, 50);
  assert.equal(third.nextProgress.points, 230);
  assert.equal(third.nextProgress.coins, 130);
});

test("countLessonsCompletedThisWeek counts only current Monday-Sunday completions", () => {
  // Wednesday, Dec 16, 2026
  const now = new Date(2026, 11, 16, 14, 0, 0);
  const mondayThisWeek = new Date(2026, 11, 14, 9, 0, 0).toISOString();
  const wednesdayThisWeek = new Date(2026, 11, 16, 10, 0, 0).toISOString();
  const sundayLastWeek = new Date(2026, 11, 13, 22, 0, 0).toISOString();

  const lessons = [
    { id: "l1", completed: true, completedAt: mondayThisWeek },
    { id: "l2", completed: true, completedAt: wednesdayThisWeek },
    { id: "l3", completed: true, completedAt: sundayLastWeek }, // last week - must NOT count
    { id: "l4", completed: false, completedAt: wednesdayThisWeek }, // not completed
    { id: "l5", completed: true, completedAt: undefined }, // legacy without timestamp
  ];

  const nodeCompletions = {
    "node:math-2": wednesdayThisWeek,
    "node:old-1": sundayLastWeek,
    "l1": mondayThisWeek, // duplicate of l1 - must NOT double count
  };

  assert.equal(countLessonsCompletedThisWeek(lessons, nodeCompletions, now), 3);
  assert.equal(countCompletionsOnDate(lessons, "2026-12-16", nodeCompletions), 2);
  assert.equal(countCompletionsOnDate(lessons, "2026-12-14", nodeCompletions), 1);
  assert.equal(countCompletionsOnDate(lessons, "2026-12-13", nodeCompletions), 2);
});

test("canMarkAsCompleted blocks unstudied lessons/nodes until reading or quiz is finished", () => {
  let verified: string[] = [];
  assert.equal(canMarkAsCompleted({ alreadyCompleted: false, verifiedIds: verified, candidateIds: ["math-1", "lib-math-1"] }), false);
  assert.equal(canMarkAsCompleted({ alreadyCompleted: true, verifiedIds: verified, candidateIds: ["math-1"] }), true);

  verified = markStudyVerified(["lib-math-1", undefined, ""], verified);
  assert.equal(isStudyVerified(verified, ["math-1", "lib-math-1"]), true);
  assert.equal(canMarkAsCompleted({ alreadyCompleted: false, verifiedIds: verified, candidateIds: ["math-1", "lib-math-1"] }), true);
  assert.equal(canMarkAsCompleted({ alreadyCompleted: false, verifiedIds: verified, candidateIds: ["math-2"] }), false);
});

test("isLessonReadReady requires real reading progress or finished audio", () => {
  assert.equal(isLessonReadReady({ elapsedSeconds: 0, scrollRatio: 1, hasShortContent: false }), false);
  assert.equal(isLessonReadReady({ elapsedSeconds: 7, scrollRatio: 0.95, hasShortContent: false }), false);
  assert.equal(isLessonReadReady({ elapsedSeconds: 10, scrollRatio: 0.4, hasShortContent: false }), false);
  assert.equal(isLessonReadReady({ elapsedSeconds: 8, scrollRatio: 0.85, hasShortContent: false }), true);
  assert.equal(isLessonReadReady({ elapsedSeconds: 8, scrollRatio: 0, hasShortContent: true }), true);
  assert.equal(isLessonReadReady({ elapsedSeconds: 1, scrollRatio: 0, hasShortContent: false, finishedAudio: true }), true);
});

