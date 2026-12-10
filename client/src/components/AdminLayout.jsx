
import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

import AdminSidebar from "./AdminSidebar";
import { useAdminAuth } from "../context/AdminAuthContext";

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const { admin, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutAdmin();
      toast.success("Admin logged out successfully.");
      navigate("/admin/login", { replace: true });
    } catch (error) {
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={handleLogout}
      />

      <div className="lg:ml-64 min-h-screen">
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
                PLATFORM ADMINISTRATION
              </p>

              <h2 className="font-semibold text-slate-800">
                Control Center
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {admin?.name}
              </p>
              <p className="text-xs text-slate-400">
                Platform Administrator
              </p>
            </div>
          </div>
        </header>

        <main className="p-5 md:p-8 max-w-[1600px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
