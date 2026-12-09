"use client";

import { SingletonForm, type FormSection } from "@/components/admin/SingletonForm";

const sections: FormSection[] = [
  {
    title: "Identity",
    description: "Shown in the hero, navigation and footer.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "initials", label: "Initials / logo", type: "text", required: true, help: "Up to 4 characters." },
      { name: "title", label: "Professional title", type: "text", bilingual: true, required: true },
      { name: "intro", label: "Short introduction (hero)", type: "textarea", bilingual: true, rows: 3 },
      { name: "avatar", label: "Profile photo", type: "image", span: 2 },
    ],
  },
  {
    title: "Availability & location",
    fields: [
      { name: "is_available", label: "Available for new work", type: "switch" },
      { name: "years_experience", label: "Years of experience", type: "number" },
      { name: "availability", label: "Availability text", type: "text", bilingual: true },
      { name: "location", label: "Location", type: "text", bilingual: true },
      { name: "timezone", label: "Timezone label", type: "text", placeholder: "UTC+5" },
    ],
  },
  {
    title: "About me",
    description: "Content of the About section. Separate paragraphs with an empty line.",
    fields: [
      { name: "story", label: "Personal story", type: "textarea", bilingual: true, rows: 6 },
      { name: "philosophy", label: "Development philosophy", type: "textarea", bilingual: true, rows: 3 },
      { name: "approach", label: "Working approach", type: "textarea", bilingual: true, rows: 3 },
      { name: "goals", label: "Professional goals", type: "textarea", bilingual: true, rows: 3 },
      { name: "interests", label: "Areas of interest", type: "textarea", bilingual: true, rows: 4, help: "One per line." },
    ],
  },
  {
    title: "Contact & social",
    fields: [
      { name: "email", label: "Public email", type: "email" },
      { name: "github_url", label: "GitHub", type: "url", placeholder: "https://github.com/..." },
      { name: "instagram_url", label: "Instagram", type: "url", placeholder: "https://instagram.com/..." },
      { name: "telegram_url", label: "Telegram", type: "url", placeholder: "https://t.me/..." },
      { name: "twitter_url", label: "X / Twitter", type: "url", placeholder: "https://x.com/..." },
    ],
  },
  {
    title: "CV",
    fields: [{ name: "cv_file", label: "CV (PDF)", type: "file", span: 2, help: "Enables the Download CV button in the hero." }],
  },
];

export default function ProfileAdminPage() {
  return (
    <SingletonForm
      title="Profile"
      description="Your personal information across the portfolio."
      endpoint="admin/profile/"
      sections={sections}
    />
  );
}
