# PersonaFit — Especificação do Projeto e Arquitetura

> [!NOTE]
> Documento oficial de definição de produto, arquitetura técnica e roadmap do **PersonaFit**, construído em **React Native + Expo (JavaScript)** com abordagem **Local-First** preparada para futura migração para nuvem.

---

## 1. Visão do Produto

- **Nome do App:** `PersonaFit`
- **Proposta Central:** Aplicativo de treinamento funcional e academia guiado por **personas com identidade visual e perfil psicológico próprios**, unindo humor, motivação personalizada e **gamificação**.
- **Moeda Virtual:** `FitCoins` — ganha ao concluir treinos, manter ofensivas e atingir marcos; usada para desbloquear novas personas, treinos especiais e recursos extras.
- **Progressão:** `XP` e `Nível` (indicam a evolução contínua do participante — nunca diminuem) + `Ofensiva / Streak` (dias seguidos treinando).
- **Estratégia de Dados:** **Local-First** (funciona 100% offline no celular usando SQLite), com modelo relacional estruturado (UUIDs, `updated_at` e `sync_status`) para migração suave para um cadastro online no futuro, permitindo acompanhar a evolução dos participantes na nuvem.

---

## 2. Personas & Perfil Psicológico

Cada persona representa um arquétipo original inspirado em personagens marcantes da cultura pop, trazendo não apenas um estilo de treino próprio, mas também **personalidade e falas coerentes** ao longo de toda a experiência.

### Elenco do MVP (Versão 1.0 — 4 Personas)

| Avatar | Persona | Estilo de Treino | Perfil Psicológico & Tom de Voz | Desbloqueio |
| :---: | :--- | :--- | :--- | :--- |
| <img src="../assets/personas/ze-piquenique.jpg" width="56" alt="Zé Piquenique" /> | **Zé Piquenique**<br/>*O Urso Tranquilão* | Leve / Recomeço (caminhada, mobilidade, alongamento, agachamento suave) | Bonachão, malandro e acolhedor. Fala de piquenique, soneca e celebra pequenas vitórias sem pressão. *"Mais esperto que a média... mas hoje a gente levanta do tronco!"* | **Grátis (Inicial)** |
| <img src="../assets/personas/ze-chorao.jpg" width="56" alt="Zé Chorão" /> | **Zé Chorão**<br/>*Reclama, Mas Faz* | Funcional enxuto (15–20 min, objetivo e direto ao ponto) | Pessimista cômico e rabugento, mas extremamente leal à meta. Reclama de cada série, porém entrega. *"Ó céus, ó vida... mais 10 agachamentos. Bora acabar logo com isso."* | **150 FitCoins** *(rápido de liberar)* |
| <img src="../assets/personas/carecama.jpg" width="56" alt="Carecama" /> | **Carecama**<br/>*Só Um Treino Normal* | Calistenia + corrida progressiva (Níveis graduais até o clássico desafio 100/100/100) | Blasé, entediado e minimalista. Trata treinos intensos como rotina comum e sem mistério. *"É só um treino normal. Sem ar-condicionado ajuda."* | **400 FitCoins** |
| <img src="../assets/personas/mestre-ki.jpg" width="56" alt="Mestre Ki" /> | **Mestre Ki**<br/>*Guerreiro da Gravidade* | Academia / Musculação e força (fichas estruturadas com foco em carga e superação) | Empolgado, competitivo consigo mesmo e obcecado por superar o próprio limite. Sempre animado com a próxima carga e com fome no pós-treino. *"Incrível! Vamos subir esse peso!"* | **600 FitCoins** |

### Futuras Expansões (v1.1+)

| Avatar | Persona | Estilo de Treino | Perfil Psicológico |
| :---: | :--- | :--- | :--- |
| <img src="../assets/personas/trevo-negro.jpg" width="56" alt="Trevo Negro" /> | **Trevo Negro**<br/>*Nunca Desistir* | HIIT extremo e resistência física/mental | Determinação explosiva e energia incansável (*"Nunca desistir é a minha magia!"*). |

> [!TIP]
> **Nota sobre publicação nas lojas:** as artes atuais dos avatares funcionam como identidade inicial de desenvolvimento. Por estarem centralizadas em `assets/personas/`, passarão por uma revisão final de originalidade antes do envio à Google Play e App Store (Fase 6).

### Motor de Personalidade (Falas Contextuais)
Cada persona possui falas curtas exibidas em 6 momentos estratégicos:
1. **Boas-vindas na Home**
2. **Antes de iniciar o treino**
3. **Durante o descanso entre séries**
4. **Dica personalizada no exercício** *(complementa a instrução técnica)*
5. **Treino concluído**
6. **Retorno após dias sem treinar**

---

