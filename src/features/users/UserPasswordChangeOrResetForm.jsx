// src/features/users/userForm.jsx

import { useState } from "react";

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

function UserPasswordChangeOrResetForm({ change = false, onSubmit, onCancel, error, isLoading }) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [newPasswordTouched, setNewPasswordTouched] = useState(false);
    const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

    // new passwor Validation 
    const newPasswordValidation = newPasswordTouched
        ? (PASSWORD_REGEX.test(newPassword) ? <strong style={{ fontSize: "0.85rem", color: "green" }}>valid... ✓</strong> : <strong style={{ fontSize: "0.85rem", color: "red" }}> Not valid...!</strong>)
        : undefined;

    // confirm password Validation 
    const confirmPasswordValidation = confirmPasswordTouched
        ? (newPassword !== '' && newPassword === confirmPassword ? <strong style={{ fontSize: "0.85rem", color: "green" }}>Match... ✓</strong> : <strong style={{ fontSize: "0.85rem", color: "red" }}> Not Match...!</strong>)
        : undefined;

    let buttonName = change ? "Change" : "Reset"

    if (isLoading) {
        buttonName = change ? "Changing..." : "Reseting..."
    }

    function handleSubmit(event) {
        event.preventDefault();
        const data = change ? { currentPassword, newPassword } : { password: newPassword }
        onSubmit(data);
    }

    function handlePasswordCheck(event) {
        setConfirmPassword(event.target.value);
        if (!confirmPasswordTouched) setConfirmPasswordTouched(true);
    }

    function handleNewPasswordChange(event) {
        setNewPassword(event.target.value);
        if (!newPasswordTouched) setNewPasswordTouched(true);
    }

    // Structure helpers
    const fieldGroup = { display: "flex", flexDirection: "column", gap: "4px" };
    const labelStyle = { fontWeight: "500", fontSize: "14px" };

    return (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "600px" }}>

            {/* ── Block 1: Main Content ── */}
            {change && <div style={fieldGroup}>
                <label style={labelStyle}>Current Password</label>
                <input type="password" name="currentPassword" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            </div>}

            <div style={fieldGroup}>
                <label style={labelStyle}>New Password</label>
                <input
                    type="password"
                    name="newPassword"
                    value={newPassword}
                    onChange={handleNewPasswordChange}
                    required
                />
                {newPasswordTouched && newPasswordValidation}
            </div>

            <div style={fieldGroup}>
                <label style={labelStyle}>Confirm Password</label>
                <input type="password" name="confirmPassword" onChange={handlePasswordCheck} required />
                {confirmPasswordTouched && confirmPasswordValidation}
            </div>

            {error && <p style={{ color: "red", margin: 0 }}>{error.message}</p>}

            <p
                style={{
                    maxWidth: "300px",            // 
                    fontSize: "0.85rem",
                    color: "#666",
                }}
            >
                Notice: Password must be at least 8 characters and include both letters (A–Z, a–z) and numbers.
            </p>

            {/* ── Block 4: Actions ── */}
            <div style={{ display: "flex", gap: "8px", marginTop: "px" }}>
                <button
                    disabled={isLoading || !PASSWORD_REGEX.test(newPassword) || newPassword === '' || newPassword !== confirmPassword}
                    type="submit">{buttonName}
                </button>
                <button type="button" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default UserPasswordChangeOrResetForm;