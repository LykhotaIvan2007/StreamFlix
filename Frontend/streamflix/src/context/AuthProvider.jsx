import {useCallback, useEffect, useState} from 'react';
import { AuthContext } from './AuthContext.js';
import authApi from '../api/authApi.js';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profiles, setProfiles] = useState([]);
    const [selectedProfile, setSelectedProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const saveAuth = useCallback((username, roles) => {
        console.log('saveAuth called:', username, roles);
        console.trace();
        setUser(
            {
                username:username,
                roles:roles
            })
    }, []);

    const selectProfile = useCallback((profile) => {
        setSelectedProfile(profile);

        sessionStorage.setItem(
            'streamflix.profileId',
            String(profile.id)
        );
    }, []);

    const logout = useCallback(()=>{
        setUser(null)
        setProfiles([]);
        setSelectedProfile(null)

        sessionStorage.removeItem('streamflix.profileId');
    },[])

    useEffect(() => {
        const restoreSession = async () => {
            try {
                const meResponse = await authApi.me();

                let data;

                if (meResponse.ok) {
                    data = await meResponse.json();

                } else if (meResponse.status === 401) {
                    data = await authApi.refreshAccessToken();

                } else {
                    throw new Error(
                        `Could not restore session: ${meResponse.status}`
                    );
                }

                saveAuth(data.username, data.roles);

                const savedProfileId = sessionStorage.getItem(
                    'streamflix.profileId'
                );

                if (savedProfileId !== null) {
                    const profilesData = await authApi.getMyProfiles();

                    setProfiles(profilesData);

                    const profile = profilesData.find(
                        profile => String(profile.id) === savedProfileId
                    );

                    if (profile) {
                        setSelectedProfile(profile);
                    } else {
                        sessionStorage.removeItem('streamflix.profileId');
                    }
                }

            } catch (error) {
                setUser(null);
                console.error('Could not restore session:', error);

            } finally {
                setIsLoading(false);
            }
        };

        restoreSession();

    }, [saveAuth]);

    return (
        <AuthContext.Provider
            value={{
                user,
                profiles,
                selectedProfile,
                isLoading,
                saveAuth,
                setIsLoading,
                setProfiles,
                setSelectedProfile,
                logout,
                selectProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}