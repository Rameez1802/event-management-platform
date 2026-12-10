
import { useEffect, useState } from "react";
import api from "../../services/api";

const Settings = () => {
    const [formData, setFormData] = useState({
        organizationName: "",
        email: "",
        phone: "",
        description: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [logo, setLogo] = useState("");
    const [logoFile, setLogoFile] = useState(null);
    const [uploadingLogo, setUploadingLogo] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/organization/profile");
                const organization = response.data.organization;

                setFormData({
                    organizationName: organization.organizationName || "",
                    email: organization.email || "",
                    phone: organization.phone || "",
                    description: organization.description || ""
                });

                setLogo(organization.logo || "");

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load organization profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setMessage("");
        setError("");
    };

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            return;
        }

        setLogoFile(file);
        setLogo(URL.createObjectURL(file));
        setError("");
    };

    const handleLogoUpload = async () => {
        if (!logoFile) {
            setError("Please select a logo first.");
            return;
        }

        try {
            setUploadingLogo(true);
            setError("");
            setMessage("");

            const data = new FormData();
            data.append("logo", logoFile);

            const response = await api.put(
                "/organization/logo",
                data
            );

            setLogo(response.data.logo);
            setLogoFile(null);
            setMessage("Organization logo updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to upload organization logo."
            );
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.put("/organization/profile", {
                organizationName: formData.organizationName,
                phone: formData.phone,
                description: formData.description
            });

            const organization = response.data.organization;

            setFormData((previous) => ({
                ...previous,
                organizationName: organization.organizationName || "",
                email: organization.email || previous.email,
                phone: organization.phone || "",
                description: organization.description || ""
            }));

            setMessage("Organization profile updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update organization profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-10 text-center text-gray-500">
                Loading organization settings...
            </div>
        );
    }

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordData((previous) => ({
            ...previous,
            [name]: value
        }));

        setPasswordMessage("");
        setPasswordError("");
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        try {
            setChangingPassword(true);
            setPasswordError("");
            setPasswordMessage("");

            const response = await api.put(
                "/organization/change-password",
                passwordData
            );

            setPasswordMessage(
                response.data.message || "Password changed successfully."
            );

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (err) {
            setPasswordError(
                err.response?.data?.message ||
                "Unable to change password."
            );
        } finally {
            setChangingPassword(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">

            {/* PAGE HEADER */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Organization Settings
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage your organization's profile and contact information.
                </p>
            </div>

            {/* PROFILE CARD */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

                <div className="border-b border-gray-200 px-6 py-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Organization Profile
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Update the information associated with your organization.
                    </p>
                </div>



                <form onSubmit={handleSubmit} className="space-y-6 p-6">

                    {/* ORGANIZATION LOGO */}
                    <div>
                        <label className="mb-3 block text-sm font-medium text-gray-700">
                            Organization Logo
                        </label>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                                {logo ? (
                                    <img
                                        src={logo}
                                        alt="Organization logo"
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <span className="text-sm text-gray-400">
                                        No Logo
                                    </span>
                                )}
                            </div>

                            <div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="block w-full text-sm text-gray-500"
                                />

                                <p className="mt-1 text-xs text-gray-400">
                                    PNG, JPG or WebP. Maximum size 5 MB.
                                </p>

                                <button
                                    type="button"
                                    onClick={handleLogoUpload}
                                    disabled={!logoFile || uploadingLogo}
                                    className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {uploadingLogo ? "Uploading..." : "Upload Logo"}
                                </button>
                            </div>

                        </div>
                    </div>

                    {/* ORGANIZATION NAME */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Organization Name *
                        </label>

                        <input
                            type="text"
                            name="organizationName"
                            value={formData.organizationName}
                            onChange={handleChange}
                            required
                            maxLength={100}
                            placeholder="Enter organization name"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {/* EMAIL */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Login Email
                        </label>

                        <input
                            type="email"
                            value={formData.email}
                            readOnly
                            className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500 outline-none"
                        />

                        <p className="mt-1 text-xs text-gray-400">
                            Your login email cannot be changed here.
                        </p>
                    </div>

                    {/* PHONE */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Contact Phone
                        </label>

                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            maxLength={20}
                            placeholder="Enter contact number"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Organization Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={5}
                            maxLength={1000}
                            placeholder="Tell us about your organization..."
                            className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {formData.description.length}/1000 characters
                        </p>
                    </div>

                    {/* SUCCESS MESSAGE */}
                    {message && (
                        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                            {message}
                        </div>
                    )}

                    {/* ERROR MESSAGE */}
                    {error && (
                        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* SAVE BUTTON */}
                    <div className="flex justify-end border-t border-gray-100 pt-5">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </div>

            {/* CHANGE PASSWORD */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

                <div className="border-b border-gray-200 px-6 py-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Change Password
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Update your organization's account password.
                    </p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="space-y-5 p-6">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Current Password
                        </label>

                        <input
                            type="password"
                            name="currentPassword"
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            required
                            autoComplete="current-password"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                            placeholder="Enter current password"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            New Password
                        </label>

                        <input
                            type="password"
                            name="newPassword"
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                            placeholder="Enter new password"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                            placeholder="Confirm new password"
                        />
                    </div>

                    {passwordMessage && (
                        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                            {passwordMessage}
                        </div>
                    )}

                    {passwordError && (
                        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {passwordError}
                        </div>
                    )}

                    <div className="flex justify-end border-t border-gray-100 pt-5">
                        <button
                            type="submit"
                            disabled={changingPassword}
                            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {changingPassword ? "Updating..." : "Update Password"}
                        </button>
                    </div>

                </form>
            </div>

        </div>
    );
};

export default Settings;
