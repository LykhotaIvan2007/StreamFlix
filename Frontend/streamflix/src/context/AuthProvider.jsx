import {useCallback, useEffect, useState} from 'react';
import { AuthContext } from './AuthContext.js';
import authApi from '../api/authApi.js';

export function AuthProvider({ children }) {
    const [accessToken, setAccessToken] = useState(null);
    const [profileId, setProfileId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const saveAuth = useCallback((token, id) => {
        setAccessToken(token);
        setProfileId(id);
    }, []);

    useEffect(() => {
        let cancelled = false;

        const restoreSession = async () => {
            try {
                const data = await authApi.refreshAccessToken();

                if (!cancelled) {
                    setAccessToken(data.accessToken);
                    setProfileId(data.profileId ?? null);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Could not restore session:', error);
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                accessToken,
                profileId,
                isLoading,
                saveAuth,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}