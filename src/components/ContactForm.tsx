import { useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/email";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useI18n } from "@/lib/use-i18n";
import { submitContactMessage } from "@/lib/contact.functions";
import { Mail } from "lucide-react";

export function ContactForm({ planId, planName }: { planId?: string; planName?: string }) {
  const { t, lang } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [failure, setFailure] = useState("");
  const attempt = useRef<{ body: string; id: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (!name.trim() || message.trim().length < 5) {
        toast.error(t("contact.failed"));
        return;
      }
      const body = JSON.stringify({ name, email, message, planId, planName, lang });
      if (attempt.current?.body !== body) attempt.current = { body, id: crypto.randomUUID() };
      const result = await submitContactMessage({
        data: {
          name,
          email,
          message,
          planId,
          planName,
          lang,
          website: "",
          requestId: attempt.current.id,
        },
      });
      setDone(result.ok);
      setFailure(
        result.ok
          ? ""
          : lang === "ar"
            ? "لم يُرسل السؤال. خدمة البريد غير متاحة حالياً؛ تواصل عبر عنوان البريد أدناه."
            : "Question not sent. Email service is unavailable; use the email address above.",
      );
    } catch {
      toast.error(t("contact.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="ask" className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
        <Mail aria-hidden="true" className="size-5 text-primary" />
        {t("contact.title")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {lang === "ar"
          ? "أرسل سؤالك إلى فريق مرشد الباقات."
          : "Send your question to the URAdvisor team."}{" "}
        <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
      </p>

      {done ? (
        <p className="mt-5 rounded-xl border border-success/40 bg-success/10 p-4 text-sm font-medium text-success">
          {lang === "ar"
            ? "قبلت خدمة البريد سؤالك للإرسال؛ لم يُؤكد الوصول إلى صندوق الوارد بعد."
            : "Email provider accepted your question; inbox delivery is not yet confirmed."}
        </p>
      ) : null}

      <p role="status" className="mt-3 text-sm text-destructive">
        {failure}
      </p>
      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">{t("contact.name")}</Label>
          <Input
            id="contact-name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-email">{t("contact.email")}</Label>
          <Input
            id="contact-email"
            dir="ltr"
            type="email"
            required
            maxLength={255}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="contact-message">{t("contact.message")}</Label>
          <Textarea
            id="contact-message"
            required
            minLength={5}
            maxLength={2000}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy}>
            {lang === "ar" ? "إرسال السؤال" : "Send question"}
          </Button>
        </div>
      </form>
    </section>
  );
}
