import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PRESET_AVATARS } from '../data/catalog/avatars';
import { COLORS } from '../theme/colors';
import { PersonaAvatar } from './PersonaAvatar';

const MAX_INLINE_BASE64_LENGTH = 420000;

function extractPersistedImageValue(asset) {
  if (!asset) {
    return null;
  }
  if (asset.base64 && asset.base64.length <= MAX_INLINE_BASE64_LENGTH) {
    return `data:image/jpeg;base64,${asset.base64}`;
  }
  return asset.uri || null;
}

export function AvatarPickerModal({
  visible,
  avatarType,
  avatarValue,
  onSelectPreset,
  onSelectCustomImage,
  onClose,
}) {
  async function handlePickFromGallery() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à galeria de fotos para personalizar seu avatar.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.45,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const imageValue = extractPersistedImageValue(result.assets[0]);
    if (imageValue) {
      onSelectCustomImage(imageValue);
    }
  }

  async function handleTakePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à câmera para tirar uma foto para o seu perfil.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.45,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const imageValue = extractPersistedImageValue(result.assets[0]);
    if (imageValue) {
      onSelectCustomImage(imageValue);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Escolher Foto de Perfil</Text>
              <Text style={styles.subtitle}>
                Use uma foto sua ou escolha um avatar caricato
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons
                name="close"
                size={20}
                color={COLORS.textPrimary}
              />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            <View style={styles.photoActionsRow}>
              <Pressable onPress={handlePickFromGallery} style={styles.photoBtn}>
                <MaterialCommunityIcons
                  name="image-outline"
                  size={20}
                  color={COLORS.fitCoin}
                />
                <Text style={styles.photoBtnText}>Galeria</Text>
              </Pressable>

              <Pressable onPress={handleTakePhoto} style={styles.photoBtn}>
                <MaterialCommunityIcons
                  name="camera-outline"
                  size={20}
                  color={COLORS.xp}
                />
                <Text style={styles.photoBtnText}>Câmera</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionLabel}>AVATARES CARICATOS</Text>

            <View style={styles.avatarGrid}>
              {PRESET_AVATARS.map((preset) => {
                const isSelected =
                  avatarType === 'preset' && avatarValue === preset.id;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => onSelectPreset(preset.id)}
                    style={[
                      styles.avatarOption,
                      isSelected && {
                        borderColor: preset.accentColor,
                        backgroundColor: COLORS.surfaceElevated,
                      },
                    ]}
                  >
                    <PersonaAvatar
                      source={preset.source}
                      size={74}
                      accentColor={
                        isSelected ? preset.accentColor : COLORS.border
                      }
                      borderWidth={isSelected ? 2.5 : 1.5}
                    />
                    <Text
                      style={[
                        styles.avatarLabel,
                        isSelected && { color: preset.accentColor },
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 9, 16, 0.78)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    maxHeight: '82%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 16,
    paddingBottom: 12,
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photoBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  avatarOption: {
    width: '31%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  avatarLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
