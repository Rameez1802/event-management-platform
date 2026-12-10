
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import RegistrationTicket from "../components/RegistrationTicket";

const PublicEventPage = () => {
    const { slug } = useParams();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        attendeeName: "",
        attendeeEmail: "",
        attendeePhone: ""
    });


    const [customResponses, setCustomResponses] = useState({});
    const [selectedTicketCategoryId, setSelectedTicketCategoryId] = useState("");


    const [registering, setRegistering] = useState(false);
    const [registrationSuccess, setRegistrationSuccess] = useState(false);
    const [registrationDetails, setRegistrationDetails] = useState(null);
    const [registrationError, setRegistrationError] = useState("");

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/public/events/${slug}`
                );

                setEvent(response.data.event);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load this event."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [slug]);

    const formatDate = (date) => {
        if (!date) return "To be announced";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };


    const handleRegistration = async (e) => {
        e.preventDefault();

        if (!selectedTicketCategoryId) {
            setRegistrationError("Please select a ticket category.");
            return;
        }

        const selectedTicket = (event.ticketCategories || []).find(
            (ticket) => ticket._id === selectedTicketCategoryId
        );

        if (!selectedTicket) {
            setRegistrationError("Please select a valid ticket category.");
            return;
        }

        const remainingSeats =
            selectedTicket.quantity - (selectedTicket.registeredCount || 0);

        if (remainingSeats <= 0) {
            setRegistrationError("This ticket category is sold out.");
            return;
        }


        const missingCheckbox = (event?.registrationFields || []).find(
            (field) =>
                field.type === "checkbox" &&
                field.required &&
                (!Array.isArray(customResponses[field.name]) ||
                    customResponses[field.name].length === 0)
        );

        if (missingCheckbox) {
            setRegistrationError(
                `Please select at least one option for ${missingCheckbox.label}.`
            );
            return;
        }


        try {
            setRegistering(true);
            setRegistrationError("");
            setRegistrationSuccess(false);

            const response = await api.post(
                `/public/events/${slug}/register`,
                {
                    ...form,
                    ticketCategoryId: selectedTicketCategoryId,
                    customResponses
                }
            );

            setRegistrationDetails(response.data.registration);
            setRegistrationSuccess(true);

            setSelectedTicketCategoryId("");

            setForm({
                attendeeName: "",
                attendeeEmail: "",
                attendeePhone: ""
            });



            setCustomResponses({});

        } catch (error) {
            setRegistrationError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setRegistering(false);
        }
    };


    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                Loading event...
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
                <h1 className="text-3xl font-bold text-gray-800">
                    Event Not Available
                </h1>

                <p className="mt-3 text-gray-500">
                    {error || "This event page does not exist."}
                </p>
            </div>
        );
    }

    const page = event.landingPage || {};

    const visibleSections = (page.sections || [])
        .filter((section) => section.visible)
        .slice()
        .sort((a, b) => a.order - b.order);

    const buttonRadius =
        page.buttonStyle === "pill"
            ? "9999px"
            : page.buttonStyle === "square"
                ? "0px"
                : "8px";

    return (
        <main
            className="min-h-screen"
            style={{
                backgroundColor: page.backgroundColor || "#FFFFFF",
                color: page.textColor || "#111827",
                fontFamily: page.fontFamily || "Inter"
            }}
        >
            {/* HERO */}
            <section
                className="px-5 py-16 text-center md:px-10 md:py-24"
                style={{
                    background:
                        page.heroStyle === "gradient"
                            ? `linear-gradient(135deg, ${page.secondaryColor || "#0F172A"}, ${page.primaryColor || "#4F46E5"})`
                            : page.secondaryColor || "#0F172A",
                    color: "#FFFFFF"
                }}
            >
                {event.logo && (
                    <img
                        src={event.logo}
                        alt={`${event.name} logo`}
                        className="mx-auto mb-6 h-20 w-20 rounded-full bg-white object-contain p-2"
                    />
                )}

                <span
                    className="inline-block rounded-full px-4 py-2 text-sm"
                    style={{
                        backgroundColor: page.primaryColor || "#4F46E5"
                    }}
                >
                    {event.category}
                </span>

                <h1 className="mx-auto mt-6 max-w-4xl text-3xl font-bold md:text-5xl">
                    {event.name}
                </h1>

                <p className="mx-auto mt-5 max-w-2xl text-base leading-8 opacity-85">
                    {event.description}
                </p>

                <div className="mt-8 flex flex-wrap justify-center gap-5 text-sm">
                    <span>📅 {formatDate(event.date)}</span>

                    <span>
                        🕒 {event.startTime} – {event.endTime}
                    </span>

                    <span>
                        📍 {event.eventType === "online"
                            ? "Online Event"
                            : event.venue}
                    </span>
                </div>

                {event.eventType === "offline" && event.address && (
                    <p className="mt-3 text-sm opacity-80">
                        {event.address}
                    </p>
                )}

                {/* REGISTER NOW BUTTON */}
                <button
                    type="button"
                    onClick={() =>
                        document.getElementById("registration")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    className="mt-8 px-7 py-3 font-semibold text-white"
                    style={{
                        backgroundColor: page.primaryColor || "#4F46E5",
                        borderRadius: buttonRadius
                    }}
                >
                    Register Now
                </button>

            </section>

            {/* BANNER */}
            {event.banner && (
                <div className="mx-auto max-w-6xl px-5 pt-10">
                    <img
                        src={event.banner}
                        alt={`${event.name} banner`}
                        className="max-h-[480px] w-full rounded-2xl object-cover shadow-lg"
                    />
                </div>
            )}

            {/* LANDING PAGE SECTIONS */}
            <div className="mx-auto max-w-5xl space-y-12 px-5 py-16">
                {visibleSections.map((section) => (
                    <section
                        key={section._id}
                        id={section.type}
                        className="scroll-mt-8"
                    >
                        <h2
                            className="mb-5 text-2xl font-bold md:text-3xl"
                            style={{
                                color: page.primaryColor || "#4F46E5"
                            }}
                        >
                            {section.title}
                        </h2>

                        <p className="whitespace-pre-wrap text-base leading-8 opacity-80">
                            {section.content}
                        </p>

                        {section.type === "venue" && (
                            <div className="mt-4">
                                {event.eventType === "online" ? (
                                    <p>Online event</p>
                                ) : (
                                    <>
                                        <p className="font-semibold">{event.venue}</p>
                                        <p className="mt-1 opacity-75">{event.address}</p>
                                    </>
                                )}
                            </div>
                        )}

                        {section.type === "contact" && (
                            <div className="mt-4 space-y-3">

                                {(event.contactInformation?.email ||
                                    event.organizerDetails?.email) && (
                                        <p>
                                            <strong>Email:</strong>{" "}
                                            <a
                                                href={`mailto:${event.contactInformation?.email ||
                                                    event.organizerDetails?.email}`}
                                                className="underline"
                                            >
                                                {event.contactInformation?.email ||
                                                    event.organizerDetails?.email}
                                            </a>
                                        </p>
                                    )}

                                {(event.contactInformation?.phone ||
                                    event.organizerDetails?.phone) && (
                                        <p>
                                            <strong>Phone:</strong>{" "}
                                            <a
                                                href={`tel:${event.contactInformation?.phone ||
                                                    event.organizerDetails?.phone}`}
                                                className="underline"
                                            >
                                                {event.contactInformation?.phone ||
                                                    event.organizerDetails?.phone}
                                            </a>
                                        </p>
                                    )}

                            </div>
                        )}
                    </section>
                ))}


                <section
                    id="registration"
                    className="rounded-2xl border border-gray-200 p-6 md:p-8"
                >
                    <h2
                        className="mb-2 text-2xl font-bold"
                        style={{
                            color: page.primaryColor || "#4F46E5"
                        }}
                    >
                        Register for {event.name}
                    </h2>

                    <p className="mb-6 text-sm opacity-75">
                        Complete the form below to reserve your place.
                    </p>

                    {registrationSuccess ? (
                        <div className="mx-auto max-w-xl rounded-2xl border border-green-200 bg-white p-6 text-center shadow-lg md:p-10">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
                                ✓
                            </div>

                            <h3 className="mt-5 text-2xl font-bold text-gray-900">
                                Registration Successful!
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Your registration for {event.name} has been confirmed.
                            </p>

                            <div className="mt-8">
                                <RegistrationTicket
                                    registration={registrationDetails}
                                    event={event}
                                />
                            </div>

                            <div className="mt-7 rounded-xl bg-gray-50 p-5 text-left">

                                <div className="mb-4 text-center">
                                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                        Registration ID
                                    </p>

                                    <p className="mt-2 text-xl font-bold tracking-wide text-indigo-600">
                                        {registrationDetails?.registrationId}
                                    </p>
                                </div>

                                <div className="space-y-3 border-t border-gray-200 pt-4 text-sm">

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Attendee</span>
                                        <span className="font-medium text-gray-900">
                                            {registrationDetails?.attendeeName}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Email</span>
                                        <span className="break-all text-right font-medium text-gray-900">
                                            {registrationDetails?.attendeeEmail}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Ticket Category</span>
                                        <span className="font-medium text-gray-900">
                                            {registrationDetails?.ticketCategoryName}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-gray-500">Status</span>
                                        <span className="font-semibold text-green-600">
                                            Confirmed
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <p className="mt-5 text-sm text-gray-500">
                                Please save your registration ID for future reference.
                            </p>

                        </div>
                    ) : (
                        <form
                            onSubmit={handleRegistration}
                            className="space-y-4"
                        >
                            {/* TICKET CATEGORY SELECTION */}
                            <div>
                                <label className="mb-3 block text-sm font-semibold">
                                    Select Ticket Category <span className="text-red-500">*</span>
                                </label>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {(event.ticketCategories || []).map((ticket) => {
                                        const remaining =
                                            ticket.quantity - (ticket.registeredCount || 0);

                                        const soldOut = remaining <= 0;

                                        return (
                                            <button
                                                key={ticket._id}
                                                type="button"
                                                disabled={soldOut || event.registrationsClosed}
                                                onClick={() =>
                                                    setSelectedTicketCategoryId(ticket._id)
                                                }
                                                className={`rounded-xl border p-4 text-left transition ${selectedTicketCategoryId === ticket._id
                                                    ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200"
                                                    : "border-gray-200 hover:border-indigo-400"
                                                    } ${soldOut || event.registrationsClosed
                                                        ? "cursor-not-allowed opacity-50"
                                                        : ""
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-semibold">
                                                        {ticket.name}
                                                    </span>

                                                    {selectedTicketCategoryId === ticket._id && (
                                                        <span className="text-indigo-600">✓</span>
                                                    )}
                                                </div>

                                                {ticket.description && (
                                                    <p className="mt-2 text-sm text-gray-500">
                                                        {ticket.description}
                                                    </p>
                                                )}

                                                <p className="mt-3 text-sm font-medium">
                                                    Free
                                                </p>

                                                <p className={`mt-1 text-xs ${soldOut ? "text-red-600" : "text-green-600"
                                                    }`}>
                                                    {soldOut
                                                        ? "Sold Out"
                                                        : `${remaining} seats remaining`}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>

                                {(!event.ticketCategories ||
                                    event.ticketCategories.length === 0) && (
                                        <p className="text-sm text-red-600">
                                            No ticket categories are currently available.
                                        </p>
                                    )}
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={form.attendeeName}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            attendeeName: e.target.value
                                        })
                                    }
                                    placeholder="Enter your full name"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    required
                                    maxLength={254}
                                    value={form.attendeeEmail}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            attendeeEmail: e.target.value
                                        })
                                    }
                                    placeholder="Enter your email"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    required
                                    maxLength={20}
                                    value={form.attendeePhone}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            attendeePhone: e.target.value
                                        })
                                    }
                                    placeholder="Enter your phone number"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                />
                            </div>


                            {/* DYNAMIC REGISTRATION FIELDS */}
                            {(event.registrationFields || [])
                                .slice()
                                .sort((a, b) => a.order - b.order)
                                .map((field) => (
                                    <div key={field._id || field.name}>

                                        <label className="mb-2 block text-sm font-medium">
                                            {field.label}
                                            {field.required && (
                                                <span className="ml-1 text-red-500">*</span>
                                            )}
                                        </label>

                                        {field.type === "textarea" ? (
                                            <textarea
                                                required={field.required}
                                                value={customResponses[field.name] || ""}
                                                onChange={(e) =>
                                                    setCustomResponses({
                                                        ...customResponses,
                                                        [field.name]: e.target.value
                                                    })
                                                }
                                                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                                                rows={4}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                            />
                                        ) : field.type === "dropdown" ? (
                                            <select
                                                required={field.required}
                                                value={customResponses[field.name] || ""}
                                                onChange={(e) =>
                                                    setCustomResponses({
                                                        ...customResponses,
                                                        [field.name]: e.target.value
                                                    })
                                                }
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                            >
                                                <option value="">Select {field.label}</option>

                                                {(field.options || []).map((option, index) => (
                                                    <option key={index} value={option}>
                                                        {option}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : field.type === "radio" ? (
                                            <div className="space-y-2">
                                                {(field.options || []).map((option, index) => (
                                                    <label key={index} className="flex items-center gap-2 text-sm">
                                                        <input
                                                            type="radio"
                                                            name={field.name}
                                                            value={option}
                                                            required={field.required}
                                                            checked={customResponses[field.name] === option}
                                                            onChange={() =>
                                                                setCustomResponses({
                                                                    ...customResponses,
                                                                    [field.name]: option
                                                                })
                                                            }
                                                        />
                                                        {option}
                                                    </label>
                                                ))}
                                            </div>
                                        ) : field.type === "checkbox" ? (
                                            <div className="space-y-2">
                                                {(field.options || []).map((option, index) => {
                                                    const selected = customResponses[field.name] || [];

                                                    return (
                                                        <label key={index} className="flex items-center gap-2 text-sm">
                                                            <input
                                                                type="checkbox"
                                                                checked={selected.includes(option)}
                                                                onChange={(e) => {
                                                                    const updated = e.target.checked
                                                                        ? [...selected, option]
                                                                        : selected.filter((item) => item !== option);

                                                                    setCustomResponses({
                                                                        ...customResponses,
                                                                        [field.name]: updated
                                                                    });
                                                                }}
                                                            />
                                                            {option}
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <input
                                                type={
                                                    field.type === "phone"
                                                        ? "tel"
                                                        : field.type === "number"
                                                            ? "number"
                                                            : field.type === "date"
                                                                ? "date"
                                                                : field.type === "email"
                                                                    ? "email"
                                                                    : "text"
                                                }
                                                required={field.required}
                                                value={customResponses[field.name] || ""}
                                                onChange={(e) =>
                                                    setCustomResponses({
                                                        ...customResponses,
                                                        [field.name]: e.target.value
                                                    })
                                                }
                                                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                            />
                                        )}

                                    </div>
                                ))}


                            {registrationError && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {registrationError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={registering}
                                className="w-full px-6 py-3 font-semibold text-white disabled:opacity-50"
                                style={{
                                    backgroundColor: page.primaryColor || "#4F46E5",
                                    borderRadius: buttonRadius
                                }}
                            >
                                {registering ? "Registering..." : "Complete Registration"}
                            </button>
                        </form>
                    )}
                </section>


                {/* ORGANIZER */}
                <section className="border-t border-gray-200 pt-8">
                    <h2 className="text-xl font-bold">Organized by</h2>

                    <p className="mt-2">
                        {event.organizerDetails?.name}
                    </p>

                    <p className="mt-1 text-sm opacity-75">
                        {event.organizerDetails?.email}
                    </p>
                </section>
            </div>

            {/* FOOTER */}
            <footer
                className="px-5 py-8 text-center text-sm text-white"
                style={{
                    backgroundColor: page.secondaryColor || "#0F172A"
                }}
            >
                © {new Date().getFullYear()} {event.name}.
                All rights reserved.
            </footer>
        </main>
    );
};

export default PublicEventPage;
