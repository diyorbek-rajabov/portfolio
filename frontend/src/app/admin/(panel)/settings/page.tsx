"use client";

import { KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { FieldShell } from "@/components/admin/fields";
import { SingletonForm, type FormSection } from "@/components/admin/SingletonForm";
import { Button } from "@/components/ui/Button";
import { adminApi, ApiError, errorMessage } from "@/lib/admin/client";

const sections: FormSection[] = [
  {
    title: "SEO",
    description: "Title and description used by search engines and link previews.",
    fields: [
      { name: "seo_title", label: "SEO title", type: "text", bilingual: true },
      { name: "seo_description", label: "SEO description", type: "textarea", bilingual: true, rows: 3 },
      { name: "og_image", label: "Social preview image (1200×630)", type: "image", span: 2 },
    ],
  },
  {
    title: "Website",
    fields: [
      {
        name: "default_language",
        label: "Default language",
        type: "select",
        required: true,
        options: [
          { value: "uz", label: "O'zbekcha" },
          { value: "en", label: "English" },
        ],
        help: "Used for first-time visitors.",
      },
      { name: "site_url", label: "Public site URL", type: "url", placeholder: "https://example.com" },
      { name: "show_education", label: "Show education in About", type: "switch" },
      { name: "notify_on_message", label: "Email me about new messages", type: "switch" },
    ],
  },
];

function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const local: Record<string, string> = {};
    if (!current) local.current_password = "Required.";
    if (next.length < 10) local.new_password = "Use at least 10 characters.";
    if (next !== confirm) local.confirm = "Passwords do not match.";
    setErrors(local);
    if (Object.keys(local).length) return;
    setSaving(true);
    try {
      await adminApi.post("auth/change-password/", { current_password: current, new_password: next });
      toast.success("Password updated");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-10 rounded-[14px] border border-line bg-card">
      <header className="flex items-center gap-2 border-b border-line px-6 py-4">
        <KeyRound className="size-4 text-accent" />
        <h2 className="text-[15px] font-semibold">Change password</h2>
      </header>
      <form onSubmit={submit} noValidate className="grid gap-5 p-6 md:grid-cols-3">
        <FieldShell id="pw-current" label="Current password" error={errors.current_password}>
          <input id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className="field" />
        </FieldShell>
        <FieldShell id="pw-new" label="New password" error={errors.new_password}>
          <input id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className="field" />
        </FieldShell>
        <FieldShell id="pw-confirm" label="Confirm new password" error={errors.confirm}>
          <input id="pw-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" />
        </FieldShell>
        <div className="md:col-span-3">
          <Button type="submit" variant="outline" disabled={saving} icon={saving ? <Loader2 className="size-4 animate-spin" /> : undefined}>
            Update password
          </Button>
        </div>
      </form>
    </section>
  );
}

export default function SettingsAdminPage() {
  return (
    <SingletonForm title="Site settings" description="SEO and website configuration." endpoint="admin/site-settings/" sections={sections}>
      <ChangePassword />
    </SingletonForm>
  );
}
