import { useOutletContext } from "react-router-dom";
import useApi from "../../shared/hooks/useApi";
import useListQuery from "../../shared/hooks/useListQuery";
import ProjectFilters from "../projects/ProjectFilters";
import SortSelect from "../../shared/ui/SortSelect";
import ListResults from "../../shared/ui/ListResults";
import EmptyState from "../../shared/ui/EmptyState";
import ProjectList from "../projects/ProjectList";
import Pagination from "../../shared/ui/Pagination";
import { PROJECT_SORT_OPTIONS } from "../projects/projectOptions";
import { can } from "../auth/permissions";
import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthContext";
import Modal from "../../shared/ui/Modal";
import useMutation from "../../shared/hooks/useMutation";
import ProjectForm from "../projects/ProjectForm";

function TeamProjectsTab() {
    const { user } = useContext(AuthContext);

    const { mutate, isLoading: isMutateLoading } = useMutation();

    const { params, hasActiveQuery, applyFilters, setSort, setPage, reset } = useListQuery({ filterKeys: ['search', 'status'] })

    const { team } = useOutletContext();

    const { response, isLoading, error, refetch } = useApi(`/teams/${team.id}/projects`, { skip: !team, params });

    const [isCreateOpen, setIscreateOpen] = useState(false);
    const [createError, setCreateError] = useState(null);

    async function handleCreate(data) {
        const updatedData = { ...data, team: team.id }

        setCreateError(null);
        const response = await mutate('post', '/projects', updatedData);

        if (response.ok) { setIscreateOpen(false); refetch() }
        else setCreateError(response.error);
    }

    const handleClose = isMutateLoading ? () => { } : () => setIscreateOpen(false);


    const projects = response?.data ?? [];
    const total = response?.total ?? 0;

    return (
        <>
            <ProjectFilters
                key={`${params.search ?? ""}|${params.status ?? ""}`}
                applied={params}
                onApply={applyFilters}
                onReset={reset}
            />

            {/* ── Toolbar Row (Sort on left, Create on right) ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <SortSelect params={params} options={PROJECT_SORT_OPTIONS} setSort={setSort} />

                {can.createProject(user) && <button onClick={() => setIscreateOpen(true)}>+New Project</button>
                }
            </div>

            {/* Creating project modal */}
            <Modal
                isOpen={isCreateOpen}
                onClose={handleClose}
                title='Creating Project'
            >
                <ProjectForm
                    onSubmit={handleCreate}
                    onCancel={handleClose}
                    error={createError}
                    isLoading={isMutateLoading}
                />
            </Modal>

            <ListResults
                isLoading={isLoading}
                error={error}
                onRetry={refetch}
                loadingLabel="Loading projects..."
                isEmpty={projects.length === 0}
                empty={
                    <EmptyState
                        title="No projects found"
                        message={hasActiveQuery ? "No project matches this search or page." : "No projects exist yet."}
                        action={hasActiveQuery ? <button onClick={reset}>Reset</button> : null}
                    />
                }
            >
                <ProjectList projects={projects} />
                <Pagination page={params?.page} total={total} limit={params?.limit} onPageChange={setPage} />
            </ListResults>
        </>
    )
}

export default TeamProjectsTab;