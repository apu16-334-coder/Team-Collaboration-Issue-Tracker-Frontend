export const USER_SORT_OPTIONS = [
    { value: "-createdAt", label: "Newest first" },
    { value: "createdAt", label: "Oldest first" },
];

// Admin only: GET /users returns active and inactive teams.
export const USER_ACTIVE_OPTIONS = [
    { value: "", label: "All users" },
    { value: "true", label: "Active" },
    { value: "false", label: "Inactive" },
];