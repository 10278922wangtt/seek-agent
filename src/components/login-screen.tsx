"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAccount, registerAccount, type PublicAccount } from "@/lib/accounts";

export function LoginScreen({
  accounts,
  legacyPending,
}: {
  accounts: PublicAccount[];
  legacyPending: boolean;
}) {
  const [mode, setMode] = useState<"login" | "register">(accounts.length === 0 ? "register" : "login");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    const message = mode === "register" ? await registerAccount(name, password) : await loginAccount(name, password);
    setPending(false);
    if (message) setError(message);
  }

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-8">
      <p className="text-xs tracking-[0.18em] text-persimmon">TECHO</p>
      <h1 className="mt-1 font-serif text-3xl">四級手帖</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        每个账号分开记 N4 和 N3 的进度。记录留在这台手机的这个浏览器里，不会上传。
      </p>
      {legacyPending && accounts.length === 0 ? (
        <p className="mt-3 text-sm leading-6">这台手机上已有的进度，会记到第一个注册的账号里。</p>
      ) : null}
      <div className="mt-6 grid grid-cols-2 gap-2">
        {(
          [
            ["login", "登录"],
            ["register", "注册"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            className={
              mode === id
                ? "h-10 rounded-xl bg-primary text-sm text-primary-foreground"
                : "h-10 rounded-xl bg-card text-sm ring-1 ring-foreground/10"
            }
            onClick={() => {
              setMode(id);
              setError(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "login" && accounts.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {accounts.map((account) => (
            <button
              key={account.id}
              type="button"
              className="rounded-full bg-card px-3 py-1.5 text-sm ring-1 ring-foreground/10"
              onClick={() => setName(account.name)}
            >
              {account.name}
            </button>
          ))}
        </div>
      ) : null}
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!pending) void submit();
        }}
      >
        <label className="grid gap-1.5 text-sm">
          名字
          <Input
            className="h-11 text-base"
            autoComplete="username"
            value={name}
            maxLength={16}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          密码
          <Input
            className="h-11 text-base"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="h-11" disabled={pending}>
          {pending ? "请稍等" : mode === "register" ? "注册并进入" : "进入手帖"}
        </Button>
      </form>
    </main>
  );
}
