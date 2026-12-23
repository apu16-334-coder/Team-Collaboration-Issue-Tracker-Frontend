import { can } from "../auth/permissions";
import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import Modal from "../../shared/ui/Modal";
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ProjectDueDateUpdateModal from "./ProjectDueDateUpdateModal";
import ProjectTeamChangeModal from "./ProjectTeamChangeModal";


function AdminProjectAction({ project, refetch }) {
    const { mutate, isLoading } = useMutation();

    // Cancel States
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [cancelError, setCancelError] = useState(null);
    const [activeError, setActiveError] = useState(null);

    // Due Date States
    const [isDueDateOpen, setIsDueDateOpen] = useState(false);

    // Team States
    const [isTeamOpen, setIsTeamOpen] = useState(false);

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
                            {isCompleting ? 'Archive Project' : 'Cancel Project'}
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
                <ProjectDueDateUpdateModal
                    isOpen={isDueDateOpen}
                    project={project}
                    onClose={() => setIsDueDateOpen(false)}
                    onSave={refetch}
                />

                {/* ── Change Team Modal ── */}
                <ProjectTeamChangeModal 
                    isOpen={isTeamOpen}
                    project={project}
                    onClose={() => setIsTeamOpen(false)}
                    onSave={refetch}
                />
            </div>
        </>
    )
}

export default AdminProjectAction;