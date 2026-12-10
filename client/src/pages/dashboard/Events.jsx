
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Plus,
  CalendarDays,
  MapPin,
  Pencil,
  Trash2,
  RefreshCw
} from "lucide-react";

import api from "../../services/api";
import toast from "react-hot-toast";

const Events = () => {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/events");

      setEvents(response.data.events);

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to load events."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/events/${id}`);

      setEvents((previous) =>
        previous.filter((event) => event._id !== id)
      );

      toast.success("Event deleted successfully!");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to delete event."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const statusStyle = {
    draft: "bg-amber-50 text-amber-700",
    published: "bg-green-50 text-green-700",
    cancelled: "bg-red-50 text-red-700"
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-7">

      <div className="flex flex-col sm:flex-row justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Events
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Manage all events created by your organization.
          </p>
        </div>

        <div className="flex gap-2">

          <button
            onClick={fetchEvents}
            className="border border-slate-200 bg-white px-4 py-3 rounded-xl text-slate-600"
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>

          <button
            onClick={() => navigate("/events/create")}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold"
          >
            <Plus size={18} />
            Create Event
          </button>

        </div>

      </div>

      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-sm text-slate-500">
            Total Events
          </p>

          <h2 className="text-3xl font-bold mt-1">
            {events.length}
          </h2>
        </div>

        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <CalendarDays size={24} />
        </div>
      </div>

      {events.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">

          <CalendarDays
            size={45}
            className="mx-auto text-slate-300"
          />

          <h3 className="font-bold text-lg mt-4">
            No events created yet
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Start by creating your first event.
          </p>

          <button
            onClick={() => navigate("/events/create")}
            className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-semibold"
          >
            Create Your First Event
          </button>

        </div>
      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {events.map((event) => (
            <div
              key={event._id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg transition"
            >

              <div className="h-44 bg-slate-100 relative">

                {event.banner ? (
                  <img
                    src={event.banner}
                    alt={event.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <CalendarDays size={45} />
                  </div>
                )}

                <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyle[event.status] || "bg-slate-100 text-slate-600"}`}>
                  {event.status}
                </span>

              </div>

              <div className="p-5">

                <p className="text-xs text-indigo-600 font-semibold">
                  {event.category}
                </p>

                <h3 className="text-lg font-bold mt-2 text-slate-900 line-clamp-1">
                  {event.name}
                </h3>

                <div className="space-y-2 mt-4 text-sm text-slate-500">

                  <p className="flex items-center gap-2">
                    <CalendarDays size={15} />
                    {formatDate(event.date)}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={15} />
                    {event.venue || "Online Event"}
                  </p>

                </div>

                <div className="flex gap-2 mt-5 pt-4 border-t border-slate-100">

                  <button
                    onClick={() => navigate(`/events/edit/${event._id}`)}
                    className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 py-2.5 rounded-lg text-sm font-semibold"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    disabled={deletingId === event._id}
                    onClick={() => handleDelete(event._id)}
                    className="px-4 bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 rounded-lg"
                    title="Delete event"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default Events;
