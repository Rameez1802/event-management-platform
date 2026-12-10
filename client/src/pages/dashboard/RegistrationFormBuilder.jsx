
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Trash2, Save, ArrowUp, ArrowDown } from "lucide-react";
import api from "../../services/api";

const fieldTypes = [
    { value: "text", label: "Short Text" },
    { value: "textarea", label: "Long Text" },
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone" },
    { value: "number", label: "Number" },
    { value: "dropdown", label: "Dropdown" },
    { value: "radio", label: "Radio" },
    { value: "checkbox", label: "Checkbox" },
    { value: "date", label: "Date" }
];

const createField = () => ({
    label: "",
    type: "text",
    required: false,
    placeholder: "",
    options: []
});

function RegistrationFormBuilder() {
    const { id } = useParams();

    const [eventName, setEventName] = useState("");
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchForm = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/events/${id}/registration-form`
                );

                setEventName(response.data.event.name);
                setFields(response.data.event.registrationFields || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load the registration form."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchForm();
    }, [id]);

    const updateField = (index, key, value) => {
        setFields((previous) =>
            previous.map((field, i) =>
                i === index ? { ...field, [key]: value } : field
            )
        );
    };

    const addField = () => {
        if (fields.length >= 30) {
            setError("You can add a maximum of 30 custom fields.");
            return;
        }

        setError("");
        setMessage("");
        setFields((previous) => [...previous, createField()]);
    };

    const removeField = (index) => {
        setFields((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    const moveField = (index, direction) => {
        const target = index + direction;

        if (target < 0 || target >= fields.length) return;

        const updated = [...fields];
        [updated[index], updated[target]] =
            [updated[target], updated[index]];

        setFields(updated);
    };

    const updateOptions = (index, text) => {
        updateField(
            index,
            "options",
            text.split("\n")
        );
    };

    const saveForm = async () => {
        setError("");
        setMessage("");

        const invalidField = fields.find(
            (field) => !field.label?.trim()
        );

        if (invalidField) {
            setError("Please enter a label for every field.");
            return;
        }

        const optionField = fields.find(
            (field) =>
                ["dropdown", "radio", "checkbox"].includes(field.type) &&
                field.options.filter((option) => option.trim()).length < 2
        );

        if (optionField) {
            setError(
                `Please add at least two options for "${optionField.label}".`
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.put(
                `/events/${id}/registration-form`,
                { fields }
            );

            setFields(response.data.registrationFields || []);
            setMessage("Registration form saved successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save the registration form."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center text-gray-500">
                Loading form builder...
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6 p-5 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Registration Form Builder
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Customize the form for {eventName}.
                    </p>
                </div>

                <button
                    onClick={saveForm}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? "Saving..." : "Save Form"}
                </button>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-800">
                Add the information you want to collect from participants.
                Your changes will be used on this event's public registration page.
            </div>

            {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {message && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {message}
                </p>
            )}

            <div className="space-y-5">
                {fields.map((field, index) => {
                    const hasOptions = [
                        "dropdown",
                        "radio",
                        "checkbox"
                    ].includes(field.type);

                    return (
                        <div
                            key={field._id || index}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <div className="mb-5 flex items-center justify-between">
                                <h2 className="font-semibold text-gray-800">
                                    Field {index + 1}
                                </h2>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => moveField(index, -1)}
                                        disabled={index === 0}
                                        className="text-gray-500 disabled:opacity-30"
                                        title="Move up"
                                    >
                                        <ArrowUp size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => moveField(index, 1)}
                                        disabled={index === fields.length - 1}
                                        className="text-gray-500 disabled:opacity-30"
                                        title="Move down"
                                    >
                                        <ArrowDown size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => removeField(index)}
                                        className="text-red-500 hover:text-red-700"
                                        title="Delete field"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Field Label
                                    </label>
                                    <input
                                        value={field.label}
                                        onChange={(e) =>
                                            updateField(index, "label", e.target.value)
                                        }
                                        placeholder="e.g. College Name"
                                        maxLength={100}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Field Type
                                    </label>
                                    <select
                                        value={field.type}
                                        onChange={(e) =>
                                            updateField(index, "type", e.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                    >
                                        {fieldTypes.map((type) => (
                                            <option
                                                key={type.value}
                                                value={type.value}
                                            >
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Placeholder
                                    </label>
                                    <input
                                        value={field.placeholder || ""}
                                        onChange={(e) =>
                                            updateField(index, "placeholder", e.target.value)
                                        }
                                        placeholder="Enter placeholder text"
                                        maxLength={150}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div className="flex items-center pt-7">
                                    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(field.required)}
                                            onChange={(e) =>
                                                updateField(index, "required", e.target.checked)
                                            }
                                            className="h-4 w-4 accent-indigo-600"
                                        />
                                        Required field
                                    </label>
                                </div>
                            </div>

                            {hasOptions && (
                                <div className="mt-5">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Options (one option per line)
                                    </label>

                                    <textarea
                                        rows={4}
                                        value={(field.options || []).join("\n")}
                                        onChange={(e) =>
                                            updateOptions(index, e.target.value)
                                        }
                                        placeholder={"General\nStudent\nProfessional"}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <button
                type="button"
                onClick={addField}
                disabled={fields.length >= 30}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 py-4 font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
            >
                <Plus size={20} />
                Add Registration Field
            </button>

            <div className="flex justify-end">
                <button
                    onClick={saveForm}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? "Saving..." : "Save Form"}
                </button>
            </div>
        </div>
    );
}

export default RegistrationFormBuilder;
