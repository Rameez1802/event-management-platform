
import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  Mail,
  Phone,
  CalendarDays,
  Users,
  Power,
  X,
  Eye
} from "lucide-react";

import toast from "react-hot-toast";
import api from "../../services/api";

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrganizations = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/admin/organizations");

      setOrganizations(response.data.organizations || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to load organizations."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleStatusChange = async (organization) => {
    const nextStatus = !organization.isActive;

    const confirmed = window.confirm(
      nextStatus
        ? `Activate ${organization.organizationName}?`
        : `Deactivate ${organization.organizationName}? They will lose access to their organizer account.`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(organization._id);

      const response = await api.patch(
        `/admin/organizations/${organization._id}/status`,
        { isActive: nextStatus }
      );

      setOrganizations((previous) =>
        previous.map((item) =>
          item._id === organization._id
            ? {
                ...item,
                ...response.data.organization
              }
            : item
        )
      );

      setSelectedOrganization((previous) =>
        previous?._id === organization._id
          ? {
              ...previous,
              ...response.data.organization
            }
          : previous
      );

      toast.success(response.data.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to update organization status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrganizations = organizations.filter((organization) => {
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      organization.organizationName?.toLowerCase().includes(searchValue) ||
      organization.email?.toLowerCase().includes(searchValue) ||
      organization.phone?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && organization.isActive) ||
      (statusFilter === "inactive" && !organization.isActive);

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Organizations
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage all organizations registered on your platform.
          </p>
        </div>

        <button
          onClick={() => fetchOrganizations(true)}
          disabled={refreshing || loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Total Organizations
          </p>
          <h2 className="text-2xl font-bold mt-2 text-slate-900">
            {organizations.length}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Active Organizations
          </p>
          <h2 className="text-2xl font-bold mt-2 text-emerald-600">
            {organizations.filter((org) => org.isActive).length}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Inactive Organizations
          </p>
          <h2 className="text-2xl font-bold mt-2 text-red-600">
            {organizations.filter((org) => !org.isActive).length}
          </h2>
        </div>

      </div>

      {/* Search and filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3">

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organization name, email or phone..."
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Organizations</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      {/* Organization list */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            Registered Organizations
          </h2>

          <span className="text-xs text-slate-400">
            {filteredOrganizations.length} results
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading organizations...
          </div>
        ) : filteredOrganizations.length === 0 ? (
          <div className="p-12 text-center">
            <Building2
              size={35}
              className="mx-auto text-slate-300 mb-3"
            />
            <p className="font-semibold text-slate-700">
              No organizations found
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Organization</th>
                  <th className="px-5 py-4">Events</th>
                  <th className="px-5 py-4">Registrations</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredOrganizations.map((organization) => (
                  <tr
                    key={organization._id}
                    className="hover:bg-slate-50/70"
                  >

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center overflow-hidden shrink-0">
                          {organization.logo ? (
                            <img
                              src={organization.logo}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Building2 size={19} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-sm text-slate-900">
                            {organization.organizationName}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            {organization.email}
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {organization.stats?.totalEvents ?? 0}
                      </p>
                      <p className="text-xs text-slate-400">
                        {organization.stats?.publishedEvents ?? 0} published
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {organization.stats?.totalRegistrations ?? 0}
                      </p>
                      <p className="text-xs text-slate-400">
                        {organization.stats?.activeRegistrations ?? 0} active
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(organization.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          organization.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {organization.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => setSelectedOrganization(organization)}
                          title="View details"
                          className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleStatusChange(organization)}
                          disabled={updatingId === organization._id}
                          title={organization.isActive ? "Deactivate" : "Activate"}
                          className={`p-2 rounded-lg disabled:opacity-50 ${
                            organization.isActive
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                        >
                          <Power size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Organization details modal */}
      {selectedOrganization && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrganization(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-lg text-slate-900">
                Organization Details
              </h2>

              <button
                onClick={() => setSelectedOrganization(null)}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-6">

              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center overflow-hidden text-indigo-600">
                  {selectedOrganization.logo ? (
                    <img
                      src={selectedOrganization.logo}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 size={27} />
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedOrganization.organizationName}
                  </h3>

                  <span className={`text-xs font-semibold ${
                    selectedOrganization.isActive
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}>
                    {selectedOrganization.isActive ? "Active Account" : "Inactive Account"}
                  </span>
                </div>
              </div>

              <div className="space-y-4">

                <div className="flex gap-3 text-sm text-slate-600">
                  <Mail size={18} className="text-slate-400 shrink-0" />
                  {selectedOrganization.email}
                </div>

                <div className="flex gap-3 text-sm text-slate-600">
                  <Phone size={18} className="text-slate-400 shrink-0" />
                  {selectedOrganization.phone || "Not provided"}
                </div>

                <div className="flex gap-3 text-sm text-slate-600">
                  <CalendarDays size={18} className="text-slate-400 shrink-0" />
                  Joined {formatDate(selectedOrganization.createdAt)}
                </div>

                <div className="flex gap-3 text-sm text-slate-600">
                  <Users size={18} className="text-slate-400 shrink-0" />
                  {selectedOrganization.stats?.totalRegistrations ?? 0} total registrations
                </div>

              </div>

              <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                <p className="text-xs text-slate-500 mb-2">
                  Organization Description
                </p>
                <p className="text-sm text-slate-700">
                  {selectedOrganization.description || "No description provided."}
                </p>
              </div>

              <button
                onClick={() => handleStatusChange(selectedOrganization)}
                disabled={updatingId === selectedOrganization._id}
                className={`w-full mt-6 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 ${
                  selectedOrganization.isActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {updatingId === selectedOrganization._id
                  ? "Updating..."
                  : selectedOrganization.isActive
                    ? "Deactivate Organization"
                    : "Activate Organization"}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Organizations;
