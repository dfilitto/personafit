export const PERSONAS = [
  {
    id: 'ze_piquenique',
    name: 'Zé Piquenique',
    subtitle: 'O Urso Tranquilão',
    style: 'Leve & Recomeço',
    difficulty: 'Iniciante',
    accentColor: '#22C55E',
    avatar: require('../../../assets/personas/ze-piquenique.jpg'),
    unlockCost: 0,
    comingSoon: false,
    psychology:
      'Bonachão, malandro e acolhedor. Celebra cada passo sem pressão — ideal para sair do sedentarismo.',
    dialogues: {
      welcome: [
        'Mais esperto que a média dos ursos... mas hoje a gente levanta do tronco!',
        'Antes da cesta de piquenique, bora dar uma mexida leve no esqueleto.',
      ],
      preWorkout: [
        'Sem pressa! Um passo de cada vez também leva até o parque.',
      ],
      rest: [
        'Respira fundo... imagina o cheirinho de piquenique lá na frente.',
      ],
      completed: [
        'Aí sim! Mereceu até um descanso na sombra. Mandou muito bem!',
      ],
      comeback: [
        'Tava tirando uma soneca boa, né? Tudo bem, vamos recomeçar no nosso ritmo.',
      ],
    },
  },
  {
    id: 'ze_chorao',
    name: 'Zé Chorão',
    subtitle: 'Reclama, Mas Faz',
    style: 'Funcional Enxuto',
    difficulty: 'Iniciante / Intermediário',
    accentColor: '#A855F7',
    avatar: require('../../../assets/personas/ze-chorao.jpg'),
    unlockCost: 150,
    comingSoon: false,
    psychology:
      'Pessimista cômico e rabugento, mas extremamente leal à meta. Reclama de cada série, porém entrega.',
    dialogues: {
      welcome: [
        'Ó céus, ó vida, ó azar... lá vamos nós treinar de novo. Mas bora logo!',
        'Ninguém disse que ia ser divertido. Disse que ia funcionar.',
      ],
      preWorkout: [
        'Eu já tô cansado só de olhar a lista... aperta logo iniciar antes que eu desista.',
      ],
      rest: [
        'Ai meus joelhos... respira que ainda não acabou, infelizmente.',
      ],
      completed: [
        'Sobrevivemos! Eu sabia que ia doer, mas olha só: você foi lá e fez!',
      ],
      comeback: [
        'Eu sabia que você ia sumir... mas já que voltou, bora pagar a conta.',
      ],
    },
  },
  {
    id: 'carecama',
    name: 'Carecama',
    subtitle: 'Só Um Treino Normal',
    style: 'Calistenia & Corrida',
    difficulty: 'Intermediário / Avançado',
    accentColor: '#FACC15',
    avatar: require('../../../assets/personas/carecama.jpg'),
    unlockCost: 400,
    comingSoon: false,
    psychology:
      'Blasé, entediado e minimalista. Trata treinos intensos como rotina básica e sem segredo.',
    dialogues: {
      welcome: [
        'É só um treino normal. Todo dia. Sem desculpa e sem ar-condicionado.',
        'Nada de segredo místico. Só consistência até ficar fácil.',
      ],
      preWorkout: [
        'Vamos logo com isso antes que eu perca a promoção do mercado.',
      ],
      rest: [
        'Já tá cansado? A gente mal começou... mas tudo bem, respira.',
      ],
      completed: [
        'Pronto. Tá vendo como não era nada de outro mundo?',
      ],
      comeback: [
        'Pulou uns dias, né? Relaxa, é só retomar hoje e não parar mais.',
      ],
    },
  },
  {
    id: 'mestre_ki',
    name: 'Mestre Ki',
    subtitle: 'Guerreiro da Gravidade',
    style: 'Academia & Hipertrofia',
    difficulty: 'Avançado',
    accentColor: '#F97316',
    avatar: require('../../../assets/personas/mestre-ki.jpg'),
    unlockCost: 600,
    comingSoon: false,
    psychology:
      'Empolgado, competitivo consigo mesmo e obcecado por superar o próprio limite na carga.',
    dialogues: {
      welcome: [
        'Uau! Tô sentindo que hoje você vai quebrar um novo limite!',
        'A gravidade tá pesada hoje? Ótimo! É assim que a gente fica mais forte!',
      ],
      preWorkout: [
        'Prepara a postura e concentra a energia. Esse treino vai ser incrível!',
      ],
      rest: [
        'Boa série! Recupera o fôlego que a próxima vai ser ainda mais intensa!',
      ],
      completed: [
        'Incrível! Seu nível de força subiu! Agora sim bateu uma fome gigante!',
      ],
      comeback: [
        'Que bom que voltou! Bora recuperar o ritmo e ficar ainda mais forte que antes!',
      ],
    },
  },
  {
    id: 'trevo_negro',
    name: 'Trevo Negro',
    subtitle: 'Nunca Desistir',
    style: 'HIIT Extremo',
    difficulty: 'Avançado',
    accentColor: '#EF4444',
    avatar: require('../../../assets/personas/trevo-negro.jpg'),
    unlockCost: 800,
    comingSoon: true,
    psychology:
      'Determinação explosiva e energia incansável. Nunca recua diante de um desafio.',
    dialogues: {
      welcome: ['Nunca desistir é a minha magia! Em breve no PersonaFit!'],
      preWorkout: ['Bora até o último segundo!'],
      rest: ['Sem parar! Só respira e volta!'],
      completed: ['EU DISSE QUE A GENTE CONSEGUIA!'],
      comeback: ['Caiu? Levanta mais forte!'],
    },
  },
];

export function getPersonaById(personaId) {
  return PERSONAS.find((persona) => persona.id === personaId) || PERSONAS[0];
}
