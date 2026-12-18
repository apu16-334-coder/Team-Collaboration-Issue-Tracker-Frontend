import { useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import Modal from "../../shared/ui/Modal";
import useApi from "../../shared/hooks/useApi";

function LeadIssueAction({ issue, refetch }) {
    const { mutate, isLoading } = useMutation();

    // Cancel States
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [cancelError, setCancelError] = useState(false);

    // Reopen States
    const [reopneError, setReopenError] = useState(null);

    // Due Date States
    const [isDueDateOpen, setIsDueDateOpen] = useState(false);
    const [dueDateDraft, setDueDateDraft] = useState(issue.dueDate?.slice(0, 10) ?? "");
    const [dueDateError, setDueDateError] = useState(null);

    // Assignee States
    const [isIssueAssigneeOpen, setIsIssueAssigneeOpen] = useState(false);
    const [assigneeDraft, setAssigneeDraft] = useState(issue?.assignedTo?.id ?? "");
    const [assigneeError, setAssigneeError] = useState(null);

    const { response } = useApi(`/projects/${issue?.project?.id}`, { skip: !isIssueAssigneeOpen });
    const { response: responseTeam } = useApi(`/teams/${response?.data?.team?.id}`, { skip: !response?.data?.team });
    const teamMembers = responseTeam?.data?.members ?? [];

    async function handleReopen() {
        const response = await mutate('patch', `/issues/${issue.id}/re-open`);
        if (response.ok) refetch();
        else setReopenError(response.error);
    }

    async function handleCancel() {
        setCancelError(false);
        const response = await mutate('delete', `/issues/${issue.id}`);

        if (!response.ok) setCancelError(true)
        else { setIsCancelOpen(false); refetch(); }
    }

    async function handleUpdateDueDate() {
        setDueDateError(null);

        const response = await mutate('patch', `/issues/${issue.id}/`, { dueDate: dueDateDraft });
        if (response.ok) { setIsDueDateOpen(false); refetch(); }
        else setDueDateError(response.error);
    }

    async function handleChangeAssignee() {
        setAssigneeError(null);

        const response = await mutate('patch', `/issues/${issue.id}`, { assignedTo: assigneeDraft || null });
        if (response.ok) { setIsIssueAssigneeOpen(false); refetch(); }
        else setAssigneeDraft(response.error);
    }

    const handleDuedateClose = isLoading ? () => { } : () => setIsDueDateOpen(false);
    const handleAssigneeClose = isLoading ? () => { } : () => setIsIssueAssigneeOpen(false);

    // const isCompleting = project.status === "completed"; // decides wording only, not the request

    return (
        <>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>

                {/* reopen cancelled issue. */}
                {issue.status === "cancelled" && (
                    <div>
                        <button onClick={handleReopen}>Re-open</button>

                        {reopneError && <p style={{ color: "red" }}>{reopneError.message}</p>}
                    </div>
                )}

                {/* Edit Controls */}
                {issue.status !== "cancelled" && (
                    <>
                        <button onClick={() => setIsIssueAssigneeOpen(true)}>
                            Change Assignee
                        </button>
                        <button onClick={() => setIsDueDateOpen(true)}>
                            Update Due Date
                        </button>
                        <button onClick={() => setIsCancelOpen(true)}>
                            Cancel
                        </button>
                    </>
                )}

                {/* Issue cancel confirm Dialog */}
                <ConfirmDialog
                    isOpen={isCancelOpen}
                    title="Cancel issue?"
                    message='This issue will be cancelled'
                    confirmLabel='Confirm'
                    onConfirm={handleCancel}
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
                            <button type="button" onClick={handleUpdateDueDate} disabled={isLoading || dueDateDraft === issue.dueDate?.slice(0, 10)}>
                                {isLoading ? "Saving..." : "Save Date"}
                            </button>
                        </div>
                    </div>
                </Modal>

                {/* ── Change Assignee Modal ── */}
                <Modal
                    isOpen={isIssueAssigneeOpen}
                    onClose={handleAssigneeClose}
                    title="Change Assignee Of Issue"
                >

                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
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

                </Modal>

            </div>

        </>
    )
}

export default LeadIssueAction;