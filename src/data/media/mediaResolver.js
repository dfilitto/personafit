import { MUSCLE_GROUPS } from '../catalog/exercises';

/**
 * Local asset registry for bundled exercise images and looping mini-videos.
 * Keys match `exercise.mediaImageKey` and `exercise.mediaVideoKey`.
 *
 * When real local assets (Fase 4) or remote CDN URLs (Fase 7) are added,
 * only this resolver needs to be updated — screens stay untouched.
 */
const LOCAL_IMAGE_ASSETS = {};
const LOCAL_VIDEO_ASSETS = {};

const MUSCLE_GROUP_ICON_MAP = {
  [MUSCLE_GROUPS.MOBILITY_CARDIO]: 'run-fast',
  [MUSCLE_GROUPS.LEGS_GLUTES]: 'human-handsdown',
  [MUSCLE_GROUPS.CHEST_ARMS]: 'arm-flex',
  [MUSCLE_GROUPS.CORE]: 'shield-star-outline',
  [MUSCLE_GROUPS.BACK_POSTURE]: 'human-greeting-variant',
  [MUSCLE_GROUPS.SHOULDERS_ARMS]: 'dumbbell',
};

export function resolveExerciseMedia(exercise) {
  if (!exercise) {
    return {
      imageSource: null,
      videoSource: null,
      hasLocalImage: false,
      hasLocalVideo: false,
      placeholderIcon: 'dumbbell',
    };
  }

  const imageKey = exercise.mediaImageKey ?? exercise.media_image_key ?? null;
  const videoKey = exercise.mediaVideoKey ?? exercise.media_video_key ?? null;
  const muscleGroup = exercise.muscleGroup ?? exercise.muscle_group ?? null;

  const imageSource = imageKey ? LOCAL_IMAGE_ASSETS[imageKey] ?? null : null;
  const videoSource = videoKey ? LOCAL_VIDEO_ASSETS[videoKey] ?? null : null;

  return {
    imageKey,
    videoKey,
    imageSource,
    videoSource,
    hasLocalImage: Boolean(imageSource),
    hasLocalVideo: Boolean(videoSource),
    placeholderIcon: MUSCLE_GROUP_ICON_MAP[muscleGroup] || 'dumbbell',
  };
}
