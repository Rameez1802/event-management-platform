
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Search,
  RefreshCw,
  Eye,
  X,
  ShieldAlert,
  Building2,
  Users,
  MapPin
} from "lucide-react";

import toast from "react-hot-toast";
import api from "../../services/api";

const EventsModeration = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [takedownEvent, setTakedownEvent] = useState(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchEvents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/admin/events");

      setEvents(response.data.events || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to load platform events."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = events.filter((event) => {
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      event.name?.toLowerCase().includes(searchValue) ||
      event.category?.toLowerCase().includes(searchValue) ||
      event.organizationId?.organizationName?.toLowerCase().includes(searchValue) ||
      event.slug?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "all" ||
      event.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleTakedown = async () => {
    if (!reason.trim()) {
      toast.error("Please provide a takedown reason.");
      return;
    }

    if (reason.trim().length > 500) {
      toast.error("Reason cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.patch(
        `/admin/events/${takedownEvent._id}/takedown`,
        { reason: reason.trim() }
      );

      setEvents((previous) =>
        previous.map((event) =>
          event._id === takedownEvent._id
            ? {
                ...event,
                ...response.data.event
              }
            : event
        )
      );

      setSelectedEvent((previous) =>
        previous?._id === takedownEvent._id
          ? {
              ...previous,
              ...response.data.event
            }
          : previous
      );

      toast.success("Event taken down successfully.");

      setTakedownEvent(null);
      setReason("");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to take down event."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const statusStyle = (status) => {
    switch (status) {
      case "published":
        return "bg-emerald-50 text-emerald-700";

      case "cancelled":
        return "bg-red-50 text-red-700";

      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Event Moderation
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor and manage events published across the platform.
          </p>
        </div>

        <button
          onClick={() => fetchEvents(true)}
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

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Total Events
          </p>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">
            {events.length}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Published Events
          </p>
          <h2 className="text-2xl font-bold text-emerald-600 mt-2">
            {events.filter((event) => event.status === "published").length}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Taken Down / Cancelled
          </p>
          <h2 className="text-2xl font-bold text-red-600 mt-2">
            {events.filter((event) => event.status === "cancelled").length}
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
            placeholder="Search event or organization..."
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Events</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="cancelled">Cancelled / Taken Down</option>
        </select>

      </div>

      {/* Event table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            All Platform Events
          </h2>

          <span className="text-xs text-slate-400">
            {filteredEvents.length} results
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">
            Loading events...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays
              size={35}
              className="mx-auto text-slate-300 mb-3"
            />

            <p className="font-semibold text-slate-700">
              No events found
            </p>

            <p className="text-sm text-slate-400 mt-1">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[950px] text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Event</th>
                  <th className="px-5 py-4">Organization</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Registrations</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredEvents.map((event) => (
                  <tr
                    key={event._id}
                    className="hover:bg-slate-50/70"
                  >

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-12 h-10 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                          {event.banner ? (
                            <img
                              src={event.banner}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <CalendarDays size={19} />
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-sm text-slate-900">
                            {event.name}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            {event.category}
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {event.organizationId?.organizationName || "Unknown"}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        {event.organizationId?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(event.date)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                      {event.registrationCount ?? 0}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${statusStyle(event.status)}`}>
                        {event.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => setSelectedEvent(event)}
                          title="View details"
                          className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>

                        {event.status === "published" && (
                          <button
                            onClick={() => {
                              setTakedownEvent(event);
                              setReason("");
                            }}
                            title="Take down event"
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <ShieldAlert size={17} />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

          </div>
        )}

      </div>

      {/* Event details modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-lg text-slate-900">
                Event Details
              </h2>

              <button
                onClick={() => setSelectedEvent(null)}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
              >
                <X size={19} />
              </button>
            </div>

            {selectedEvent.banner && (
              <img
                src={selectedEvent.banner}
                alt={selectedEvent.name}
                className="w-full h-44 object-cover"
              />
            )}

            <div className="p-6 space-y-5">

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedEvent.name}
                  </h3>

                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyle(selectedEvent.status)}`}>
                    {selectedEvent.status}
                  </span>
                </div>

                <p className="text-sm text-slate-500 mt-2">
                  {selectedEvent.description}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">

                <div className="flex gap-3 text-sm text-slate-600">
                  <Building2 size={18} className="text-slate-400 shrink-0" />
                  {selectedEvent.organizationId?.organizationName || "Unknown organization"}
                </div>

                <div className="flex gap-3 text-sm text-slate-600">
                  <CalendarDays size={18} className="text-slate-400 shrink-0" />
                  {formatDate(selectedEvent.date)}
                </div>

                <div className="flex gap-3 text-sm text-slate-600">
                  <Users size={18} className="text-slate-400 shrink-0" />
                  {selectedEvent.registrationCount ?? 0} registrations
                </div>

                <div className="flex gap-3 text-sm text-slate-600">
                  <MapPin size={18} className="text-slate-400 shrink-0" />
                  {selectedEvent.venue || selectedEvent.eventType || "Not specified"}
                </div>

              </div>

              {selectedEvent.moderationReason && (
                <div className="p-4 bg-red-50 rounded-xl">
                  <p className="text-xs font-semibold text-red-700">
                    Moderation Reason
                  </p>

                  <p className="text-sm text-red-600 mt-2">
                    {selectedEvent.moderationReason}
                  </p>

                  <p className="text-xs text-red-500 mt-2">
                    Taken down: {formatDate(selectedEvent.moderatedAt)}
                  </p>
                </div>
              )}

              {selectedEvent.status === "published" && (
                <button
                  onClick={() => {
                    setTakedownEvent(selectedEvent);
                    setSelectedEvent(null);
                    setReason("");
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl text-sm font-semibold"
                >
                  Take Down This Event
                </button>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Takedown confirmation modal */}
      {takedownEvent && (
        <div
          className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4"
          onClick={() => {
            if (!submitting) {
              setTakedownEvent(null);
            }
          }}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center mb-4">
              <ShieldAlert size={25} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Take Down Event
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              You are about to take down
              {" "}
              <strong>{takedownEvent.name}</strong>.
              The event will no longer be publicly available.
            </p>

            <label className="block text-sm font-semibold text-slate-700 mt-5 mb-2">
              Reason for takedown
            </label>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this event is being taken down..."
              maxLength={500}
              rows={4}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-red-500 resize-none"
            />

            <p className="text-xs text-slate-400 text-right mt-1">
              {reason.length}/500
            </p>

            <div className="flex gap-3 mt-5">

              <button
                onClick={() => setTakedownEvent(null)}
                disabled={submitting}
                className="flex-1 border border-slate-200 text-slate-600 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleTakedown}
                disabled={submitting || !reason.trim()}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? "Taking Down..." : "Confirm Takedown"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default EventsModeration;
