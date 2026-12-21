import useApi from '../../shared/hooks/useApi'
import useListQuery from "../../shared/hooks/useListQuery";
import ListResults from '../../shared/ui/ListResults'
import EmptyState from "../../shared/ui/EmptyState";
import Pagination from "../../shared/ui/Pagination";
import UserList from "./UserList";
import UserFilters from './UserFilters';
import SortSelect from '../../shared/ui/SortSelect';
import { USER_SORT_OPTIONS } from './userOptions';
import Modal from '../../shared/ui/Modal';
import UserForm from './UserForm';
import useMutation from '../../shared/hooks/useMutation';
import { useContext, useState } from 'react';
import { AuthContext } from '../auth/AuthContext';

const FILTER_KEYS = ["search", "isActive", "role"];

function UsersPage() {
    const { user } = useContext(AuthContext);
    const { mutate, isLoading: isMutateLoading } = useMutation();

    // Create States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [createError, setCreateError] = useState(null);

    const { params, hasActiveQuery, applyFilters, setSort, setPage, reset } = useListQuery({ filterKeys: FILTER_KEYS });

    const { response, isLoading, error, refetch } = useApi('/users', { params });

    const responsedData = response?.data ?? [];
    const users = responsedData.filter(u => u.id !== user.id);
    const total = response?.total ?? 0;

    const handleClose = isMutateLoading ? () => { } : () => setIsCreateOpen(false);

    async function handleCreate(data) {
        setCreateError(null);
        const response = await mutate('post', '/users', data);

        if (response.ok) { setIsCreateOpen(false); refetch() }
        else setCreateError(response.error);
    }

    return (
        <>
            {/* ── Header Row with New Issue Button ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h1>Users</h1>
                <button onClick={() => setIsCreateOpen(true)}>+New User</button>
            </div>

            <UserFilters
                key={`${params.search ?? ""}|${params.isActive ?? ""}|${params.role ?? ""}`}
                applied={params}
                onApply={applyFilters}
                onReset={reset}
            />

            <SortSelect params={params} options={USER_SORT_OPTIONS} setSort={setSort} />

            <ListResults
                isLoading={isLoading}
                error={error}
                onRetry={refetch}
                loadingLabel="Loading users..."
                isEmpty={users.length === 0}
                empty={
                    <EmptyState
                        title="No teams found"
                        message={hasActiveQuery ? "No user matches this search or page." : "No teams exist yet."}
                        action={hasActiveQuery ? <button onClick={reset}>Reset</button> : null}
                    />
                }
            >
                <UserList users={users} />
                <Pagination page={params?.page} total={total} limit={params?.limit} onPageChange={setPage} />

            </ListResults>

            {/* Creating project modal */}
            <Modal
                isOpen={isCreateOpen}
                onClose={handleClose}
                title='Creating User'
            >
                <UserForm
                    onSubmit={handleCreate}
                    onCancel={handleClose}
                    error={createError}
                    isLoading={isMutateLoading}
                />
            </Modal>
        </>
    );
}

export default UsersPage;