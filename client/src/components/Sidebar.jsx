
import { NavLink, useNavigate } from "react-router-dom";

import {
  CalendarDays,
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  PlusCircle,
  X
} from "lucide-react";

const Sidebar = ({ mobileOpen, setMobileOpen }) => {
  const navigate = useNavigate();

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "My Events",
      path: "/events",
      icon: Calendar
    },
    {
      name: "Participants",
      path: "/participants",
      icon: Users
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings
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
          bg-white border-r border-slate-200
          flex flex-col transition-transform duration-300
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >

        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-100">

          <div className="flex items-center gap-3">

            <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
              <CalendarDays size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Event Platform
              </h1>

              <p className="text-[11px] text-slate-400">
                ORGANIZER WORKSPACE
              </p>
            </div>

          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-500"
          >
            <X size={20} />
          </button>

        </div>

        <div className="flex-1 px-4 py-7">

          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-4">
            Workspace
          </p>

          <nav className="space-y-2">

            {navigation.map((item) => {
              const Icon = item.icon;

              const available = [
                "/dashboard",
                "/events",
                "/participants",
                "/settings"
              ].includes(item.path);

              return (
                <NavLink
                  key={item.name}
                  to={available ? item.path : "/dashboard"}
                  onClick={(e) => {
                    if (!available) {
                      e.preventDefault();
                    }

                    setMobileOpen(false);
                  }}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-3 rounded-xl
                    text-sm font-medium transition
                    ${
                      isActive && available
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    }
                  `}
                >
                  <Icon size={19} />
                  {item.name}

                  {!available && (
                    <span className="ml-auto text-[9px] text-slate-400">
                      SOON
                    </span>
                  )}
                </NavLink>
              );
            })}

          </nav>

        </div>

        <div className="p-4 border-t border-slate-100">

          <div className="bg-indigo-50 rounded-xl p-4">

            <div className="text-indigo-700 font-semibold text-sm">
              Ready to host an event?
            </div>

            <p className="text-xs text-indigo-600 mt-1 mb-3">
              Create and publish your next event.
            </p>

            <button
              onClick={() => {
                navigate("/events/create");
                setMobileOpen(false);
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
            >
              <PlusCircle size={17} />
              Create Event
            </button>

          </div>

          <p className="text-center text-xs text-slate-400 mt-5">
            Event Platform v1.0
          </p>

        </div>

      </aside>
    </>
  );
};

export default Sidebar;
