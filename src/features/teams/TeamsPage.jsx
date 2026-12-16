import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import { can, isAdmin } from "../auth/permissions";
import useApi from '../../shared/hooks/useApi'
import useListQuery from "../../shared/hooks/useListQuery";
import TeamsList from './TeamList'
import ListResults from '../../shared/ui/ListResults'
import EmptyState from "../../shared/ui/EmptyState";
import Pagination from "../../shared/ui/Pagination";
import TeamFilters from "./TeamFilters";
import { TEAM_SORT_OPTIONS } from './teamOptions'
import SortSelect from '../../shared/ui/SortSelect'
import Modal from "../../shared/ui/Modal";
import useMutation from "../../shared/hooks/useMutation";
import TeamForm from "./TeamForm";

const ADMIN_FILTER_KEYS = ["search", "isActive"];
const MY_FILTER_KEYS = ["search"];

const NO_TEAMS_MESSAGE = {
    admin: "No teams exist yet.",
    team_lead: "You don't lead any team yet.",
    member: "You are not a member of any team yet.",
};

function TeamsPage() {
    const { user } = useContext(AuthContext);
    const admin = isAdmin(user);

    const { mutate, isLoading: isMutateLoading } = useMutation();

    // Create States
    const [isCreateOpen, setIscreateOpen] = useState(false);
    const [createError, setCreateError] = useState(null);

    const { response: responseUsers } = useApi(`/users`, {
        skip: !isCreateOpen,
        params: { isActive: true, role: 'team_lead' }
    });
    const leads = responseUsers?.data ?? [];

    const { params, hasActiveQuery, applyFilters, setSort, setPage, reset } = useListQuery({ filterKeys: admin ? ADMIN_FILTER_KEYS : MY_FILTER_KEYS });

    const { response, isLoading, error, refetch } = useApi(admin ? '/teams' : '/teams/my', { params });

    const teams = response?.data ?? [];
    const total = response?.total ?? 0;

    const handleClose = isMutateLoading ? () => { } : () => setIscreateOpen(false);

    async function handleCreate(data) {
        if(data.teamLead === "") delete data.teamLead;

        setCreateError(null);
        const response = await mutate('post', '/teams', data);

        if (response.ok) { setIscreateOpen(false); refetch() }
        else setCreateError(response.error);
    }

    return (
        <>
            {/* ── Header Row with New Issue Button ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h1>{admin ? "Teams" : "My teams"}</h1>
                {can.manageTeams(user) && <button onClick={() => setIscreateOpen(true)}>+New Team</button>}
            </div>


            <TeamFilters
                key={`${params.search ?? ""}|${params.isActive ?? ""}`}
                applied={params}
                onApply={applyFilters}
                onReset={reset}
                showActiveFilter={admin}
            />

            <SortSelect params={params} options={TEAM_SORT_OPTIONS} setSort={setSort} />

            <ListResults
                isLoading={isLoading}
                error={error}
                onRetry={refetch}
                loadingLabel="Loading teams..."
                isEmpty={teams.length === 0}
                empty={
                    <EmptyState
                        title="No teams found"
                        message={hasActiveQuery ? "No team matches this search or page." : NO_TEAMS_MESSAGE[user.role]}
                        action={hasActiveQuery ? <button onClick={reset}>Reset</button> : null}
                    />
                }
            >
                <TeamsList teams={teams} />
                <Pagination page={params?.page} total={total} limit={params?.limit} onPageChange={setPage} />

            </ListResults>

            {/* Creating project modal */}
            <Modal
                isOpen={isCreateOpen}
                onClose={handleClose}
                title='Creating Team'
            >
                <TeamForm
                    leads={leads}
                    onSubmit={handleCreate}
                    onCancel={handleClose}
                    error={createError}
                    isLoading={isMutateLoading}
                />
            </Modal>
        </>
    );
}

export default TeamsPage;