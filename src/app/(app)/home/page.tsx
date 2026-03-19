import { Home as HomeIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { EmptyState } from "@/components/modules/EmptyState";
import { Card, CardContent } from "@/components/ui/Card";
import { HomeProjectList } from "@/components/modules/HomeProjectList";
import { EmailToFamilyDropdown } from "@/components/EmailToFamilyDropdown";
import { HomeTemplateButtons } from "./HomeTemplateButtons";
import { HomeAddProjectAccordion } from "@/components/modules/HomeAddProjectAccordion";
import {
  createHomeProject,
  toggleHomeProjectComplete,
  deleteHomeProject,
} from "./actions";
import { LoadDemoDataButton } from "@/components/LoadDemoDataButton";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: projectsData },
    { data: familyMembersData },
  ] = await Promise.all([
    user
      ? supabase
          .from("home_projects")
          .select("*")
          .eq("user_id", user.id)
          .order("due_date", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true })
      : { data: null },
    user
      ? supabase
          .from("family_members")
          .select("id, user_id, email, name, relationship, phone, roles, notes, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
      : { data: null },
  ]);

  const projects = projectsData ?? [];
  const familyMembers = familyMembersData ?? [];

  const homeEmailBody =
    projects.length > 0
      ? "My home projects & responsibilities:\n\n" +
        projects
          .map(
            (p) =>
              `• ${p.name} (${p.category})${p.due_date ? ` – due ${formatDate(p.due_date)}` : ""}${p.completed ? " – done" : ""}`
          )
          .join("\n") +
        "\n\n— Sent from Second Half Today"
      : "No home projects yet.\n\n— Sent from Second Half Today";

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Home</h1>
      <p className="mt-2 text-[15px] text-slate-700">
        Stay on top of repairs, maintenance, and safety - all in one private place.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <SectionHeader
          title="My tasks & repairs"
          description="Keep track of repairs, bills, and home to-dos"
        />
        <EmailToFamilyDropdown
          familyMembers={familyMembers}
          subject="My Home - projects & responsibilities"
          body={homeEmailBody}
          label="Email projects to family member"
          contextLabel="Share My Home with:"
        />
      </div>

      <div className="mt-4">
        {projects.length === 0 ? (
          <Card>
            <CardContent className="p-5">
              <EmptyState
                icon={<HomeIcon className="h-16 w-16 text-slate-400" />}
                title="No projects yet. Use a checklist below or add your own."
                description="You can mark items done when finished."
                action={<LoadDemoDataButton variant="outline" />}
              />
            </CardContent>
          </Card>
        ) : (
          <HomeProjectList
            projects={projects}
            onToggleComplete={toggleHomeProjectComplete}
            onDelete={deleteHomeProject}
          />
        )}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-slate-900">
          Quick-start checklists
        </h2>
        <p className="mt-2 text-base text-slate-600">
          Add a preset checklist with one click. You can edit or remove items
          anytime.
        </p>
        <div className="mt-3">
          <HomeTemplateButtons />
        </div>
      </div>

      <HomeAddProjectAccordion onSubmit={createHomeProject} />
    </div>
  );
}
