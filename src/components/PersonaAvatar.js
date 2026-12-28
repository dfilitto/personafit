import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { COLORS } from '../theme/colors';

export function PersonaAvatar({
  source,
  size = 56,
  accentColor = COLORS.border,
  borderWidth = 2,
  dimmed = false,
}) {
  const radius = Math.round(size * 0.28);

  return (
    <View
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: radius,
          borderColor: accentColor,
          borderWidth,
        },
        dimmed && styles.dimmed,
      ]}
    >
      <Image
        source={source}
        style={styles.image}
        contentFit="cover"
        transition={180}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceElevated,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dimmed: {
    opacity: 0.65,
  },
});
