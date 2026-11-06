"use client";

import { useSyncExternalStore } from "react";

export type PublicAccount = {
  id: string;
  name: string;
};

type StoredAccount = PublicAccount & {
  salt: string;
  hash: string;
};

type AccountFile = {
  accounts: StoredAccount[];
};

export type AccountSnapshot = {
  ready: boolean;
  current: PublicAccount | null;
  accounts: PublicAccount[];
  legacyPending: boolean;
};

const ACCOUNTS_KEY = "n4-techo-accounts";
const SESSION_KEY = "n4-techo-session";
const LEGACY_KEY = "n4-techo-v1";
const LEGACY_CLAIMED = "n4-techo-legacy-claimed";

const serverSnapshot: AccountSnapshot = {
  ready: false,
  current: null,
  accounts: [],
  legacyPending: false,
};

let snapshot: AccountSnapshot = serverSnapshot;
let file: AccountFile | null = null;
let sessionId: string | null = null;
const listeners = new Set<() => void>();

export function notebookStorageKey(accountId: string) {
  return `n4-techo-notebook:${accountId}`;
}

function build(): AccountSnapshot {
  const accounts = (file?.accounts ?? []).map(({ id, name }) => ({ id, name }));
  const current = accounts.find((account) => account.id === sessionId) ?? null;
  if (!current) sessionId = null;
  const legacyPending =
    localStorage.getItem(LEGACY_CLAIMED) !== "1" && Boolean(localStorage.getItem(LEGACY_KEY));
  return { ready: true, current, accounts, legacyPending };
}

function persistSession() {
  if (sessionId) localStorage.setItem(SESSION_KEY, sessionId);
  else localStorage.removeItem(SESSION_KEY);
}

function saveFile() {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(file));
}

function ensure() {
  if (file) return;
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as AccountFile) : { accounts: [] };
    file = Array.isArray(parsed.accounts) ? parsed : { accounts: [] };
  } catch {
    file = { accounts: [] };
  }
  sessionId = localStorage.getItem(SESSION_KEY);
  snapshot = build();
  if (!snapshot.current && localStorage.getItem(SESSION_KEY)) persistSession();
}

function commit() {
  saveFile();
  persistSession();
  snapshot = build();
  listeners.forEach((listener) => listener());
}

export function subscribeAccounts(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAccountSnapshot() {
  if (typeof window === "undefined") return serverSnapshot;
  ensure();
  return snapshot;
}

export function getServerAccountSnapshot() {
  return serverSnapshot;
}

export function getSessionId() {
  if (typeof window === "undefined") return null;
  ensure();
  return snapshot.current?.id ?? null;
}

export function useAccount() {
  return useSyncExternalStore(subscribeAccounts, getAccountSnapshot, getServerAccountSnapshot);
}

async function digest(salt: string, password: string) {
  const bytes = new TextEncoder().encode(`${salt}\0${password}`);
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function claimLegacy(accountId: string) {
  if (localStorage.getItem(LEGACY_CLAIMED) === "1") return;
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy && !localStorage.getItem(notebookStorageKey(accountId))) {
    localStorage.setItem(notebookStorageKey(accountId), legacy);
  }
  localStorage.setItem(LEGACY_CLAIMED, "1");
  localStorage.removeItem(LEGACY_KEY);
}

function checkedName(name: string, ignoreId?: string) {
  const trimmed = name.trim();
  if (!trimmed) return { error: "请填写名字" as const };
  if (trimmed.length > 16) return { error: "名字最多 16 个字" as const };
  const taken = file?.accounts.some(
    (account) =>
      account.id !== ignoreId && account.name.localeCompare(trimmed, "zh", { sensitivity: "accent" }) === 0,
  );
  if (taken) return { error: "这个名字已经有了" as const };
  return { name: trimmed };
}

function checkedPassword(password: string, label: string) {
  if (password.length < 4) return `${label}至少 4 位`;
  if (password.length > 64) return "密码太长了";
  return null;
}

export async function registerAccount(name: string, password: string) {
  ensure();
  const nextName = checkedName(name);
  if ("error" in nextName) return nextName.error;
  const passwordError = checkedPassword(password, "密码");
  if (passwordError) return passwordError;
  const id = crypto.randomUUID();
  const salt = crypto.randomUUID();
  const hash = await digest(salt, password);
  const first = file?.accounts.length === 0;
  file?.accounts.push({ id, name: nextName.name, salt, hash });
  if (first) claimLegacy(id);
  sessionId = id;
  commit();
  return null;
}

export async function loginAccount(name: string, password: string) {
  ensure();
  const trimmed = name.trim();
  const account = file?.accounts.find(
    (item) => item.name.localeCompare(trimmed, "zh", { sensitivity: "accent" }) === 0,
  );
  if (!account) return "名字或密码不对";
  const hash = await digest(account.salt, password);
  if (hash !== account.hash) return "名字或密码不对";
  sessionId = account.id;
  commit();
  return null;
}

export function logoutAccount() {
  ensure();
  sessionId = null;
  commit();
}

export async function changeAccountPassword(oldPassword: string, nextPassword: string) {
  ensure();
  const account = file?.accounts.find((item) => item.id === sessionId);
  if (!account) return "请先登录";
  const passwordError = checkedPassword(nextPassword, "新密码");
  if (passwordError) return passwordError;
  const hash = await digest(account.salt, oldPassword);
  if (hash !== account.hash) return "原来的密码不对";
  account.salt = crypto.randomUUID();
  account.hash = await digest(account.salt, nextPassword);
  commit();
  return null;
}

export async function deleteAccount(password: string) {
  ensure();
  const account = file?.accounts.find((item) => item.id === sessionId);
  if (!account) return "请先登录";
  const hash = await digest(account.salt, password);
  if (hash !== account.hash) return "密码不对";
  localStorage.removeItem(notebookStorageKey(account.id));
  if (file) file.accounts = file.accounts.filter((item) => item.id !== account.id);
  sessionId = null;
  commit();
  return null;
}
