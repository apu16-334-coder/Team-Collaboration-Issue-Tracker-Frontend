import { Link, useParams, useNavigate } from "react-router-dom";
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ErrorState from '../../shared/ui/ErrorState';
import formatDate from "../../shared/utils/formatDate";
import ProjectIssuesSection from "./ProjectIssuesSection";
import { can, isAdmin } from "../auth/permissions";
import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import useMutation from "../../shared/hooks/useMutation";
import AdminProjectAction from "./AdminProjectAction";
import Modal from "../../shared/ui/Modal";
import ProjectForm from "./ProjectForm";

const allowedProjectStatuses = ['planning', 'active', 'on_hold', 'completed'];

function ProjectDetailPage() {
    // status states
    const [statusDraft, setStatusDraft] = useState("");
    const [statusError, setStatusError] = useState(null);
    
    // edit states
    const [editError, setEditError] = useState(null);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const { user } = useContext(AuthContext);
    const { projectId } = useParams();
    const navigate = useNavigate();

    const { mutate, isLoading: isLoadingMutate } = useMutation();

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

    async function handleStatusUpdate() {
        setStatusError(null);

        const response = await mutate('patch', `/projects/${projectId}`, { status: statusDraft });
        if (response.ok) refetch();
        else setStatusError(response.error);
    }

    async function handleEdit(data) {
        if(data.team === "") delete data.team;
        setEditError(null);

        const response = await mutate('patch', `/projects/${projectId}`, data);
        if (response.ok) { setIsEditOpen(false); refetch();}
        else setEditError(response.error);
    }

    const handleClose = isLoadingMutate ? () => { } : () => setIsEditOpen(false);

    return (
        <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
                <h1 style={{ marginBottom: '5px' }}>{project.title}</h1>

                {/* Edit: relationship rule — lead */}
                {can.editProject(user) && (
                    <button onClick={() => setIsEditOpen(true)}>Edit</button>
                )}
            </div>

            <Modal
                isOpen={isEditOpen}
                onClose={handleClose}
                title='Edit Project'>

                <ProjectForm
                    project={project}
                    onSubmit={handleEdit}
                    onCancel={handleClose}
                    error={editError}
                    isLoading={isLoadingMutate}
                />
            </Modal>


            <div style={{ display: "flex", gap: "16px", color: "#666", marginBottom: "8px" }}>
                <span>{project.status.replace("_", " ")}</span>
                <span>{project.dueDate ? `Due ${formatDate(project.dueDate)}` : "No due date"}</span>
                {project.team ? (
                    <Link to={`/teams/${project.team.id}`}>{project.team.title}</Link>
                ) : (
                    <span>No team</span>
                )}
            </div>

            {/* Status change: separate gate from Edit */}
            {can.editProject(user) && (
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

            {isAdmin(user) &&
                <AdminProjectAction project={project} refetch={refetch} />
            }

            {project.description && <p style={{ whiteSpace: "pre-wrap" }} >{project.description}</p>}

            <ProjectIssuesSection project={project} />
        </>
    )
}

export default ProjectDetailPage;