jest.setTimeout(15000);

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');

  function MockIcon({ name, testID, ...props }) {
    return React.createElement(Text, { testID: testID || `icon-${name}`, ...props }, name);
  }

  return {
    MaterialCommunityIcons: MockIcon,
    Ionicons: MockIcon,
    Feather: MockIcon,
  };
});

jest.mock('expo-image', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Image: (props) => React.createElement(View, { testID: 'expo-image', ...props }),
  };
});

jest.mock('expo', () => ({
  useEvent: jest.fn((_, __, initial) => initial || { isPlaying: true }),
}));

jest.mock('expo-video', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    useVideoPlayer: jest.fn((source, setup) => {
      const player = {
        loop: false,
        muted: false,
        playing: true,
        play: jest.fn(),
        pause: jest.fn(),
      };
      if (typeof setup === 'function') {
        setup(player);
      }
      return player;
    }),
    VideoView: (props) =>
      React.createElement(View, { testID: 'expo-video-view', ...props }),
  };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
}));

jest.mock('expo-keep-awake', () => ({
  useKeepAwake: jest.fn(),
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    WebView: (props) =>
      React.createElement(View, { testID: props.testID || 'webview', ...props }),
  };
});
