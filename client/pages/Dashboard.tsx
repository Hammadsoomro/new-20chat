import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  MessageCircle,
  LogOut,
  Settings,
  Users,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="flex h-screen bg-gray-100">
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shadow-lg`}
      >
        <div className="p-4 flex items-center justify-between border-b border-gray-200">
          {sidebarOpen && (
            <h1 className="text-xl font-bold text-blue-600">TeamChat</h1>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem
            icon={<MessageCircle className="w-5 h-5" />}
            label="Messages"
            active
            onClick={() => navigate("/chat")}
            sidebarOpen={sidebarOpen}
          />
          <NavItem
            icon={<Users className="w-5 h-5" />}
            label="Team"
            onClick={() => navigate("/chat")}
            sidebarOpen={sidebarOpen}
          />
          {isAdmin && (
            <NavItem
              icon={<Settings className="w-5 h-5" />}
              label="Admin Settings"
              onClick={() => navigate("/admin/settings")}
              sidebarOpen={sidebarOpen}
            />
          )}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          <div
            className={`flex items-center gap-3 p-2 ${sidebarOpen ? "bg-gray-100" : ""} rounded-lg`}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500">{user?.role}</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && "Logout"}
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-2">Welcome</p>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {user?.name}
                  </h2>
                </div>
                <MessageCircle className="w-12 h-12 text-blue-600 opacity-20" />
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-2">Role</p>
                  <h2 className="text-2xl font-bold text-gray-900 capitalize">
                    {user?.role}
                  </h2>
                </div>
                <Users className="w-12 h-12 text-purple-600 opacity-20" />
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-2">Team ID</p>
                  <h2 className="text-lg font-bold text-gray-900 truncate">
                    {user?.teamId}
                  </h2>
                </div>
                <Settings className="w-12 h-12 text-green-600 opacity-20" />
              </div>
            </Card>
          </div>

          <Card className="p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => navigate("/chat")}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      Start Messaging
                    </h4>
                    <p className="text-sm text-gray-600">
                      Chat with your team members
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                </div>
              </button>

              {isAdmin && (
                <button
                  onClick={() => navigate("/admin/settings")}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        Team Management
                      </h4>
                      <p className="text-sm text-gray-600">
                        Manage team members
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                  </div>
                </button>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  sidebarOpen: boolean;
}

function NavItem({ icon, label, active, onClick, sidebarOpen }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition ${
        active ? "bg-blue-100 text-blue-600" : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      {icon}
      {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}
