export interface ParsedYouTubeLink {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
}

const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a strict 11-character YouTube VIDEO_ID from any supported YouTube URL format:
 * - youtube.com/watch?v=...
 * - youtu.be/...
 * - youtube.com/shorts/...
 * - youtube.com/live/...
 * - youtube.com/embed/...
 * - bare 11-char video ID
 */
export function parseYouTubeUrl(rawInput: string): ParsedYouTubeLink | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (VIDEO_ID_REGEX.test(trimmed)) {
    return buildResult(trimmed);
  }

  let normalized = trimmed;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    let candidate: string | null = null;

    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v');
      } else {
        const segments = parsed.pathname.split('/').filter(Boolean);
        if (
          segments.length >= 2 &&
          (segments[0] === 'shorts' ||
            segments[0] === 'live' ||
            segments[0] === 'embed' ||
            segments[0] === 'v')
        ) {
          candidate = segments[1];
        }
      }
    }

    if (candidate && VIDEO_ID_REGEX.test(candidate)) {
      return buildResult(candidate);
    }
  } catch {
    // Fall through to regex extraction for messy pasted strings
  }

  const fallbackMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|live\/|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  if (fallbackMatch?.[1] && VIDEO_ID_REGEX.test(fallbackMatch[1])) {
    return buildResult(fallbackMatch[1]);
  }

  return null;
}

function buildResult(videoId: string): ParsedYouTubeLink {
  const params = new URLSearchParams({ autoplay: '1', rel: '0' });
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    params.delete('origin');
  }
  return {
    videoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}
