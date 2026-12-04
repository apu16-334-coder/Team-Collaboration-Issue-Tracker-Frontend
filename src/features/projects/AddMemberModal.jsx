import { useEffect, useState } from "react";
import Modal from "../../shared/ui/Modal";
import Spinner from "../../shared/ui/Spinner";
import useApi from "../../shared/hooks/useApi";
import useDebounce from "../../shared/hooks/useDebounce";
import useMutation from "../../shared/hooks/useMutation";

// Parent wiring (same shape as your AdminProjectAction modals):
//   <AddMemberModal isOpen={isAddOpen} team={team}
//       onClose={() => setIsAddOpen(false)} onAdded={refetch} />

function AddMemberModal({ isOpen, team, onClose, onAdded }) {
    // Draft = what's typed; query = what actually gets searched (2+ chars, debounced).
    const [draft, setDraft] = useState("");
    // id -> user, so the footer can count and we never depend on row order.
    const [selected, setSelected] = useState({});
    const [addError, setAddError] = useState(null);

    // Fresh modal every open: no stale search or selection from last time.
    useEffect(() => {
        if (isOpen) {
            setDraft("");
            setSelected({});
            setAddError(null);
        }
    }, [isOpen]);

    const debounced = useDebounce(draft.trim());
    const query = debounced.length >= 2 ? debounced : "";

    // One request per typing pause; nothing when the modal is closed or query too short.
    const { response, isLoading, error, refetch } = useApi("/users", {
        params: { search: query, role: "member", isActive: true, limit: 20 },
        skip: !isOpen || !query,
    });

    // Suggestions exclude the lead and anyone already in the team —
    // the backend would reject them, so we don't offer them.
    const takenIds = new Set([
        team.teamLead?.id,
        ...(team.members ?? []).map((m) => m.id),
    ]);
    const users = (response?.data ?? []).filter((u) => !takenIds.has(u.id));

    function toggleUser(user) {
        setSelected((prev) => {
            const next = { ...prev };
            if (next[user.id]) delete next[user.id];
            else next[user.id] = user;
            return next;
        });
    }

    const { mutate, isLoading: isAdding } = useMutation();

    async function handleAdd() {
        setAddError(null);
        const result = await mutate("post", `/teams/${team.id}/members`, {
            members: Object.keys(selected),
        });
        if (result.ok) {
            onAdded(); // parent refetches the team
            onClose();
        } else {
            // May be the backend's aggregated 400 (nonexistent / inactive / wrong role)
            setAddError(result.error);
        }
    }

    const selectedCount = Object.keys(selected).length;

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
            onClose={isAdding ? () => {} : onClose} // close-guard while adding
            title={`Add members`}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <input
                    type="search"
                    placeholder="Search users by name or email..."
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    style={{ width: "100%", boxSizing: "border-box" }}
                />

                {/* Result states: idle / loading / error / empty / data */}
                {!query && <p style={hintStyle}>Type at least 2 characters to search for users...</p>}
                {query && isLoading && <Spinner label="Searching users..." />}
                {query && !isLoading && error && (
                    <p style={hintStyle}>
                        Search failed.{" "}
                        <button onClick={refetch} style={{ marginLeft: "8px" }}>
                            Retry
                        </button>
                    </p>
                )}
                {query && !isLoading && !error && users.length === 0 && (
                    <p style={hintStyle}>No members found.</p>
                )}

                {users.length > 0 && (
                    <ul style={listStyle}>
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
                )}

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
                        <button onClick={onClose} disabled={isAdding}>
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