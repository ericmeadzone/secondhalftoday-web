import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export default function SettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
      <p className="mt-1 text-slate-600">
        Manage your account and preferences
      </p>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="font-semibold text-slate-900">Account</h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600">
            Account settings (profile, password, notifications) will appear here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
