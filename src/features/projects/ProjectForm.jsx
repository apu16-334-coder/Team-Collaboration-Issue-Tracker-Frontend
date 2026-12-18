// src/features/projects/ProjectForm.jsx

import { useState } from "react";

function ProjectForm({ project = null, onSubmit, onCancel, error = null, isLoading }) {
    const projectObj = {
        title: project?.title ?? "",
        description: project?.description ?? "",
        dueDate: project?.dueDate?.slice(0, 10) ?? "",
    }

    const [draft, setDraft] = useState(projectObj);

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((prev) => ({ ...prev, [name]: value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        onSubmit(draft);
    }

    const isEditing = !!project;

    let buttonName = isEditing ? "Save" : "Create Porject"

    if (isLoading) {
        buttonName = isEditing ? "Saving..." : "Creating..."
    }

    // Structure helpers
    const fieldGroup = { display: "flex", flexDirection: "column", gap: "4px" };
    const labelStyle = { fontWeight: "500", fontSize: "14px" };

    return (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "600px" }}>

            {/* ── Block 1: Main Content ── */}
            <div style={fieldGroup}>
                <label style={labelStyle}>Title</label>
                <input name="title" value={draft.title} onChange={handleChange} required />
            </div>

            <div style={fieldGroup}>
                <label style={labelStyle}>Description</label>
                <textarea name="description" rows={4} value={draft.description} onChange={handleChange} />
            </div>

            {!isEditing && <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label style={labelStyle}>Due date</label>
                    <input
                        type="date"
                        name="dueDate"
                        value={draft.dueDate}
                        onChange={handleChange}
                    />
                </div>
            </div>}

            {error && <p style={{ color: "red", margin: 0 }}>{error.message}</p>}

            {/* ── Block 4: Actions ── */}
            <div style={{ display: "flex", gap: "8px", marginTop: "px" }}>
                <button
                    disabled={isLoading ||
                        (isEditing && JSON.stringify(projectObj) === JSON.stringify(draft))
                    }
                    type="submit">{buttonName}
                </button>
                <button type="button" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default ProjectForm;