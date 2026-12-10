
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
    const [actionLoadingId, setActionLoadingId] = useState(null);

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

    const handleEventAction = async (id, action, data = {}) => {
        try {
            setActionLoadingId(id);

            const response = await api.patch(
                `/events/${id}/${action}`,
                data
            );

            setEvents((previous) =>
                previous.map((event) =>
                    event._id === id
                        ? response.data.event
                        : event
                )
            );

            toast.success(response.data.message);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to update event."
            );
        } finally {
            setActionLoadingId(null);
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

                    {events.map((event) => {
                        const totalRegistrations = event.registrationCount || 0;

                        const ticketCategories = event.ticketCategories || [];

                        const totalTicketCapacity = ticketCategories.reduce(
                            (total, ticket) => total + (ticket.quantity || 0),
                            0
                        );

                        const totalCapacity = event.maxRegistrations || totalTicketCapacity;

                        const seatsRemaining = Math.max(
                            totalCapacity - totalRegistrations,
                            0
                        );

                        return (
                            <div
                                key={event._id}
                                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition duration-200"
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

                                    {/* EVENT ANALYTICS */}
<div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">

    <h4 className="mb-3 text-sm font-semibold text-slate-800">
        Event Analytics
    </h4>

    <div className="grid grid-cols-2 gap-3">

        <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">
                Total Registrations
            </p>

            <p className="mt-1 text-xl font-bold text-indigo-600">
                {totalRegistrations}
            </p>
        </div>

        <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">
                Seats Remaining
            </p>

            <p className="mt-1 text-xl font-bold text-emerald-600">
                {seatsRemaining}
            </p>
        </div>

    </div>

    <div className="mt-4">

        <div className="mb-2 flex justify-between text-xs text-slate-500">
            <span>Registration Progress</span>
            <span>
                {totalCapacity > 0
                    ? `${Math.min(
                        Math.round(
                            (totalRegistrations / totalCapacity) * 100
                        ),
                        100
                    )}%`
                    : "Capacity not set"}
            </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{
                    width: `${
                        totalCapacity > 0
                            ? Math.min(
                                (totalRegistrations / totalCapacity) * 100,
                                100
                            )
                            : 0
                    }%`
                }}
            />
        </div>

    </div>

    {ticketCategories.length > 0 && (
        <div className="mt-4 border-t border-slate-200 pt-3">

            <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Ticket Category Breakdown
            </h5>

            <div className="space-y-3">

                {ticketCategories.map((ticket) => {
                    const remaining = Math.max(
                        (ticket.quantity || 0) -
                        (ticket.registeredCount || 0),
                        0
                    );

                    return (
                        <div key={ticket._id}>

                            <div className="flex items-center justify-between gap-2">

                                <span className="text-sm font-medium text-slate-700">
                                    {ticket.name}
                                </span>

                                <span className="text-xs text-slate-500">
                                    {ticket.registeredCount || 0} / {ticket.quantity || 0}
                                </span>

                            </div>

                            <p className="mt-1 text-xs text-slate-500">
                                {remaining} seats remaining
                            </p>

                        </div>
                    );
                })}

            </div>

        </div>
    )}

</div>



                                    <div className="mt-5 border-t border-slate-100 pt-4 space-y-2.5">

                                        {/* Main actions */}
                                        <div className="grid grid-cols-2 gap-2.5">

                                            <button
                                                onClick={() =>
                                                    navigate(`/events/${event._id}/landing-page`)
                                                }
                                                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                            >
                                                Build Landing Page
                                            </button>

                                            <button
                                                onClick={() =>
                                                    navigate(`/events/${event._id}/registration-form`)
                                                }
                                                className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
                                            >
                                                Build Registration Form
                                            </button>

                                            <button
                                                onClick={() => navigate(`/events/${event._id}/tickets`)}
                                                className="flex-1 min-w-[120px] rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                                            >
                                                Manage Tickets
                                            </button>

                                        </div>

                                        {/* PUBLISH / UNPUBLISH ACTIONS */}
                                        <div className="grid grid-cols-2 gap-2.5">

                                            {event.status === "draft" ? (
                                                <button
                                                    disabled={actionLoadingId === event._id}
                                                    onClick={() =>
                                                        handleEventAction(event._id, "publish")
                                                    }
                                                    className="rounded-xl bg-green-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                                >
                                                    {actionLoadingId === event._id
                                                        ? "Please wait..."
                                                        : "Publish Event"}
                                                </button>
                                            ) : event.status === "published" ? (
                                                <button
                                                    disabled={actionLoadingId === event._id}
                                                    onClick={() =>
                                                        handleEventAction(event._id, "unpublish")
                                                    }
                                                    className="rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
                                                >
                                                    {actionLoadingId === event._id
                                                        ? "Please wait..."
                                                        : "Unpublish Event"}
                                                </button>
                                            ) : null}

                                            <button
                                                disabled={
                                                    actionLoadingId === event._id ||
                                                    event.status === "cancelled"
                                                }
                                                onClick={() =>
                                                    handleEventAction(
                                                        event._id,
                                                        "registration-status",
                                                        { closed: !event.registrationsClosed }
                                                    )
                                                }
                                                className="rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                                            >
                                                {event.registrationsClosed
                                                    ? "Reopen Registrations"
                                                    : "Close Registrations"}
                                            </button>

                                        </div>



                                        {/* Secondary actions */}
                                        <div className="grid grid-cols-[1fr_auto] gap-2.5">



                                            <button
                                                onClick={() => navigate(`/events/edit/${event._id}`)}
                                                className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                                            >
                                                <Pencil size={16} />
                                                Edit Event
                                            </button>

                                            <button
                                                disabled={deletingId === event._id}
                                                onClick={() => handleDelete(event._id)}
                                                className="flex h-10 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                                title="Delete event"
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>

                                    </div>



                                </div>

                            </div>
                            );
})}

                </div>
            )}

        </div>
    );
};

export default Events;
