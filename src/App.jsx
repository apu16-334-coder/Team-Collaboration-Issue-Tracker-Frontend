import { Routes, Route } from "react-router-dom";
import Home from './pages/Home'
import DashboardPage from './features/dashboard/DashboardPage'
import LoginPage from './features/auth/LoginPage'
import ProtectedRoute from "./routes/ProtectedRoute";
import AllProjectsPage from "./features/projects/AllProjectsPage";
import RoleProtectedRoute from "./routes/RoleProtectedRoute";
import NotFound from "./pages/NotFound";
import AppShell from "./layout/AppShell";
import TeamsPage from "./features/teams/TeamsPage";
import TeamDetailPage from './features/teams/TeamDetailPage';
import TeamMembersTab from "./features/teams/TeamMembersTab";
import TeamProjectsTab from "./features/teams/TeamProjectsTab";
import ProjectDetailPage from "./features/projects/ProjectDetailPage";
import IssueDetailPage from "./features/issues/IssueDetailPage";
import UsersPage from "./features/users/UsersPage";
import UserDetailPage from "./features/users/UserDetailPage";
import ProfilePage from "./features/profile/ProfilePage";

function App() {

    return (
        <>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<AppShell />}>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/teams" element={<TeamsPage />} />

                        <Route path="/teams/:teamId" element={<TeamDetailPage />}>
                            <Route index element={<TeamMembersTab />} />
                            <Route path="projects" element={<TeamProjectsTab />} />
                        </Route>

                        <Route path="/projects/:projectId" element={<ProjectDetailPage />} />

                        <Route path="/issues/:issueId" element={<IssueDetailPage />} />
                        <Route path="/profile" element={<ProfilePage />} />

                        

                        {/* Role Protected */}
                        <Route element={<RoleProtectedRoute allowedRoles={['admin']} />}>
                            <Route path="/projects" element={<AllProjectsPage />} />
                            <Route path="/users" element={<UsersPage />} />
                            <Route path="/users/:userId" element={<UserDetailPage />} />
                        </Route>

                    </Route>
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </>
    )
}

export default App
