# PersonaFit

Aplicativo mobile de treinamento funcional e academia guiado por **personas com perfil psicológico próprio** e **gamificação com FitCoins**, desenvolvido em **React Native com Expo (JavaScript)**.

## Conceito & Personas

Cada persona define um estilo de treino, ritmo, tema visual e falas bem-humoradas em momentos-chave do treino, reaproveitando um catálogo compartilhado de exercícios (imagens e mini-vídeos):

- **Zé Piquenique** — Treino leve e acolhedor para sair do sedentarismo (caminhada, mobilidade, agachamentos suaves).
- **Zé Chorão** — *"Reclama, mas faz!"* Funcional curto e objetivo com humor rabugento para quem não ama treinar, mas cumpre a meta.
- **Carecama** — Calistenia e corrida progressiva em níveis até o clássico desafio 100/100/100.
- **Mestre Ki** — Academia, musculação e superação de carga com energia máxima.
- **Trevo Negro** *(em breve — v1.1)* — HIIT extremo e resistência mental.

## Stack Técnica

- **Framework:** React Native + Expo (SDK 58, JavaScript puro)
- **Navegação:** Expo Router (`src/app/`)
- **Banco local (Local-First):** `expo-sqlite` preparado para sincronização futura na nuvem
- **Mídia:** `expo-video` e `expo-image`
- **Qualidade:** ESLint (`eslint-config-expo`) + Jest (`jest-expo`) + React Native Testing Library

## Estrutura de Pastas

```text
src/
├── app/                # Telas e rotas do Expo Router
├── components/         # Componentes visuais reutilizáveis
├── data/
│   ├── catalog/        # Catálogo de personas, exercícios e treinos
│   ├── database/       # SQLite, migrações e seed inicial
│   └── repositories/   # Camada de acesso a dados (local -> nuvem)
├── domain/             # Regras puras (FitCoins, XP, streak, falas)
└── theme/              # Paleta de cores, espaçamentos e tipografia
```

## Como Rodar Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento:
   ```bash
   npm start
   ```
3. Abra o aplicativo **Expo Go** no seu celular (Android ou iOS) e leia o QR Code exibido no terminal.

## Scripts Disponíveis

- `npm start` — Inicia o Metro Bundler do Expo
- `npm run lint` — Executa a verificação de código com ESLint
- `npm test` — Executa os testes automatizados com Jest
