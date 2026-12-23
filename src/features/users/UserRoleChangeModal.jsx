import { useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import Modal from "../../shared/ui/Modal";

const roles = ['admin', 'team_lead', 'member'];

function UserRoleChangeModal({ isOpen, onClose, user, onAdded }) {
    const { mutate, isLoading: isMutateLoading } = useMutation();

    const [role, setRole] = useState(user?.role ?? "");
    const [roleError, setRoleError] = useState(null);

    async function handleChangeRole() {
        setRoleError(null);

        const response = await mutate('patch', `/users/${user.id}/change-role`, { role });
        if (response.ok) { onClose(); onAdded(); }
        else setRoleError(response.error);
    }

    const roleChangeNotice = user.role === "member"
        ? <><strong>{user.name}</strong> will be removed from every team they belong to. Any running issues assigned to them in running projects of those teams will be unassigned.</>
        : <><strong>{user.name}</strong> will be removed as team lead from every team he or she lead.</>;

    const handleClose = isMutateLoading ? () => { } : () => {
        onClose();
        setRole(user?.role ?? "");
        setRoleError(null);
    }
    return (
        <>
            <Modal isOpen={isOpen} onClose={handleClose} title='Change Role' >
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        <label style={{ fontWeight: "500" }}>Select Role</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            {roles.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                        </select>
                    </div>

                    {roleError && <p style={{ color: "red", margin: 0 }}>{roleError.message}</p>}

                    {user.role !== 'admin' && <p
                        style={{
                            maxWidth: "300px",            // 
                            fontSize: "0.85rem",
                            color: "#666",
                        }}
                    >
                        Notice: {roleChangeNotice}
                    </p>}

                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <button type="button" onClick={handleClose}>Cancel</button>
                        <button type="button" onClick={handleChangeRole} disabled={isMutateLoading || role === (user?.role ?? "")}>
                            {isMutateLoading ? "Saving..." : "Save Role"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default UserRoleChangeModal;