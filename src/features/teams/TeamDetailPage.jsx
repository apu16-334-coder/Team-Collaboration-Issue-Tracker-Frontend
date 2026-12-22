import { Link, NavLink, useParams, Outlet } from "react-router-dom"
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ErrorState from '../../shared/ui/ErrorState';
import { useState, useContext } from "react";
import AddMemberModal from "./AddMemberModal"
import { AuthContext } from "../auth/AuthContext";
import { can } from "../auth/permissions";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import Modal from "../../shared/ui/Modal";
import TeamForm from "./TeamForm";
import AddOrUpdateTeamLeadModal from "./AddOrUpdateTeamLeadModal";

const tabStyle = ({ isActive }) => ({
    marginRight: "16px",
    fontWeight: isActive ? "bold" : "normal",
});

function TeamDetailPage() {
    const { user } = useContext(AuthContext);
    const { teamId } = useParams();

    const { mutate, isLoading: isMutateLoading } = useMutation();

    // Add Member States
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

    // Team Lead States
    const [isTeamLeadOpen, setIsTeamLeadOpen] = useState(false);

    // Deactivate States
    const [isDeactivateTeamOpen, setIsDeactivateTeamOpen] = useState(false);
    const [deactivateError, setDeactivateError] = useState(null);

    // Edit States
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editError, setEditError] = useState(false);

    // Reactivate States
    const [reactivateError, setReactivateError] = useState(null);

    const { response, isLoading, error, refetch } = useApi(`/teams/${teamId}`);

    if (isLoading) return <Spinner label="Loading team..." />
    // The page decides nothing about access: the backend answers 403/404 and we display it.
    // Returning here also means the tabs never mount, so they never fire a second failing request.
    if (error) return <ErrorState
        error={error}
        onRetry={refetch}
        action={<Link to='/teams'>Back To Teams</Link>}
    />
    const team = response?.data ?? null;
    if (!team) return null;

    async function confirmDeactivate() {
        setDeactivateError(null);

        const result = await mutate('delete', `/teams/${teamId}`);
        if (result.ok) { setIsDeactivateTeamOpen(false); refetch(); }
        else setDeactivateError(result.error);
    }

    async function handleTeamEdit(data) {
        setEditError(null);

        const result = await mutate('patch', `/teams/${teamId}`, data);
        if (result.ok) { setIsEditOpen(false); refetch(); }
        else setEditError(result.error);
    }

    async function handleReactivateTeam() {
        setReactivateError(null);

        const result = await mutate('patch', `/teams/${teamId}/reactivate`);
        if (result.ok) { refetch(); }
        else setReactivateError(result.error);
    }

    const hadleEditClose = isMutateLoading ? () => { } : () => setIsEditOpen(false);

    return (
        <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
                <h1 style={{ marginBottom: '5px' }}>
                    {team.title}
                    {!team.isActive && (
                        <span style={{ marginLeft: "8px", fontSize: "1rem", fontWeight: "normal", color: "#c5221f" }}>(inactive)</span>
                    )}
                </h1>

                {/* Edit: relationship rule — lead */}
                {can.manageTeams(user) && (
                    <button onClick={() => setIsEditOpen(true)}>Edit</button>
                )}
            </div>

            <div style={{ display: "flex", gap: "16px", color: "#666", marginBottom: "8px" }}>
                <span>Lead: {team.teamLead?.name ?? "none"}</span>
            </div>

            {/* Buttons Edit Controls */}
            {can.manageTeams(user) &&
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
                    {team.isActive ? (
                        <>
                            <button onClick={() => setIsTeamLeadOpen(true)} >
                                {!team.teamLead ? 'Add Team Lead' : 'Change Team Lead'}
                            </button>
                            <button onClick={() => setIsAddMemberOpen(true)} >
                                Add Members
                            </button>
                            <button style={{ color: "#c5221f" }} onClick={() => setIsDeactivateTeamOpen(true)} >
                                Deactivate
                            </button>
                        </>
                    ) : (
                        <>
                            <button style={{ color: "#1e7e34" }} onClick={handleReactivateTeam} >
                                Re-Activate
                            </button>
                        </>
                    )}
                </div>
            }

            {reactivateError && <p style={{ color: "red", margin: 0 }}>{reactivateError.message}</p>}

            {team.description && <p style={{ whiteSpace: "pre-wrap" }}>{team.description}</p>}

            <nav style={{ margin: "16px 0", paddingBottom: "8px", borderBottom: "1px solid #ddd" }}>
                {/* "." = this route's own path; `end` keeps it from staying active on /projects */}
                <NavLink to="." end style={tabStyle}>
                    Members
                </NavLink>
                <NavLink to="projects" style={tabStyle}>
                    Projects
                </NavLink>
            </nav>

            {/* Children read `team` with useOutletContext() and never refetch it */}
            <Outlet context={{ team, refetch }} />

            {/* Add member modal */}
            <AddMemberModal
                isOpen={isAddMemberOpen}
                onClose={() => setIsAddMemberOpen(false)}
                team={team}
                onAdded={refetch}
            />

            {/* Deactivate team modal */}
            <ConfirmDialog
                isOpen={isDeactivateTeamOpen}
                title='Decativate team?'
                message={<> <strong>{team?.title}</strong> will be deactivated and it's all completed projects will be archived and running projects will take on-hold</>}
                confirmLabel='Confirm'
                onConfirm={confirmDeactivate}
                onCancel={() => setIsDeactivateTeamOpen(false)}
                isLoading={isMutateLoading}
                error={deactivateError}
            />

            {/* Team Edit Modal */}
            <Modal
                isOpen={isEditOpen}
                onClose={hadleEditClose}
                title='Edit Team'
            >
                <TeamForm
                    team={team}
                    onSubmit={handleTeamEdit}
                    onCancel={hadleEditClose}
                    error={editError}
                    isLoading={isMutateLoading}
                />
            </ Modal>

            {/* ── Change Team Modal ── */}
            <AddOrUpdateTeamLeadModal
                isOpen={isTeamLeadOpen}
                onClose={() => setIsTeamLeadOpen(false)}
                team={team}
                onAdded={refetch}
            />
        </>
    )
}

export default TeamDetailPage;