import { create } from 'zustand';
import { Track } from './playerStore';

const AUDIO_EXTENSIONS = /\.(mp3|wav|ogg|flac|m4a|aac|opus|webm)$/i;

export function isSupportedAudioFile(file: File): boolean {
  return file.type.startsWith('audio/') || AUDIO_EXTENSIONS.test(file.name);
}

function parseFilenameMetadata(filename: string): { artist: string; title: string } {
  const withoutExt = filename.replace(/\.[^/.]+$/, '').trim();
  const clean = withoutExt.replace(/^\d+\s*[-._]\s*/, '').trim();

  const separatorIdx = clean.indexOf(' - ');
  if (separatorIdx > 0 && separatorIdx < clean.length - 3) {
    return {
      artist: clean.slice(0, separatorIdx).trim() || 'Archivo local',
      title: clean.slice(separatorIdx + 3).trim() || clean,
    };
  }

  return {
    artist: 'Archivo local',
    title: clean || 'Pista local',
  };
}

function probeAudioDurationMs(objectUrl: string): Promise<number | undefined> {
  return new Promise((resolve) => {
    const audio = new Audio();
    let settled = false;

    const finish = (ms?: number) => {
      if (settled) return;
      settled = true;
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.src = '';
      resolve(ms);
    };

    const timeout = window.setTimeout(() => finish(undefined), 3500);

    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      window.clearTimeout(timeout);
      const dur = Number.isFinite(audio.duration) && audio.duration > 0
        ? Math.round(audio.duration * 1000)
        : undefined;
      finish(dur);
    };
    audio.onerror = () => {
      window.clearTimeout(timeout);
      finish(undefined);
    };
    audio.src = objectUrl;
  });
}

interface LocalTracksState {
  localTracks: Track[];
  addLocalFiles: (files: FileList | File[]) => Promise<Track[]>;
  removeLocalTrack: (id: string) => void;
  clearLocalTracks: () => void;
}

export const useLocalTracksStore = create<LocalTracksState>((set, get) => ({
  localTracks: [],

  addLocalFiles: async (input) => {
    const validFiles = Array.from(input).filter(isSupportedAudioFile);
    if (validFiles.length === 0) return [];

    const created: Track[] = await Promise.all(
      validFiles.map(async (file) => {
        const objectUrl = URL.createObjectURL(file);
        const { artist, title } = parseFilenameMetadata(file.name);
        const durationMs = await probeAudioDurationMs(objectUrl);
        const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

        return {
          id,
          spotify_id: id,
          isLocal: true,
          name: title,
          artist,
          artists: [{ name: artist }],
          album: {
            name: 'Música local',
            images: [],
          },
          image_url: '',
          duration_ms: durationMs,
          preview_url: objectUrl,
        };
      })
    );

    set((state) => ({
      localTracks: [...created, ...state.localTracks],
    }));

    return created;
  },

  removeLocalTrack: (id) => {
    const target = get().localTracks.find((t) => t.id === id);
    if (target?.preview_url?.startsWith('blob:')) {
      URL.revokeObjectURL(target.preview_url);
    }
    set((state) => ({
      localTracks: state.localTracks.filter((t) => t.id !== id),
    }));
  },

  clearLocalTracks: () => {
    get().localTracks.forEach((track) => {
      if (track.preview_url?.startsWith('blob:')) {
        URL.revokeObjectURL(track.preview_url);
      }
    });
    set({ localTracks: [] });
  },
}));
