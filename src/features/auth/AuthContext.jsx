import { createContext, useState, useEffect, useRef, useCallback } from "react";
import axiosClient from "../../api/axiosClient";

const MIN_SYNC_GAP_MS = 30_000;

const authChannel = typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("issue-tracker-auth")
    : null;

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const userIdRef = useRef(null);
    const nameRef = useRef(null);
    const emailRef = useRef(null);
    const roleRef = useRef(null);
    const lastSyncRef = useRef(0);
    const syncingRef = useRef(false);

    useEffect(() => {
        userIdRef.current = user?.id ?? null;
        nameRef.current = user?.name ?? null;
        emailRef.current = user?.email ?? null;
        roleRef.current = user?.role ?? null;
    }, [user]);

    useEffect(() => {
        lastSyncRef.current = Date.now();
        async function fetchUser() {
            try {
                const response = await axiosClient.get('/users/me', {
                    skipAuthRedirect: true, // expected to 401 when logged out — don't force-redirect
                });
                setUser(response.data.data);
            } catch (err) {
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        }
        fetchUser();
    }, [])

    const syncUser = useCallback(async () => {
        if (syncingRef.current) return;
        syncingRef.current = true;
        lastSyncRef.current = Date.now();
        try {
            const response = await axiosClient.get('/users/me', { skipAuthRedirect: true });
            const fresh = response.data.data;

            if (userIdRef.current && userIdRef.current !== fresh.id) {
                window.location.replace('/dashboard');
                return;
            }

            setUser(prev => JSON.stringify(prev) === JSON.stringify(fresh)
                ? prev
                : fresh
            );
        } catch (err) {
            if (err.response?.status === 401) setUser(null);
        } finally {
            syncingRef.current = false;
        }
    }, []);

    useEffect(() => {
        function handleWake() {
            if (document.visibilityState !== 'visible') return;
            if (Date.now() - lastSyncRef.current < MIN_SYNC_GAP_MS) return;
            syncUser();
        }

        document.addEventListener('visibilitychange', handleWake);
        window.addEventListener('focus', handleWake);
        return () => {
            document.removeEventListener('visibilitychange', handleWake);
            window.removeEventListener('focus', handleWake);
        };
    }, [syncUser]);

    useEffect(() => {
        function handleRoleSeen(event) {
            const freshUser = event.detail
            if (freshUser?.role !== roleRef?.current || freshUser?.name !== nameRef?.current || freshUser?.email !== emailRef?.current) syncUser();
        }

        window.addEventListener('auth:user-seen', handleRoleSeen);
        window.addEventListener('auth:recheck', syncUser);
        return () => {
            window.removeEventListener('auth:user-seen', handleRoleSeen);
            window.removeEventListener('auth:recheck', syncUser);
        };
    }, [syncUser]);

    // inside AuthProvider
    useEffect(() => {
        if (!authChannel) return;

        function handleMessage(event) {
            if (event.data?.type === 'logout') setUser(null);
            if (event.data?.type === 'login') syncUser();
        }

        authChannel.addEventListener('message', handleMessage);
        return () => authChannel.removeEventListener('message', handleMessage);
    }, [syncUser]);

    function login(userData) {
        setUser(userData);
        authChannel?.postMessage({ type: 'login' });
    }

    async function logout() {
        try {
            await axiosClient.post('/auth/logout');
        } catch (error) {
            // even if it fails, still clear local state
        } finally {
            setUser(null);
            authChannel?.postMessage({ type: 'logout' });
        }
    }

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}