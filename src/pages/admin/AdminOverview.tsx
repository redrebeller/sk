import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Users, Video, Star, Bell } from "lucide-react";

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
}

function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <div className="glass-glow rounded-xl p-6 hover:scale-105 transition-transform duration-300 preserve-3d group">
      <div className="flex items-center gap-4 transform-style-3d group-hover:translate-z-10">
        <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] transition-all">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground group-hover:text-white/80 transition-colors">{label}</p>
          <p className="text-2xl font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      // Get total users
      const { count: totalUsers } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      // Get editors count
      const { count: editorsCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "editor");

      // Get clients count
      const { count: clientsCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "client");

      // Get featured editors
      const { count: featuredCount } = await supabase
        .from("editors")
        .select("*", { count: "exact", head: true })
        .eq("featured", true);

      return {
        totalUsers: totalUsers || 0,
        editors: editorsCount || 0,
        clients: clientsCount || 0,
        featured: featuredCount || 0,
      };
    },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} />
        <StatCard icon={Video} label="Editors" value={stats?.editors || 0} />
        <StatCard icon={Users} label="Clients" value={stats?.clients || 0} />
        <StatCard icon={Star} label="Featured Editors" value={stats?.featured || 0} />
      </div>

      <div className="glass rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/users"
            className="p-4 rounded-lg border border-border hover:border-foreground/50 transition-colors"
          >
            <Users className="h-5 w-5 mb-2" />
            <p className="font-medium">Manage Users</p>
            <p className="text-sm text-muted-foreground">
              View and manage all platform users
            </p>
          </a>
          <a
            href="/admin/featured"
            className="p-4 rounded-lg border border-border hover:border-foreground/50 transition-colors"
          >
            <Star className="h-5 w-5 mb-2" />
            <p className="font-medium">Featured Editors</p>
            <p className="text-sm text-muted-foreground">
              Manage homepage featured editors
            </p>
          </a>
          <a
            href="/admin/settings"
            className="p-4 rounded-lg border border-border hover:border-foreground/50 transition-colors"
          >
            <Bell className="h-5 w-5 mb-2" />
            <p className="font-medium">Site Settings</p>
            <p className="text-sm text-muted-foreground">
              Configure site branding and hero
            </p>
          </a>
        </div>
      </div>
    </div>
  );
}
