import { useEffect, useState, useMemo } from "react";
import api from "../../services/api";

function Participants() {
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedEvent, setSelectedEvent] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [selectedTicketCategory, setSelectedTicketCategory] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [cancellingId, setCancellingId] = useState(null);
    const [selectedParticipant, setSelectedParticipant] = useState(null);
    const [allEvents, setAllEvents] = useState([]);
    const [registrationAnalytics, setRegistrationAnalytics] = useState([]);
const [analyticsLoading, setAnalyticsLoading] = useState(true);

    const fetchParticipants = async () => {
        try {
            setLoading(true);

            const [participantsResponse, eventsResponse] = await Promise.all([
                api.get("/registrations"),
                api.get("/events")
            ]);

            setParticipants(participantsResponse.data.participants || []);
            setAllEvents(eventsResponse.data.events || []);
        } catch (error) {
            console.error("Failed to fetch participant data:", error);

            alert(
                error.response?.data?.message ||
                "Unable to load participants."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchParticipants();
    }, []);

    useEffect(() => {
    const fetchAnalytics = async () => {
        try {
            setAnalyticsLoading(true);

            const params =
                selectedEvent !== "all"
                    ? { eventId: selectedEvent }
                    : {};

            const response = await api.get(
                "/registrations/analytics",
                { params }
            );

            setRegistrationAnalytics(
                response.data.analytics || []
            );
        } catch (error) {
            console.error(
                "Failed to fetch registration analytics:",
                error
            );

            setRegistrationAnalytics([]);
        } finally {
            setAnalyticsLoading(false);
        }
    };

    fetchAnalytics();
}, [selectedEvent]);

    // Get unique events for the event filter.
    const events = allEvents.map((event) => ({
        id: event._id,
        name: event.name
    }));

    const ticketCategories = selectedEvent === "all"
        ? allEvents.flatMap((event) =>
            (event.ticketCategories || []).map((ticket) => ({
                id: ticket._id,
                name: `${ticket.name} (${event.name})`
            }))
        )
        : (
            allEvents.find((event) => event._id === selectedEvent)
                ?.ticketCategories || []
        ).map((ticket) => ({
            id: ticket._id,
            name: ticket.name
        }));


    // Apply search and filters.

    const filteredParticipants = useMemo(() => {
        return participants.filter((participant) => {
            const attendeeName = participant.attendeeName || "";
            const attendeeEmail = participant.attendeeEmail || "";
            const attendeePhone = participant.attendeePhone || "";
            const eventName = participant.eventId?.name || "";

            const searchText = search.toLowerCase();

            const matchesSearch =
                attendeeName.toLowerCase().includes(searchText) ||
                attendeeEmail.toLowerCase().includes(searchText) ||
                attendeePhone.toLowerCase().includes(searchText) ||
                eventName.toLowerCase().includes(searchText);

            const matchesEvent =
                selectedEvent === "all" ||
                String(participant.eventId?._id) === String(selectedEvent);

            const matchesStatus =
                selectedStatus === "all" ||
                participant.status === selectedStatus;

            const matchesTicket =
                selectedTicketCategory === "all" ||
                String(participant.ticketCategoryId) ===
                String(selectedTicketCategory);

            const registrationDate = new Date(participant.createdAt);
            registrationDate.setHours(0, 0, 0, 0);

            const matchesStartDate =
                !startDate ||
                registrationDate >= new Date(`${startDate}T00:00:00`);

            const matchesEndDate =
                !endDate ||
                registrationDate <= new Date(`${endDate}T00:00:00`);

            return (
                matchesSearch &&
                matchesEvent &&
                matchesStatus &&
                matchesTicket &&
                matchesStartDate &&
                matchesEndDate
            );
        });
    }, [
        participants,
        search,
        selectedEvent,
        selectedStatus,
        selectedTicketCategory,
        startDate,
        endDate
    ]);


    const handleCancel = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this registration?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(id);

            await api.patch(`/registrations/${id}/cancel`);

            alert("Registration cancelled successfully.");

            await fetchParticipants();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to cancel registration."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const exportCSV = () => {
        if (!filteredParticipants.length) {
            alert("No participants available to export.");
            return;
        }

        const headers = [
            "Attendee Name",
            "Email",
            "Phone",
            "Event",
            "Ticket Category",
            "Registration Date",
            "Status"
        ];

        const rows = filteredParticipants.map((participant) => [
            participant.attendeeName,
            participant.attendeeEmail,
            participant.attendeePhone,
            participant.eventId?.name || "Event unavailable",
            participant.ticketCategoryName || "—",
            new Date(participant.createdAt).toLocaleDateString(),
            participant.status
        ]);

        const escapeCSV = (value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csvContent = [
            headers,
            ...rows
        ]
            .map((row) => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "event-participants.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    const registeredCount = participants.filter(
        (p) => p.status === "registered"
    ).length;

    const cancelledCount = participants.filter(
        (p) => p.status === "cancelled"
    ).length;

    const selectedEventDetails = allEvents.find(
        (event) => event._id === selectedEvent
    );

    const selectedEventRegistrationCount =
        selectedEvent === "all"
            ? participants.length
            : participants.filter(
                (participant) =>
                    String(participant.eventId?._id) === String(selectedEvent)
            ).length;


    const chartData = useMemo(() => {
    const analyticsMap = {};

    registrationAnalytics.forEach((item) => {
        analyticsMap[item.date] = item.registrations;
    });

    const days = [];

    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        const dateKey = `${year}-${month}-${day}`;

        days.push({
            date: dateKey,
            label: date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short"
            }),
            registrations: analyticsMap[dateKey] || 0
        });
    }

    return days;
}, [registrationAnalytics]);

