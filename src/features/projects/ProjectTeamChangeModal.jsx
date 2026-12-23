import { useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import Modal from "../../shared/ui/Modal";
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";

function ProjectTeamChangeModal({ isOpen, project, onClose, onSave }) {
    const { mutate, isLoading } = useMutation();

    const [teamDraft, setTeamDraft] = useState(project.team?.id ?? "");
    const [teamError, setTeamError] = useState(null);

    const { response, isLoading: isTeamLoading } = useApi(`/teams?isActive=true&limit=100`, { skip: !isOpen });
    const teams = response?.data ?? [];

    async function handleUpdateTeam() {
        setTeamError(null);

        const response = await mutate('patch', `/projects/${project.id}/change-team`, { team: teamDraft || null });
        if (response.ok) { onClose(); onSave(); }
        else setTeamError(response.error);
    }

    const handleClose = isLoading ? () => { } : () => {
        onClose();
        setTeamDraft(project.team?.id ?? "");
        setTeamError(null);
    }

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={handleClose}
                title="Change Project Team"
            >
                {isTeamLoading ? <Spinner /> :
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            <label style={{ fontWeight: "500" }}>Select Team</label>
                            <select
                                value={teamDraft}
                                onChange={(e) => setTeamDraft(e.target.value)}
                            >
                                <option value="">No Team (Unassigned)</option>
                                {teams.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                            </select>
                        </div>

                        {teamError && <p style={{ color: "red", margin: 0 }}>{teamError.message}</p>}

                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button type="button" onClick={handleClose}>Cancel</button>
                            <button type="button" onClick={handleUpdateTeam} disabled={isLoading || teamDraft === (project.team?.id ?? '')}>
                                {isLoading ? "Saving..." : "Save Team"}
                            </button>
                        </div>
                    </div>
                }
            </Modal>
        </>
    )
}

export default ProjectTeamChangeModal;