# PersonaFit — Material de Publicação (Google Play & App Store)

Guia pronto com textos de vitrine, comandos de build na nuvem (`eas build`) e checklist de revisão antes do envio às lojas.

---

## 1. Textos para a Loja (PT-BR)

- **Nome do App:** `PersonaFit`
- **Subtítulo / Descrição Curta (até 80 caracteres):**
  > Treine com personalidade! Fichas guiadas por personas, FitCoins e evolução real.
- **Categoria:** Saúde e Fitness (`Health & Fitness`)
- **Classificação Etária:** Livre (`Everyone` / `4+`)
- **Palavras-chave (App Store):** `treino,academia,calistenia,funcional,gamificacao,fitness,exercicios,saude,imc,offline`

### Descrição Completa

> Treinar não precisa ser genérico nem entediante. No **PersonaFit**, você escolhe o alter ego que mais combina com o seu momento atual — do recomeço leve e bem-humorado até fichas intensas de calistenia ou musculação — e evolui acumulando **FitCoins**, **XP** e **Conquistas**.
>
> **🎭 Treine com 4 Personas Únicas**
> - **Zé Piquenique (Leve & Recomeço):** acolhedor e sem pressão, perfeito para sair do sedentarismo.
> - **Zé Chorão (Funcional Enxuto):** reclama de cada série, mas entrega resultados em 15–20 minutos.
> - **Carecama (Calistenia & Corrida):** rotina progressiva minimalista até o desafio 100/100/100.
> - **Mestre Ki (Academia & Hipertrofia):** divisão A/B/C focada em carga e superação.
>
> **🏋️ Player Interativo & Guia Técnico Completo**
> - Cronômetro para exercícios por tempo e descanso automático entre séries;
> - Tela sempre acesa durante o treino e feedback tátil a cada etapa;
> - Guia técnico animado para todos os 26 exercícios + vídeo demonstrativo e instruções passo a passo.
>
> **🪙 Gamificação & Evolução Corporal**
> - Ganhe FitCoins e XP a cada treino concluído para subir de nível e destravar novas personas;
> - Mantenha sua ofensiva diária e desbloqueie conquistas com recompensas extras;
> - Acompanhe sua meta semanal, histórico completo, foto/avatar personalizado e evolução de Peso, IMC, Cintura, Peitoral, Braço e Quadril com gráfico interativo.
>
> **🔒 100% Funcional Offline**
> Seus dados ficam salvos com segurança no seu dispositivo — sem obrigação de criar conta.

### Notas da Versão (`1.0.0`)

> Lançamento oficial do PersonaFit v1.0!
> - Onboarding personalizado com foco e meta semanal;
> - 4 personas jogáveis, 12 fichas completas e 26 exercícios com guia técnico animado;
> - Player interativo com cronômetro, descanso automático, tela ativa e retorno tátil;
> - Sistema completo de FitCoins, XP, Nível, Ofensiva, Conquistas e Loja de Personas;
> - Perfil do Atleta com foto própria ou 6 avatares caricatos e Evolução Corporal multi-métrica.

---

## 2. Comandos de Build na Nuvem (Expo Build / EAS)

Antes de rodar o primeiro build, faça login na sua conta Expo:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
```

### Gerar APK instalável para testar no Android (sem Expo Go)

```bash
npx eas-cli@latest build -p android --profile preview
```

### Gerar pacotes finais de produção (Google Play `.aab` e App Store `.ipa`)

```bash
# Android (Google Play)
npx eas-cli@latest build -p android --profile production

# iOS (App Store)
npx eas-cli@latest build -p ios --profile production
```

### Enviar para as Lojas (Expo Submit)

```bash
npx eas-cli@latest submit -p android --profile production
npx eas-cli@latest submit -p ios --profile production
```

---

## 3. Checklist Final Antes do Envio às Lojas

- [x] Ícone oficial 1024×1024, Adaptive Icons (Android) e Splash Screen escuro configurados em `app.json`
- [x] `eas.json` configurado com perfis `development`, `preview` (APK) e `production` (AAB/IPA)
- [x] Política de Privacidade redigida em `docs/PRIVACY_POLICY.md` e tela **Sobre & Privacidade** integrada no app
- [x] `ITSAppUsesNonExemptEncryption: false` configurado para iOS e `microphonePermission: false` para Android
- [ ] **Revisão jurídica/originalidade das artes em `assets/personas/`:** antes de enviar à Google Play / App Store, revise os avatares de *Zé Piquenique*, *Zé Chorão*, *Carecama*, *Mestre Ki* e *Trevo Negro* para assegurar que não remetam diretamente a marcas/personagens registrados (especialmente *Mestre Ki* e *Zé Piquenique*).
- [ ] **Hospedar `docs/PRIVACY_POLICY.md` em URL pública** (ex.: GitHub Pages do repositório) para informar no Google Play Console e App Store Connect.
- [ ] **Capturar 4–6 screenshots reais** em celular (Onboarding, Aba Treinar, Player, Guia Técnico, Conquistas e Evolução Corporal) + Feature Graphic (`1024×500`) para Google Play.
- [ ] **Testar o APK gerado via `--profile preview`** em dispositivo Android físico antes do envio final.
