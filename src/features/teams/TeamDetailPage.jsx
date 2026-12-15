import { Link, NavLink, useParams, Outlet } from "react-router-dom"
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ErrorState from '../../shared/ui/ErrorState';
import { useState, useContext } from "react";
import AddMemberModal from "../projects/AddMemberModal"
import { AuthContext } from "../auth/AuthContext";
import { can } from "../auth/permissions";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";

const tabStyle = ({ isActive }) => ({
    marginRight: "16px",
    fontWeight: isActive ? "bold" : "normal",
});

function TeamDetailPage() {
    const { user } = useContext(AuthContext);
    const { teamId } = useParams();

    const {mutate, isLoading: isMutateLoading} = useMutation();

    // Cancel States
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
    const [isDeactivateTeamOpen, setIsDeactivateTeamOpen] = useState(false);
    const [deactivateError, setDeactivateError] = useState(null);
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

    async function handleReactivateTeam() {
        setReactivateError(null);

        const result = await mutate('patch', `/teams/${teamId}/reactivate`);
        if (result.ok) { refetch(); }
        else setReactivateError(result.error);
    }



    return (
        <>
            <h1>
                {team.title}
                {!team.isActive && (
                    <span style={{ marginLeft: "8px", fontSize: "1rem", fontWeight: "normal" }}>(inactive)</span>
                )}
            </h1>

            {team.description && <p style={{ whiteSpace: "pre-wrap" }}>{team.description}</p>}
            <p>Lead: {team.teamLead?.name ?? "none"}</p>

            {/* Edit Controls */}
            {can.manageTeams(user) &&
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
                    {team.isActive ? (
                        <>
                            <button onClick={() => setIsAddMemberOpen(true)} >
                                Add Members
                            </button>
                            <button onClick={() => setIsDeactivateTeamOpen(true)} >
                                Deactivate
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={handleReactivateTeam} >
                                Re-Activate
                            </button>
                        </>
                    )}
                </div>
            }

            <AddMemberModal
                isOpen={isAddMemberOpen}
                onClose={() => setIsAddMemberOpen(false)}
                team={team}
                onAdded={refetch}
            />

            <ConfirmDialog
                isOpen={isDeactivateTeamOpen}
                title='Decativate team?'
                message={<> <strong>{team?.title}</strong> will be deactivated and it's all completed projects will be archived.</>}
                confirmLabel='Confirm'
                onConfirm={confirmDeactivate}
                onCancel={() =>setIsDeactivateTeamOpen(false)}
                isLoading={isMutateLoading}
                error={deactivateError}
            />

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
        </>
    )
}

export default TeamDetailPage;