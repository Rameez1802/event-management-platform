
import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu, Bell, LogOut, Building2 } from "lucide-react";

import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const { organization, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleComingSoon = () => {
      toast("This module will be available in upcoming steps.");
    };

    const handleCreateEvent = () => {
      toast("Event creation is coming in Step 4.");
    };

    window.addEventListener(
      "event-platform-coming-soon",
      handleComingSoon
    );

    window.addEventListener(
      "event-platform-create-event",
      handleCreateEvent
    );

    return () => {
      window.removeEventListener(
        "event-platform-coming-soon",
        handleComingSoon
      );

      window.removeEventListener(
        "event-platform-create-event",
        handleCreateEvent
      );
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully!");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main content */}
      <div className="lg:ml-64 min-h-screen">

        {/* Topbar */}
        <header className="h-20 bg-white border-b border-slate-200 px-5 md:px-8 flex items-center justify-between sticky top-0 z-30">

          <div className="flex items-center gap-4">

            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-slate-600"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs text-slate-400">
                ORGANIZATION WORKSPACE
              </p>

              <h2 className="font-semibold text-slate-800">
                Dashboard
              </h2>
            </div>

          </div>

          <div className="flex items-center gap-3 md:gap-5">

            <button
              className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              title="Notifications"
              onClick={() => toast("No new notifications.")}
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-600 border-2 border-white" />
            </button>

            <div className="hidden sm:flex items-center gap-3 border-l border-slate-200 pl-5">

              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center overflow-hidden text-indigo-600">
                {organization?.logo ? (
                  <img
                    src={organization.logo}
                    alt="Organization"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 size={20} />
                )}
              </div>

              <div className="max-w-36">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {organization?.organizationName}
                </p>

                <p className="text-xs text-slate-400 truncate">
                  Organization
                </p>
              </div>

            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              className="flex items-center gap-2 text-slate-500 hover:text-red-600 p-2 rounded-lg hover:bg-red-50"
            >
              <LogOut size={19} />
              <span className="hidden md:inline text-sm">
                Logout
              </span>
            </button>

          </div>

        </header>

        {/* Page content */}
        <main className="p-5 md:p-8 max-w-[1600px] mx-auto">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;
