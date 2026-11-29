import { Link, useParams, useNavigate } from "react-router-dom";
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ErrorState from '../../shared/ui/ErrorState';
import formatDate from "../../shared/utils/formatDate";
import ProjectIssuesSection from "./ProjectIssuesSection";
import { can } from "../auth/permissions";
import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";

const allowedProjectStatuses = ['planning', 'active', 'on_hold', 'completed'];

function ProjectDetailPage() {
    const [statusDraft, setStatusDraft] = useState("");
    const [statusError, setStatusError] = useState(null);
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [cancelError, setCancelError] = useState(null);
    const [activeError, setActiveError] = useState(null);

    const { user } = useContext(AuthContext);
    const { projectId } = useParams();
    const navigate = useNavigate();

    const { mutate, isLoading: isLoadingProject } = useMutation();

    const { response, isLoading, error, refetch } = useApi(`/projects/${projectId}`);

    if (isLoading) return <Spinner label="Loading project..." />;
    // The page decides nothing about access: the backend answers 403/404 and we display it.
    // Returning here also means the tabs never mount, so they never fire a second failing request.
    if (error) return <ErrorState
        error={error}
        onRetry={refetch}
        action={<button onClick={() => navigate(-1)}>Back</button>}
    />

    const project = response?.data ?? null;
    if (!project) return null;

    const isCompleting = project.status === "completed"; // decides wording only, not the request

    async function handleStatusUpdate() {
        setStatusError(null);

        const response = await mutate('patch', `/projects/${projectId}`, { status: statusDraft });
        if (response.ok) refetch();
        else setStatusError(response.error);
    }

    async function handleCancel() {
        setCancelError(null);

        const response = await mutate('delete', `/projects/${project.id}?force=true`);
        if (response.ok) { setIsCancelOpen(false); refetch();}
        else setStatusError(response.error);
    }

    async function handleActive() {
        setActiveError(null);

        const response = await mutate('patch', `/projects/${project.id}/activate`);
        if (response.ok) refetch();
        else setActiveError(response.error);
    }

    return (
        <>
            <h1>{project.title}</h1>

            <div style={{ display: "flex", gap: "16px", color: "#666", marginBottom: "8px" }}>
                <span>{project.status.replace("_", " ")}</span>
                <span>{project.dueDate ? `Due ${formatDate(project.dueDate)}` : "No due date"}</span>
                {project.team ? (
                    <Link to={`/teams/${project.team.id}`}>{project.team.title}</Link>
                ) : (
                    <span>No team</span>
                )}
            </div>

            {/* reopen cancelled issue. */}
            {can.activeProject(user) && project.status === "cancelled" && (
                <div>
                    <button onClick={handleActive} >Active</button>

                    {activeError && <p style={{ color: "red" }}>{activeError.message}</p>}
                </div>
            )}
           
            {/* Status change: separate gate from Edit */}
            {can.editProject(user) && project.status !== "cancelled" && project.status !== "archived" && (
                <>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", margin: "12px 0" }}>
                        <select
                            value={statusDraft || project.status}
                            onChange={(event) => setStatusDraft(event.target.value)}
                        >
                            {allowedProjectStatuses.map((status) => (
                                <option key={status} value={status}>{status.replace("_", " ")}</option>
                            ))}
                        </select>
                        <button onClick={handleStatusUpdate} disabled={!statusDraft || statusDraft === project.status}>
                            Update Status
                        </button>
                    </div>
                    {statusError && <p style={{ color: "red" }}>{statusError.message}</p>}
                </>
            )}

            {/* Cancel: lead only, soft delete. */}
            {can.deleteProject(user) && project.status !== "cancelled" && project.status !== "archived" && (
                <button onClick={() => setIsCancelOpen(true)} style={{ marginBottom: "12px" }}>
                    Cancel
                </button>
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
                isLoading={isLoadingProject}
                error={cancelError}
            />

            {project.description && <p style={{ whiteSpace: "pre-wrap" }} >{project.description}</p>}

            <ProjectIssuesSection project={project} />
        </>
    )
}

export default ProjectDetailPage;