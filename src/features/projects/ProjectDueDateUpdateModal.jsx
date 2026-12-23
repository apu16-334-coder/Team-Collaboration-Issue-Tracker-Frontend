import { useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import Modal from "../../shared/ui/Modal";

function ProjectDueDateUpdateModal({ isOpen, project, onClose, onSave }) {
    const { mutate, isLoading } = useMutation();

    const [dueDateDraft, setDueDateDraft] = useState(project.dueDate?.slice(0, 10) ?? "");
    const [dueDateError, setDueDateError] = useState(null);

    async function handleUpdateDueDate() {
        setDueDateError(null);

        const response = await mutate('patch', `/projects/${project.id}/`, { dueDate: dueDateDraft });
        if (response.ok) { onClose(); onSave(); }
        else setDueDateError(response.error);
    }

    const handleClose = isLoading ? () => { } : () => {
        onClose();
        setDueDateDraft(project.dueDate?.slice(0, 10) ?? "");
        setDueDateError(null);
    }

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={handleClose}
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
                        <button type="button" onClick={handleClose}>Cancel</button>
                        <button type="button" onClick={handleUpdateDueDate} disabled={isLoading || dueDateDraft === project.dueDate?.slice(0, 10)}>
                            {isLoading ? "Saving..." : "Save Date"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default ProjectDueDateUpdateModal;