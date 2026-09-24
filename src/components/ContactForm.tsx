import { useState } from "react";
import { CONTACT_EMAIL, emailDraft } from "@/lib/email";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useI18n } from "@/lib/use-i18n";
import { Mail } from "lucide-react";

export function ContactForm({ planId, planName }: { planId?: string; planName?: string }) {
  const { t, lang } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (!name.trim() || message.trim().length < 5) {
        toast.error(t("contact.failed"));
        return;
      }
      window.location.href = emailDraft(
        CONTACT_EMAIL,
        `URAdvisor question${planName ? `: ${planName}` : ""}`,
        `${message.trim()}\n\nFrom: ${name.trim()}\nReply to: ${email.trim()}${planId ? `\nPlan: ${planId}` : ""}`,
      );
      setDone(true);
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
          ? "سنفتح مسودة في تطبيق البريد. راجعها وأرسلها بنفسك."
          : "We’ll open a draft in your email app. Review it and send it yourself."}{" "}
        <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
      </p>

      {done ? (
        <p className="mt-5 rounded-xl border border-success/40 bg-success/10 p-4 text-sm font-medium text-success">
          {lang === "ar"
            ? "المسودة جاهزة لتطبيق البريد؛ لم يتم إرسال أي رسالة بعد."
            : "Draft prepared for your email app. No message has been sent yet."}
        </p>
      ) : null}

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
            {lang === "ar" ? "افتح مسودة بريد" : "Open question in email"}
          </Button>
        </div>
      </form>
    </section>
  );
}
