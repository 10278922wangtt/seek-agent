"use client";

import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function speakJapanese(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

export function SpeakButton({ text }: { text: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="shrink-0"
      aria-label="朗读日语"
      onClick={() => speakJapanese(text)}
    >
      <Volume2 />
    </Button>
  );
}
