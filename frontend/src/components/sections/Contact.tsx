"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { SocialLinks } from "@/components/site/SocialLinks";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/provider";
import { PUBLIC_API_URL } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/api";

import { PREFILL_EVENT } from "./Services";

const buildSchema = (t: Dictionary["contact"]["errors"]) =>
  z.object({
    name: z.string().trim().min(2, t.name).max(120, t.tooLong),
    email: z.string().trim().email(t.email).max(254, t.tooLong),
    subject: z.string().trim().min(3, t.subject).max(200, t.tooLong),
    message: z.string().trim().min(10, t.message).max(5000, t.tooLong),
    website: z.string().optional(),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;
type Status = { state: "idle" | "success" | "error"; message?: string };

function Radar() {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[300px]">
      {[1, 0.75, 0.5, 0.25].map((scale) => (
        <span
          key={scale}
          className="absolute rounded-full border border-white/[0.08]"
          style={{ inset: `${((1 - scale) / 2) * 100}%` }}
        />
      ))}
      <span className="absolute inset-x-0 top-1/2 h-px bg-white/[0.06]" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-white/[0.06]" />
      <span
        className="absolute inset-0 animate-[spin_6s_linear_infinite] rounded-full"
        style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgba(54,214,176,0.25) 40deg, transparent 60deg)" }}
      />
      <span className="absolute left-[64%] top-[30%] size-1.5 rounded-full bg-accent shadow-[0_0_12px_#36d6b0]" />
      <span className="absolute left-[30%] top-[62%] size-1 rounded-full bg-accent-2 shadow-[0_0_10px_#65a8ff]" />
      <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_20px_#36d6b0]" />
    </div>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="label-mono text-[10px]">
        {label}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[12px] text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Contact({ profile, index = "06" }: { profile: Profile; index?: string }) {
  const { t, lang } = useI18n();
  const schema = useMemo(() => buildSchema(t.contact.errors), [t]);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", subject: "", message: "", website: "" },
  });

  useEffect(() => {
    const onPrefill = (event: Event) => {
      const subject = (event as CustomEvent<string>).detail;
      if (subject) setValue("subject", subject, { shouldValidate: false });
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, [setValue]);

  const onSubmit = async (values: FormValues) => {
    setStatus({ state: "idle" });
    try {
      const res = await fetch(`${PUBLIC_API_URL}/api/public/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...values, language: lang }),
      });
      if (res.status === 201) {
        setStatus({ state: "success", message: t.contact.success });
        reset();
        return;
      }
      if (res.status === 429) {
        setStatus({ state: "error", message: t.contact.throttled });
        return;
      }
      if (res.status === 400) {
        const data = (await res.json().catch(() => ({}))) as Record<string, string[]>;
        let mapped = false;
        (["name", "email", "subject", "message"] as const).forEach((field) => {
          if (data[field]?.length) {
            setError(field, { message: data[field][0] });
            mapped = true;
          }
        });
        if (mapped) return;
      }
      setStatus({ state: "error", message: t.contact.error });
    } catch {
      setStatus({ state: "error", message: t.contact.error });
    }
  };

  const fieldProps = (name: keyof FormValues) => ({
    id: `contact-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <section id="contact" className="relative isolate overflow-hidden py-20 md:py-24 2xl:py-32">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_30%_50%,black_10%,transparent_70%)]" />
        <div className="absolute -left-32 top-1/3 h-[520px] w-[520px] rounded-full bg-accent/[0.07] blur-[140px]" />
      </div>

      <div className="container-page">
        <div className="overflow-hidden rounded-[18px] border border-line bg-bg-2/70 backdrop-blur-sm">
          <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            {/* CTA */}
            <div className="relative flex flex-col border-b border-line p-7 md:p-10 2xl:p-12 lg:border-b-0 lg:border-r">
              <Reveal>
                <p className="label-mono mb-6 flex items-center gap-3">
                  <span className="text-accent">{"//"} {index}</span>
                  <span className="h-px w-8 bg-line-strong" />
                  {t.contact.kicker}
                </p>
                <h2 className="text-[clamp(2.1rem,min(4.4vw,8.5vh),4.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
                  {t.contact.headline1}
                  <br />
                  <span className="text-gradient">{t.contact.headline2}</span>
                  <span className="ml-1 inline-block h-[0.8em] w-[0.08em] translate-y-[0.08em] animate-pulse bg-accent align-baseline" aria-hidden />
                </h2>
                <p className="mt-6 max-w-md text-pretty leading-relaxed text-muted">{t.contact.lead}</p>
              </Reveal>

              <div className="mt-10 grid items-end gap-10 sm:grid-cols-[1fr_auto] lg:mt-auto lg:pt-12">
                <Reveal delay={0.1}>
                  {profile.email && (
                    <>
                      <p className="label-mono mb-3 text-[10px]">{t.contact.or}</p>
                      <a
                        href={`mailto:${profile.email}`}
                        className="group inline-flex items-center gap-2 break-all text-lg font-medium transition-colors hover:text-accent md:text-xl"
                      >
                        <Mail className="size-5 shrink-0 text-accent" />
                        {profile.email}
                        <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    </>
                  )}
                  <SocialLinks profile={profile} className="mt-5" />
                </Reveal>
                <div className="hidden w-[180px] sm:block">
                  <Radar />
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-7 md:p-10 2xl:p-12">
              <AnimatePresence mode="wait">
                {status.state === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex h-full min-h-[420px] flex-col items-center justify-center text-center"
                    role="status"
                  >
                    <span className="mb-6 flex size-16 items-center justify-center rounded-full border border-accent/40 bg-accent/10 shadow-[0_0_40px_-6px_rgba(54,214,176,0.6)]">
                      <CheckCircle2 className="size-7 text-accent" />
                    </span>
                    <p className="max-w-sm text-pretty text-lg">{status.message}</p>
                    <Button variant="outline" className="mt-8" onClick={() => setStatus({ state: "idle" })}>
                      {t.contact.sendAnother}
                    </Button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="flex flex-col gap-5"
                  >
                    {/* honeypot: hidden from people, tempting for bots */}
                    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label htmlFor="contact-website">Website</label>
                      <input id="contact-website" tabIndex={-1} autoComplete="off" {...register("website")} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="contact-name" label={t.contact.name} error={errors.name?.message}>
                        <input
                          {...register("name")}
                          {...fieldProps("name")}
                          autoComplete="name"
                          placeholder={t.contact.namePh}
                          className="field"
                        />
                      </Field>
                      <Field id="contact-email" label={t.contact.email} error={errors.email?.message}>
                        <input
                          {...register("email")}
                          {...fieldProps("email")}
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          placeholder={t.contact.emailPh}
                          className="field"
                        />
                      </Field>
                    </div>
                    <Field id="contact-subject" label={t.contact.subject} error={errors.subject?.message}>
                      <input
                        {...register("subject")}
                        {...fieldProps("subject")}
                        placeholder={t.contact.subjectPh}
                        className="field"
                      />
                    </Field>
                    <Field id="contact-message" label={t.contact.message} error={errors.message?.message}>
                      <textarea
                        {...register("message")}
                        {...fieldProps("message")}
                        rows={6}
                        placeholder={t.contact.messagePh}
                        className="field min-h-[120px] resize-y 2xl:min-h-[150px]"
                      />
                    </Field>

                    <AnimatePresence>
                      {status.state === "error" && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger"
                        >
                          <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          {status.message}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                      className={cn("mt-1 w-full", isSubmitting && "opacity-80")}
                      icon={isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    >
                      {isSubmitting ? t.contact.sending : t.contact.send}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
