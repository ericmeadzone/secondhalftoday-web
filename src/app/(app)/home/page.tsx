import { Home as HomeIcon } from "lucide-react";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { EmptyState } from "@/components/modules/EmptyState";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { HomeProjectForm } from "@/components/modules/HomeProjectForm";
import { HomeProjectList } from "@/components/modules/HomeProjectList";

export default async function HomePage() {
  // TODO: Fetch projects from Supabase
  const projects: Array<{
    id: string;
    user_id: string;
    name: string;
    category: "bill" | "maintenance" | "document" | "other";
    due_date: string | null;
    notes: string | null;
    completed: boolean;
    created_at: string;
    updated_at: string;
  }> = [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Home</h1>
      <p className="mt-1 text-slate-600">
        Bills, maintenance, and home responsibilities
      </p>

      <Card className="mt-8">
        <CardHeader>
          <SectionHeader
            title="Projects & responsibilities"
            description="Track bills, maintenance, and documents"
          />
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <HomeProjectForm
              onSubmit={async (/* data */) => {
                "use server";
                // TODO: Insert into Supabase
              }}
            />
            {projects.length === 0 ? (
              <EmptyState
                icon={<HomeIcon className="h-12 w-12" />}
                title="No projects yet"
                description="Add a bill, maintenance task, or document to track"
              />
            ) : (
              <HomeProjectList projects={projects} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
