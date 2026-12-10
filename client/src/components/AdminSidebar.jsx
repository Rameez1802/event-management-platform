
import { NavLink, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Building2,
  CalendarDays,
  X,
  LogOut
} from "lucide-react";

const AdminSidebar = ({ mobileOpen, setMobileOpen, onLogout }) => {
  const navigate = useNavigate();

  const navigation = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Organizations",
      path: "/admin/organizations",
      icon: Building2
    },
    {
      name: "Event Moderation",
      path: "/admin/events",
      icon: CalendarDays
    }
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-64
          bg-slate-950 text-white flex flex-col
          transition-transform duration-300
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="h-20 px-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h1 className="font-bold text-base">
                Event Platform
              </h1>
              <p className="text-[10px] text-slate-400 tracking-wider">
                ADMINISTRATION
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 px-4 py-7">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-4">
            Platform Management
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  end
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-3 rounded-xl
                    text-sm font-medium transition
                    ${
                      isActive
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }
                  `}
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition"
          >
            <LogOut size={19} />
            Logout
          </button>

          <p className="text-center text-xs text-slate-600 mt-5">
            Admin Portal v1.0
          </p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