## 3. Reaproveitamento de Recursos Audiovisuais

Separar o **Catálogo Global de Exercícios** das **Personas e Fichas de Treino** evita duplicação de imagens/vídeos, reduz drasticamente o tamanho do aplicativo e facilita a manutenção:

- Cada exercício existe **uma única vez** no catálogo (ex.: `agachamento_livre`, `flexao_braco`, `abdominal_supra`, `polichinelo`, `caminhada_ativa`).
- A **imagem ilustrativa** e o **mini-vídeo demonstrativo em loop** pertencem ao exercício.
- As personas apenas **referenciam** o exercício na ficha, personalizando **séries, repetições/tempo, descanso e fala da persona**:
  - *Zé Piquenique:* 2×10 (descanso 60s) — *"Devagarzinho, como quem abaixa pra pegar a cesta de piquenique."*
  - *Zé Chorão:* 3×12 (descanso 45s) — *"Os joelhos já tão reclamando... mas faz direito."*
  - *Carecama:* 4×25 (descanso 30s) — *"Faltam só alguns. Nem esquenta."*

### Estratégia de Mídia (Offline → Nuvem)
- **MVP:** Mini-vídeos curtos em loop (3–6s, MP4 otimizado sem áudio) + imagem de capa por exercício.
- **Abstração `MediaResolver`:** As telas solicitam mídia via `exercise.mediaKey`. No MVP aponta para assets locais; quando o catálogo crescer ou migrar para nuvem, a mesma camada passa a baixar sob demanda de um CDN com cache local, sem alterar as telas.

---

## 4. Sistema de Gamificação (`FitCoins`, XP e Ofensiva)

| Evento | Recompensa em FitCoins | Recompensa em XP |
| :--- | :---: | :---: |
| Concluir treino leve (10–15 min) | +50 FitCoins | +100 XP |
| Concluir treino moderado (20–30 min) | +80 FitCoins | +180 XP |
| Concluir treino intenso / academia (35+ min) | +120 FitCoins | +260 XP |
| Bônus de Ofensiva (3 dias seguidos) | +40 FitCoins | +50 XP |
| Bônus de Ofensiva (7 dias seguidos) | +100 FitCoins | +150 XP |
| Primeiro treino com uma nova persona | +30 FitCoins | +60 XP |

- **Progressão de Nível:** A cada **500 XP**, o usuário sobe de nível (`src/domain/gamification.js`).
- **Uso dos FitCoins no MVP:** Desbloquear novas personas na Loja de Personas.
- **Usos futuros:** Treinos especiais ("Desafio do Chefe"), temas visuais, pacotes extras de falas e congelamento de ofensiva.

---

## 5. Modelo de Dados (Local-First preparado para Nuvem)

Todas as tabelas de dados do usuário no SQLite utilizam **UUIDs**, `updated_at` e `sync_status` (`pending` / `synced`), permitindo sincronização futura com um backend (ex.: Supabase ou Firebase).

```mermaid
erDiagram
    PERSONA ||--o{ WORKOUT_TEMPLATE : "oferece"
    WORKOUT_TEMPLATE ||--o{ WORKOUT_EXERCISE : "contem"
    EXERCISE ||--o{ WORKOUT_EXERCISE : "referenciado_em"
    USER_PROFILE ||--o{ WORKOUT_SESSION : "registra"
    WORKOUT_TEMPLATE ||--o{ WORKOUT_SESSION : "origem"
    USER_PROFILE ||--o{ FITCOIN_TRANSACTION : "movimenta"
    USER_PROFILE ||--o{ UNLOCKED_PERSONA : "desbloqueia"
    PERSONA ||--o{ UNLOCKED_PERSONA : "liberada"
    USER_PROFILE ||--o{ USER_ACHIEVEMENT : "conquista"
    USER_PROFILE ||--o{ BODY_MEASUREMENT : "registra_medidas"

    EXERCISE {
        string id PK
        string name
        string muscle_group
        string media_image_key
        string media_video_key
        string instructions_json
    }

    PERSONA {
        string id PK
        string name
        string title
        string style
        string accent_color
        int unlock_cost
        string dialogue_json
    }

    WORKOUT_TEMPLATE {
        string id PK
        string persona_id FK
        string title
        string difficulty
        int estimated_minutes
        int reward_fitcoins
        int reward_xp
    }

    WORKOUT_EXERCISE {
        string id PK
        string workout_id FK
        string exercise_id FK
        int order_index
        int sets
        int reps
        int duration_seconds
        int rest_seconds
        string persona_tip
    }

    USER_PROFILE {
        string id PK
        string display_name
        string active_persona_id FK
        string avatar_type
        string avatar_value
        string fitness_goal
        string experience_level
        int weekly_goal_days
        int age
        int height_cm
        float weight_kg
        int onboarding_completed
        int fitcoins_balance
        int total_xp
        int current_streak
        int best_streak
        string last_workout_date
        string updated_at
        string sync_status
    }

    BODY_MEASUREMENT {
        string id PK
        string user_id FK
        string recorded_at
        float weight_kg
        int height_cm
        float bmi
        float waist_cm
        float chest_cm
        float arm_cm
        float hip_cm
        string note
        string updated_at
        string sync_status
    }

    USER_ACHIEVEMENT {
        string id PK
        string user_id FK
        string achievement_id
        string unlocked_at
        string updated_at
        string sync_status
    }

    WORKOUT_SESSION {
        string id PK
        string user_id FK
        string workout_id FK
        string persona_id FK
        int earned_fitcoins
        int earned_xp
        int duration_seconds
        string completed_at
        string sync_status
    }
```

