export const DEFAULT_AVATAR_ID = 'atleta_corredor';

export const PRESET_AVATARS = [
  {
    id: 'atleta_corredor',
    label: 'Corredor',
    accentColor: '#06B6D4',
    source: require('../../../assets/avatars/atleta-corredor.jpg'),
  },
  {
    id: 'atleta_energia',
    label: 'Energia',
    accentColor: '#EC4899',
    source: require('../../../assets/avatars/atleta-energia.jpg'),
  },
  {
    id: 'atleta_forca',
    label: 'Força',
    accentColor: '#F59E0B',
    source: require('../../../assets/avatars/atleta-forca.jpg'),
  },
  {
    id: 'atleta_zen',
    label: 'Zen',
    accentColor: '#A855F7',
    source: require('../../../assets/avatars/atleta-zen.jpg'),
  },
  {
    id: 'atleta_foco',
    label: 'Foco',
    accentColor: '#3B82F6',
    source: require('../../../assets/avatars/atleta-foco.jpg'),
  },
  {
    id: 'atleta_alegria',
    label: 'Vitalidade',
    accentColor: '#22C55E',
    source: require('../../../assets/avatars/atleta-alegria.jpg'),
  },
];

export function getPresetAvatarById(avatarId) {
  return (
    PRESET_AVATARS.find((avatar) => avatar.id === avatarId) || PRESET_AVATARS[0]
  );
}

export function resolveUserAvatarSource({
  avatarType = 'preset',
  avatarValue = DEFAULT_AVATAR_ID,
} = {}) {
  if (avatarType === 'custom' && avatarValue) {
    return { uri: avatarValue };
  }
  return getPresetAvatarById(avatarValue).source;
}
