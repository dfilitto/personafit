import {
  buildYouTubeMedia,
  DEFAULT_EXERCISE_YOUTUBE_URL,
  extractYouTubeVideoId,
} from '../youtube';

describe('youtube media helper', () => {
  it('extracts video IDs from standard YouTube URL formats', () => {
    expect(extractYouTubeVideoId('https://youtu.be/Z3gOVgrjfpQ')).toBe(
      'Z3gOVgrjfpQ'
    );
    expect(
      extractYouTubeVideoId('https://www.youtube.com/watch?v=Z3gOVgrjfpQ&t=12s')
    ).toBe('Z3gOVgrjfpQ');
    expect(
      extractYouTubeVideoId('https://www.youtube.com/shorts/Z3gOVgrjfpQ')
    ).toBe('Z3gOVgrjfpQ');
    expect(
      extractYouTubeVideoId('https://www.youtube.com/embed/Z3gOVgrjfpQ')
    ).toBe('Z3gOVgrjfpQ');
    expect(extractYouTubeVideoId('Z3gOVgrjfpQ')).toBe('Z3gOVgrjfpQ');
    expect(extractYouTubeVideoId('https://example.com/not-youtube')).toBeNull();
    expect(extractYouTubeVideoId('short')).toBeNull();
  });

  it('builds watch, embed, and thumbnail URLs for the default example video', () => {
    const media = buildYouTubeMedia(DEFAULT_EXERCISE_YOUTUBE_URL, {
      isExampleVideo: true,
    });

    expect(media).toEqual({
      videoId: 'Z3gOVgrjfpQ',
      watchUrl: 'https://www.youtube.com/watch?v=Z3gOVgrjfpQ',
      embedUrl:
        'https://www.youtube-nocookie.com/embed/Z3gOVgrjfpQ?rel=0&modestbranding=1&playsinline=1&autoplay=1',
      thumbnailUrl: 'https://img.youtube.com/vi/Z3gOVgrjfpQ/hqdefault.jpg',
      isExampleVideo: true,
    });
  });
});
