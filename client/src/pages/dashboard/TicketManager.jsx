
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Ticket,
    Plus,
    Trash2,
    Save,
    ArrowLeft,
    Users,
    CalendarDays,
    Info
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const TicketManager = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [eventName, setEventName] = useState("");

    const [tickets, setTickets] = useState([]);

    const [maxRegistrations, setMaxRegistrations] = useState("");

    const [registrationStartDate, setRegistrationStartDate] =
        useState("");

    const [registrationEndDate, setRegistrationEndDate] =
        useState("");

    const [registrationCount, setRegistrationCount] = useState(0);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get(`/events/${id}/tickets`);

                const event = response.data.event;

                setEventName(event.name);
                setTickets(event.ticketCategories || []);
                setMaxRegistrations(
                    event.maxRegistrations ?? ""
                );

                setRegistrationCount(event.registrationCount || 0);

                setRegistrationStartDate(
                    event.registrationStartDate
                        ? new Date(event.registrationStartDate)
                            .toISOString().slice(0, 10)
                        : ""
                );

                setRegistrationEndDate(
                    event.registrationEndDate
                        ? new Date(event.registrationEndDate)
                            .toISOString().slice(0, 10)
                        : ""
                );

            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to load ticket settings."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, [id]);

    const addTicket = () => {
        if (tickets.length >= 10) {
            toast.error("Maximum 10 ticket categories allowed.");
            return;
        }

        setTickets((previous) => [
            ...previous,
            {
                name: "",
                description: "",
                quantity: 100,
                registeredCount: 0
            }
        ]);
    };

    const updateTicket = (index, key, value) => {
        setTickets((previous) =>
            previous.map((ticket, i) =>
                i === index
                    ? { ...ticket, [key]: value }
                    : ticket
            )
        );
    };

    const removeTicket = (index) => {
        const ticket = tickets[index];

        if ((ticket.registeredCount || 0) > 0) {
            toast.error(
                "This category has registrations and cannot be removed."
            );
            return;
        }

        setTickets((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (tickets.length === 0) {
            toast.error("Add at least one ticket category.");
            return;
        }

        try {
            setSaving(true);

            await api.put(`/events/${id}/tickets`, {
                ticketCategories: tickets,
                maxRegistrations:
                    maxRegistrations === ""
                        ? null
                        : Number(maxRegistrations),
                registrationStartDate:
                    registrationStartDate || null,
                registrationEndDate:
                    registrationEndDate || null
            });

            toast.success("Ticket settings saved successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to save ticket settings."
            );
        } finally {
            setSaving(false);
        }
    };

    const totalTicketCapacity = tickets.reduce(
        (total, ticket) => total + Number(ticket.quantity || 0),
        0
    );

    const totalCategoryRegistrations = tickets.reduce(
        (total, ticket) => total + Number(ticket.registeredCount || 0),
        0
    );

    const remainingCategorySeats = Math.max(
        0,
        totalTicketCapacity - totalCategoryRegistrations
    );

    const effectiveEventCapacity =
        maxRegistrations === ""
            ? totalTicketCapacity
            : Math.min(Number(maxRegistrations), totalTicketCapacity);

    const remainingEventSeats = Math.max(
        0,
        effectiveEventCapacity - registrationCount
    );

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <button
                        onClick={() => navigate("/events")}
                        className="mb-3 flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Events
                    </button>

                    <h1 className="text-2xl font-bold text-slate-900">
                        Ticket Categories
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage free tickets for {eventName}.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                    <Ticket size={18} />
                    All Tickets Are Free
                </div>
            </div>

            {/* SUMMARY */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Ticket Categories
                        </p>
                        <Ticket className="text-indigo-600" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold">
                        {tickets.length}
                    </h2>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Total Ticket Capacity
                        </p>
                        <Users className="text-purple-600" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold">
                        {totalTicketCapacity}
                    </h2>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Registered Participants
                        </p>
                        <Users className="text-green-600" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold">
                        {registrationCount}
                    </h2>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Seats Remaining
                        </p>
                        <Users className="text-orange-600" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-slate-900">
                        {remainingEventSeats}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Available event registrations
                    </p>
                </div>

            </div>

            <form onSubmit={handleSave} className="space-y-6">

                {/* TICKET CATEGORIES */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

                    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Available Tickets
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Create different free ticket categories.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addTicket}
                            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            <Plus size={17} />
                            Add Category
                        </button>
                    </div>

                    {tickets.length === 0 && (
                        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                            <Ticket className="mx-auto text-slate-400" size={35} />
                            <p className="mt-3 font-semibold text-slate-700">
                                No ticket categories yet
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Add your first ticket category.
                            </p>
                        </div>
                    )}

                    <div className="space-y-4">

                        {tickets.map((ticket, index) => (
                            <div
                                key={ticket._id || index}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
                            >

                                <div className="mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                                            <Ticket size={18} />
                                        </div>

                                        <h3 className="font-semibold text-slate-800">
                                            Ticket Category {index + 1}
                                        </h3>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => removeTicket(index)}
                                        disabled={(ticket.registeredCount || 0) > 0}
                                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                        title="Remove category"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Category Name *
                                        </label>

                                        <input
                                            required
                                            maxLength={60}
                                            value={ticket.name}
                                            onChange={(e) =>
                                                updateTicket(
                                                    index,
                                                    "name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="e.g. General, Student, VIP"
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Total Seats *
                                        </label>

                                        <input
                                            required
                                            type="number"
                                            min={1}
                                            value={ticket.quantity}
                                            onChange={(e) =>
                                                updateTicket(
                                                    index,
                                                    "quantity",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Description
                                        </label>

                                        <textarea
                                            rows={2}
                                            maxLength={300}
                                            value={ticket.description || ""}
                                            onChange={(e) =>
                                                updateTicket(
                                                    index,
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Describe who this ticket is intended for..."
                                            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                        />
                                    </div>

                                </div>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-4 py-3 text-sm">
                                    <span className="text-slate-500">
                                        Already registered
                                    </span>

                                    <span className="font-semibold text-slate-800">
                                        {ticket.registeredCount || 0} / {ticket.quantity || 0}
                                        <span className="ml-2 text-green-600">
                                            ({Math.max(
                                                0,
                                                Number(ticket.quantity || 0) -
                                                Number(ticket.registeredCount || 0)
                                            )} remaining)
                                        </span>
                                    </span>
                                </div>

                                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full rounded-full bg-indigo-600 transition-all"
                                        style={{
                                            width: `${ticket.quantity > 0
                                                ? Math.min(
                                                    100,
                                                    ((ticket.registeredCount || 0) /
                                                        ticket.quantity) * 100
                                                )
                                                : 0
                                                }%`
                                        }}
                                    />
                                </div>

                            </div>
                        ))}

                    </div>

                </section>

                {/* OVERALL CAPACITY */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-900">
                            Event Capacity
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Set the maximum number of registrations across all categories.
                        </p>
                    </div>

                    <div className="max-w-md">
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Maximum Registrations
                        </label>

                        <input
                            type="number"
                            min={1}
                            value={maxRegistrations}
                            onChange={(e) =>
                                setMaxRegistrations(e.target.value)
                            }
                            placeholder="Leave empty for unlimited"
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                        />

                        <p className="mt-2 text-xs text-slate-500">
                            Currently registered: {registrationCount}
                        </p>
                    </div>

                    <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                        <Info size={19} className="mt-0.5 shrink-0" />

                        <p>
                            The overall capacity cannot exceed the available seats
                            across ticket categories. The backend will enforce
                            the registration limits.
                        </p>
                    </div>

                </section>

                {/* REGISTRATION DATES */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-900">
                            Registration Period
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Choose when participants can register.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Registration Start Date
                            </label>

                            <input
                                type="date"
                                value={registrationStartDate}
                                onChange={(e) =>
                                    setRegistrationStartDate(e.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Registration End Date
                            </label>

                            <input
                                type="date"
                                min={registrationStartDate || undefined}
                                value={registrationEndDate}
                                onChange={(e) =>
                                    setRegistrationEndDate(e.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                            />
                        </div>

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        Leave either date empty if you do not want to set that restriction.
                    </p>

                </section>

                {/* SAVE */}
                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                    <button
                        type="button"
                        onClick={() => navigate("/events")}
                        className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        <Save size={18} />
                        {saving ? "Saving..." : "Save Ticket Settings"}
                    </button>

                </div>

            </form>
        </div>
    );
};

export default TicketManager;
