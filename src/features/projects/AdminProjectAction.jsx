import { can } from "../auth/permissions";
import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import Modal from "../../shared/ui/Modal";
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";

function AdminProjectAction({ project, refetch }) {
    const { mutate, isLoading } = useMutation();

    // Cancel States
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [cancelError, setCancelError] = useState(null);
    const [activeError, setActiveError] = useState(null);

    // Due Date States
    const [isDueDateOpen, setIsDueDateOpen] = useState(false);
    const [dueDateDraft, setDueDateDraft] = useState(project.dueDate?.slice(0, 10) ?? "");
    const [dueDateError, setDueDateError] = useState(null);

    // Team States
    const [isTeamOpen, setIsTeamOpen] = useState(false);
    const [teamDraft, setTeamDraft] = useState(project.team?.id ?? "");
    const [teamError, setTeamError] = useState(null);

    const { response, isLoading: isTeamLoading } = useApi(`/teams?isActive=true&limit=100`, { skip: !isTeamOpen });
    const teams = response?.data ?? [];

    async function handleUpdateTeam() {
        setTeamError(null);

        const response = await mutate('patch', `/projects/${project.id}/change-team`, { team: teamDraft || null });
        if (response.ok) { setIsTeamOpen(false); refetch(); }
        else setTeamError(response.error);
    }

    async function handleCancel() {
        setCancelError(null);

        const response = await mutate('delete', `/projects/${project.id}?force=true`);
        if (response.ok) { setIsCancelOpen(false); refetch(); }
        else setCancelError(response.error);
    }

    async function handleActive() {
        setActiveError(null);

        const response = await mutate('patch', `/projects/${project.id}/activate`);
        if (response.ok) refetch();
        else setActiveError(response.error);
    }

    async function handleUpdateDueDate() {
        setDueDateError(null);

        const response = await mutate('patch', `/projects/${project.id}/`, { dueDate: dueDateDraft });
        if (response.ok) { setIsDueDateOpen(false); refetch(); }
        else setDueDateError(response.error);
    }

    const handleDuedateClose = isLoading ? () => { } : () => setIsDueDateOpen(false);

    const isCompleting = project.status === "completed"; // decides wording only, not the request

    return (
        <>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>

                {/* reopen cancelled issue. */}
                {project.status === "cancelled" && (
                    <div>
                        <button onClick={handleActive} >Active</button>

                        {activeError && <p style={{ color: "red" }}>{activeError.message}</p>}
                    </div>
                )}

                {/* Edit Controls */}
                {project.status !== "cancelled" && project.status !== "archived" && (
                    <>
                        <button onClick={() => setIsTeamOpen(true)}>
                            Change Team
                        </button>
                        <button onClick={() => setIsDueDateOpen(true)}>
                            Update Due Date
                        </button>
                        <button onClick={() => setIsCancelOpen(true)}>
                            {isCompleting ? 'Archive Project' : 'Cancel Project' }
                        </button>
                    </>
                )}

                {/* Project cancel confirm Dialog */}
                <ConfirmDialog
                    isOpen={isCancelOpen}
                    title={isCompleting ? "Archive this project?" : "Cancel this project?"}
                    message={
                        isCompleting
                            ? "This project is complete. It will be archived — kept for record, no longer editable."
                            : "This project isn't marked complete yet. Cancelling it will remove it from active lists."
                    }
                    confirmLabel='Confirm'
                    onConfirm={handleCancel} // your mutate('delete', `/projects/${project.id}?force=true`) — always force
                    onCancel={() => setIsCancelOpen(false)}
                    isLoading={isLoading}
                    error={cancelError}
                />

                {/* ── Update Due Date Modal ── */}
                <Modal
                    isOpen={isDueDateOpen}
                    onClose={handleDuedateClose}
                    title="Update Due Date"
                >
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            <label style={{ fontWeight: "500" }}>Due Date</label>
                            <input
                                type="date"
                                value={dueDateDraft}
                                onChange={(e) => setDueDateDraft(e.target.value)}
                            />
                            <small style={{ color: "#666" }}>Leave empty to remove the due date.</small>
                        </div>

                        {dueDateError && <p style={{ color: "red", margin: 0 }}>{dueDateError.message}</p>}

                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button type="button" onClick={handleDuedateClose}>Cancel</button>
                            <button type="button" onClick={handleUpdateDueDate} disabled={isLoading || dueDateDraft === project.dueDate?.slice(0, 10)}>
                                {isLoading ? "Saving..." : "Save Date"}
                            </button>
                        </div>
                    </div>
                </Modal>

                {/* ── Change Team Modal ── */}
                <Modal
                    isOpen={isTeamOpen}
                    onClose={() => setIsTeamOpen(false)}
                    title="Change Project Team"
                >
                    {isTeamLoading ? <Spinner /> :
                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                <label style={{ fontWeight: "500" }}>Select Team</label>
                                <select
                                    value={teamDraft}
                                    onChange={(e) => setTeamDraft(e.target.value)}
                                >
                                    <option value="">No Team (Unassigned)</option>
                                    {teams.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                                </select>
                            </div>

                            {teamError && <p style={{ color: "red", margin: 0 }}>{teamError.message}</p>}

                            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                <button type="button" onClick={() => setIsTeamOpen(false)}>Cancel</button>
                                <button type="button" onClick={handleUpdateTeam} disabled={isLoading || teamDraft === (project.team?.id ?? '')}>
                                    {isLoading ? "Saving..." : "Save Team"}
                                </button>
                            </div>
                        </div>
                    }
                </Modal>
            </div>
        </>
    )
}

export default AdminProjectAction;