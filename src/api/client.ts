const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseJsonSafe(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new ApiError('No pudimos conectar con el servicio de música. Intenta de nuevo en unos segundos.', 0);
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      (data && (data.error || data.message)) ||
      `No se pudo completar la operación (${response.status})`;
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export interface ApiUser {
  id: string;
  email: string;
  created_at?: string | null;
  user_metadata: {
    full_name?: string;
    name?: string;
    bio?: string;
    avatar_url?: string;
    banner_url?: string;
  };
}

export interface ApiPreferences {
  user_id?: string;
  favorite_genres: string[];
  onboarding_completed: boolean;
}

export interface ApiUserStats {
  liked_tracks: number;
  playlists: number;
}

export interface AuthResponse {
  access_token: string;
  user: ApiUser;
  preferences: ApiPreferences;
  stats: ApiUserStats;
}

export interface UserPlaylist {
  id: string;
  user_id: string;
  name: string;
  description: string;
  image_url?: string;
  is_public: boolean;
  track_count: number;
  created_at?: string | null;
  tracks?: any[];
}

export interface LyricLine {
  time_ms: number;
  text: string;
}

export interface TrackLyricsResponse {
  found: boolean;
  instrumental: boolean;
  track_name: string;
  artist_name: string;
  album_name: string;
  synced: boolean;
  lines: LyricLine[];
  plain_lyrics: string;
  source: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    requestJson<AuthResponse>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, fullName?: string) =>
    requestJson<AuthResponse>('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name: fullName }),
    }),

  me: (token: string) =>
    requestJson<AuthResponse>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateProfile: (
    token: string,
    payload: { full_name?: string; bio?: string; avatar_url?: string; banner_url?: string }
  ) =>
    requestJson<{ user: ApiUser }>('/auth/profile', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }),

  uploadMedia: (token: string, field: 'avatar' | 'banner', file: File) => {
    const formData = new FormData();
    formData.append('field', field);
    formData.append('file', file);
    return requestJson<{ user: ApiUser; url: string; field: 'avatar' | 'banner' }>('/auth/media', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
  },
};

export const musicApi = {
  search: async (query: string, signal?: AbortSignal) => {
    return requestJson<{ tracks?: { items?: any[] } }>(
      `/search?q=${encodeURIComponent(query)}`,
      { signal }
    );
  },

  getPlaylists: async (token?: string): Promise<UserPlaylist[]> => {
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    const data = await requestJson<any>('/playlists', { headers });
    return Array.isArray(data) ? data : [];
  },

  getPlaylistDetail: async (playlistId: string, token: string): Promise<UserPlaylist> => {
    return requestJson<UserPlaylist>(`/playlists/${encodeURIComponent(playlistId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  createPlaylist: async (
    name: string,
    description: string,
    _userId?: string,
    token?: string
  ): Promise<UserPlaylist> => {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    return requestJson<UserPlaylist>('/playlists', {
      method: 'POST',
      headers,
      body: JSON.stringify({ name, description }),
    });
  },

  addTrackToPlaylist: async (playlistId: string, track: any, token: string) => {
    return requestJson<any>(`/playlists/${encodeURIComponent(playlistId)}/tracks`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        spotify_id: track.id || track.spotify_id,
        name: track.name,
        artists: track.artists,
        album: track.album,
        image_url: track.album?.images?.[0]?.url || track.image_url,
        preview_url: track.preview_url,
        duration_ms: track.duration_ms,
      }),
    });
  },

  deletePlaylist: async (playlistId: string, token: string, keepalive = false) => {
    return requestJson<{ deleted: string }>(`/playlists/${encodeURIComponent(playlistId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
      keepalive,
    });
  },

  updatePlaylist: async (
    playlistId: string,
    payload: { name?: string; description?: string },
    token: string
  ): Promise<UserPlaylist> => {
    return requestJson<UserPlaylist>(`/playlists/${encodeURIComponent(playlistId)}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  },

  removeTrackFromPlaylist: async (
    playlistId: string,
    trackId: string,
    token: string,
    rowId?: number,
    keepalive = false
  ) => {
    const query = rowId !== undefined ? `?row_id=${encodeURIComponent(String(rowId))}` : '';
    return requestJson<{ deleted: string; row_id?: number }>(
      `/playlists/${encodeURIComponent(playlistId)}/tracks/${encodeURIComponent(trackId)}${query}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        keepalive,
      }
    );
  },

  reorderPlaylistTracks: async (
    playlistId: string,
    rowIds: number[],
    token: string
  ): Promise<UserPlaylist> => {
    return requestJson<UserPlaylist>(
      `/playlists/${encodeURIComponent(playlistId)}/reorder`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ row_ids: rowIds }),
      }
    );
  },

  getPreferences: async (token: string): Promise<ApiPreferences | null> => {
    try {
      return await requestJson<ApiPreferences>('/user/preferences', {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      return null;
    }
  },

  updatePreferences: async (token: string, data: Partial<ApiPreferences>) => {
    return requestJson<ApiPreferences>('/user/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  },

  getLikedTracks: async (token: string): Promise<any[]> => {
    const data = await requestJson<any>('/tracks/like', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return Array.isArray(data) ? data : [];
  },

  likeTrack: async (token: string, track: any) => {
    return requestJson<any>('/tracks/like', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        spotify_id: track.id || track.spotify_id,
        name: track.name,
        artists: track.artists,
        album: track.album,
        image_url: track.album?.images?.[0]?.url || track.image_url,
        preview_url: track.preview_url,
        duration_ms: track.duration_ms,
      }),
    });
  },

  unlikeTrack: async (token: string, trackId: string) => {
    return requestJson<{ deleted: string }>(`/tracks/like?id=${encodeURIComponent(trackId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getRecommendations: async (genres: string[]): Promise<{ tracks: any[] }> => {
    const query = genres.length > 0 ? `?genres=${encodeURIComponent(genres.join(','))}` : '';
    const data = await requestJson<{ tracks?: any[] }>(`/recommendations${query}`);
    return { tracks: Array.isArray(data?.tracks) ? data.tracks : [] };
  },

  getLyrics: async (
    track: string,
    artist: string,
    album?: string,
    durationSec?: number
  ): Promise<TrackLyricsResponse> => {
    const params = new URLSearchParams({ track, artist });
    if (album) params.set('album', album);
    if (durationSec && Number.isFinite(durationSec) && durationSec > 0) {
      params.set('duration', String(Math.round(durationSec)));
    }
    return requestJson<TrackLyricsResponse>(`/lyrics?${params.toString()}`);
  },

  refreshTrackPreview: async (
    trackId: string,
    fallbackQuery?: string
  ): Promise<{ id: string; preview_url: string; image_url?: string; duration_ms?: number }> => {
    const query = fallbackQuery ? `?q=${encodeURIComponent(fallbackQuery)}` : '';
    return requestJson<{ id: string; preview_url: string; image_url?: string; duration_ms?: number }>(
      `/tracks/${encodeURIComponent(trackId)}/preview${query}`
    );
  },
};
