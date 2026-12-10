
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { toast } from "react-toastify";

const LandingPageBuilder = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [event, setEvent] = useState(null);

    const [newSectionType, setNewSectionType] = useState("about");

    const [landingPage, setLandingPage] = useState({
        theme: "modern",
        primaryColor: "#4F46E5",
        secondaryColor: "#0F172A",
        backgroundColor: "#FFFFFF",
        textColor: "#111827",
        fontFamily: "Inter",
        buttonStyle: "rounded",
        heroStyle: "solid",
        sections: []
    });

    useEffect(() => {
        fetchLandingPage();
    }, [id]);

    const fetchLandingPage = async () => {
        try {
            setLoading(true);

            const [landingResponse, eventResponse] = await Promise.all([
                api.get(`/events/${id}/landing-page`),
                api.get(`/events/${id}`)
            ]);

            setLandingPage(landingResponse.data.landingPage);
            setEvent(eventResponse.data.event);

        } catch (error) {
            console.error("Builder loading error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to load event details."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatEventDate = (date) => {
        if (!date) return "Date to be announced";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const updateSetting = (key, value) => {
        setLandingPage((prev) => ({
            ...prev,
            [key]: value
        }));
    };

    const updateSection = (sectionId, key, value) => {
        setLandingPage((prev) => ({
            ...prev,
            sections: prev.sections.map((section) =>
                section._id === sectionId
                    ? { ...section, [key]: value }
                    : section
            )
        }));
    };

    const moveSection = (index, direction) => {
        const sections = [...landingPage.sections];
        const targetIndex = index + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= sections.length
        ) {
            return;
        }

        [sections[index], sections[targetIndex]] = [
            sections[targetIndex],
            sections[index]
        ];

        const updatedSections = sections.map(
            (section, position) => ({
                ...section,
                order: position
            })
        );

        updateSetting("sections", updatedSections);
    };

    const addSection = () => {
        if (landingPage.sections.length >= 20) {
            toast.error("Maximum 20 sections are allowed.");
            return;
        }

        const newSection = {
            _id: `temp-${Date.now()}`,
            type: newSectionType,
            title: newSectionType.charAt(0).toUpperCase() +
                newSectionType.slice(1),
            content: "",
            visible: true,
            order: landingPage.sections.length
        };

        setLandingPage((prev) => ({
            ...prev,
            sections: [...prev.sections, newSection]
        }));

        toast.success("Section added successfully!");
    };

    const deleteSection = (sectionId) => {
        setLandingPage((prev) => ({
            ...prev,
            sections: prev.sections
                .filter((section) => section._id !== sectionId)
                .map((section, index) => ({
                    ...section,
                    order: index
                }))
        }));

        toast.success("Section removed successfully!");
    };

    const saveLandingPage = async () => {
        try {
            setSaving(true);

            const payload = {
                theme: landingPage.theme,
                primaryColor: landingPage.primaryColor,
                secondaryColor: landingPage.secondaryColor,
                backgroundColor: landingPage.backgroundColor,
                textColor: landingPage.textColor,
                fontFamily: landingPage.fontFamily,
                buttonStyle: landingPage.buttonStyle,
                heroStyle: landingPage.heroStyle,

                sections: landingPage.sections.map((section, index) => ({
                    type: section.type,
                    title: section.title,
                    content: section.content,
                    visible: section.visible,
                    order: index
                }))
            };

            const response = await api.put(
                `/events/${id}/landing-page`,
                payload
            );

            setLandingPage(response.data.landingPage);

            toast.success("Landing page saved successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to save landing page."
            );
        } finally {
            setSaving(false);
        }
    };

    const publishLandingPage = async () => {
        try {
            await saveLandingPage();

            const response = await api.patch(
                `/events/${id}/landing-page/publish`
            );

            toast.success(response.data.message);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to publish landing page."
            );
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center text-gray-500">
                Loading landing page builder...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-5 md:p-8">

            {/* Header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <button
                        onClick={() => navigate("/events")}
                        className="mb-2 text-sm text-gray-500 hover:text-indigo-600"
                    >
                        ← Back to Events
                    </button>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Landing Page Builder
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Customize your event landing page.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={saveLandingPage}
                        disabled={saving}
                        className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                        onClick={publishLandingPage}
                        disabled={saving}
                        className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        Publish Page
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                {/* Editor */}
                <div className="space-y-6">

                    {/* Theme */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-semibold">
                            Choose Theme
                        </h2>

                        <div className="grid grid-cols-3 gap-3">
                            {["modern", "minimal", "dark"].map((theme) => (
                                <button
                                    key={theme}
                                    onClick={() => updateSetting("theme", theme)}
                                    className={`rounded-lg border p-4 capitalize ${landingPage.theme === theme
                                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                        : "border-gray-200 hover:border-gray-400"
                                        }`}
                                >
                                    {theme}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Colors */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-semibold">
                            Customize Colors
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <label className="block">
                                <span className="mb-2 block text-sm text-gray-600">
                                    Primary Color
                                </span>

                                <input
                                    type="color"
                                    value={landingPage.primaryColor}
                                    onChange={(e) =>
                                        updateSetting("primaryColor", e.target.value)
                                    }
                                    className="h-12 w-full cursor-pointer rounded-lg border p-1"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-sm text-gray-600">
                                    Secondary Color
                                </span>

                                <input
                                    type="color"
                                    value={landingPage.secondaryColor}
                                    onChange={(e) =>
                                        updateSetting("secondaryColor", e.target.value)
                                    }
                                    className="h-12 w-full cursor-pointer rounded-lg border p-1"
                                />
                            </label>

                        </div>


                        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <label>
                                <span className="mb-2 block text-sm text-gray-600">
                                    Background Color
                                </span>

                                <input
                                    type="color"
                                    value={landingPage.backgroundColor}
                                    onChange={(e) =>
                                        updateSetting("backgroundColor", e.target.value)
                                    }
                                    className="h-12 w-full rounded-lg border p-1"
                                />
                            </label>

                            <label>
                                <span className="mb-2 block text-sm text-gray-600">
                                    Text Color
                                </span>

                                <input
                                    type="color"
                                    value={landingPage.textColor}
                                    onChange={(e) =>
                                        updateSetting("textColor", e.target.value)
                                    }
                                    className="h-12 w-full rounded-lg border p-1"
                                />
                            </label>

                            <label>
                                <span className="mb-2 block text-sm text-gray-600">
                                    Font Family
                                </span>

                                <select
                                    value={landingPage.fontFamily}
                                    onChange={(e) =>
                                        updateSetting("fontFamily", e.target.value)
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                >
                                    <option value="Inter">Inter</option>
                                    <option value="Roboto">Roboto</option>
                                    <option value="Poppins">Poppins</option>
                                    <option value="Open Sans">Open Sans</option>
                                </select>
                            </label>

                            <label>
                                <span className="mb-2 block text-sm text-gray-600">
                                    Registration Button
                                </span>

                                <select
                                    value={landingPage.buttonStyle}
                                    onChange={(e) =>
                                        updateSetting("buttonStyle", e.target.value)
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                >
                                    <option value="rounded">Rounded</option>
                                    <option value="square">Square</option>
                                    <option value="pill">Pill</option>
                                </select>
                            </label>

                            <label>
                                <span className="mb-2 block text-sm text-gray-600">
                                    Hero Background
                                </span>

                                <select
                                    value={landingPage.heroStyle}
                                    onChange={(e) =>
                                        updateSetting("heroStyle", e.target.value)
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                >
                                    <option value="solid">Solid Color</option>
                                    <option value="gradient">Gradient</option>
                                </select>
                            </label>

                        </div>

                    </div>

                    {/* Sections */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6">
                        <h2 className="mb-2 text-lg font-semibold">
                            Manage Sections
                        </h2>

                        <p className="mb-5 text-sm text-gray-500">
                            Edit content, change visibility and reorder sections.
                        </p>

                        <div className="mb-5 flex flex-wrap gap-3">

                            <select
                                value={newSectionType}
                                onChange={(e) => setNewSectionType(e.target.value)}
                                className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
                            >
                                <option value="about">About</option>
                                <option value="schedule">Schedule</option>
                                <option value="speakers">Speakers</option>
                                <option value="sponsors">Sponsors</option>
                                <option value="faq">FAQ</option>
                                <option value="venue">Venue</option>
                                <option value="contact">Contact Information</option>
                            </select>

                            <button
                                type="button"
                                onClick={addSection}
                                className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700"
                            >
                                + Add Section
                            </button>

                        </div>

                        <div className="space-y-4">
                            {landingPage.sections
                                .slice()
                                .sort((a, b) => a.order - b.order)
                                .map((section, index) => (

                                    <div
                                        key={section._id}
                                        className="rounded-lg border border-gray-200 p-4"
                                    >
                                        <div className="mb-4 flex items-center justify-between gap-3">

                                            <div>
                                                <h3 className="font-medium capitalize">
                                                    {section.type}
                                                </h3>

                                                <p className="text-xs text-gray-400">
                                                    Section {index + 1}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2">

                                                <button
                                                    onClick={() => moveSection(index, -1)}
                                                    disabled={index === 0}
                                                    className="rounded border px-2 py-0.5 disabled:opacity-30"
                                                    title="Move up"
                                                >
                                                    ↑
                                                </button>

                                                <button
                                                    onClick={() => moveSection(index, 1)}
                                                    disabled={index === landingPage.sections.length - 1}
                                                    className="rounded border px-2 py-0.5 disabled:opacity-30"
                                                    title="Move down"
                                                >
                                                    ↓
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => deleteSection(section._id)}
                                                    className="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                                                >
                                                    Delete
                                                </button>

                                                <label className="flex items-center gap-2 text-sm">
                                                    <input
                                                        type="checkbox"
                                                        checked={section.visible}
                                                        onChange={(e) =>
                                                            updateSection(
                                                                section._id,
                                                                "visible",
                                                                e.target.checked
                                                            )
                                                        }
                                                    />
                                                    Show
                                                </label>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <input
                                                type="text"
                                                value={section.title}
                                                onChange={(e) =>
                                                    updateSection(
                                                        section._id,
                                                        "title",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Section title"
                                                maxLength={200}
                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
                                            />

                                            <textarea
                                                rows="3"
                                                value={section.content}
                                                onChange={(e) =>
                                                    updateSection(
                                                        section._id,
                                                        "content",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Write section content..."
                                                maxLength={10000}
                                                className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                    </div>

                                ))}
                        </div>
                    </div>
                </div>

                {/* Live Preview */}
                <div className="xl:sticky xl:top-6 xl:self-start">
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                        <div className="border-b bg-gray-100 px-5 py-3">
                            <p className="text-sm font-medium text-gray-600">
                                Live Preview
                            </p>
                        </div>

                        <div
                            className={`min-h-[600px] ${landingPage.theme === "dark"
                                ? "bg-gray-950"
                                : ""
                                }`}
                            style={{
                                backgroundColor: landingPage.backgroundColor,
                                color: landingPage.textColor,
                                fontFamily: landingPage.fontFamily
                            }}
                        >


                            <div
                                className="relative overflow-hidden px-6 py-16 text-center"
                                style={{
                                    background:
                                        landingPage.heroStyle === "gradient"
                                            ? `linear-gradient(135deg, ${landingPage.secondaryColor}, ${landingPage.primaryColor})`
                                            : landingPage.secondaryColor,
                                    color: "#FFFFFF"
                                }}
                            >
                                {/* Event Logo */}
                                {event?.logo && (
                                    <img
                                        src={event.logo}
                                        alt="Event logo"
                                        className="mx-auto mb-5 h-16 w-16 rounded-full bg-white object-contain p-2"
                                    />
                                )}

                                {/* Event Banner */}
                                {event?.banner && (
                                    <img
                                        src={event.banner}
                                        alt={event.name}
                                        className="mx-auto mb-8 max-h-64 w-full max-w-2xl rounded-xl object-cover"
                                    />
                                )}

                                <span
                                    className="mb-4 inline-block rounded-full px-4 py-1 text-sm"
                                    style={{
                                        backgroundColor: landingPage.primaryColor
                                    }}
                                >
                                    {event?.category || "Event"}
                                </span>

                                <h2 className="text-3xl font-bold md:text-4xl">
                                    {event?.name || "Your Event Name"}
                                </h2>

                                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 opacity-80">
                                    {event?.description || "Your event description will appear here."}
                                </p>

                                <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
                                    <span>
                                        📅 {formatEventDate(event?.date)}
                                    </span>

                                    <span>
                                        🕒 {event?.startTime || "--:--"} - {event?.endTime || "--:--"}
                                    </span>

                                    <span>
                                        📍 {event?.eventType === "online"
                                            ? "Online Event"
                                            : event?.venue || "Venue to be announced"}
                                    </span>
                                </div>

                                {event?.eventType === "offline" && event?.address && (
                                    <p className="mt-2 text-sm opacity-80">
                                        {event.address}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    className="mt-8 px-7 py-3 font-semibold text-white"
                                    style={{
                                        backgroundColor: landingPage.primaryColor,
                                        borderRadius:
                                            landingPage.buttonStyle === "pill"
                                                ? "9999px"
                                                : landingPage.buttonStyle === "square"
                                                    ? "0px"
                                                    : "8px"
                                    }}
                                >
                                    Register Now
                                </button>
                            </div>


                            <div
                                className="space-y-8 p-6"
                                style={{
                                    backgroundColor: landingPage.backgroundColor,
                                    color: landingPage.textColor,
                                    fontFamily: landingPage.fontFamily
                                }}
                            >
                                {landingPage.sections
                                    .filter((section) => section.visible)
                                    .slice()
                                    .sort((a, b) => a.order - b.order)
                                    .map((section) => (
                                        <section key={section._id}>
                                            <h3
                                                className="mb-3 text-xl font-bold"
                                                style={{
                                                    color: landingPage.primaryColor
                                                }}
                                            >
                                                {section.title}
                                            </h3>

                                            {section.type === "contact" ? (
                                                <div className="space-y-2 text-sm">
                                                    <p>
                                                        Email: {event?.contactInformation?.email ||
                                                            event?.organizerDetails?.email ||
                                                            "Not provided"}
                                                    </p>

                                                    <p>
                                                        Phone: {event?.contactInformation?.phone ||
                                                            event?.organizerDetails?.phone ||
                                                            "Not provided"}
                                                    </p>

                                                    {section.content && (
                                                        <p className="whitespace-pre-wrap leading-7">
                                                            {section.content}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="whitespace-pre-wrap text-sm leading-7">
                                                    {section.content ||
                                                        "Your section content will appear here."}
                                                </p>
                                            )}
                                        </section>
                                    ))}
                            </div>

                            <div
                                className="p-5 text-center text-sm text-white"
                                style={{
                                    backgroundColor: landingPage.secondaryColor
                                }}
                            >
                                © {new Date().getFullYear()} {event?.name || "Event"}.
                                All rights reserved.
                            </div>

                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LandingPageBuilder;
