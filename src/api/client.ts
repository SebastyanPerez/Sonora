const API_URL = 'http://localhost:5000/api';

export const musicApi = {
    search: async (query: string) => {
        const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
        return response.json();
    },

    getPlaylists: async (token?: string) => {
        const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
        const response = await fetch(`${API_URL}/playlists`, { headers });
        return response.json();
    },

    createPlaylist: async (name: string, description: string, userId: string, token?: string) => {
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(`${API_URL}/playlists`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ name, description, user_id: userId }),
        });
        return response.json();
    },

    // New endpoints
    getPreferences: async (token: string) => {
        const response = await fetch(`${API_URL}/user/preferences`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.status === 404) return null;
        return response.json();
    },

    updatePreferences: async (token: string, data: any) => {
        const response = await fetch(`${API_URL}/user/preferences`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return response.json();
    },

    getLikedTracks: async (token: string) => {
        const response = await fetch(`${API_URL}/tracks/like`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    likeTrack: async (token: string, track: any) => {
        const response = await fetch(`${API_URL}/tracks/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                spotify_id: track.id,
                name: track.name,
                artists: track.artists,
                album: track.album,
                preview_url: track.preview_url,
                // Add played_at if mostly for history? No, played_at is auto-set by DB default for likes?
                // Actually liked_songs usually has created_at. "Escuchados recientemente" logic might rely on played_at 
                // if we update it on play. For pure "Like", DB default is fine.
            })
        });
        return response.json();
    },

    unlikeTrack: async (token: string, trackId: string) => {
        const response = await fetch(`${API_URL}/tracks/like?id=${trackId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    getRecommendations: async (genres: string[]) => {
        const response = await fetch(`${API_URL}/recommendations?genres=${encodeURIComponent(genres.join(','))}`);
        return response.json();
    }
};
