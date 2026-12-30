import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { COLORS } from '../theme/colors';

function buildEmbedHtml(videoId) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background: #0B0F1A; overflow: hidden; }
    iframe { width: 100%; height: 100%; border: 0; }
  </style>
</head>
<body>
  <iframe
    src="https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&autoplay=1"
    title="Demonstração do exercício"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
    allowfullscreen
  ></iframe>
</body>
</html>`;
}

export function YouTubeExerciseCard({
  youtube,
  exerciseName = 'Exercício',
  accentColor = COLORS.fitCoin,
}) {
  const [isPlayingInline, setIsPlayingInline] = useState(false);

  if (!youtube || !youtube.videoId) {
    return null;
  }

  async function handleOpenYouTubeApp() {
    try {
      await Linking.openURL(youtube.watchUrl);
    } catch {
      // Ignore if device cannot handle URL
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons
            name="youtube"
            size={18}
            color="#EF4444"
          />
          <Text style={styles.heading}>Vídeo Ensinando o Exercício</Text>
        </View>

        {youtube.isExampleVideo ? (
          <View style={styles.examplePill}>
            <Text style={styles.examplePillText}>Exemplo</Text>
          </View>
        ) : null}
      </View>

      {isPlayingInline ? (
        <View style={[styles.playerBox, { borderColor: accentColor }]}>
          <WebView
            testID="youtube-webview"
            style={styles.webview}
            originWhitelist={['*']}
            source={{
              html: buildEmbedHtml(youtube.videoId),
              baseUrl: 'https://www.youtube-nocookie.com',
            }}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            allowsFullscreenVideo
            mediaPlaybackRequiresUserAction={false}
          />
          <View style={styles.playerFooter}>
            <Pressable
              onPress={() => setIsPlayingInline(false)}
              style={styles.footerBtn}
            >
              <MaterialCommunityIcons
                name="close-circle-outline"
                size={14}
                color={COLORS.textSecondary}
              />
              <Text style={styles.footerBtnText}>Fechar vídeo</Text>
            </Pressable>

            <Pressable
              onPress={handleOpenYouTubeApp}
              style={styles.footerBtn}
            >
              <MaterialCommunityIcons
                name="open-in-new"
                size={14}
                color={COLORS.fitCoin}
              />
              <Text style={[styles.footerBtnText, { color: COLORS.fitCoin }]}>
                Abrir no YouTube
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.previewBox}>
          <Pressable
            onPress={() => setIsPlayingInline(true)}
            style={styles.thumbTouchable}
            accessibilityLabel={`Assistir vídeo demonstrativo de ${exerciseName}`}
          >
            <Image
              testID="youtube-thumbnail"
              source={{ uri: youtube.thumbnailUrl }}
              style={styles.thumbnail}
              contentFit="cover"
              transition={180}
            />
            <View style={styles.thumbScrim}>
              <View style={styles.playButtonCircle}>
                <MaterialCommunityIcons
                  name="play"
                  size={30}
                  color="#FFFFFF"
                />
              </View>
              <Text style={styles.playCaption}>
                Toque para assistir aqui
              </Text>
            </View>
          </Pressable>

          <View style={styles.previewFooter}>
            <Text style={styles.videoMeta} numberOfLines={1}>
              {youtube.isExampleVideo
                ? 'Vídeo de exemplo vinculado (YouTube)'
                : `Execução: ${exerciseName}`}
            </Text>
            <Pressable
              onPress={handleOpenYouTubeApp}
              style={styles.externalLinkBtn}
            >
              <MaterialCommunityIcons
                name="open-in-new"
                size={13}
                color={COLORS.xp}
              />
              <Text style={styles.externalLinkText}>YouTube</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  examplePill: {
    backgroundColor: 'rgba(255, 184, 0, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  examplePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.fitCoin,
  },
  previewBox: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  thumbTouchable: {
    width: '100%',
    aspectRatio: 16 / 9,
    position: 'relative',
    backgroundColor: '#0B0F1A',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 15, 26, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  playButtonCircle: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  playCaption: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    backgroundColor: 'rgba(15, 19, 30, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  videoMeta: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  externalLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  externalLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.xp,
  },
  playerBox: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    backgroundColor: '#0B0F1A',
  },
  webview: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#0B0F1A',
  },
  playerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: COLORS.background,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
