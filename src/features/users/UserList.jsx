import { Link } from "react-router-dom";

const rowLinkStyle = { display: "block", padding: "12px 8px", textDecoration: "none", color: "inherit" };
const metaStyle = { display: "flex", gap: "16px", marginTop: "4px", color: "#666", fontSize: "0.9rem" };

function UserList({ users }) {
    return (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {users.map((user) => {
                const roleLabel = user.role.replace("_", " "); // team_lead → team lead

                return (
                    <li key={user.id} style={{ borderBottom: "1px solid #ddd" }}>
                        <Link to={`/users/${user.id}`} style={rowLinkStyle}>
                            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
                                {user.name}
                                {user.isActive === false && (
                                    <span style={{ marginLeft: "8px", fontSize: "0.9rem", fontWeight: "normal" }}>
                                        (inactive)
                                    </span>
                                )}
                            </div>

                            <div style={metaStyle}>
                                <span>Role: {roleLabel}</span>
                                <span>{user.email}</span>
                            </div>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

export default UserList;