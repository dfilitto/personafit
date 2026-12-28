import { WORKOUT_REWARD_TIERS } from '../../domain/gamification';

export const WORKOUT_TEMPLATES = [
  // =========================================================================
  // ZÉ PIQUENIQUE — Leve & Recomeço (10-15 min | +50 FitCoins | +100 XP)
  // =========================================================================
  {
    id: 'zp_despertar_parque',
    personaId: 'ze_piquenique',
    title: 'Despertar no Parque',
    description:
      'Mobilidade gostosa e ativações leves para sair do sofá sem sofrer.',
    difficulty: 'leve',
    estimatedMinutes: 12,
    rewardFitCoins: WORKOUT_REWARD_TIERS.leve.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.leve.xp,
    orderIndex: 1,
    exercises: [
      {
        id: 'zp_dp_1',
        exerciseId: 'mobilidade_ombros',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 20,
        personaTip:
          'Solta esses ombros como quem acabou de acordar de uma soneca na grama.',
      },
      {
        id: 'zp_dp_2',
        exerciseId: 'rotacao_quadril',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 20,
        personaTip:
          'Gira devagarinho... nada de pressa, o piquenique não vai fugir.',
      },
      {
        id: 'zp_dp_3',
        exerciseId: 'agachamento_livre',
        sets: 2,
        reps: 10,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Devagarzinho, como quem abaixa pra pegar a cesta de piquenique.',
      },
      {
        id: 'zp_dp_4',
        exerciseId: 'flexao_inclinada',
        sets: 2,
        reps: 8,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Na parede ou no banco tá ótimo! O importante é mexer o corpo.',
      },
      {
        id: 'zp_dp_5',
        exerciseId: 'alongamento_posterior',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 20,
        personaTip:
          'Respira fundo e aproveita. Você já fez mais do que quem ficou deitado!',
      },
    ],
  },
  {
    id: 'zp_caminhada_cesta',
    personaId: 'ze_piquenique',
    title: 'Caminhada da Cesta',
    description:
      'Cardio leve em casa combinado com fortalecimento suave de pernas.',
    difficulty: 'leve',
    estimatedMinutes: 15,
    rewardFitCoins: WORKOUT_REWARD_TIERS.leve.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.leve.xp,
    orderIndex: 2,
    exercises: [
      {
        id: 'zp_cc_1',
        exerciseId: 'caminhada_ativa',
        sets: 3,
        reps: null,
        durationSeconds: 45,
        restSeconds: 30,
        personaTip:
          'Passo firme até o parque! Imagina o cheirinho de sanduíche lá na frente.',
      },
      {
        id: 'zp_cc_2',
        exerciseId: 'agachamento_livre',
        sets: 2,
        reps: 12,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Sem pressa na descida. Urso esperto cuida dos joelhos!',
      },
      {
        id: 'zp_cc_3',
        exerciseId: 'ponte_gluteos',
        sets: 2,
        reps: 12,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Olha que beleza: exercício deitado! Até parece descanso, mas funciona.',
      },
      {
        id: 'zp_cc_4',
        exerciseId: 'elevacao_panturrilha',
        sets: 2,
        reps: 15,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Fica na pontinha do pé como quem espia por cima da cerca do parque.',
      },
      {
        id: 'zp_cc_5',
        exerciseId: 'alongamento_posterior',
        sets: 1,
        reps: null,
        durationSeconds: 40,
        restSeconds: 20,
        personaTip:
          'Missão quase cumprida! Agora é só relaxar a musculatura.',
      },
    ],
  },
  {
    id: 'zp_espreguicada_sombra',
    personaId: 'ze_piquenique',
    title: 'Espreguiçada na Sombra',
    description:
      'Treino curtinho de postura, coluna e core gentil para dias corridos.',
    difficulty: 'leve',
    estimatedMinutes: 10,
    rewardFitCoins: WORKOUT_REWARD_TIERS.leve.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.leve.xp,
    orderIndex: 3,
    exercises: [
      {
        id: 'zp_es_1',
        exerciseId: 'mobilidade_ombros',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 20,
        personaTip:
          'Tira a tensão do pescoço e deixa os ombros bem soltinhos.',
      },
      {
        id: 'zp_es_2',
        exerciseId: 'superman_lombar',
        sets: 2,
        reps: 10,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Sobe bem suave pra acordar as costas — sem virar foguete.',
      },
      {
        id: 'zp_es_3',
        exerciseId: 'ponte_gluteos',
        sets: 2,
        reps: 12,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Sobe devagar, segura um tiquinho e desce com calma.',
      },
      {
        id: 'zp_es_4',
        exerciseId: 'prancha_isometrica',
        sets: 2,
        reps: null,
        durationSeconds: 20,
        restSeconds: 45,
        personaTip:
          'Só 20 segundinhos! Passa mais rápido que uma cochilada.',
      },
      {
        id: 'zp_es_5',
        exerciseId: 'alongamento_posterior',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 15,
        personaTip:
          'Fechou com chave de ouro! Corpo alongado e mente tranquila.',
      },
    ],
  },

  // =========================================================================
  // ZÉ CHORÃO — Funcional Enxuto (15-20 min)
  // =========================================================================
  {
    id: 'zc_reclamacao_express',
    personaId: 'ze_chorao',
    title: 'Reclamação Express',
    description:
      'Circuito funcional completo e direto ao ponto — cansa, mas acaba logo.',
    difficulty: 'moderado',
    estimatedMinutes: 20,
    rewardFitCoins: WORKOUT_REWARD_TIERS.moderado.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.moderado.xp,
    orderIndex: 1,
    exercises: [
      {
        id: 'zc_re_1',
        exerciseId: 'polichinelo',
        sets: 3,
        reps: null,
        durationSeconds: 35,
        restSeconds: 30,
        personaTip:
          'Ó céus, já começou pulando... faz logo pra esquentar de uma vez.',
      },
      {
        id: 'zc_re_2',
        exerciseId: 'agachamento_livre',
        sets: 3,
        reps: 12,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Os joelhos já tão reclamando... mas desce com postura e faz direito.',
      },
      {
        id: 'zc_re_3',
        exerciseId: 'flexao_braco',
        sets: 3,
        reps: 10,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Se precisar apoia o joelho, mas não vale fingir que fez!',
      },
      {
        id: 'zc_re_4',
        exerciseId: 'afundo_alternado',
        sets: 3,
        reps: 10,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Cada passo parece uma eternidade... respira e mantém o equilíbrio.',
      },
      {
        id: 'zc_re_5',
        exerciseId: 'abdominal_supra',
        sets: 3,
        reps: 15,
        durationSeconds: null,
        restSeconds: 40,
        personaTip:
          'Ai, a barriga queimou... sinal de que tá funcionando, infelizmente.',
      },
      {
        id: 'zc_re_6',
        exerciseId: 'prancha_isometrica',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 40,
        personaTip:
          'Esses 30 segundos parecem 3 horas, mas segura firme até o apito!',
      },
    ],
  },
  {
    id: 'zc_core_sem_choro',
    personaId: 'ze_chorao',
    title: 'Core Sem Choro',
    description:
      'Bloco enxuto focado em abdômen, estabilidade e queima rápida.',
    difficulty: 'leve',
    estimatedMinutes: 15,
    rewardFitCoins: WORKOUT_REWARD_TIERS.leve.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.leve.xp,
    orderIndex: 2,
    exercises: [
      {
        id: 'zc_cc_1',
        exerciseId: 'corrida_estacionaria',
        sets: 2,
        reps: null,
        durationSeconds: 40,
        restSeconds: 30,
        personaTip:
          'Correr sem sair do lugar... igual minha sorte. Mas bora acelerar!',
      },
      {
        id: 'zc_cc_2',
        exerciseId: 'abdominal_supra',
        sets: 3,
        reps: 15,
        durationSeconds: null,
        restSeconds: 40,
        personaTip:
          'Não puxa o pescoço! Já basta a dor de existir, não inventa dor na nuca.',
      },
      {
        id: 'zc_cc_3',
        exerciseId: 'escalador',
        sets: 3,
        reps: null,
        durationSeconds: 30,
        restSeconds: 40,
        personaTip:
          'Quem inventou escalar montanha no chão da sala? Vai, sem parar!',
      },
      {
        id: 'zc_cc_4',
        exerciseId: 'prancha_isometrica',
        sets: 3,
        reps: null,
        durationSeconds: 30,
        restSeconds: 40,
        personaTip:
          'Trava o abdômen e sofre em silêncio — ou reclamando comigo.',
      },
      {
        id: 'zc_cc_5',
        exerciseId: 'superman_lombar',
        sets: 2,
        reps: 12,
        durationSeconds: null,
        restSeconds: 35,
        personaTip:
          'Fortalece a lombar agora pra não chorar amanhã de manhã.',
      },
    ],
  },
  {
    id: 'zc_pernas_reclamonas',
    personaId: 'ze_chorao',
    title: 'Pernas Reclamonas',
    description:
      'Sequência objetiva de membros inferiores sem precisar de academia.',
    difficulty: 'moderado',
    estimatedMinutes: 20,
    rewardFitCoins: WORKOUT_REWARD_TIERS.moderado.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.moderado.xp,
    orderIndex: 3,
    exercises: [
      {
        id: 'zc_pr_1',
        exerciseId: 'polichinelo',
        sets: 2,
        reps: null,
        durationSeconds: 40,
        restSeconds: 30,
        personaTip:
          'Só pra avisar as pernas que o descanso acabou.',
      },
      {
        id: 'zc_pr_2',
        exerciseId: 'agachamento_livre',
        sets: 4,
        reps: 15,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Amanhã a escada vai ser nossa inimiga... mas faz até o final!',
      },
      {
        id: 'zc_pr_3',
        exerciseId: 'afundo_alternado',
        sets: 3,
        reps: 12,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Ó vida, ó azar... metade com uma perna, metade com a outra.',
      },
      {
        id: 'zc_pr_4',
        exerciseId: 'ponte_gluteos',
        sets: 3,
        reps: 15,
        durationSeconds: null,
        restSeconds: 40,
        personaTip:
          'Pelo menos esse dá pra fazer deitado. Aproveita e capricha!',
      },
      {
        id: 'zc_pr_5',
        exerciseId: 'elevacao_panturrilha',
        sets: 3,
        reps: 20,
        durationSeconds: null,
        restSeconds: 35,
        personaTip:
          'Vai queimar a batata da perna, eu avisei. Termina a série!',
      },
    ],
  },

  // =========================================================================
  // CARECAMA — Calistenia & Corrida Progressiva (até o Desafio 100/100/100)
  // =========================================================================
  {
    id: 'cr_rotina_nivel_1',
    personaId: 'carecama',
    title: 'Rotina Normal — Nível 1 (30/30/30)',
    description:
      'Primeiro degrau da calistenia básica com cardio contínuo.',
    difficulty: 'moderado',
    estimatedMinutes: 25,
    rewardFitCoins: WORKOUT_REWARD_TIERS.moderado.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.moderado.xp,
    orderIndex: 1,
    exercises: [
      {
        id: 'cr_n1_1',
        exerciseId: 'mobilidade_ombros',
        sets: 2,
        reps: null,
        durationSeconds: 30,
        restSeconds: 15,
        personaTip:
          'Aquecimento rápido. Sem enrolação.',
      },
      {
        id: 'cr_n1_2',
        exerciseId: 'flexao_braco',
        sets: 3,
        reps: 10,
        durationSeconds: null,
        restSeconds: 40,
        personaTip:
          'Só 30 no total hoje. Bem tranquilo pra começar.',
      },
      {
        id: 'cr_n1_3',
        exerciseId: 'abdominal_supra',
        sets: 3,
        reps: 10,
        durationSeconds: null,
        restSeconds: 35,
        personaTip:
          'Mantém o ritmo constante. Nada de segredo.',
      },
      {
        id: 'cr_n1_4',
        exerciseId: 'agachamento_livre',
        sets: 3,
        reps: 10,
        durationSeconds: null,
        restSeconds: 35,
        personaTip:
          'Sobe e desce completo. É só um treino normal.',
      },
      {
        id: 'cr_n1_5',
        exerciseId: 'corrida_estacionaria',
        sets: 4,
        reps: null,
        durationSeconds: 60,
        restSeconds: 30,
        personaTip:
          'Corre no ritmo certo pra não perder a promoção do mercado.',
      },
    ],
  },
  {
    id: 'cr_rotina_nivel_2',
    personaId: 'carecama',
    title: 'Rotina Normal — Nível 2 (60/60/60)',
    description:
      'Volume intermediário de calistenia preparando para o desafio lendário.',
    difficulty: 'intenso',
    estimatedMinutes: 35,
    rewardFitCoins: WORKOUT_REWARD_TIERS.intenso.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.intenso.xp,
    orderIndex: 2,
    exercises: [
      {
        id: 'cr_n2_1',
        exerciseId: 'polichinelo',
        sets: 3,
        reps: null,
        durationSeconds: 45,
        restSeconds: 25,
        personaTip:
          'Esquenta o motor e vamos direto pro básico.',
      },
      {
        id: 'cr_n2_2',
        exerciseId: 'flexao_braco',
        sets: 4,
        reps: 15,
        durationSeconds: null,
        restSeconds: 35,
        personaTip:
          '60 flexões no total. Vai ficar fácil quando virar hábito.',
      },
      {
        id: 'cr_n2_3',
        exerciseId: 'abdominal_supra',
        sets: 4,
        reps: 15,
        durationSeconds: null,
        restSeconds: 30,
        personaTip:
          'Sem ar-condicionado ajuda a fortalecer a mente.',
      },
      {
        id: 'cr_n2_4',
        exerciseId: 'agachamento_livre',
        sets: 4,
        reps: 15,
        durationSeconds: null,
        restSeconds: 35,
        personaTip:
          'Faltam só alguns. Nem esquenta.',
      },
      {
        id: 'cr_n2_5',
        exerciseId: 'corrida_ritmo',
        sets: 1,
        reps: null,
        durationSeconds: 600,
        restSeconds: 60,
        personaTip:
          'Dez minutinhos de corrida leve pra fechar o expediente.',
      },
    ],
  },
  {
    id: 'cr_desafio_100',
    personaId: 'carecama',
    title: 'Desafio 100/100/100 (Sem Ar-Condicionado)',
    description:
      'A rotina clássica completa: 100 flexões, 100 abdominais, 100 agachamentos e corrida.',
    difficulty: 'intenso',
    estimatedMinutes: 45,
    rewardFitCoins: WORKOUT_REWARD_TIERS.intenso.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.intenso.xp,
    orderIndex: 3,
    exercises: [
      {
        id: 'cr_100_1',
        exerciseId: 'flexao_braco',
        sets: 4,
        reps: 25,
        durationSeconds: null,
        restSeconds: 30,
        personaTip:
          '100 flexões. Todo mundo acha impossível até fazer todo dia.',
      },
      {
        id: 'cr_100_2',
        exerciseId: 'abdominal_supra',
        sets: 4,
        reps: 25,
        durationSeconds: null,
        restSeconds: 30,
        personaTip:
          '100 abdominais. Só continua contando sem pensar demais.',
      },
      {
        id: 'cr_100_3',
        exerciseId: 'agachamento_livre',
        sets: 4,
        reps: 25,
        durationSeconds: null,
        restSeconds: 30,
        personaTip:
          '100 agachamentos. Faltam só alguns. Nem esquenta.',
      },
      {
        id: 'cr_100_4',
        exerciseId: 'corrida_ritmo',
        sets: 1,
        reps: null,
        durationSeconds: 900,
        restSeconds: 60,
        personaTip:
          'Agora corre 15 minutos direto. Tá pronto, nada de outro mundo.',
      },
    ],
  },

  // =========================================================================
  // MESTRE KI — Academia & Hipertrofia (35+ min | +120 FitCoins | +260 XP)
  // =========================================================================
  {
    id: 'mk_treino_a_superior',
    personaId: 'mestre_ki',
    title: 'Treino A — Gravidade Superior',
    description:
      'Peito, ombros e tríceps com foco em progressão de carga e controle.',
    difficulty: 'intenso',
    estimatedMinutes: 40,
    rewardFitCoins: WORKOUT_REWARD_TIERS.intenso.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.intenso.xp,
    orderIndex: 1,
    exercises: [
      {
        id: 'mk_a_1',
        exerciseId: 'mobilidade_ombros',
        sets: 2,
        reps: null,
        durationSeconds: 40,
        restSeconds: 20,
        personaTip:
          'Aquece bem as articulações antes de aumentar a gravidade!',
      },
      {
        id: 'mk_a_2',
        exerciseId: 'supino_reto',
        sets: 4,
        reps: 10,
        durationSeconds: null,
        restSeconds: 75,
        personaTip:
          'Incrível! Controla a descida e empurra com explosão! Vamos subir esse peso!',
      },
      {
        id: 'mk_a_3',
        exerciseId: 'desenvolvimento_ombros',
        sets: 4,
        reps: 10,
        durationSeconds: null,
        restSeconds: 75,
        personaTip:
          'Ombros de guerreiro! Mantém o tronco firme e concentra toda a energia!',
      },
      {
        id: 'mk_a_4',
        exerciseId: 'flexao_braco',
        sets: 3,
        reps: 15,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Agora leva o peitoral até o limite usando o peso do próprio corpo!',
      },
      {
        id: 'mk_a_5',
        exerciseId: 'triceps_banco',
        sets: 3,
        reps: 12,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Fecha o treino com força máxima nos braços! Depois a gente come um banquete!',
      },
    ],
  },
  {
    id: 'mk_treino_b_costas',
    personaId: 'mestre_ki',
    title: 'Treino B — Costas de Aço',
    description:
      'Costas, bíceps e core blindado para sustentar cargas cada vez maiores.',
    difficulty: 'intenso',
    estimatedMinutes: 40,
    rewardFitCoins: WORKOUT_REWARD_TIERS.intenso.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.intenso.xp,
    orderIndex: 2,
    exercises: [
      {
        id: 'mk_b_1',
        exerciseId: 'puxada_frontal',
        sets: 4,
        reps: 10,
        durationSeconds: null,
        restSeconds: 75,
        personaTip:
          'Puxa com as costas e sente o ki fluindo! Postura impecável!',
      },
      {
        id: 'mk_b_2',
        exerciseId: 'remada_curvada',
        sets: 4,
        reps: 10,
        durationSeconds: null,
        restSeconds: 75,
        personaTip:
          'Esse peso tá desafiador? Ótimo! É assim que a gente quebra barreiras!',
      },
      {
        id: 'mk_b_3',
        exerciseId: 'rosca_direta',
        sets: 3,
        reps: 12,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Sem roubar no impulso! Força pura no bíceps em cada repetição!',
      },
      {
        id: 'mk_b_4',
        exerciseId: 'superman_lombar',
        sets: 3,
        reps: 15,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Lombar forte é a base pra aguentar 100x a gravidade!',
      },
      {
        id: 'mk_b_5',
        exerciseId: 'prancha_isometrica',
        sets: 3,
        reps: null,
        durationSeconds: 45,
        restSeconds: 45,
        personaTip:
          'Segura firme! Core de aço até o último segundo!',
      },
    ],
  },
  {
    id: 'mk_treino_c_pernas',
    personaId: 'mestre_ki',
    title: 'Treino C — Câmara de Gravidade',
    description:
      'Treino intenso de pernas e posteriores para potência e hipertrofia.',
    difficulty: 'intenso',
    estimatedMinutes: 45,
    rewardFitCoins: WORKOUT_REWARD_TIERS.intenso.fitCoins,
    rewardXp: WORKOUT_REWARD_TIERS.intenso.xp,
    orderIndex: 3,
    exercises: [
      {
        id: 'mk_c_1',
        exerciseId: 'agachamento_goblet',
        sets: 4,
        reps: 12,
        durationSeconds: null,
        restSeconds: 75,
        personaTip:
          'Desce profundo e sobe explodindo! Hora de testar a gravidade!',
      },
      {
        id: 'mk_c_2',
        exerciseId: 'leg_press',
        sets: 4,
        reps: 12,
        durationSeconds: null,
        restSeconds: 90,
        personaTip:
          'Empurra essa plataforma como se estivesse segurando um meteoro!',
      },
      {
        id: 'mk_c_3',
        exerciseId: 'afundo_alternado',
        sets: 3,
        reps: 12,
        durationSeconds: null,
        restSeconds: 60,
        personaTip:
          'Equilíbrio e força em cada perna! Não desista na última série!',
      },
      {
        id: 'mk_c_4',
        exerciseId: 'stiff_halteres',
        sets: 4,
        reps: 10,
        durationSeconds: null,
        restSeconds: 75,
        personaTip:
          'Coluna reta e posterior trabalhando pesado! Você tá ficando mais forte!',
      },
      {
        id: 'mk_c_5',
        exerciseId: 'elevacao_panturrilha',
        sets: 4,
        reps: 18,
        durationSeconds: null,
        restSeconds: 45,
        personaTip:
          'Panturrilhas de aço pra saltar ainda mais alto! Sensacional!',
      },
    ],
  },
];

export function getWorkoutsByPersonaId(personaId) {
  return WORKOUT_TEMPLATES.filter((workout) => workout.personaId === personaId).sort(
    (a, b) => a.orderIndex - b.orderIndex
  );
}

export function getWorkoutById(workoutId) {
  return WORKOUT_TEMPLATES.find((workout) => workout.id === workoutId) || null;
}
