import { Link, NavLink, useParams, Outlet } from "react-router-dom"
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ErrorState from '../../shared/ui/ErrorState';
import { useState, useContext } from "react";
import AddMemberModal from "../projects/AddMemberModal"
import { AuthContext } from "../auth/AuthContext";
import { isAdmin } from "../auth/permissions";

const tabStyle = ({ isActive }) => ({
    marginRight: "16px",
    fontWeight: isActive ? "bold" : "normal",
});

function TeamDetailPage() {
    const { user } = useContext(AuthContext);
    const { teamId } = useParams();

    // Cancel States
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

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
            {isAdmin(user) &&
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
                    {team.isActive && (
                        <>
                            <button onClick={() => setIsAddMemberOpen(true)} >
                                Add Members
                            </button>
                            <button >
                                Deactivate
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