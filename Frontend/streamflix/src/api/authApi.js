const BASE_URL = 'http://localhost:8080/api/auth/';
const PROFILE_URL = "http://localhost:8080/api/profile/"

const authApi = {
    getCSRF: async () => {
        const response = await fetch(`${BASE_URL}csrf`, {
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error('Can not receive CSRF');
        }

        return await response.json();
    },

    createAccount: async (email, password, password_check) => {
        const csrf = await authApi.getCSRF();

        const response = await fetch(`${BASE_URL}create-account`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                [csrf.headerName]: csrf.token,
            },
            body: JSON.stringify({
                email,
                password,
                password_check,
            }),
        });

        if (!response.ok) {
            throw new Error(`Can not create account: ${response.status}`);
        }

        return await response.text();
    },

    activateAccount: async (token, id) =>{
        const csrf = await authApi.getCSRF();

        const response = await fetch(`${BASE_URL}activate`,{
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                [csrf.headerName]: csrf.token,
            },
            body: JSON.stringify({
                token,
                id,
            }),
        })

        if (!response.ok) {
            throw new Error(`Can not activate account: ${response.status}`);
        }
    },

    login: async (email, password) => {
        const csrf = await authApi.getCSRF();

        const response = await fetch(`${BASE_URL}login`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                [csrf.headerName]: csrf.token,
            },
            body: JSON.stringify({
                email,
                password,
            }),
        });

        if (!response.ok) {
            throw new Error(`Can not sign in: ${response.status}`);
        }

        return await response.json();
    },

    createProfile: async (profileName, age, image) => {
        const csrf = await authApi.getCSRF();

        const formData = new FormData();

        formData.append(
            'profile',
            new Blob(
                [JSON.stringify({ profileName, age })],
                { type: 'application/json' }
            )
        );

        formData.append('image', image);

        const response = await fetch(`${BASE_URL}create-profile`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                [csrf.headerName]: csrf.token,
            },
            body: formData,
        });

        if (!response.ok) {
            throw new Error(
                `Can not create profile: ${response.status}`
            );
        }

        return response.json();
    },

    logout: async ()=>{
        const csrf = await authApi.getCSRF();

        const response = await fetch(`${BASE_URL}logout`,{
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                [csrf.headerName]: csrf.token,
            }
        })

        if (!response.ok){
            throw new Error(`can not logout: ${response.status}`)
        }
    },

    refreshAccessToken: async ()=>{
        const csrf = await authApi.getCSRF();

        const response = await fetch(`${BASE_URL}refresh`,{
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                [csrf.headerName]: csrf.token,
            }
        })

        if (!response.ok){
            throw new Error(`can not refresh: ${response.status}`)
        }

        return response.json();
    },

    me: async () => {
        return await fetch(`${BASE_URL}me`,{
            credentials:'include',
        });
    },

    getMyProfiles: async () => {
        const response = await fetch(`${BASE_URL}my-profiles`, {
            method: 'GET',
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error(
                `Can not receive profiles: ${response.status}`
            );
        }

        return response.json();
    },

    getProfileImage: async (profileId) =>{
        const response = await fetch(`${PROFILE_URL}${profileId}/image`, {
            method: 'GET',
            credentials: 'include',
        })

        return response
    }

};

export default authApi;