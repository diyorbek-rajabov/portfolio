import { notFound } from "next/navigation";

import { ProjectEditor } from "@/components/admin/ProjectEditor";

export default async function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric <= 0) notFound();
  return <ProjectEditor id={numeric} />;
}
