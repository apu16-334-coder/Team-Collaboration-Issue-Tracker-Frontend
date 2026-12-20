// src/features/users/userForm.jsx

import { useState } from "react";
import useApi from "../../shared/hooks/useApi";

const roles = ['admin', 'team_lead', 'member'];

function UserForm({ user = null, onSubmit, onCancel, error = null, isLoading }) {
    const isEditing = !!user;

    const userObj = isEditing ? {
        name: user?.name ?? "",
        email: user?.email ?? "",
    } : { name: "", email: "", password: "", role: "member", }

    const [draft, setDraft] = useState(userObj);

    let buttonName = isEditing ? "Save" : "Create user"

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
                <label style={labelStyle}>Name</label>
                <input name="name" value={draft.name} onChange={handleChange} required />
            </div>

            <div style={fieldGroup}>
                <label style={labelStyle}>Email</label>
                <input name="email" value={draft.email} onChange={handleChange} required />
            </div>

            {!isEditing && <div style={fieldGroup}>
                <label style={labelStyle}>Password</label>
                <input type="password" name="password" value={draft.password} onChange={handleChange} required />
            </div>}

            {!isEditing && <div style={fieldGroup}>
                <label style={labelStyle}>Choose User Role</label>
                {/* TODO: replace with your user-member picker */}
                <select required name="role" value={draft.role} onChange={handleChange}>
                    {/* map user members here */}
                    {roles.map((r) => (
                        <option key={r} value={r}>
                            {r.replace('_', ' ')}
                        </option>
                    ))}
                </select>
            </div>}

            {error && <p style={{ color: "red", margin: 0 }}>{error.message}</p>}

            {/* ── Block 4: Actions ── */}
            <div style={{ display: "flex", gap: "8px", marginTop: "px" }}>
                <button
                    disabled={isLoading ||
                        (isEditing && JSON.stringify(userObj) === JSON.stringify(draft))
                    }
                    type="submit">{buttonName}
                </button>
                <button type="button" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default UserForm;