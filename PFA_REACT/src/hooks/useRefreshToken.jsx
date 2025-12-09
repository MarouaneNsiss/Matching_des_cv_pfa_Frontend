import { RefreshCcw } from 'lucide-react';
import axios from '../api/axios';
import useAuth from './useAuth';

const useRefreshToken = () => {
    const { setAuth } = useAuth();

    const refresh = async () => {
        try {
            const response = await axios.post('/login', {
                grantType: 'refreshToken',
                withRefreshToken: false,// Only get a new access token
            }, {
                withCredentials: true // Sends refresh-token cookie
            });
            const newAccessToken = response.data["access-token"];
            console.log("newAccessToken here bb");
            setAuth(prev => {
                console.log("Previous auth:", JSON.stringify(prev));
                console.log("New access token:", newAccessToken);
                return { ...prev, accessToken: newAccessToken };
            });
            return newAccessToken;
        } catch (error) {
            console.error("Refresh token error:", error);
            setAuth({}); // Logout on failure
            throw error;
        }
    };
    return refresh;
};

export default useRefreshToken;