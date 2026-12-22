import { useState } from "react";
import useApi from "../../shared/hooks/useApi";
import useMutation from "../../shared/hooks/useMutation";
import Modal from "../../shared/ui/Modal";
import Spinner from "../../shared/ui/Spinner";

function AddOrUpdateTeamLeadModal({ team, onClose, isOpen, onAdded }) {
    const { mutate, isLoading: isMutateLoading } = useMutation();

    // Team Lead States
    const [teamLeadDraft, setTeamLeadDraft] = useState(team?.teamLead?.id ?? "");
    const [teamLeadError, setTeamLeadError] = useState(null);

    const { response: responseTeamLeads, isLoading: isTeamLeadLoading } = useApi(`/users`, { skip: !isOpen, params: { isActive: true, role: 'team_lead' } })

    const teamLeads = responseTeamLeads?.data ?? [];

    async function handleUpdateTeamLead() {
        setTeamLeadError(null);

        const response = await mutate('patch', `/teams/${team.id}/`, { teamLead: teamLeadDraft || null });
        if (response.ok) { onClose(); onAdded(); }
        else setTeamLeadError(response.error);
    }

    const handleClose = isMutateLoading ? () => { } : () => {
        onClose();
        setTeamLeadDraft(team?.teamLead?.id ?? "");
        setTeamLeadError(null);
    }

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={handleClose}
                title={!team.teamLead ? 'Add Team Lead' : 'Change Team Lead'}
            >
                {isTeamLeadLoading ? <Spinner /> :
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            <label style={{ fontWeight: "500" }}>Select Team Lead</label>
                            <select
                                value={teamLeadDraft}
                                onChange={(e) => setTeamLeadDraft(e.target.value)}
                            >
                                <option value="">No Lead (Unassigned)</option>
                                {teamLeads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                        </div>

                        {teamLeadError && <p style={{ color: "red", margin: 0 }}>{teamLeadError.message}</p>}

                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button type="button" onClick={handleClose}>Cancel</button>
                            <button type="button" onClick={handleUpdateTeamLead} disabled={isMutateLoading || teamLeadDraft === (team?.teamLead?.id ?? "")}>
                                {isMutateLoading ? "Saving..." : "Save Lead"}
                            </button>
                        </div>
                    </div>
                }
            </Modal>
        </>
    )
}

export default AddOrUpdateTeamLeadModal;