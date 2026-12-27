import axios from "axios";

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true
})

axiosClient.interceptors.response.use(
    (response) => {
        const raw = response.headers['fresh-user'];
        const freshUser = raw ? JSON.parse(decodeURIComponent(raw)) : null;
        if (freshUser) window.dispatchEvent(new CustomEvent('auth:user-seen', { detail: freshUser }));
        return response;
    },
    (error) => {
        // axiosClient.js, inside the error branch, after the 401 check:
        if (error.response?.status === 403) window.dispatchEvent(new Event('auth:recheck'));
        if (error.response?.status === 401 && !error.config?.skipAuthRedirect && window.location.pathname !== '/login') {
            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
)

export default axiosClient;