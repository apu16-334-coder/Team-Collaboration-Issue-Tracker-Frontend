import { useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import Modal from "../../shared/ui/Modal";
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner"

function IssueAssigneeChangeModal({ isOpen, issue, onClose, onSave }) {
    const [assigneeDraft, setAssigneeDraft] = useState(issue.assignedTo?.id ?? "");
    const [assigneeError, setAssigneeError] = useState(null);

    const { mutate, isLoading } = useMutation();

    const { response } = useApi(`/projects/${issue?.project?.id}`, { skip: !isOpen });
    const { response: responseTeam } = useApi(`/teams/${response?.data?.team?.id}`, { skip: !response?.data?.team });

    const teamMembers = responseTeam?.data?.members ?? [];

    async function handleChangeAssignee() {
        setAssigneeError(null);

        const response = await mutate('patch', `/issues/${issue.id}`, { assignedTo: assigneeDraft || null });
        if (response.ok) { onClose; onSave(); }
        else setAssigneeError(response.error);
    }

    const handleAssigneeClose = isLoading ? () => { } : () => {
        onClose();
        setAssigneeDraft(issue?.assignedTo?.id ?? "");
        setAssigneeError(null);
    }

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={handleAssigneeClose}
                title="Change Assignee Of Issue"
            >
                {!responseTeam?.data ? <Spinner />
                    : <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            <label style={{ fontWeight: "500" }}>Select Team</label>
                            <select
                                value={assigneeDraft}
                                onChange={(e) => setAssigneeDraft(e.target.value)}
                            >
                                <option value="">No Members (Unassigned)</option>
                                {teamMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                        </div>

                        {assigneeError && <p style={{ color: "red", margin: 0 }}>{assigneeError.message}</p>}

                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button type="button" onClick={handleAssigneeClose}>Cancel</button>
                            <button type="button" onClick={handleChangeAssignee} disabled={isLoading || assigneeDraft === (issue?.assignedTo?.id ?? '')}>
                                {isLoading ? "Saving..." : "Save Assignee"}
                            </button>
                        </div>
                    </div>
                }

            </Modal>
        </>
    )
}

export default IssueAssigneeChangeModal;