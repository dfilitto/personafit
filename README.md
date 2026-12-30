# PersonaFit

![PersonaFit CI](https://github.com/dfilitto/personafit/actions/workflows/ci.yml/badge.svg)
[![Download Android APK](https://img.shields.io/github/v/release/dfilitto/personafit?label=Download%20Android%20APK&color=22C55E&logo=android&logoColor=white)](https://github.com/dfilitto/personafit/releases/latest)
![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-22C55E)

**PersonaFit** é um aplicativo mobile de treinamento funcional e academia desenvolvido do zero em **React Native + Expo (JavaScript)**, onde cada estilo de treino é guiado por uma **persona com visual e perfil psicológico próprios** — e cada treino concluído recompensa o usuário com **FitCoins** e **XP**.

> 📄 **Especificação completa do projeto e arquitetura:** leia [docs/PROJECT_SPEC.md](./docs/PROJECT_SPEC.md)

---

## 💡 A Ideia Central

Treinar não precisa ser genérico nem entediante. No **PersonaFit**, você escolhe o "alter ego" que mais combina com o seu momento atual — do recomeço leve e bem-humorado até fichas intensas de calistenia ou musculação:

- **Personalidade real:** cada persona tem seu jeito de falar antes do treino, no descanso, na conclusão e quando você volta após alguns dias parado.
- **Reaproveitamento inteligente de mídia:** os exercícios (imagens e mini-vídeos demonstrativos) vivem em um catálogo único compartilhado entre todas as personas, mudando séries, ritmo e dicas conforme o personagem.
- **Gamificação com FitCoins:** concluir treinos e manter ofensivas gera **FitCoins** (para desbloquear novas personas e recursos) e **XP** (para subir de nível).
- **Local-First preparado para nuvem:** nasce 100% funcional offline com **SQLite** no dispositivo, já estruturado para futura sincronização online com acompanhamento da evolução dos participantes.

---

## 🎭 Elenco de Personas

| Avatar | Persona | Estilo de Treino | Perfil Psicológico | Desbloqueio |
| :---: | :--- | :--- | :--- | :---: |
| <img src="./assets/personas/ze-piquenique.jpg" width="60" alt="Zé Piquenique" /> | **Zé Piquenique**<br/>*O Urso Tranquilão* | Leve & Recomeço (caminhada, mobilidade, agachamentos suaves) | Bonachão, acolhedor e sem pressão. Ideal para sair do sedentarismo. | **Grátis** |
| <img src="./assets/personas/ze-chorao.jpg" width="60" alt="Zé Chorão" /> | **Zé Chorão**<br/>*Reclama, Mas Faz* | Funcional enxuto (15–20 min, direto ao ponto) | Pessimista cômico que reclama de cada série, mas sempre entrega a meta. | **150 FitCoins** |
| <img src="./assets/personas/carecama.jpg" width="60" alt="Carecama" /> | **Carecama**<br/>*Só Um Treino Normal* | Calistenia & Corrida progressiva | Blasé e minimalista. Trata o treino pesado como rotina comum. | **400 FitCoins** |
| <img src="./assets/personas/mestre-ki.jpg" width="60" alt="Mestre Ki" /> | **Mestre Ki**<br/>*Guerreiro da Gravidade* | Academia & Hipertrofia | Empolgado e focado em superar os próprios limites de carga. | **600 FitCoins** |
| <img src="./assets/personas/trevo-negro.jpg" width="60" alt="Trevo Negro" /> | **Trevo Negro**<br/>*Nunca Desistir* | HIIT Extremo *(v1.1)* | Energia explosiva e determinação incansável. | **Em breve** |

---

## 🛠️ Stack Técnica

| Camada | Tecnologia |
| :--- | :--- |
| **Framework Mobile** | React Native + Expo (SDK 58, JavaScript puro) |
| **Navegação** | Expo Router (`src/app/`) |
| **Banco de Dados Local** | `expo-sqlite` (Local-First com migrações versionadas v1–v4) |
| **Mídia & Foto de Perfil** | `expo-image`, `expo-video`, `expo-image-picker` e `react-native-webview` (YouTube) |
| **Ergonomia no Treino** | `expo-keep-awake` (tela ativa no player) e `expo-haptics` (feedback tátil) |
| **Qualidade & Testes** | ESLint (`eslint-config-expo`), Jest (`jest-expo`), React Native Testing Library |
| **CI/CD** | GitHub Actions ([.github/workflows/ci.yml](./.github/workflows/ci.yml)) |

---

## 📂 Estrutura do Projeto

```text
personafit/
├── .github/workflows/    # Pipeline de CI (ESLint + Jest)
├── assets/
│   ├── avatars/          # 6 avatares caricatos originais para o perfil do atleta
│   ├── exercises/        # Ilustrações de grupos + 26 guias animados em guides/
│   └── personas/         # Avatares das personas
├── docs/
│   ├── PRIVACY_POLICY.md # Política de Privacidade (LGPD, Google Play & App Store)
│   ├── PROJECT_SPEC.md   # Especificação completa, diagramas e roadmap
│   └── STORE_LISTING.md  # Textos de loja, comandos EAS Build e checklist
├── eas.json              # Perfis de build na nuvem (preview APK e production AAB/IPA)
├── src/
│   ├── app/              # Telas e rotas do Expo Router (onboarding, 5 abas, treino e medidas)
│   ├── components/       # Componentes visuais reutilizáveis
│   ├── data/
│   │   ├── catalog/      # Catálogo de personas, avatares, exercícios, treinos e conquistas
│   │   ├── database/     # SQLite, migrações versionadas e seed inicial
│   │   ├── media/        # MediaResolver (abstração local -> CDN)
│   │   └── repositories/ # Camada de acesso a dados (local -> nuvem)
│   ├── domain/           # Regras puras (FitCoins, XP, streak, falas, perfil e medidas) + testes
│   ├── theme/            # Paleta de cores e tokens visuais
│   └── utils/            # Formatadores e gerador de UUIDs
└── package.json
```

---

## 📲 Download e Instalação no Celular (Android & iPhone)

### 🤖 Android (Instalador `.apk` — v1.0.0 disponível)

[![Baixar PersonaFit APK para Android](https://img.shields.io/badge/Baixar_APK_(Android)-v1.0.0-22C55E?style=for-the-badge&logo=android&logoColor=white)](https://github.com/dfilitto/personafit/releases/latest)

1. Acesse a página oficial de **[Releases do PersonaFit no GitHub](https://github.com/dfilitto/personafit/releases/latest)** e baixe o arquivo `.apk` da seção **Assets**.
2. Toque no arquivo `.apk` baixado no celular.
3. Se o Android solicitar, habilite **"Instalar apps desconhecidos"** para o navegador ou gerenciador de arquivos e conclua a instalação.

> **Como gerar o APK na nuvem (grátis com conta Expo):**
> ```bash
> npx eas-cli@latest login
> npx eas-cli@latest init
> npx eas-cli@latest build -p android --profile preview
> ```
> Ao final, o Expo fornece o link do `.apk` pronto para baixar e anexar na Release do GitHub.

### 🍎 iPhone (iOS)

Por política de segurança da Apple, o iOS **não permite instalar arquivos `.ipa` baixados diretamente do GitHub** em iPhones comuns. Veja como usar o **PersonaFit** no iPhone hoje:

#### Opção 1 — Gratuita agora (via Expo Go, sem precisar de Mac)
1. Instale o aplicativo gratuito **[Expo Go na App Store](https://apps.apple.com/app/expo-go/id982107779)** no seu iPhone.
2. Crie uma conta gratuita em **[expo.dev/signup](https://expo.dev/signup)** e faça login no app **Expo Go** no iPhone *(no Expo SDK 58, iPhones físicos exigem a mesma conta Expo conectada no celular e no computador)*.
3. Em um computador (Windows, Mac ou Linux) com [Node.js](https://nodejs.org/) instalado, execute:
   ```bash
   git clone https://github.com/dfilitto/personafit.git
   cd personafit
   npm install
   npx expo login
   npm start
   ```
   *(Entre com a mesma conta Expo usada no iPhone. Se estiver em redes diferentes ou Wi-Fi restrito, use `npx expo start --tunnel`.)*
4. Abra a **Câmera do iPhone**, aponte para o **QR Code** exibido no terminal e toque em **"Abrir no Expo Go"**.

#### Opção 2 — Instalação direta sem computador (TestFlight / App Store)
- Para disponibilizar um link de instalação direta no iPhone sem precisar do Expo Go nem de computador, a Apple exige uma conta **Apple Developer Program** (US$ 99/ano) para assinar o app via `npx eas-cli@latest build -p ios --profile production` e distribuir pelo **TestFlight** (link público para até 10.000 testadores) ou pela **App Store**.

---

## 🚀 Como Rodar em Modo Desenvolvimento (Expo Go)

### Pré-requisitos
- [Node.js](https://nodejs.org/) (v20+ recomendado)
- Aplicativo **Expo Go** instalado no celular (Android ou iOS)

### Passo a passo
```bash
# 1. Clone o repositório
git clone https://github.com/dfilitto/personafit.git
cd personafit

# 2. Instale as dependências
npm install

# 3. Inicie o servidor do Expo
npm start
```

Com o celular e o computador na mesma rede Wi-Fi, leia o **QR Code** exibido no terminal pelo **Expo Go** (Android) ou pela **Câmera** (iOS).

> Se sua rede bloquear conexões locais, rode `npx expo start --tunnel`.

---

## 🧪 Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm start` | Inicia o servidor de desenvolvimento do Expo |
| `npm run lint` | Executa a validação de código com ESLint |
| `npm test` | Executa os testes automatizados com Jest |

---

## 🗺️ Roadmap do Projeto

- [x] **Fase 1:** Definição do produto, personas, gamificação e arquitetura ([especificação](./docs/PROJECT_SPEC.md))
- [x] **Fase 2:** Setup Expo (JS), Expo Router, avatares, motor de gamificação, Jest, ESLint e CI no GitHub
- [x] **Fase 3:** Banco SQLite local, catálogo compartilhado de exercícios e fichas de treino das 4 personas
- [x] **Fase 4:** Onboarding, navegação por 5 abas, Perfil com foto/avatares caricatos, Evolução Corporal multi-métrica com gráfico, Player interativo, Conquistas, FitCoins, Loja de Personas e Histórico
- [x] **Fase 5:** Mídia visual nos 26 exercícios (ilustrações + guias animados + player de YouTube embutido), ergonomia no celular (`expo-keep-awake` + `expo-haptics`), 15 suítes de testes (incl. React Native Testing Library) e validação real
- [ ] **Fase 6:** Preparação técnica e primeiro APK Android (`v1.0.0` via EAS Build) publicados em [GitHub Releases](https://github.com/dfilitto/personafit/releases/latest); pendente revisão final das artes das personas e publicação oficial nas lojas (Google Play e App Store)
- [ ] **Fase 7 (v2):** Cadastro online, sincronização na nuvem e acompanhamento da evolução dos participantes

---

## 📄 Licença

Este projeto está sob a licença [MIT](./LICENSE).
