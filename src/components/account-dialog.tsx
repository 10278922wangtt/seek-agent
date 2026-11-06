"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { changeAccountPassword, deleteAccount, logoutAccount, type PublicAccount } from "@/lib/accounts";

export function AccountDialog({ current }: { current: PublicAccount }) {
  const [open, setOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function reset() {
    setOldPassword("");
    setNextPassword("");
    setPasswordMessage(null);
    setPasswordError(null);
    setConfirming(false);
    setDeletePassword("");
    setDeleteError(null);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={<Button variant="outline" className="h-10 max-w-28 px-3" />}>
        <UserRound />
        <span className="truncate">{current.name}</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{current.name}</DialogTitle>
          <DialogDescription>这个账号的 N4 和 N3 进度只留在这台手机上。换账号会看到另一份记录。</DialogDescription>
        </DialogHeader>
        <Button type="button" variant="outline" className="h-11" onClick={logoutAccount}>
          退出登录
        </Button>
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void changeAccountPassword(oldPassword, nextPassword).then((message) => {
              if (message) {
                setPasswordError(message);
                setPasswordMessage(null);
                return;
              }
              setOldPassword("");
              setNextPassword("");
              setPasswordError(null);
              setPasswordMessage("密码已改好");
            });
          }}
        >
          <p className="text-sm">修改密码</p>
          <Input
            className="h-11 text-base"
            type="password"
            autoComplete="current-password"
            placeholder="原来的密码"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
          />
          <Input
            className="h-11 text-base"
            type="password"
            autoComplete="new-password"
            placeholder="新密码"
            value={nextPassword}
            onChange={(event) => setNextPassword(event.target.value)}
          />
          {passwordError ? <p className="text-sm text-destructive">{passwordError}</p> : null}
          {passwordMessage ? <p className="text-sm text-moss">{passwordMessage}</p> : null}
          <Button type="submit" variant="secondary" className="h-11">
            保存新密码
          </Button>
        </form>
        {confirming ? (
          <form
            className="grid gap-2 rounded-xl bg-destructive/10 p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void deleteAccount(deletePassword).then((message) => {
                if (message) setDeleteError(message);
              });
            }}
          >
            <p className="text-sm">会删掉「{current.name}」在这台手机上的全部进度，不能恢复。</p>
            <Input
              className="h-11 text-base"
              type="password"
              autoComplete="current-password"
              placeholder="输入密码确认"
              value={deletePassword}
              onChange={(event) => setDeletePassword(event.target.value)}
            />
            {deleteError ? <p className="text-sm text-destructive">{deleteError}</p> : null}
            <div className="flex gap-2">
              <Button type="submit" variant="destructive">
                确认删除
              </Button>
              <Button type="button" variant="outline" onClick={() => setConfirming(false)}>
                留下
              </Button>
            </div>
          </form>
        ) : (
          <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
            删除这个账号
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
