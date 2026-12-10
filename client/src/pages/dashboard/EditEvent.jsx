
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Save
} from "lucide-react";

import api from "../../services/api";
import toast from "react-hot-toast";

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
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
  });

  const [banner, setBanner] = useState(null);
  const [logo, setLogo] = useState(null);

  const [bannerPreview, setBannerPreview] = useState("");
  const [logoPreview, setLogoPreview] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        const event = response.data.event;

        setForm({
          name: event.name || "",
          description: event.description || "",
          category: event.category || "",
          date: event.date
            ? new Date(event.date).toLocaleDateString("en-CA")
            : "",
          startTime: event.startTime || "",
          endTime: event.endTime || "",
          eventType: event.eventType || "offline",
          venue: event.venue || "",
          address: event.address || "",
          meetingLink: event.meetingLink || "",
          organizerName: event.organizerDetails?.name || "",
          organizerEmail: event.organizerDetails?.email || "",
          organizerPhone: event.organizerDetails?.phone || "",
          contactEmail: event.contactInformation?.email || "",
          contactPhone: event.contactInformation?.phone || ""
        });

        setBannerPreview(event.banner || "");
        setLogoPreview(event.logo || "");

      } catch (error) {
        toast.error(
          error.response?.data?.message ||
          "Unable to load event."
        );

        navigate("/events");

      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id, navigate]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleImage = (e, type) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Maximum image size is 5 MB.");
      e.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "banner") {
      setBanner(file);
      setBannerPreview(preview);
    } else {
      setLogo(file);
      setLogoPreview(preview);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.endTime <= form.startTime) {
      toast.error("End time must be after start time.");
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });

    if (banner) formData.append("banner", banner);
    if (logo) formData.append("logo", logo);

    try {
      setSaving(true);

      await api.put(`/events/${id}`, formData);

      toast.success("Event updated successfully!");

      navigate("/events");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to update event."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500";

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading event information...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      <div className="flex items-center gap-4">

        <button
          onClick={() => navigate("/events")}
          className="p-3 bg-white border rounded-xl"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <h1 className="text-2xl font-bold">
            Edit Event
          </h1>

          <p className="text-sm text-slate-500">
            Update your event details.
          </p>
        </div>

      </div>

      <form onSubmit={handleSubmit} className="bg-white border rounded-2xl p-6 md:p-8 space-y-5">

        <h2 className="font-bold text-lg">
          Basic Information
        </h2>

        <input
          className={inputClass}
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Event Name"
          required
          maxLength={150}
        />

        <textarea
          className={inputClass}
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Event Description"
          rows={4}
          required
          maxLength={3000}
        />

        <select
          className={inputClass}
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          {["Technology", "Education", "Business", "Music", "Sports", "Workshop", "Conference", "Other"].map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <h2 className="font-bold text-lg pt-3">
          Date & Time
        </h2>

        <div className="grid sm:grid-cols-3 gap-4">

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            className={inputClass}
            required
          />

        </div>

        <h2 className="font-bold text-lg pt-3">
          Location
        </h2>

        <select
          name="eventType"
          value={form.eventType}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="offline">Offline Event</option>
          <option value="online">Online Event</option>
        </select>

        {form.eventType === "offline" ? (
          <>
            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="Venue Name"
              className={inputClass}
              required
            />

            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Full Address"
              className={inputClass}
            />
          </>
        ) : (
          <input
            name="meetingLink"
            value={form.meetingLink}
            onChange={handleChange}
            placeholder="Meeting URL"
            className={inputClass}
          />
        )}

        <h2 className="font-bold text-lg pt-3">
          Organizer Information
        </h2>

        <input
          name="organizerName"
          value={form.organizerName}
          onChange={handleChange}
          placeholder="Organizer Name"
          className={inputClass}
          required
        />

        <input
          type="email"
          name="organizerEmail"
          value={form.organizerEmail}
          onChange={handleChange}
          placeholder="Organizer Email"
          className={inputClass}
          required
        />

        <input
          name="organizerPhone"
          value={form.organizerPhone}
          onChange={handleChange}
          placeholder="Organizer Phone"
          className={inputClass}
          required
        />

        <h2 className="font-bold text-lg pt-3">
          Contact Information
        </h2>

        <input
          type="email"
          name="contactEmail"
          value={form.contactEmail}
          onChange={handleChange}
          placeholder="Contact Email"
          className={inputClass}
        />

        <input
          name="contactPhone"
          value={form.contactPhone}
          onChange={handleChange}
          placeholder="Contact Phone"
          className={inputClass}
        />

        <h2 className="font-bold text-lg pt-3">
          Event Media
        </h2>

        <div>
          <label className="block text-sm font-medium mb-2">
            Event Banner
          </label>

          {bannerPreview && (
            <img
              src={bannerPreview}
              alt="Banner"
              className="w-full h-44 object-cover rounded-xl mb-3"
            />
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleImage(e, "banner")}
            className="block text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Event Logo
          </label>

          {logoPreview && (
            <img
              src={logoPreview}
              alt="Logo"
              className="w-24 h-24 object-contain border rounded-xl mb-3"
            />
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleImage(e, "logo")}
            className="block text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-5 border-t">

          <button
            type="button"
            onClick={() => navigate("/events")}
            className="px-5 py-3 border rounded-xl text-sm font-semibold"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>

        </div>

      </form>

    </div>
  );
};

export default EditEvent;
