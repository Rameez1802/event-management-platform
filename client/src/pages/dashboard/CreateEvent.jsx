
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    CalendarDays,
    MapPin,
    User,
    ImagePlus,
    ArrowLeft,
    UploadCloud,
    Clock,
    Globe
} from "lucide-react";

import api from "../../services/api";
import toast from "react-hot-toast";

const initialForm = {
    name: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    eventType: "offline",
    venue: "",
    address: "",
    meetingLink: "",
    organizerName: "",
    organizerEmail: "",
    organizerPhone: "",
    contactEmail: "",
    contactPhone: ""
};

const CreateEvent = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState(initialForm);

    const [banner, setBanner] = useState(null);
    const [logo, setLogo] = useState(null);

    const [bannerPreview, setBannerPreview] = useState("");
    const [logoPreview, setLogoPreview] = useState("");

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleImageChange = (e, type) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size cannot exceed 5 MB.");
            e.target.value = "";
            return;
        }

        const preview = URL.createObjectURL(file);

        if (type === "banner") {
            setBanner(file);
            setBannerPreview((old) => {
                if (old) URL.revokeObjectURL(old);
                return preview;
            });
        } else {
            setLogo(file);
            setLogoPreview((old) => {
                if (old) URL.revokeObjectURL(old);
                return preview;
            });
        }
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.endTime <= form.startTime) {
        toast.error("End time must be after start time.");
        return;
    }

    const formData = new FormData();

    // Append normal event fields, excluding image fields
    Object.entries(form).forEach(([key, value]) => {
        if (key !== "banner" && key !== "logo") {
            formData.append(key, value ?? "");
        }
    });

    // Append actual image files
    if (banner instanceof File) {
        formData.append("banner", banner);
    }

    if (logo instanceof File) {
        formData.append("logo", logo);
    }

    // Debug: verify selected files
    console.log("Banner:", banner);
    console.log("Logo:", logo);

    try {
        setLoading(true);

        const response = await api.post("/events", formData);

        toast.success(response.data.message);
        navigate("/events");

    } catch (error) {
        console.error("Event creation error:", error);

        toast.error(
            error.response?.data?.message ||
            "Unable to create event."
        );

    } finally {
        setLoading(false);
    }
};

    const inputClass =
        "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition text-sm";

    const labelClass =
        "block text-sm font-semibold text-slate-700 mb-2";

    const sectionClass =
        "bg-white rounded-2xl border border-slate-200 p-5 md:p-7 space-y-5";

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            {/* Header */}
            <div className="flex items-center gap-4">

                <button
                    onClick={() => navigate("/events")}
                    className="p-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50"
                >
                    <ArrowLeft size={19} />
                </button>

                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Create New Event
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Add your event information and get ready to publish.
                    </p>
                </div>

            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* BASIC INFORMATION */}
                <section className={sectionClass}>

                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="bg-indigo-50 p-2.5 rounded-lg text-indigo-600">
                            <CalendarDays size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Basic Information
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Tell people about your event.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Event Name *
                        </label>

                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Galgotias TechFest 2027"
                            className={inputClass}
                            maxLength={150}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            Event Description *
                        </label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe your event, its purpose and what attendees can expect..."
                            rows={5}
                            maxLength={3000}
                            className={`${inputClass} resize-none`}
                            required
                        />

                        <p className="text-right text-xs text-slate-400 mt-1">
                            {form.description.length}/3000
                        </p>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Event Category *
                        </label>

                        <select
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        >
                            <option value="">Select a category</option>
                            <option value="Technology">Technology</option>
                            <option value="Education">Education</option>
                            <option value="Business">Business</option>
                            <option value="Music">Music</option>
                            <option value="Sports">Sports</option>
                            <option value="Workshop">Workshop</option>
                            <option value="Conference">Conference</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                </section>

                {/* DATE AND TIME */}
                <section className={sectionClass}>

                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="bg-purple-50 p-2.5 rounded-lg text-purple-600">
                            <Clock size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Date & Time
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Schedule your event.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                        <div>
                            <label className={labelClass}>
                                Event Date *
                            </label>

                            <input
                                type="date"
                                name="date"
                                value={form.date}
                                onChange={handleChange}
                                min={new Date().toLocaleDateString("en-CA")}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Start Time *
                            </label>

                            <input
                                type="time"
                                name="startTime"
                                value={form.startTime}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                End Time *
                            </label>

                            <input
                                type="time"
                                name="endTime"
                                value={form.endTime}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                    </div>

                </section>

                {/* EVENT LOCATION */}
                <section className={sectionClass}>

                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="bg-green-50 p-2.5 rounded-lg text-green-600">
                            <MapPin size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Location Details
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Where will your event take place?
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Event Type *
                        </label>

                        <div className="grid grid-cols-2 gap-4">

                            <button
                                type="button"
                                onClick={() => handleChange({
                                    target: {
                                        name: "eventType",
                                        value: "offline"
                                    }
                                })}
                                className={`p-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 ${form.eventType === "offline"
                                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                        : "border-slate-200 text-slate-600"
                                    }`}
                            >
                                <MapPin size={18} />
                                Offline Event
                            </button>

                            <button
                                type="button"
                                onClick={() => handleChange({
                                    target: {
                                        name: "eventType",
                                        value: "online"
                                    }
                                })}
                                className={`p-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 ${form.eventType === "online"
                                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                        : "border-slate-200 text-slate-600"
                                    }`}
                            >
                                <Globe size={18} />
                                Online Event
                            </button>

                        </div>
                    </div>

                    {form.eventType === "offline" ? (
                        <>
                            <div>
                                <label className={labelClass}>
                                    Venue Name *
                                </label>

                                <input
                                    name="venue"
                                    value={form.venue}
                                    onChange={handleChange}
                                    placeholder="e.g. Galgotias University"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Complete Address
                                </label>

                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Enter venue address"
                                    rows={2}
                                    className={`${inputClass} resize-none`}
                                />
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className={labelClass}>
                                Meeting Link
                            </label>

                            <input
                                type="url"
                                name="meetingLink"
                                value={form.meetingLink}
                                onChange={handleChange}
                                placeholder="https://meet.google.com/..."
                                className={inputClass}
                            />
                        </div>
                    )}

                </section>

                {/* ORGANIZER INFORMATION */}
                <section className={sectionClass}>

                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="bg-orange-50 p-2.5 rounded-lg text-orange-600">
                            <User size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Organizer Information
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Contact information for event organizers.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Organizer Name *
                        </label>

                        <input
                            name="organizerName"
                            value={form.organizerName}
                            onChange={handleChange}
                            placeholder="Organizer name"
                            className={inputClass}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div>
                            <label className={labelClass}>
                                Organizer Email *
                            </label>

                            <input
                                type="email"
                                name="organizerEmail"
                                value={form.organizerEmail}
                                onChange={handleChange}
                                placeholder="organizer@example.com"
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Organizer Phone *
                            </label>

                            <input
                                type="tel"
                                name="organizerPhone"
                                value={form.organizerPhone}
                                onChange={handleChange}
                                placeholder="9876543210"
                                pattern="\+?[0-9\s-]{10,15}"
                                className={inputClass}
                                required
                            />
                        </div>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div>
                            <label className={labelClass}>
                                Contact Email
                            </label>

                            <input
                                type="email"
                                name="contactEmail"
                                value={form.contactEmail}
                                onChange={handleChange}
                                placeholder="contact@example.com"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Contact Phone
                            </label>

                            <input
                                type="tel"
                                name="contactPhone"
                                value={form.contactPhone}
                                onChange={handleChange}
                                placeholder="9876543210"
                                className={inputClass}
                            />
                        </div>

                    </div>

                </section>

                {/* MEDIA UPLOAD */}
                <section className={sectionClass}>

                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="bg-pink-50 p-2.5 rounded-lg text-pink-600">
                            <ImagePlus size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">
                                Event Media
                            </h2>

                            <p className="text-xs text-slate-400 mt-1">
                                Upload event banner and logo.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Event Banner
                        </label>

                        <label className="block cursor-pointer border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-6 text-center transition">

                            {bannerPreview ? (
                                <img
                                    src={bannerPreview}
                                    alt="Banner preview"
                                    className="w-full h-48 object-cover rounded-lg"
                                />
                            ) : (
                                <>
                                    <UploadCloud
                                        size={35}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="font-semibold text-sm mt-3">
                                        Click to upload banner
                                    </p>

                                    <p className="text-xs text-slate-400 mt-1">
                                        JPG, PNG or WEBP · Maximum 5 MB
                                    </p>
                                </>
                            )}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e, "banner")}
                            />

                        </label>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Event Logo
                        </label>

                        <label className="inline-flex cursor-pointer flex-col items-center justify-center w-36 h-36 border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl transition p-3">

                            {logoPreview ? (
                                <img
                                    src={logoPreview}
                                    alt="Logo preview"
                                    className="w-full h-full object-contain rounded-lg"
                                />
                            ) : (
                                <>
                                    <UploadCloud
                                        size={27}
                                        className="text-slate-400"
                                    />

                                    <span className="text-xs text-slate-500 mt-2">
                                        Upload Logo
                                    </span>
                                </>
                            )}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e, "logo")}
                            />

                        </label>
                    </div>

                </section>

                {/* ACTIONS */}
                <div className="flex flex-col sm:flex-row justify-end gap-3 pb-8">

                    <button
                        type="button"
                        onClick={() => navigate("/events")}
                        className="px-6 py-3 rounded-xl border border-slate-200 bg-white text-slate-600 font-semibold text-sm"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-indigo-100"
                    >
                        {loading ? "Creating Event..." : "Create Event"}
                    </button>

                </div>

            </form>

        </div>
    );
};

export default CreateEvent;
