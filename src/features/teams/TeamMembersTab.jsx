import { useOutletContext } from "react-router-dom";
import EmptyState from "../../shared/ui/EmptyState";
import useMutation from "../../shared/hooks/useMutation";
import { useContext, useState } from "react";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import { AuthContext } from "../auth/AuthContext";
import { can } from "../auth/permissions";  

function TeamMembersTab() {
    const { user } = useContext(AuthContext);
    const { mutate, isLoading } = useMutation();
    const [targetMember, setTargetMember] = useState(null);
    const [isRemoveMemberOpen, setIsRemoveMemberOpen] = useState(null);
    const [removeError, setRemoveError] = useState(null);

    const { team, refetch } = useOutletContext();
    const members = team.members ?? [];

    if (members.length === 0) return <EmptyState title="No members yet" message="This team has no members." />;

    function handleRemove(member) {
        setTargetMember(member);
        setIsRemoveMemberOpen(true);
    }

    async function confirmRemove() {
        setRemoveError(null);

        const result = await mutate('delete', `/teams/${team.id}/members/${targetMember.id}`);
        if (result.ok) { setIsRemoveMemberOpen(false); refetch(); }
        else setRemoveError(result.error);
    }

    return (
        <>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {members.map((member) => (
                    can.manageTeams(user) ? (
                        <li
                            key={member.id}
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "8px 0",
                                borderBottom: "1px solid #ddd"
                            }}
                        >
                            <div>
                                <strong>{member.name}</strong> <span style={{ color: "#666" }}>{member.email}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleRemove(member)}
                                style={{ color: "red", background: "none", border: "none", cursor: "pointer" }}
                            >
                                Remove
                            </button>
                        </li>
                    ) : (
                        <li key={member.id} style={{ padding: "8px 0", borderBottom: "1px solid #ddd" }}>
                            <strong>{member.name}</strong> <span style={{ color: "#666" }}>{member.email}</span>
                        </li>
                    )
                ))}
            </ul>

            <ConfirmDialog
                isOpen={isRemoveMemberOpen}
                title='Remove team member?'
                message={<> <strong>{targetMember?.name}</strong> will be removed from this team and team's running projects and issues.</>}
                confirmLabel='Confirm'
                onConfirm={confirmRemove}
                onCancel={() => setIsRemoveMemberOpen(false)}
                isLoading={isLoading}
                error={removeError}
            />
        </>
    );
}

export default TeamMembersTab;