const maxRegistrations = Math.max(
    ...chartData.map((item) => item.registrations),
    1
);

const totalChartRegistrations = chartData.reduce(
    (total, item) => total + item.registrations,
    0
);

    return (
        <div className="space-y-6">

            {/* PAGE HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Participants
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage registrations across your events.
                    </p>
                </div>

                <button
                    onClick={exportCSV}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                    Export CSV
                </button>
            </div>

            {/* STATISTICS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">
                        Total Registrations
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                        {participants.length}
                    </h2>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">
                        Active Registrations
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-green-600">
                        {registeredCount}
                    </h2>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">
                        Cancelled Registrations
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-red-500">
                        {cancelledCount}
                    </h2>
                </div>

            </div>

            {/* REGISTRATIONS OVER TIME */}
<div className="rounded-xl border border-gray-200 bg-white p-5">

    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

        <div>
            <h2 className="text-lg font-semibold text-gray-900">
                Registrations Over Time
            </h2>

            <p className="mt-1 text-sm text-gray-500">
                Daily registration activity over the last 30 days.
            </p>
        </div>

        <div className="text-right">
            <p className="text-sm text-gray-500">
                Total Registrations
            </p>

            <p className="text-2xl font-bold text-indigo-600">
                {totalChartRegistrations}
            </p>
        </div>

    </div>

    {analyticsLoading ? (
        <div className="flex h-64 items-center justify-center text-sm text-gray-500">
            Loading chart...
        </div>
    ) : (
        <div className="mt-8">

            <div className="flex h-64 items-end gap-1 overflow-x-auto border-b border-gray-200 pb-2">

                {chartData.map((item) => (
                    <div
                        key={item.date}
                        className="group flex h-full min-w-[18px] flex-1 flex-col items-center justify-end"
                        title={`${item.label}: ${item.registrations} registrations`}
                    >

                        <span className="mb-1 text-[10px] font-medium text-gray-600">
                            {item.registrations > 0
                                ? item.registrations
                                : ""}
                        </span>

                        <div
                            className="w-full max-w-8 rounded-t-md bg-indigo-500 transition-all duration-300 group-hover:bg-indigo-700"
                            style={{
                                height: `${
                                    item.registrations === 0
                                        ? 2
                                        : Math.max(
                                            (item.registrations /
                                                maxRegistrations) * 180,
                                            6
                                        )
                                }px`
                            }}
                        />

                    </div>
                ))}

            </div>

            <div className="mt-3 flex justify-between text-xs text-gray-400">
                <span>{chartData[0]?.label}</span>
                <span>Last 30 Days</span>
                <span>{chartData[29]?.label}</span>
            </div>

        </div>
    )}

</div>

            {selectedEvent !== "all" && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
                    <h3 className="font-semibold text-indigo-900">
                        {selectedEventDetails?.name || "Selected Event"}
                    </h3>

                    <p className="mt-1 text-sm text-indigo-700">
                        {selectedEventRegistrationCount} total registrations for this event.
                    </p>
                </div>
            )}


            {/* FILTERS */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                    <input
                        type="text"
                        placeholder="Search name, email, phone or event..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />

                    <select
                        value={selectedEvent}
                        onChange={(e) => {
                            setSelectedEvent(e.target.value);
                            setSelectedTicketCategory("all");
                        }}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Events</option>

                        {events.map((event) => (
                            <option key={event.id} value={event.id}>
                                {event.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Statuses</option>
                        <option value="registered">Registered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    <select
                        value={selectedTicketCategory}
                        onChange={(e) => setSelectedTicketCategory(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Ticket Categories</option>

                        {ticketCategories.map((ticket) => (
                            <option key={ticket.id} value={ticket.id}>
                                {ticket.name}
                            </option>
                        ))}
                    </select>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-500">
                            Registration From
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            max={endDate || undefined}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-500">
                            Registration To
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setSearch("");
                        setSelectedEvent("all");
                        setSelectedStatus("all");
                        setSelectedTicketCategory("all");
                        setStartDate("");
                        setEndDate("");
                    }}
                    className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                >
                    Clear all filters
                </button>
            </div>


            {/* PARTICIPANTS TABLE */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

                <div className="border-b border-gray-200 px-5 py-4">
                    <h2 className="font-semibold text-gray-900">
                        All Participants
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Showing {filteredParticipants.length} of {participants.length} registrations
                    </p>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading participants...
                    </div>
                ) : filteredParticipants.length === 0 ? (
                    <div className="p-10 text-center">
                        <h3 className="font-semibold text-gray-800">
                            No participants found
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Registrations will appear here when attendees register.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left">

                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Attendee</th>
                                    <th className="px-5 py-4">Event</th>
                                    <th className="px-5 py-4">Phone</th>
                                    <th className="px-5 py-4">Ticket Category</th>
                                    <th className="px-5 py-4">Registered On</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredParticipants.map((participant) => (
                                    <tr key={participant._id} className="hover:bg-gray-50">

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-900">
                                                {participant.attendeeName}
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500">
                                                {participant.attendeeEmail}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-700">
                                            {participant.eventId?.name || "Event unavailable"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {participant.attendeePhone || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-700">
                                            {participant.ticketCategoryName || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {new Date(
                                                participant.createdAt
                                            ).toLocaleDateString()}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${participant.status === "registered"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {participant.status === "registered"
                                                    ? "Registered"
                                                    : "Cancelled"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setSelectedParticipant(participant)}
                                                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                                >
                                                    View Details
                                                </button>

                                                {participant.status === "registered" && (
                                                    <button
                                                        onClick={() => handleCancel(participant._id)}
                                                        disabled={cancellingId === participant._id}
                                                        className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                                                    >
                                                        {cancellingId === participant._id ? "Cancelling..." : "Cancel"}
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

            {/* PARTICIPANT DETAILS MODAL */}
            {selectedParticipant && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                Participant Details
                            </h2>

                            <button
                                onClick={() => setSelectedParticipant(null)}
                                className="text-2xl text-gray-400 hover:text-gray-700"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="space-y-5">

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Attendee Name
                                </p>
                                <p className="mt-1 font-medium text-gray-900">
                                    {selectedParticipant.attendeeName}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Email Address
                                </p>
                                <p className="mt-1 text-gray-800">
                                    {selectedParticipant.attendeeEmail}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Phone Number
                                </p>
                                <p className="mt-1 text-gray-800">
                                    {selectedParticipant.attendeePhone || "Not provided"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Event
                                </p>
                                <p className="mt-1 text-gray-800">
                                    {selectedParticipant.eventId?.name || "Event unavailable"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Event Date
                                </p>
                                <p className="mt-1 text-gray-800">
                                    {selectedParticipant.eventId?.date
                                        ? new Date(selectedParticipant.eventId.date).toLocaleDateString()
                                        : "Not available"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Registration Date
                                </p>
                                <p className="mt-1 text-gray-800">
                                    {selectedParticipant.createdAt
                                        ? new Date(selectedParticipant.createdAt).toLocaleString()
                                        : "Not available"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Registration Status
                                </p>
                                <span
                                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${selectedParticipant.status === "registered"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                                        }`}
                                >
                                    {selectedParticipant.status}
                                </span>
                            </div>

                        </div>

                        <button
                            onClick={() => setSelectedParticipant(null)}
                            className="mt-7 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}
        </div>
    );
}

export default Participants;
