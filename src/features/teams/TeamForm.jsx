// src/features/issues/IssueForm.jsx

import { useState } from "react";
import useApi from "../../shared/hooks/useApi";

function TeamForm({ team = null, onSubmit, onCancel, error = null, isLoading }) {
    const isEditing = !!team;

    const teamObj = isEditing ? {
        title: team?.title ?? "",
        description: team?.description ?? "",
    } : {
        title: team?.title ?? "",
        description: team?.description ?? "",
        teamLead: team?.teamLead?.id ?? "",
    }

    const [draft, setDraft] = useState(teamObj);

    const { response } = useApi(`/users`, {
        skip: isEditing,
        params: { isActive: true, role: 'team_lead' }
    });
    console.log(response?.data);
    const leads = response?.data ?? [];

    let buttonName = isEditing ? "Save" : "Create Team"

    if (isLoading) {
        buttonName = isEditing ? "Saving..." : "Creating..."
    }

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((prev) => ({ ...prev, [name]: value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        onSubmit(draft);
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

            {!isEditing && <div style={fieldGroup}>
                <label style={labelStyle}>Choose Team Lead</label>
                {/* TODO: replace with your team-member picker */}
                <select required name="teamLead" value={draft.teamLead} onChange={handleChange}>
                    <option value="">No Lead</option>
                    {/* map team members here */}
                    {leads.map((lead) => (
                        <option key={lead.id} value={lead.id}>
                            {lead.name}
                        </option>
                    ))}
                </select>
            </div>}

            {error && <p style={{ color: "red", margin: 0 }}>{error.message}</p>}

            {/* ── Block 4: Actions ── */}
            <div style={{ display: "flex", gap: "8px", marginTop: "px" }}>
                <button
                    disabled={isLoading ||
                        (isEditing && JSON.stringify(teamObj) === JSON.stringify(draft))
                    }
                    type="submit">{buttonName}
                </button>
                <button type="button" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default TeamForm;