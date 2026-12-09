import { ButtonLink } from "@/components/ui/Button";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-6">
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />
      <div className="relative text-center">
        <p className="label-mono mb-6 text-accent">{"// error 404"}</p>
        <h1 className="text-[clamp(5rem,18vw,11rem)] font-semibold leading-none tracking-[-0.06em] text-gradient">404</h1>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">{t.common.notFoundTitle}</h2>
        <p className="mx-auto mt-3 max-w-sm text-muted">{t.common.notFoundText}</p>
        <ButtonLink href="/" className="mt-8" arrow>
          {t.common.home}
        </ButtonLink>
      </div>
    </main>
  );
}
