
import { useEffect, useState } from "react";
import {
    CalendarDays,
    CalendarCheck,
    Users,
    Plus,
    ArrowUpRight,
    Clock,
    MapPin,
    RefreshCw,
    CalendarClock,
    PartyPopper
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const StatCard = ({ title, value, description, icon: Icon, color }) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">

        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500 font-medium">
                    {title}
                </p>

                <h3 className="text-3xl font-bold text-slate-900 mt-3">
                    {value ?? 0}
                </h3>
            </div>

            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={23} />
            </div>
        </div>

        <p className="text-xs text-slate-400 mt-4">
            {description}
        </p>

    </div>
);

const EventCard = ({ event, past = false }) => (
    <div className="flex gap-4 p-4 rounded-xl border border-slate-100 hover:border-indigo-200 transition">

        <div className={`w-14 h-14 shrink-0 rounded-xl flex flex-col items-center justify-center ${past ? "bg-slate-100 text-slate-500" : "bg-indigo-50 text-indigo-600"}`}>
            <span className="text-lg font-bold leading-none">
                {event.date
                    ? new Date(event.date).getDate()
                    : "--"}
            </span>

            <span className="text-[10px] font-semibold uppercase mt-1">
                {event.date
                    ? new Date(event.date).toLocaleString("en-IN", {
                        month: "short"
                    })
                    : "---"}
            </span>
        </div>

        <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-slate-800 truncate">
                {event.name || "Untitled Event"}
            </h4>

            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">

                <span className="flex items-center gap-1">
                    <CalendarDays size={13} />
                    {formatDate(event.date)}
                </span>

                {event.venue && (
                    <span className="flex items-center gap-1 truncate">
                        <MapPin size={13} />
                        {event.venue}
                    </span>
                )}

            </div>
        </div>

        <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full h-fit ${past ? "bg-slate-100 text-slate-500" : "bg-green-50 text-green-700"}`}>
            {past ? "Completed" : "Upcoming"}
        </span>

    </div>
);

const Dashboard = () => {
    const { organization } = useAuth();
    const navigate = useNavigate();
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/dashboard/stats");

            setDashboard(response.data);

        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Unable to load dashboard.";

            setError(message);
            toast.error(message);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const stats = dashboard?.stats || {};

    const upcomingEvents = dashboard?.upcomingEvents || [];
    const pastEvents = dashboard?.pastEvents || [];
    const recentRegistrations = dashboard?.recentRegistrations || [];

    const handleCreateEvent = () => {
        navigate("/events/create");
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center">

                <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent" />

                <p className="text-slate-500 mt-4 text-sm">
                    Loading your dashboard...
                </p>

            </div>
        );
    }

    if (error && !dashboard) {
        return (
            <div className="bg-white border border-red-100 rounded-2xl p-8 text-center">

                <p className="text-red-600 font-semibold">
                    {error}
                </p>

                <button
                    onClick={fetchDashboard}
                    className="mt-5 inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg"
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>

            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Welcome section */}
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                <div>
                    <p className="text-sm text-indigo-600 font-semibold mb-2">
                        ORGANIZATION OVERVIEW
                    </p>

                    <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                        Welcome back, {organization?.organizationName}!
                    </h1>

                    <p className="text-slate-500 text-sm mt-2">
                        Here's what's happening with your events today.
                    </p>
                </div>

                <div className="flex gap-3">

                    <button
                        onClick={fetchDashboard}
                        className="flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 px-4 py-3 rounded-xl text-sm font-medium text-slate-600"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        onClick={handleCreateEvent}
                        className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-100"
                    >
                        <Plus size={18} />
                        Create Event
                    </button>

                </div>

            </section>

            {/* Statistics */}
            <section>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

                    <StatCard
                        title="Total Events"
                        value={stats.totalEvents}
                        description="All events created by your organization"
                        icon={CalendarDays}
                        color="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Active Events"
                        value={stats.activeEvents}
                        description="Currently published events"
                        icon={CalendarCheck}
                        color="bg-green-50 text-green-600"
                    />

                    <StatCard
                        title="Total Registrations"
                        value={stats.totalRegistrations}
                        description="Total registered participants"
                        icon={Users}
                        color="bg-purple-50 text-purple-600"
                    />

                </div>

            </section>

            {/* Events section */}
            <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Upcoming events */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6">

                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <h2 className="font-bold text-lg text-slate-900">
                                Upcoming Events
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Your scheduled events
                            </p>
                        </div>

                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <CalendarClock size={21} />
                        </div>

                    </div>

                    <div className="space-y-3">

                        {upcomingEvents.length > 0 ? (
                            upcomingEvents.map((event) => (
                                <EventCard
                                    key={event._id}
                                    event={event}
                                />
                            ))
                        ) : (
                            <div className="py-10 text-center">

                                <CalendarDays
                                    size={35}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="font-medium text-slate-600 mt-3">
                                    No upcoming events
                                </p>

                                <p className="text-xs text-slate-400 mt-1">
                                    Create your first event to get started.
                                </p>

                            </div>
                        )}

                    </div>

                </div>

                {/* Past events */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6">

                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <h2 className="font-bold text-lg text-slate-900">
                                Past Events
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Previously organized events
                            </p>
                        </div>

                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                            <Clock size={21} />
                        </div>

                    </div>

                    <div className="space-y-3">

                        {pastEvents.length > 0 ? (
                            pastEvents.map((event) => (
                                <EventCard
                                    key={event._id}
                                    event={event}
                                    past
                                />
                            ))
                        ) : (
                            <div className="py-10 text-center">

                                <PartyPopper
                                    size={35}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="font-medium text-slate-600 mt-3">
                                    No past events
                                </p>

                                <p className="text-xs text-slate-400 mt-1">
                                    Your completed events will appear here.
                                </p>

                            </div>
                        )}

                    </div>

                </div>

            </section>

            {/* Recent registrations */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6">

                <div className="flex items-center justify-between mb-6">

                    <div>
                        <h2 className="font-bold text-lg text-slate-900">
                            Recent Registrations
                        </h2>

                        <p className="text-xs text-slate-400 mt-1">
                            Latest participants across your events
                        </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                        <Users size={21} />
                    </div>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left min-w-[600px]">

                        <thead>
                            <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase">
                                <th className="pb-4 font-semibold">Participant</th>
                                <th className="pb-4 font-semibold">Email</th>
                                <th className="pb-4 font-semibold">Registration Date</th>
                                <th className="pb-4 font-semibold">Registration ID</th>
                            </tr>
                        </thead>

                        <tbody>

                            {recentRegistrations.length > 0 ? (
                                recentRegistrations.map((registration) => (
                                    <tr
                                        key={registration._id}
                                        className="border-b border-slate-50 last:border-0"
                                    >

                                        <td className="py-4 font-medium text-sm text-slate-800">
                                            {registration.participantName || "Participant"}
                                        </td>

                                        <td className="py-4 text-sm text-slate-500">
                                            {registration.participantEmail || "-"}
                                        </td>

                                        <td className="py-4 text-sm text-slate-500">
                                            {formatDate(registration.registeredAt)}
                                        </td>

                                        <td className="py-4 text-xs text-indigo-600 font-medium">
                                            {registration.registrationId || "-"}
                                        </td>

                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center">

                                        <Users
                                            size={32}
                                            className="mx-auto text-slate-300"
                                        />

                                        <p className="text-slate-600 font-medium mt-3">
                                            No registrations yet
                                        </p>

                                        <p className="text-xs text-slate-400 mt-1">
                                            Participants will appear here after registering.
                                        </p>

                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

            </section>

        </div>
    );
};

export default Dashboard;
