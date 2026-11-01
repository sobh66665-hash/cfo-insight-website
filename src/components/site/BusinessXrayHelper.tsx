import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUp, LoaderCircle, Square, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { helperCopy, helperInput } from "@/lib/business-xray-helper";
import { useLang, useT } from "@/lib/i18n";

export function BusinessXrayHelper() {
  const { lang } = useLang();
  const t = useT(helperCopy);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ text: string | null; lang: "en" | "ar" } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    const input = helperInput.safeParse({ question, lang });
    if (!input.success) {
      setError(t.invalid);
      return;
    }
    setAnswer(null);
    setError("");
    setPending(true);
    const controller = new AbortController();
    abort.current = controller;
    try {
      const response = await fetch("/api/public/business-xray-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.data),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (!response.ok) {
        const body = await response.json();
        throw new Error(typeof body.error === "string" ? body.error : t.error);
      }
      if (!response.body) throw new Error(t.error);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;
      while (true) {
        const chunk = await reader.read();
        if (controller.signal.aborted) {
          await reader.cancel();
          return;
        }
        buffer += decoder.decode(chunk.value, { stream: !chunk.done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const value = JSON.parse(line);
          if (value.type === "answer") {
            setAnswer({ text: value.text, lang: input.data.lang });
            completed = true;
          }
          if (value.type === "error") throw new Error(value.error || t.error);
          if (value.type === "stopped") throw new Error(t.stopped);
        }
        if (chunk.done) break;
      }
      if (!completed) throw new Error(t.error);
    } catch (failure) {
      setError(
        controller.signal.aborted
          ? t.stopped
          : failure instanceof Error
            ? failure.message
            : t.error,
      );
    } finally {
      if (abort.current === controller) {
        setPending(false);
        abort.current = null;
      }
    }
  }

  return (
    <section className="border-t bg-secondary">
      <div className="container-page py-12 md:py-16">
        <div className="max-w-3xl">
          <MessageCircle className="h-6 w-6 text-primary" aria-hidden />
          <h2 className="mt-3 text-3xl font-semibold tracking-normal">{t.title}</h2>
          <p id="xray-question-note" className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {t.note}
          </p>
          <form onSubmit={ask} className="mt-6">
            <label htmlFor="xray-question" className="mb-2 block text-sm font-medium">
              {t.label}
            </label>
            <textarea
              id="xray-question"
              className="field min-h-24"
              rows={3}
              maxLength={600}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              aria-describedby="xray-question-note"
              disabled={pending}
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{question.length}/600</span>
              {pending ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    abort.current?.abort();
                    setPending(false);
                    setError(t.stopped);
                  }}
                >
                  <Square aria-hidden />
                  {t.stop}
                </Button>
              ) : (
                <Button type="submit">
                  <ArrowUp aria-hidden />
                  {t.ask}
                </Button>
              )}
            </div>
          </form>
          <div className="mt-6" aria-live="polite" aria-busy={pending}>
            {pending && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden />
                {t.waiting}
              </p>
            )}
            {answer && (
              <div lang={answer.lang} dir={answer.lang === "ar" ? "rtl" : "ltr"}>
                <p className="whitespace-pre-line leading-relaxed">
                  {answer.text ?? helperCopy[answer.lang].contact}
                </p>
                {answer.text && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {helperCopy[answer.lang].source}
                  </p>
                )}
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {(error || answer?.text === null) && (
              <Button asChild variant="outline" className="mt-4">
                <Link to="/contact">{t.contactAction}</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
