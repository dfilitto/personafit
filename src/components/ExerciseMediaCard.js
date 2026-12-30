import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEvent } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../theme/colors';

function ExerciseVideoSurface({ source, accentColor }) {
  const player = useVideoPlayer(source, (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.muted = true;
    videoPlayer.play();
  });

  const { isPlaying } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });

  function handleTogglePlayback() {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  }

  return (
    <View style={styles.videoWrapper}>
      <VideoView
        testID="expo-video-view"
        player={player}
        style={styles.stageImage}
        contentFit="cover"
        nativeControls={false}
      />
      <Pressable
        onPress={handleTogglePlayback}
        style={styles.videoControlPill}
        accessibilityLabel={isPlaying ? 'Pausar demonstração' : 'Reproduzir demonstração'}
      >
        <MaterialCommunityIcons
          name={isPlaying ? 'pause' : 'play'}
          size={14}
          color={accentColor}
        />
        <Text style={styles.videoControlText}>
          {isPlaying ? 'Vídeo em loop' : 'Pausado'}
        </Text>
      </Pressable>
    </View>
  );
}

export function ExerciseMediaCard({
  exercise,
  accentColor = COLORS.fitCoin,
  compact = false,
  timerActive = false,
}) {
  if (!exercise) {
    return null;
  }

  const media = exercise.media || {};

  if (compact) {
    return (
      <View style={[styles.thumbFrame, { borderColor: accentColor }]}>
        {media.imageSource ? (
          <Image
            source={media.imageSource}
            style={styles.thumbImage}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <MaterialCommunityIcons
            name={media.placeholderIcon || 'dumbbell'}
            size={22}
            color={accentColor}
          />
        )}
        {media.videoSource ? (
          <View style={styles.thumbVideoBadge}>
            <MaterialCommunityIcons
              name="play"
              size={10}
              color={COLORS.background}
            />
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.stageFrame,
        { borderColor: timerActive ? COLORS.fitCoin : accentColor },
      ]}
    >
      {media.videoSource ? (
        <ExerciseVideoSurface
          source={media.videoSource}
          accentColor={accentColor}
        />
      ) : media.imageSource ? (
        <Image
          source={media.imageSource}
          style={styles.stageImage}
          contentFit="cover"
          transition={220}
        />
      ) : (
        <View style={styles.fallbackStage}>
          <View style={[styles.iconRing, { borderColor: accentColor }]}>
            <MaterialCommunityIcons
              name={media.placeholderIcon || 'dumbbell'}
              size={52}
              color={accentColor}
            />
          </View>
        </View>
      )}

      <View style={styles.overlayFooter}>
        <View style={styles.badge}>
          <MaterialCommunityIcons
            name={media.placeholderIcon || 'dumbbell'}
            size={13}
            color={accentColor}
          />
          <Text style={styles.badgeText}>{exercise.muscleGroup}</Text>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{exercise.equipment}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  thumbFrame: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: COLORS.surfaceElevated,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbVideoBadge: {
    position: 'absolute',
    right: 3,
    bottom: 3,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: COLORS.fitCoin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageFrame: {
    height: 205,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    position: 'relative',
  },
  videoWrapper: {
    flex: 1,
    position: 'relative',
  },
  videoControlPill: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 19, 30, 0.84)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  videoControlText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  stageImage: {
    width: '100%',
    height: '100%',
  },
  fallbackStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconRing: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 2,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayFooter: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 19, 30, 0.84)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
