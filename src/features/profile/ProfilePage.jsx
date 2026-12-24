import { useState } from "react";
import Spinner from "../../shared/ui/Spinner";
import UserForm from "../users/UserForm";
import Modal from "../../shared/ui/Modal";
import useMutation from "../../shared/hooks/useMutation";
import useApi from "../../shared/hooks/useApi";
import UserPasswordChangeOrResetForm from "../users/UserPasswordChangeOrResetForm";

const roleLabels = { admin: "Admin", team_lead: "Team Lead", member: "Member" };

function InfoRow({ label, value }) {
    return (
        <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #eee" }}>
            <span style={{ color: "#666" }}>{label}</span>
            <span style={{ fontWeight: "500" }}>{value || "—"}</span>
        </div>
    );
}

function ProfilePage() {
    const { mutate, isLoading: isMutateLoading } = useMutation();

    // Edit States
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editError, setEditError] = useState(null);

    const [isPasswordOpen, setIsPasswordOpen] = useState(false);
    const [passwordError, setPasswordError] = useState(false);

    const { response, isLoading, error, refetch } = useApi("/users/me");
    const user = response?.data;

    if (isLoading) return <Spinner />;
    if (error || !user) return <p style={{ color: "red" }}>Failed to load profile.</p>;

    const initials = user.name
        .split(" ")
        .map(w => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    async function handleEdit(data) {
        setEditError(null);

        const result = await mutate('patch', `/users/me`, data);
        if (result.ok) { setIsEditOpen(false); refetch(); }
        else setEditError(result.error);
    }

    async function handlePasswordChange(data) {
        setPasswordError(null);

        const result = await mutate('patch', `/auth/change-password`, data);
        if (result.ok) { setIsPasswordOpen(false); refetch(); }
        else setPasswordError(result.error);
    }

    const handleEditClose = isMutateLoading ? () => { } : () => setIsEditOpen(false);
    const handlePasswordClose = isMutateLoading ? () => { } : () => setIsPasswordOpen(false);

    return (
        <div style={{ maxWidth: "640px", margin: "0 auto", padding: "24px" }}>

            <div style={{ border: "1px solid #ddd", borderRadius: "12px", overflow: "hidden", background: "#fff" }}>

                {/* Header banner */}
                <div style={{ height: "80px", background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }} />

                {/* Avatar + identity */}
                <div style={{ padding: "0 24px 24px" }}>
                    <div style={{
                        width: "88px", height: "88px", borderRadius: "50%",
                        background: "#e0e7ff", color: "#4f46e5",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "28px", fontWeight: "600",
                        border: "4px solid #fff", marginTop: "-44px"
                    }}>
                        {initials}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                        <h3 style={{ margin: 0 }}>{user.name}</h3>
                        <span style={{ background: "#eef2ff", color: "#4f46e5", padding: "2px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "500" }}>
                            {roleLabels[user.role] ?? user.role}
                        </span>
                        <span style={{
                            background: "#dcfce7",
                            color: "#166534",
                            padding: "2px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "500"
                        }}>
                            Active
                        </span>
                    </div>
                    <p style={{ margin: "4px 0 0", color: "#666" }}>{user.email}</p>

                    {/* Details */}
                    <div style={{ marginTop: "24px" }}>
                        <InfoRow label="Full name" value={user.name} />
                        <InfoRow label="Email" value={user.email} />
                        <InfoRow label="Role" value={roleLabels[user.role]} />
                        <InfoRow label="Member since" value={new Date(user.createdAt).toLocaleDateString()} />
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", gap: "12px", marginTop: "24px", flexWrap: "wrap" }}>
                        <button type="button" onClick={() => setIsEditOpen(true)}>
                            Edit Profile
                        </button>
                        <button type="button" onClick={() => setIsPasswordOpen(true)}>
                            Change Password
                        </button>
                    </div>
                </div>
            </div>

            {/* edit profile */}
            <Modal
                isOpen={isEditOpen}
                onClose={handleEditClose}
                title='Edit Profile'
            >
                <UserForm
                    user={user}
                    onSubmit={handleEdit}
                    onCancel={handleEditClose}
                    error={editError}
                    isLoading={isMutateLoading}
                />
            </Modal>

            {/* Change Password  */}
            <Modal
                isOpen={isPasswordOpen}
                onClose={handlePasswordClose}
                title='Change Password'
            >
                <UserPasswordChangeOrResetForm
                    change={true}
                    onSubmit={handlePasswordChange}
                    onCancel={handlePasswordClose}
                    error={passwordError}
                    isLoading={isMutateLoading}
                />
            </Modal>
        </div>
    );
}

export default ProfilePage;