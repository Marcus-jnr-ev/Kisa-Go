export const ROOM_SESSION_KEYS = {
  tournamentId: 'kisa-go:tournamentId',
  playerId: 'kisa-go:playerId',
} as const;

const LEGACY_ROOM_SESSION_KEYS = {
  tournamentId: 'studyrush:tournamentId',
  playerId: 'studyrush:playerId',
} as const;

type RoomSessionKey = keyof typeof ROOM_SESSION_KEYS;

function readSessionValue(key: RoomSessionKey): string | null {
  const currentValue = window.localStorage.getItem(ROOM_SESSION_KEYS[key]);
  const legacyKey = LEGACY_ROOM_SESSION_KEYS[key];

  if (currentValue !== null) {
    window.localStorage.removeItem(legacyKey);
    return currentValue;
  }

  const legacyValue = window.localStorage.getItem(legacyKey);
  if (legacyValue !== null) {
    window.localStorage.setItem(ROOM_SESSION_KEYS[key], legacyValue);
    window.localStorage.removeItem(legacyKey);
  }

  return legacyValue;
}

function persistSessionValue(key: RoomSessionKey, value: string | null) {
  const currentKey = ROOM_SESSION_KEYS[key];

  if (value) {
    window.localStorage.setItem(currentKey, value);
  } else {
    window.localStorage.removeItem(currentKey);
  }

  window.localStorage.removeItem(LEGACY_ROOM_SESSION_KEYS[key]);
}

export function persistRoomSession(tournamentId: string | null, playerId: string | null) {
  if (typeof window === 'undefined') return;

  persistSessionValue('tournamentId', tournamentId);
  persistSessionValue('playerId', playerId);
}

export function readRoomSession() {
  if (typeof window === 'undefined') {
    return { tournamentId: null as string | null, playerId: null as string | null };
  }

  return {
    tournamentId: readSessionValue('tournamentId'),
    playerId: readSessionValue('playerId'),
  };
}
