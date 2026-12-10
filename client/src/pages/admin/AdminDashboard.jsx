
import { useEffect, useState, useCallback } from "react";
import {
  Building2,
  Building,
  CalendarDays,
  Users,
  UserCheck,
  RefreshCw,
  TrendingUp
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/admin/dashboard/stats");

      setStats(response.data.stats);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    {
      title: "Total Organizations",
      value: stats?.totalOrganizations,
      icon: Building2,
      color: "bg-blue-50 text-blue-600"
    },
    {
      title: "Active Organizations",
      value: stats?.activeOrganizations,
      icon: Building,
      color: "bg-emerald-50 text-emerald-600"
    },
    {
      title: "Total Events",
      value: stats?.totalEvents,
      icon: CalendarDays,
      color: "bg-violet-50 text-violet-600"
    },
    {
      title: "Published Events",
      value: stats?.publishedEvents,
      icon: TrendingUp,
      color: "bg-amber-50 text-amber-600"
    },
    {
      title: "Total Registrations",
      value: stats?.totalRegistrations,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600"
    },
    {
      title: "Active Participants",
      value: stats?.registeredParticipants,
      icon: UserCheck,
      color: "bg-pink-50 text-pink-600"
    }
  ];

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Platform Overview
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor organizations, events and registrations across your platform.
          </p>
        </div>

        <button
          onClick={() => fetchStats(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* Statistics */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="bg-white border border-slate-200 rounded-2xl p-6 animate-pulse"
            >
              <div className="h-10 w-10 bg-slate-100 rounded-xl mb-5" />
              <div className="h-4 w-32 bg-slate-100 rounded mb-3" />
              <div className="h-8 w-20 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">

                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                    <Icon size={23} />
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    Platform
                  </span>

                </div>

                <p className="text-sm font-medium text-slate-500 mt-5">
                  {card.title}
                </p>

                <h2 className="text-3xl font-bold text-slate-900 mt-2">
                  {Number(card.value ?? 0).toLocaleString("en-IN")}
                </h2>

              </div>
            );
          })}

        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-slate-600">
            Dashboard statistics could not be loaded.
          </p>

          <button
            onClick={() => fetchStats()}
            className="mt-4 text-indigo-600 font-semibold text-sm"
          >
            Try again
          </button>
        </div>
      )}

      {/* Platform information */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">

        <h2 className="text-lg font-bold text-slate-900">
          Platform Administration
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Use the administration panel to manage registered organizations,
          monitor events and maintain platform standards.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 mt-6">

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500">
              Inactive Organizations
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {(stats?.inactiveOrganizations ?? 0).toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500">
              Published Events
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {(stats?.publishedEvents ?? 0).toLocaleString("en-IN")}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
