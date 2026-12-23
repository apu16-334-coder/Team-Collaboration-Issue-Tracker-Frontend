import { Link, useParams } from "react-router-dom"
import useApi from "../../shared/hooks/useApi";
import Spinner from "../../shared/ui/Spinner";
import ErrorState from '../../shared/ui/ErrorState';
import useMutation from "../../shared/hooks/useMutation";
import { useContext, useState } from "react";
import Modal from "../../shared/ui/Modal";
import UserForm from "./UserForm";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import { AuthContext } from "../auth/AuthContext";
import UserPasswordChangeOrResetForm from "./UserPasswordChangeOrResetForm";
import UserRoleChangeModal from "./UserRoleChangeModal";

function Field({ label, value }) {
    return (
        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f0f0f0" }}>
            <span style={{ color: "#666" }}>{label}</span>
            <span>{value}</span>
        </div>
    );
}

function UserDetailPage() {
    const { userId } = useParams();

    const { mutate, isLoading: isMutateLoading } = useMutation();

    // Edit States
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editError, setEditError] = useState(null);

    // Deactivate States
    const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
    const [deactivateError, setDeactivateError] = useState(null);

    // Change Role States
    const [isRoleChangeOpen, setIsRoleChangeOpen] = useState(false);


    // Password Reset States
    const [isPasswordResetOpen, setIsPasswordResetOpen] = useState(false);
    const [resetError, setResetError] = useState(null);

    // Reactivate States
    const [reactivateError, setReactivateError] = useState(null);

    const { response, isLoading, error, refetch } = useApi(`/users/${userId}`);

    if (isLoading) return <Spinner label="Loading user..." />
    // // The page decides nothing about access: the backend answers 403/404 and we display it.
    // // Returning here also means the tabs never mount, so they never fire a second failing request.
    if (error) return <ErrorState
        error={error}
        onRetry={refetch}
        action={<Link to='/teams'>Back To User</Link>}
    />
    const user = response?.data ?? null;
    if (!user) return null;

    const deactivateMessage = user.role === "member"
        ? <><strong>{user.name}</strong> will be removed from every team they belong to. Any running issues assigned to them in running projects of those teams will be unassigned.</>
        : <><strong>{user.name}</strong> will be removed as team lead from every team he or she lead.</>;

    async function handleEdit(data) {
        setEditError(null);

        const result = await mutate('patch', `/users/${userId}`, data);
        if (result.ok) { setIsEditOpen(false); refetch(); }
        else setEditError(result.error);
    }

    async function handleDeactivate() {
        setDeactivateError(null);

        const result = await mutate('delete', `/users/${userId}`);
        if (result.ok) { setIsDeactivateOpen(false); refetch(); }
        else setDeactivateError(result.error);
    }

    async function handleReactivateUser() {
        setReactivateError(null);

        const result = await mutate('patch', `/users/${userId}/reactivate`);
        if (result.ok) { refetch(); }
        else setReactivateError(result.error);
    }

    async function handlePasswordReset(data) {
        setResetError(null);

        const result = await mutate('patch', `/users/${userId}/reset-password`, data);
        if (result.ok) { setIsPasswordResetOpen(false); refetch(); }
        else setResetError(result.error);
    }

    const handleEditClose = isMutateLoading ? () => { } : () => setIsEditOpen(false);

    const handlePasswordResetClose = isMutateLoading ? () => { } : () => setIsPasswordResetOpen(false);

    return (
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "24px" }}>

            {/* ---------- Header ---------- */}
            { }
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h1 style={{ margin: 0 }}>{user.name}</h1>
                <span
                    style={{
                        padding: "2px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        background: user.isActive ? "#e6f4ea" : "#fce8e6",
                        color: user.isActive ? "#1e7e34" : "#c5221f",
                    }}
                >
                    {user.isActive ? "Active" : "Deactivated"}
                </span>
            </div>

            {/* ---------- Profile summary card ---------- */}
            <div style={{ border: "1px solid #ddd", borderRadius: "4px", padding: "16px", marginBottom: "16px" }}>
                <Field label="Email" value={user.email} />
                <Field label="Role" value={user.role} />
                <Field label="Joined" value={user.createdAt.slice(0, 10)} />
            </div>

            {/* ---------- Action buttons ---------- */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
                {user.isActive && <>
                    <button type="button" onClick={() => setIsEditOpen(true)} >
                        Edit Profile
                    </button>
                     <button type="button" onClick={() => setIsRoleChangeOpen(true)} >
                        Change Role
                    </button>
                    <button type="button" onClick={() => setIsPasswordResetOpen(true)} >
                        Reset Password
                    </button>

                    <button
                        type="button"
                        style={{ color: "#c5221f" }}
                        onClick={() => setIsDeactivateOpen(true)}
                    >
                        Deactivate
                    </button>
                </>}

                {!user.isActive && <button
                    type="button"
                    style={{ color: "#1e7e34" }}
                    onClick={handleReactivateUser}
                >
                    Re-activate
                </button>}

            </div>

            {reactivateError && <p style={{ color: "red", margin: 0 }}>{reactivateError.message}</p>}

            {/* user edit modal */}
            <Modal
                isOpen={isEditOpen}
                onClose={handleEditClose}
                title='Edit User'
            >
                <UserForm
                    user={user}
                    onSubmit={handleEdit}
                    onCancel={handleEditClose}
                    error={editError}
                    isLoading={isMutateLoading}
                />
            </Modal>

            {/* Decativate confirm Dialog */}
            <ConfirmDialog
                isOpen={isDeactivateOpen}
                title='Deactivate user?'
                message={deactivateMessage}
                confirmLabel='Confirm'
                onConfirm={handleDeactivate}
                onCancel={() => setIsDeactivateOpen(false)}
                isLoading={isMutateLoading}
                error={deactivateError}
            />

            {/* User Password Reset */}
            <Modal
                isOpen={isPasswordResetOpen}
                onClose={handlePasswordResetClose}
                title='Reset Password'
            >
                <UserPasswordChangeOrResetForm
                    user={user}
                    onSubmit={handlePasswordReset}
                    onCancel={handlePasswordResetClose}
                    error={resetError}
                    isLoading={isMutateLoading}
                />
            </Modal>

            {/* Change Role Of User */}
            <UserRoleChangeModal
                isOpen={isRoleChangeOpen}
                onClose={() => setIsRoleChangeOpen(false)}
                user={user}
                onAdded={refetch}
            />

        </div>
    );
}

export default UserDetailPage;