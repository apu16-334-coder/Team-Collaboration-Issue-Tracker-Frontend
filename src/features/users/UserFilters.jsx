import { useState } from "react";
import { USER_ACTIVE_OPTIONS } from './userOptions'
import CheckBoxGroup from "../../shared/ui/CheckBoxGroup";

const roles = ['admin', 'team_lead', 'member'];

const toArray = (value) =>
    Array.isArray(value) ? value : value ? String(value).split(',') : [];

function UserFilters({ applied, onApply, onReset }) {
    const [draft, setDraft] = useState({
        search: applied.search ?? "",
        role: toArray(applied.role),
        isActive: applied.isActive ?? "",
    });

    function handleChange(event) {
        const { name, value } = event.target;
        setDraft(prev => ({ ...prev, [name]: value }))
    }

    function handleChangeCheckBoxGroup(name, next) {
        setDraft(prev => ({ ...prev, [name]: next }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        onApply({
            search: draft.search.trim(),
            role: draft.role.join(','),
            isActive: draft.isActive,
        });
    }

    // Structure helpers (Tailwind can replace these later)
    const filterRow = { display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" };
    const actionRow = { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" };

    return (
        <form onSubmit={handleSubmit}>
            {/* ── Filter Groups (Top) ── */}
            <div style={{ marginBottom: "12px" }}>
                {/* Status */}
                <div style={filterRow}>
                    <div style={{ minWidth: "60px" }}>Status:</div>
                    <CheckBoxGroup
                        name="role"
                        options={roles}
                        selected={draft.role}
                        onChange={handleChangeCheckBoxGroup}
                    />
                </div>
            </ div>

            <div style={actionRow}>
                {/* ── Search & Actions (Bottom) ── */}
                <input
                    name="search"
                    type="search"
                    placeholder="Search name"
                    value={draft.search}
                    onChange={handleChange}
                />


                <select name="isActive" value={draft.isActive} onChange={handleChange}>
                    {USER_ACTIVE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>


                <button type="submit">Search</button>
                <button type="button" onClick={onReset}>
                    Reset
                </button>
            </div>
        </form>
    )
}

export default UserFilters;