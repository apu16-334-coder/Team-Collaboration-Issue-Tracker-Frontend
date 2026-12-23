import { useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import Modal from "../../shared/ui/Modal";
import useApi from "../../shared/hooks/useApi";
import UpdateIssueDuedateModal from "./UpdateIssueDueDateModal";
import IssueAssigneeChangeModal from "./IssueAssigneeChangeModal";

function LeadIssueAction({ issue, refetch }) {
    const { mutate, isLoading } = useMutation();

    // Cancel States
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [cancelError, setCancelError] = useState(false);

    // Due Date States
    const [isDueDateOpen, setIsDueDateOpen] = useState(false);

    // Assignee States
    const [isIssueAssigneeOpen, setIsIssueAssigneeOpen] = useState(false);

    // Reopen States
    const [reopneError, setReopenError] = useState(null);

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
                <UpdateIssueDuedateModal
                    isOpen={isDueDateOpen}
                    issue={issue}
                    onClose={() => setIsDueDateOpen(false)}
                    onSave={refetch}
                />

                {/* ── Change Assignee Modal ── */}
                <IssueAssigneeChangeModal
                    isOpen={isIssueAssigneeOpen}
                    issue={issue}
                    onClose={() => setIsIssueAssigneeOpen(false)}
                    onSave={refetch}
                />

            </div>

        </>
    )
}

export default LeadIssueAction;