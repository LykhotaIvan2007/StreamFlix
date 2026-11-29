import authApi from './authApi.js';

export async function fetchWithAuth(url, options, accessToken, onRefresh) {
    const sendRequest = (token) => {
        const headers = new Headers(options.headers);
        headers.set('Authorization', `Bearer ${token}`);

        return fetch(url, {
            ...options,
            headers,
        });
    };

    let response = await sendRequest(accessToken);

    if (response.status === 401) {
        const data = await authApi.refreshAccessToken();

        onRefresh(data.accessToken);

        // Повторяем запрос один раз с новым токеном.
        response = await sendRequest(data.accessToken);
    }

    return response;
}