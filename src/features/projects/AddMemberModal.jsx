import { useEffect, useState } from "react";
import Modal from "../../shared/ui/Modal";
import Spinner from "../../shared/ui/Spinner";
import useApi from "../../shared/hooks/useApi";
import useDebounce from "../../shared/hooks/useDebounce";
import useMutation from "../../shared/hooks/useMutation";

// Parent wiring (same shape as your AdminProjectAction modals):
//   <AddMemberModal isOpen={isAddOpen} team={team}
//       onClose={() => setIsAddOpen(false)} onAdded={refetch} />

function AddMemberModal({ isOpen, onClose, team, onAdded }) {
    const [draft, setDraft] = useState("");
    const [selected, setSelected] = useState({});
    const [addError, setAddError] = useState(null);

    const { mutate, isLoading: isAdding } = useMutation();

    const query = useDebounce(draft.trim());

    const { response, isLoading, error, refetch } = useApi("/users", {
        params: { search: query, role: "member", isActive: true, limit: 20 },
        skip: !isOpen || !query,
        flagForResponse: true,
    });

    const teamMembersIds = (team?.members ?? []).map(m => m.id);
    const selectedUserIds = Object.values(selected).map(m => m.id);

    const tempUsers = (response?.data ?? []).filter((u) => !teamMembersIds.includes(u.id));
    
    const users = tempUsers.filter((u) => !selectedUserIds.includes(u.id));

    const selectedCount = Object.keys(selected).length;

    function toggleUser(user) {
        setSelected((prev) => {
            const next = { ...prev };
            if (next[user.id]) delete next[user.id];
            else next[user.id] = user;
            return next;
        });
    }

    function handleChange(event) {
        setDraft(event.target.value);
    }

    async function handleAdd() {
        setAddError(null);
        const result = await mutate("post", `/teams/${team.id}/members`, {
            members: Object.keys(selected),
        });
        if (result.ok) {
            onClose();
            onAdded(); // parent refetches the team
        } else {
            // May be the backend's aggregated 400 (nonexistent / inactive / wrong role)
            setAddError(result.error);
        }
    }

    const handleClose = isAdding ? () => { } : () => {
        onClose();
        setDraft("");
        setSelected({});
        setAddError(null);
    };

    const listStyle = {
        border: "1px solid #ddd",
        borderRadius: "4px",
        maxHeight: "240px",
        overflowY: "auto",
        margin: 0,
        padding: 0,
        listStyle: "none",
    };

    const rowStyle = { display: "block", padding: "8px 12px", cursor: "pointer" };
    const mutedStyle = { color: "#666" };
    const hintStyle = { color: "#666", padding: "16px 4px" };

    return (
        <Modal
            isOpen={isOpen}
            title={`Add Team Members`}
            onClose={handleClose}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <input
                    type="search"
                    placeholder="Search users..."
                    value={draft}
                    onChange={handleChange}
                    style={{ width: "100%", boxSizing: "border-box" }}
                />

                {/* Result states: idle / loading / error / empty / data */}
                {!query && <p style={hintStyle}>Type to search for users...</p>}

                {query && isLoading && <Spinner label="Searching users..." />}
                {query && !isLoading && error && (
                    <p style={hintStyle}>
                        Search failed.{" "}
                        <button onClick={refetch} style={{ marginLeft: "8px" }}>
                            Retry
                        </button>
                    </p>
                )}
                {query && !isLoading && !error && tempUsers.length === 0 && (
                    <p style={hintStyle}>No members found.</p>
                )}

                <ul style={listStyle}>
                    {/* selected users list */}
                    {Object.values(selected).map((user) => (
                        <li key={user.id} style={{ borderBottom: "1px solid #eee" }}>
                            <label style={rowStyle}>
                                <input
                                    type="checkbox"
                                    checked={true}
                                    onChange={() => toggleUser(user)}
                                />{" "}
                                <strong>{user.name}</strong>{" "}
                                <span style={mutedStyle}>({user.email})</span>
                            </label>
                        </li>
                    ))}

                    {/* results of search */}
                    {users.map((user) => (
                        <li key={user.id} style={{ borderBottom: "1px solid #eee" }}>
                            <label style={rowStyle}>
                                <input
                                    type="checkbox"
                                    checked={!!selected[user.id]}
                                    onChange={() => toggleUser(user)}
                                />{" "}
                                <strong>{user.name}</strong>{" "}
                                <span style={mutedStyle}>({user.email})</span>
                            </label>
                        </li>
                    ))}
                </ul>

                {addError && <p style={{ color: "red", margin: 0 }}>{addError.message}</p>}

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span style={mutedStyle}>
                        {selectedCount} user{selectedCount === 1 ? "" : "s"} selected
                    </span>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={handleClose} disabled={isAdding}>
                            Cancel
                        </button>
                        <button
                            onClick={handleAdd}
                            disabled={selectedCount === 0 || isAdding}
                        >
                            {isAdding ? "Adding..." : "Add"}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}

export default AddMemberModal;