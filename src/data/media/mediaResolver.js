import { MUSCLE_GROUPS } from '../catalog/exercises';
import { buildYouTubeMedia, DEFAULT_EXERCISE_YOUTUBE_URL } from './youtube';

/**
 * Local asset registry for bundled exercise images, looping mini-videos,
 * animated guide frames, and YouTube instructional videos.
 *
 * Para vincular um vídeo próprio de um exercício no YouTube, basta adicionar
 * a chave `exercise.id` em `YOUTUBE_EXERCISE_VIDEOS`:
 *   agachamento_livre: 'https://youtu.be/SEU_VIDEO_AQUI',
 */
const LOCAL_IMAGE_ASSETS = {};
const LOCAL_VIDEO_ASSETS = {};

const YOUTUBE_EXERCISE_VIDEOS = {
  // Exemplo de como vincular vídeos específicos por exercício:
  // agachamento_livre: 'https://youtu.be/SEU_ID_AQUI',
};

const LOCAL_GUIDE_STRIP_ASSETS = {
  mobilidade_ombros: require('../../../assets/exercises/guides/mobilidade-ombros.png'),
  rotacao_quadril: require('../../../assets/exercises/guides/rotacao-quadril.png'),
  caminhada_ativa: require('../../../assets/exercises/guides/caminhada-ativa.png'),
  polichinelo: require('../../../assets/exercises/guides/polichinelo.png'),
  corrida_estacionaria: require('../../../assets/exercises/guides/corrida-estacionaria.png'),
  corrida_ritmo: require('../../../assets/exercises/guides/corrida-ritmo.png'),
  agachamento_livre: require('../../../assets/exercises/guides/agachamento-livre.png'),
  afundo_alternado: require('../../../assets/exercises/guides/afundo-alternado.png'),
  ponte_gluteos: require('../../../assets/exercises/guides/ponte-gluteos.png'),
  elevacao_panturrilha: require('../../../assets/exercises/guides/elevacao-panturrilha.png'),
  flexao_inclinada: require('../../../assets/exercises/guides/flexao-inclinada.png'),
  flexao_braco: require('../../../assets/exercises/guides/flexao-braco.png'),
  triceps_banco: require('../../../assets/exercises/guides/triceps-banco.png'),
  abdominal_supra: require('../../../assets/exercises/guides/abdominal-supra.png'),
  prancha_isometrica: require('../../../assets/exercises/guides/prancha-isometrica.png'),
  escalador: require('../../../assets/exercises/guides/escalador.png'),
  superman_lombar: require('../../../assets/exercises/guides/superman-lombar.png'),
  alongamento_posterior: require('../../../assets/exercises/guides/alongamento-posterior.png'),
  supino_reto: require('../../../assets/exercises/guides/supino-reto.png'),
  desenvolvimento_ombros: require('../../../assets/exercises/guides/desenvolvimento-ombros.png'),
  puxada_frontal: require('../../../assets/exercises/guides/puxada-frontal.png'),
  remada_curvada: require('../../../assets/exercises/guides/remada-curvada.png'),
  rosca_direta: require('../../../assets/exercises/guides/rosca-direta.png'),
  agachamento_goblet: require('../../../assets/exercises/guides/agachamento-goblet.png'),
  leg_press: require('../../../assets/exercises/guides/leg-press.png'),
  stiff_halteres: require('../../../assets/exercises/guides/stiff-halteres.png'),
};

const LOCAL_STEP_IMAGES_ASSETS = {};

const MUSCLE_GROUP_IMAGE_ASSETS = {
  [MUSCLE_GROUPS.MOBILITY_CARDIO]: require('../../../assets/exercises/cardio-mobilidade.jpg'),
  [MUSCLE_GROUPS.LEGS_GLUTES]: require('../../../assets/exercises/pernas-gluteos.jpg'),
  [MUSCLE_GROUPS.CHEST_ARMS]: require('../../../assets/exercises/peito-bracos.jpg'),
  [MUSCLE_GROUPS.CORE]: require('../../../assets/exercises/core-abdomen.jpg'),
  [MUSCLE_GROUPS.BACK_POSTURE]: require('../../../assets/exercises/costas-postura.jpg'),
  [MUSCLE_GROUPS.SHOULDERS_ARMS]: require('../../../assets/exercises/ombros-bracos.jpg'),
};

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
      imageKey: null,
      videoKey: null,
      imageSource: null,
      videoSource: null,
      youtube: null,
      guideStripSource: null,
      stepImages: [],
      hasLocalImage: false,
      hasLocalVideo: false,
      hasYouTubeVideo: false,
      hasStepVisuals: false,
      mediaKind: 'none',
      placeholderIcon: 'dumbbell',
    };
  }

  const exerciseId = exercise.id ?? null;
  const imageKey = exercise.mediaImageKey ?? exercise.media_image_key ?? null;
  const videoKey = exercise.mediaVideoKey ?? exercise.media_video_key ?? null;
  const muscleGroup = exercise.muscleGroup ?? exercise.muscle_group ?? null;

  const exactImage = imageKey ? LOCAL_IMAGE_ASSETS[imageKey] ?? null : null;
  const groupImage = muscleGroup
    ? MUSCLE_GROUP_IMAGE_ASSETS[muscleGroup] ?? null
    : null;
  const imageSource = exactImage ?? groupImage ?? null;
  const videoSource = videoKey ? LOCAL_VIDEO_ASSETS[videoKey] ?? null : null;

  const customYouTubeUrl = exerciseId
    ? YOUTUBE_EXERCISE_VIDEOS[exerciseId] ?? null
    : null;
  const youtube = buildYouTubeMedia(
    customYouTubeUrl || DEFAULT_EXERCISE_YOUTUBE_URL,
    { isExampleVideo: !customYouTubeUrl }
  );

  const guideStripSource = exerciseId
    ? LOCAL_GUIDE_STRIP_ASSETS[exerciseId] ?? null
    : null;
  const stepImages = exerciseId
    ? LOCAL_STEP_IMAGES_ASSETS[exerciseId] ?? []
    : [];

  return {
    imageKey,
    videoKey,
    imageSource,
    videoSource,
    youtube,
    guideStripSource,
    stepImages,
    hasLocalImage: Boolean(imageSource),
    hasLocalVideo: Boolean(videoSource),
    hasYouTubeVideo: Boolean(youtube),
    hasStepVisuals: Boolean(guideStripSource) || stepImages.length > 0,
    mediaKind: videoSource
      ? 'video'
      : exactImage
        ? 'exercise'
        : groupImage
          ? 'category'
          : 'placeholder',
    placeholderIcon: MUSCLE_GROUP_ICON_MAP[muscleGroup] || 'dumbbell',
  };
}
