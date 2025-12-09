import axios from "axios";

const API_URL = "http://localhost:8080";

const axiosInstance = axios.create({
    baseURL: API_URL,
});

// Intercepteur pour ajouter le token dans chaque requête
axiosInstance.interceptors.request.use(
    async (config) => {
        let accessToken = localStorage.getItem("accessToken");

        if (accessToken) {
            config.headers["Authorization"] = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur pour rafraîchir le token si expiré
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        // Si le token est expiré
        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            
            try {
                const refreshToken = localStorage.getItem("refreshToken");
                
                const response = await axios.post(`${API_URL}/login`, {
                    grantType: "refreshToken",
                    refreshToken: refreshToken,
                });

                if (response.status === 200) {
                    localStorage.setItem("accessToken", response.data.accessToken);
                    localStorage.setItem("refreshToken", response.data.refreshToken);

                    axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${response.data.accessToken}`;
                    return axiosInstance(originalRequest);
                }
            } catch (err) {
                console.error("Refresh token invalid. Redirecting to login...");
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                window.location.href = "/login"; // Rediriger l'utilisateur vers la page de connexion
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;