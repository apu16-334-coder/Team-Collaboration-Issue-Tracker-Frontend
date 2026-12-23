import { useContext, useState } from "react";
import Spinner from "../../shared/ui/Spinner";
import { AuthContext } from "../auth/AuthContext";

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
    const { user } = useContext(AuthContext);

    // Modal open states (blueprint only; hook your modals up here later)
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);

    const initials = user.name
        .split(" ")
        .map(w => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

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

            {/* Placeholders: mount your modals here when you build them
            <EditProfileModal isOpen={isEditOpen} user={user} onClose={() => setIsEditOpen(false)} onSave={refetch} />
            <ChangePasswordModal isOpen={isPasswordOpen} onClose={() => setIsPasswordOpen(false)} />
            */}
        </div>
    );
}

export default ProfilePage;