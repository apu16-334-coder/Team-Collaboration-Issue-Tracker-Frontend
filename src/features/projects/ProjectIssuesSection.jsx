import IssueList from "../issues/IssueList";
import ListResults from "../../shared/ui/ListResults";
import EmptyState from "../../shared/ui/EmptyState";
import Pagination from "../../shared/ui/Pagination";
import IssueFilter from "../issues/IssueFilter";
import useListQuery from "../../shared/hooks/useListQuery";
import { ISSUE_SORT_OPTIONS } from '../issues/issueOptions'
import SortSelect from "../../shared/ui/SortSelect";
import useApi from "../../shared/hooks/useApi";
import { useContext, useState } from "react";
import useMutation from "../../shared/hooks/useMutation";
import Modal from "../../shared/ui/Modal";
import IssueForm from "../issues/IssueForm";
import { can } from "../auth/permissions";
import { AuthContext } from "../auth/AuthContext";

const filterKeys = ["search", "status", "priority", "type", "assignedTo"]

function ProjectIssuesSection({ project }) {
    // getting project team
    const { response: responseTeam } = useApi(`/teams/${project?.team?.id}`, {skip: !project?.team})
    const teamMembers = responseTeam?.data?.members ?? []; // getting team members

    const { user } = useContext(AuthContext);

    const [isCreateOpen, setIscreateOpen] = useState(false);
    const [createError, setCreateError] = useState(null);

    const { mutate, isLoading: isCreateLoading } = useMutation();

    const { params, hasActiveQuery, applyFilters, setSort, setPage, reset } = useListQuery({ filterKeys });

    // getting issues
    const { response, isLoading, error, refetch } = useApi(`/projects/${project.id}/issues`, { skip: !project, params });

    const issues = response?.data ?? [];
    const total = response?.total ?? 0;

    async function handleCreate(data) {
        const updatedData = { ...data, project: project.id }
        if (updatedData.assignedTo === '') delete updatedData.assignedTo;

        setCreateError(null);
        const response = await mutate('post', '/issues', updatedData);

        if (response.ok) { setIscreateOpen(false); refetch() }
        else setCreateError(response.error);
    }

    // Don't let the backdrop or × close the dialog while the request is running.
    const handleClose = isCreateLoading ? () => { } : () => setIscreateOpen(false);

    return (
        <>
            {/* ── Header Row with New Issue Button ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h2 style={{ marginBottom: 0 }}>Issue List</h2>
                {can.createIssue(user) && <button onClick={() => setIscreateOpen(true)}>+New Issue</button>}
            </div>

            <Modal
                isOpen={isCreateOpen}
                onClose={handleClose}
                title='Create Issue' >
                <IssueForm
                    onSubmit={handleCreate}
                    onCancel={handleClose}
                    teamMembers={teamMembers}
                    error={createError}
                    isLoading={isCreateLoading} />
            </Modal>

            <IssueFilter
                key={`${params.search ?? ""}|${params.status ?? ""}|${params.priority ?? ""}|${params.type ?? ""}|${params.assignedTo ?? ""}`}
                applied={params}
                onApply={applyFilters}
                onReset={reset}
                teamMembers={teamMembers}
            />

            <SortSelect params={params} options={ISSUE_SORT_OPTIONS} setSort={setSort} />

            <ListResults
                isLoading={isLoading}
                error={error}
                onRetry={refetch}
                loadingLabel='Loading issues...'
                isEmpty={issues.length === 0}
                empty={<EmptyState
                    title="No issues found"
                    message={hasActiveQuery ? "No issue matches this search or filter." : "No issues exist yet."}
                    action={hasActiveQuery ? <button onClick={reset}>Reset</button> : null}
                />
                }
            >
                <IssueList issues={issues} />
                <Pagination page={params.page} total={total} limit={params.limit} onPageChange={setPage} />
            </ListResults>
        </>
    )
}

export default ProjectIssuesSection;