---

## 6. Arquitetura Técnica & Fluxo de Telas

- **Framework:** React Native + **Expo (SDK 58)** em **JavaScript puro**
- **Navegação:** **Expo Router** (`src/app/`)
- **Persistência Local:** `expo-sqlite` com migrações versionadas (`v1` → `v4`)
- **Mídia & Foto de Perfil:** `expo-video`, `expo-image`, `expo-image-picker` e `react-native-webview` (foto da galeria/câmera, 6 avatares caricatos, 26 guias animados e vídeos demonstrativos do YouTube via `MediaResolver`)
- **Ergonomia Mobile:** `expo-keep-awake` (tela ativa durante o player) e `expo-haptics` (feedback tátil nas séries e conclusão)
- **Qualidade & CI:** ESLint (`eslint-config-expo`), Jest (`jest-expo`), React Native Testing Library e GitHub Actions

### Fluxo de Telas do MVP

```mermaid
flowchart LR
    A["Onboarding (Boas-vindas, Nome & Persona Inicial)"] --> B["Aba Treinar (Persona Ativa)"]
    B --> C["Detalhes do Treino"]
    C --> D["Player de Treino (Timer + Descanso + Falas)"]
    D --> E["Resumo & Recompensa (+FitCoins / +XP / Conquistas)"]
    E --> B
    B --> F["Aba Personas (Elenco & Loja)"]
    B --> G["Aba Conquistas & FitCoins"]
    B --> H["Aba Historico (Meta Semanal & Sessoes)"]
    B --> I["Aba Perfil do Atleta (Foto/Avatares & Medidas)"]
    I --> J["Evolucao Corporal (Grafico Multi-Metrica & Historico)"]
```

---

## 7. Roadmap de Desenvolvimento

| Fase | Status | Entregas Principais |
| :--- | :---: | :--- |
| **Fase 1 — Definição** | ✅ Concluída | Conceito do produto, elenco de personas, economia de FitCoins e arquitetura Local-First. |
| **Fase 2 — Setup & GitHub** | ✅ Concluída | Projeto Expo (JS), Expo Router, avatares iniciais, motor de gamificação, Jest, ESLint, GitHub Actions CI. |
| **Fase 3 — Núcleo Local & Conteúdo** | ✅ Concluída | Banco SQLite com migrações, catálogo reaproveitável de exercícios e fichas reais das 4 personas. |
| **Fase 4 — Telas, Player & Perfil** | ✅ Concluída | Onboarding em 3 passos, navegação por 5 abas, Perfil do Atleta com foto própria/6 avatares caricatos, Evolução Corporal multi-métrica (Peso, IMC, Cintura, Peitoral, Braço e Quadril com gráfico), Detalhes do Treino, Player interativo com cronômetro/descanso, Recompensa, Conquistas, Loja de Personas e Histórico. |
| **Fase 5 — Testes & Validação Real** | ✅ Concluída | Ilustrações + 26 guias animados no Guia Técnico + player embutido de YouTube via `MediaResolver`, tela ativa (`expo-keep-awake`), feedback tátil (`expo-haptics`), 15 suítes de testes (unitários, SQLite e interface com `@testing-library/react-native`) e validação real no celular. |
| **Fase 6 — Revisão Final & Publicação** | 🚧 Em andamento | Ícone/splash oficiais, `app.json`, `eas.json` (APK/AAB/IPA), `docs/PRIVACY_POLICY.md`, tela Sobre & Privacidade, `docs/STORE_LISTING.md` e **APK Android `v1.0.0` gerado via EAS Build e publicado em GitHub Releases** concluídos. Restam revisão jurídica dos avatares das personas e envio com conta Google Play / App Store. |
| **Fase 7 — Evolução Online (v2)** | ⏳ Futuro | Autenticação, sincronização na nuvem, ranking e acompanhamento da evolução dos participantes. |
