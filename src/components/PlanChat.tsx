import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Streamdown } from "streamdown";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/use-i18n";
import { useCatalog } from "@/lib/catalog-context";
import { planGuide } from "@/lib/plan-guide";

export function PlanChat() {
  const { plans, local } = useCatalog();
  const { t, lang, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat", body: { language: lang } }),
    [lang],
  );

  const { messages, setMessages, sendMessage, status, error, stop, regenerate, clearError } =
    useChat({ transport });

  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (open) textareaRef.current?.focus();
  }, [open, busy]);

  const send = (text: string) => {
    const value = text.trim();
    if (!value || busy) return;
    if (local) {
      setMessages((previous) => [
        ...previous,
        { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: value }] },
        {
          id: crypto.randomUUID(),
          role: "assistant",
          parts: [
            {
              type: "text",
              text: planGuide(
                value,
                lang,
                plans,
                messages
                  .slice(-2)
                  .map((m) =>
                    m.parts
                      .filter((p) => p.type === "text")
                      .map((p) => p.text)
                      .join(" "),
                  )
                  .join(" "),
              ),
            },
          ],
        },
      ]);
    } else {
      void sendMessage({ text: value }).catch(() => undefined);
    }
    setInput("");
  };

  const suggestions = [t("chat.s1"), t("chat.s2"), t("chat.s3")];

  return (
    <div
      dir={dir}
      className="z-[60] mx-5 my-6 flex flex-col items-stretch gap-3 lg:fixed lg:bottom-5 lg:right-5 lg:m-0 lg:items-end lg:rtl:left-5 lg:rtl:right-auto lg:rtl:items-start"
    >
      {open && (
        <div
          role="region"
          aria-label={t("chat.title")}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className={cn(
            "flex h-[min(34rem,calc(100vh-8rem))] w-full flex-col lg:w-[min(24rem,calc(100vw-2.5rem))]",
            "overflow-hidden rounded-2xl border border-border bg-card shadow-2xl",
            "origin-bottom-right animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-200",
          )}
        >
          <header className="border-b border-border px-4 py-3">
            <p className="eyebrow text-muted-foreground">{t("chat.eyebrow")}</p>
            <h2 className="font-display text-base font-semibold">{t("chat.title")}</h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy || !messages.length}
              onClick={() => {
                setMessages([]);
                clearError();
              }}
            >
              {lang === "ar" ? "مسح المحادثة" : "Clear conversation"}
            </Button>
          </header>

          <Conversation className="flex-1">
            <ConversationContent className="gap-5 p-4">
              {messages.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("chat.intro")}</p>
              )}

              {messages.map((message) => {
                const text = message.parts
                  .map((part) => (part.type === "text" ? part.text : ""))
                  .join("");
                if (!text) return null;
                return (
                  <div
                    key={message.id}
                    className={cn(
                      "text-sm break-words",
                      message.role === "user" && "rounded-xl bg-secondary p-3",
                    )}
                  >
                    <Streamdown>{text}</Streamdown>
                  </div>
                );
              })}

              {status === "submitted" && (
                <Shimmer className="text-sm">{t("chat.thinking")}</Shimmer>
              )}

              {error && (
                <div role="alert" className="space-y-2">
                  <p className="text-sm text-destructive">{t("chat.error")}</p>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      void regenerate().catch(() => undefined);
                    }}
                  >
                    {lang === "ar" ? "حاول مجدداً" : "Try again"}
                  </Button>
                </div>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border p-3">
            {/* Floating quick-question chips — always within reach above the composer */}
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  disabled={busy}
                  className="shrink-0 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
            <PromptInput
              onSubmit={(_message, event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <PromptInputTextarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.currentTarget.value)}
                placeholder={t("chat.placeholder")}
                maxLength={8000}
              />
              <PromptInputFooter className="justify-end">
                <PromptInputSubmit
                  status={status}
                  onStop={() => {
                    void stop();
                  }}
                  disabled={!busy && !input.trim()}
                  aria-label={
                    busy
                      ? lang === "ar"
                        ? "إيقاف الإجابة"
                        : "Stop response"
                      : lang === "ar"
                        ? "إرسال"
                        : "Send"
                  }
                />
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-2 text-[0.6875rem] text-muted-foreground">{t("chat.disclaimer")}</p>
          </div>
        </div>
      )}

      <Button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t("chat.close") : t("chat.open")}
        aria-expanded={open}
        className={cn(
          "h-12 w-full rounded-xl shadow-lg transition-transform hover:scale-105 lg:h-14 lg:w-14 lg:rounded-full",
          !open && "lg:animate-[chat-float_3.5s_ease-in-out_infinite]",
        )}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        <span className="lg:sr-only">{open ? t("chat.close") : t("chat.open")}</span>
      </Button>
    </div>
  );
}
