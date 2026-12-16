// src/features/issues/IssueForm.jsx
import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import { isLead, isMember, editableIssueFields } from "../auth/permissions";
import { ISSUE_PRIORITIES, ISSUE_TYPES } from "./issueOptions";

function IssueForm({ issue = null, onSubmit, onCancel, teamMembers = [], error = null, isLoading }) {

    const { user } = useContext(AuthContext);

    const isEditing = !!issue;
    const issueObj = isEditing ? {
        title: issue?.title ?? "",
        description: issue?.description ?? "",
        priority: issue?.priority ?? "low",
        type: issue?.type ?? "task",
    } : {
        title: issue?.title ?? "",
        description: issue?.description ?? "",
        priority: issue?.priority ?? "low",
        type: issue?.type ?? "task",
        dueDate: issue?.dueDate?.slice(0, 10) ?? "",
        assignedTo: issue?.assignedTo?.id ?? "",
    }

    const [draft, setDraft] = useState(issueObj);

    const fields = editableIssueFields(user);
    const canShow = (field) => fields.includes(field);

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft((prev) => ({ ...prev, [name]: value }));
    }

    function handleAssignedToMe(event) {
        setDraft(prev => ({
            ...prev,
            assignedTo: event.target.checked ? user.id : ''
        }))
    }

    function handleSubmit(event) {
        event.preventDefault();
        onSubmit(draft);
    }

    let buttonName = isEditing ? "Save" : "Create issue"

    if (isLoading) {
        buttonName = isEditing ? "Saving..." : "Creating..."
    }

    // Structure helpers
    const fieldGroup = { display: "flex", flexDirection: "column", gap: "4px" };
    const labelStyle = { fontWeight: "500", fontSize: "14px" };

    return (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "600px" }}>

            {/* ── Block 1: Main Content ── */}
            {canShow("title") && (
                <div style={fieldGroup}>
                    <label style={labelStyle}>Title</label>
                    <input name="title" value={draft.title} onChange={handleChange} required />
                </div>
            )}

            {canShow("description") && (
                <div style={fieldGroup}>
                    <label style={labelStyle}>Description</label>
                    <textarea name="description" rows={4} value={draft.description} onChange={handleChange} />
                </div>
            )}

            {/* ── Block 2: Metadata Row ── */}
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                {canShow("priority") && (
                    <div style={{ ...fieldGroup, flex: "1 1 150px" }}>
                        <label style={labelStyle}>Priority</label>
                        <select name="priority" value={draft.priority} onChange={handleChange}>
                            {ISSUE_PRIORITIES.map((priority) => (
                                <option key={priority} value={priority}>{priority}</option>
                            ))}
                        </select>
                    </div>
                )}

                {canShow("type") && (
                    <div style={{ ...fieldGroup, flex: "1 1 150px" }}>
                        <label style={labelStyle}>Type</label>
                        <select name="type" value={draft.type} onChange={handleChange}>
                            {ISSUE_TYPES.map((type) => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                )}

                {!isEditing && canShow("dueDate") && (
                    <div style={{ ...fieldGroup, flex: "1 1 150px" }}>
                        <label style={labelStyle}>Due date</label>
                        <input type="date" name="dueDate" value={draft.dueDate} onChange={handleChange} />
                    </div>
                )}
            </div>

            {/* ── Block 3: Assignment ── */}
            {!isEditing && isLead(user) && (
                <div style={fieldGroup}>
                    <label style={labelStyle}>Assign to</label>
                    {/* TODO: replace with your team-member picker */}
                    <select name="assignedTo" value={draft.assignedTo} onChange={handleChange}>
                        <option value="">Unassigned</option>
                        {/* map team members here */}
                        {teamMembers.map((member) => (
                            <option key={member.id} value={member.id}>
                                {member.name}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {!isEditing && isMember(user) && (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                        <input
                            type="checkbox"
                            name="assignedTo"
                            checked={draft.assignedTo === user.id}
                            onChange={handleAssignedToMe}
                        />
                        Assign to me
                    </label>
                    {!draft.assignedTo && (
                        <p style={{ color: "#666", fontSize: "0.85rem", margin: 0 }}>
                            Unassigned issues are picked up by your team lead.
                        </p>
                    )}
                </div>
            )}

            {error && <p style={{ color: "red", margin: 0 }}>{error.message}</p>}

            {/* ── Block 4: Actions ── */}
            <div style={{ display: "flex", gap: "8px", marginTop: "px" }}>
                <button
                    disabled={isLoading ||
                        (isEditing && JSON.stringify(issueObj) === JSON.stringify(draft))
                    }
                    type="submit">{buttonName}
                </button>
                <button type="button" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default IssueForm;