import StudentGuard from "@/components/StudentGuard";
import ProfileTabs from "@/components/ProfileTabs";
import ProfileHeader from "@/components/ProfileHeader";

export default function ProfilPage() {
  return (
    <StudentGuard>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ProfileHeader />
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ProfileTabs />
        </div>
      </div>
    </StudentGuard>
  );
}
