import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../theme/colors';
import { YouTubeExerciseCard } from './YouTubeExerciseCard';

const FRAME_INTERVAL_MS = 1150;
const STRIP_FRAME_COUNT = 3;
const FRAME_SIZE = 230;

export function ExerciseStepGuide({
  exercise,
  accentColor = COLORS.fitCoin,
  autoPlayDefault = true,
}) {
  const instructions = exercise?.instructions || [];
  const media = exercise?.media || {};

  const hasStepImages = Array.isArray(media.stepImages) && media.stepImages.length > 0;
  const hasGuideStrip = Boolean(media.guideStripSource);
  const totalFrames = hasStepImages
    ? media.stepImages.length
    : hasGuideStrip
      ? STRIP_FRAME_COUNT
      : 1;

  const [frameIndex, setFrameIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(
    autoPlayDefault && totalFrames > 1
  );

  useEffect(() => {
    if (!isAnimating || totalFrames <= 1) {
      return undefined;
    }

    const interval = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % totalFrames);
    }, FRAME_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isAnimating, totalFrames]);

  if (!exercise || instructions.length === 0) {
    return null;
  }

  const safeFrame = frameIndex % Math.max(1, totalFrames);

  function handleToggleAnimation() {
    if (totalFrames <= 1) {
      return;
    }
    if (!isAnimating) {
      setFrameIndex((prev) => (prev + 1) % totalFrames);
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons
            name="motion-play-outline"
            size={16}
            color={accentColor}
          />
          <Text style={styles.heading}>Guia Técnico</Text>
        </View>

        {totalFrames > 1 ? (
          <Pressable
            onPress={handleToggleAnimation}
            style={[
              styles.playPill,
              isAnimating && {
                borderColor: accentColor,
                backgroundColor: COLORS.surfaceElevated,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={isAnimating ? 'pause' : 'play'}
              size={13}
              color={isAnimating ? accentColor : COLORS.textPrimary}
            />
            <Text
              style={[
                styles.playPillText,
                isAnimating && { color: accentColor },
              ]}
            >
              {isAnimating ? 'Pausar' : 'Animar'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* 1. Single focused animated exercise visual */}
      {hasGuideStrip || hasStepImages || media.imageSource ? (
        <View style={[styles.stageCard, { borderColor: accentColor }]}>
          <Pressable
            onPress={handleToggleAnimation}
            style={styles.viewport}
            accessibilityLabel="Animação do exercício"
          >
            {hasStepImages ? (
              <Image
                testID="animated-step-image"
                source={media.stepImages[safeFrame]}
                style={styles.singleImage}
                contentFit="cover"
                transition={140}
              />
            ) : hasGuideStrip ? (
              <View
                style={[
                  styles.stripSlider,
                  {
                    width: FRAME_SIZE * STRIP_FRAME_COUNT,
                    height: FRAME_SIZE,
                    transform: [{ translateX: -safeFrame * FRAME_SIZE }],
                  },
                ]}
              >
                <Image
                  testID="guide-strip-image"
                  source={media.guideStripSource}
                  style={{
                    width: FRAME_SIZE * STRIP_FRAME_COUNT,
                    height: FRAME_SIZE,
                  }}
                  contentFit="fill"
                />
              </View>
            ) : (
              <Image
                testID="guide-fallback-image"
                source={media.imageSource}
                style={styles.singleImage}
                contentFit="cover"
                transition={180}
              />
            )}
          </Pressable>

          {totalFrames > 1 ? (
            <View style={styles.dotsRow}>
              {Array.from({ length: totalFrames }).map((_, idx) => {
                const active = idx === safeFrame;
                return (
                  <Pressable
                    key={idx}
                    onPress={() => {
                      setIsAnimating(false);
                      setFrameIndex(idx);
                    }}
                    hitSlop={6}
                    style={[
                      styles.dot,
                      active && {
                        width: 18,
                        backgroundColor: accentColor,
                      },
                    ]}
                  />
                );
              })}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* 2. YouTube demonstration video */}
      {media.youtube ? (
        <YouTubeExerciseCard
          youtube={media.youtube}
          exerciseName={exercise.name}
          accentColor={accentColor}
        />
      ) : null}

      {/* 3. Scalable numbered execution instructions (works for any number of steps) */}
      <View style={styles.instructionsSection}>
        <Text style={styles.instructionsHeading}>Como executar</Text>
        <View style={styles.stepsList}>
          {instructions.map((text, index) => (
            <View key={index} style={styles.stepRow}>
              <View
                style={[
                  styles.stepNumberBadge,
                  { borderColor: accentColor },
                ]}
              >
                <Text style={[styles.stepNumberText, { color: accentColor }]}>
                  {index + 1}
                </Text>
              </View>
              <Text style={styles.stepText}>{text}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heading: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  playPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  playPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  stageCard: {
    backgroundColor: '#0E1320',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 8,
  },
  viewport: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0E1320',
  },
  stripSlider: {
    flexDirection: 'row',
  },
  singleImage: {
    width: '100%',
    height: '100%',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: COLORS.border,
  },
  instructionsSection: {
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  instructionsHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stepsList: {
    gap: 8,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 1.5,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 11,
    fontWeight: '800',
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
});
