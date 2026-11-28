import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Eye,
  EyeOff,
  FolderUp,
  MessageSquare,
  Play,
  Repeat,
  Settings,
  Share2,
  SkipForward,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DefaultGamerSvgFallback,
  EqualizerBars,
  NeonClapperboardGraphic,
  NeonHeadphonesGraphic,
} from './components/BroadcastGraphics';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { EmberCanvas } from './components/EmberCanvas';
import { useAudioSpectrum } from './hooks/useAudioSpectrum';
import type {
  BurstParticle,
  EngagementState,
  OverlayConfig,
  QueueItem,
  ToastMessage,
} from './types';
import { buildStandaloneHtml } from './utils/standaloneExporter';
import { parseYouTubeUrl } from './utils/youtube';

const STORAGE_KEY = 'cyberpunk_reaction_hub_config_v1';
const DEFAULT_AVATAR_IMAGE = '/src/assets/images/cyberpunk_gamer_avatar_1795861108487.jpg';

const DEFAULT_CONFIG: OverlayConfig = {
  creatorName: 'LHORKAN MC',
  subtitle: '▶ REACTION & WATCHING HUB',
  promoLabel: '⭐ FEATURED MEMBER / PROMO',
  camSource: 'default',
  customAvatarDataUrl: null,
  performanceMode: 'high',
  upNextQueue: [],
};

function loadInitialConfig(): OverlayConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<OverlayConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      // Always start safely in default/image if webcam was stored, or let user re-activate cleanly
      camSource:
        parsed.camSource === 'image' && parsed.customAvatarDataUrl
          ? 'image'
          : parsed.camSource === 'webcam'
            ? 'webcam'
            : 'default',
      upNextQueue: Array.isArray(parsed.upNextQueue) ? parsed.upNextQueue : [],
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

/**
 * Resizes uploaded static avatar images safely to fit localStorage quotas cleanly.
 */
function compressImageToDataUrl(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [config, setConfig] = useState<OverlayConfig>(loadInitialConfig);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isStreamMode, setIsStreamMode] = useState(false);
  const [micReactive, setMicReactive] = useState(false);

  // Main YouTube player state
  const [urlInput, setUrlInput] = useState('');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null);
  const [activeWatchUrl, setActiveWatchUrl] = useState<string | null>(null);

  // Streamer cam state
  const webcamVideoRef = useRef<HTMLVideoElement | null>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);
  const [defaultImgFailed, setDefaultImgFailed] = useState(false);

  // Promo MP4 player state
  const promoVideoRef = useRef<HTMLVideoElement | null>(null);
  const promoQuickInputRef = useRef<HTMLInputElement | null>(null);
  const [promoVideoUrl, setPromoVideoUrl] = useState<string | null>(null);
  const [promoFileName, setPromoFileName] = useState<string | null>(null);
  const [isPromoMuted, setIsPromoMuted] = useState(true);

  // Interactive engagement bar, bursts & toasts
  const [engagement, setEngagement] = useState<EngagementState>({
    liked: false,
    subscribed: false,
    bellActive: false,
  });
  const [bursts, setBursts] = useState<BurstParticle[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Mathematical 16:9 locked stage scale factor (logical 1600x900)
  const [stageScale, setStageScale] = useState<number>(() =>
    Math.min(window.innerWidth / 1600, window.innerHeight / 900)
  );

  useEffect(() => {
    const handleResize = () => {
      setStageScale(Math.min(window.innerWidth / 1600, window.innerHeight / 900));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-save overlay config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [config]);

  // Toast helper
  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'cyan') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  // Audio equalizer levels (stylized wave or optional live mic)
  const handleMicError = useCallback(
    (msg: string) => pushToast(msg, 'crimson'),
    [pushToast]
  );
  const handleMicDisabled = useCallback(() => setMicReactive(false), []);
  const eqLevels = useAudioSpectrum({
    micReactive,
    performanceMode: config.performanceMode,
    onMicError: handleMicError,
    onMicDisabled: handleMicDisabled,
  });

  // Manage live webcam stream cleanly
  useEffect(() => {
    let cancelled = false;

    const stopWebcam = () => {
      if (webcamStreamRef.current) {
        webcamStreamRef.current.getTracks().forEach((track) => track.stop());
        webcamStreamRef.current = null;
      }
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = null;
      }
    };

    if (config.camSource !== 'webcam') {
      stopWebcam();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      pushToast('Webcam is unavailable in this browser. Using Gamer Avatar.', 'crimson');
      setConfig((prev) => ({ ...prev, camSource: 'default' }));
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        webcamStreamRef.current = stream;
        if (webcamVideoRef.current) {
          webcamVideoRef.current.srcObject = stream;
          webcamVideoRef.current.play().catch(() => {});
        }
      })
      .catch(() => {
        if (!cancelled) {
          pushToast('Camera permission denied or no webcam detected.', 'crimson');
          setConfig((prev) => ({ ...prev, camSource: 'default' }));
        }
      });

    return () => {
      cancelled = true;
      stopWebcam();
    };
  }, [config.camSource, pushToast]);

  // Revoke promo ObjectURL cleanly on unmount or replacement
  useEffect(() => {
    return () => {
      if (promoVideoUrl) URL.revokeObjectURL(promoVideoUrl);
    };
  }, [promoVideoUrl]);

  // Keep Escape key handy to close drawer or exit Stream Mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isDrawerOpen) setIsDrawerOpen(false);
        else if (isStreamMode) setIsStreamMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, isStreamMode]);

  const updateConfig = useCallback((patch: Partial<OverlayConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  // Load YouTube link
  const loadYouTubeLink = useCallback(
    (rawUrl: string) => {
      const parsed = parseYouTubeUrl(rawUrl);
      if (!parsed) {
        pushToast('Paste a valid YouTube Watch, Shorts, Live, or youtu.be link.', 'crimson');
        return false;
      }
      setActiveVideoId(parsed.videoId);
      setActiveEmbedUrl(parsed.embedUrl);
      setActiveWatchUrl(parsed.watchUrl);
      pushToast('Reaction video loaded & playing!', 'cyan');
      return true;
    },
    [pushToast]
  );

  const handlePlaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadYouTubeLink(urlInput);
  };

  const handleClearVideo = () => {
    setUrlInput('');
    setActiveVideoId(null);
    setActiveEmbedUrl(null);
    setActiveWatchUrl(null);
    pushToast('Screen cleared — ready for next link', 'cyan');
  };

  // Up Next queue handlers
  const handleAddQueueItem = (rawUrl: string, label: string): boolean => {
    const parsed = parseYouTubeUrl(rawUrl);
    if (!parsed) return false;
    const newItem: QueueItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      videoId: parsed.videoId,
      url: parsed.watchUrl,
      label: label || `Reaction #${config.upNextQueue.length + 1}`,
    };
    updateConfig({ upNextQueue: [...config.upNextQueue, newItem] });
    pushToast(`Queued "${newItem.label}"`, 'cyan');
    return true;
  };

  const handlePlayQueueItem = (item: QueueItem) => {
    setUrlInput(item.url);
    loadYouTubeLink(item.url);
  };

  const handlePlayNextQueued = () => {
    if (config.upNextQueue.length === 0) return;
    const currentIdx = config.upNextQueue.findIndex((q) => q.videoId === activeVideoId);
    const nextItem = config.upNextQueue[(currentIdx + 1) % config.upNextQueue.length];
    if (nextItem) handlePlayQueueItem(nextItem);
  };

  const handleRemoveQueueItem = (id: string) => {
    updateConfig({ upNextQueue: config.upNextQueue.filter((item) => item.id !== id) });
  };

  // Upload custom static avatar image
  const handleUploadAvatar = async (file: File) => {
    try {
      const dataUrl = await compressImageToDataUrl(file);
      updateConfig({ customAvatarDataUrl: dataUrl, camSource: 'image' });
      pushToast('Custom streamer avatar saved!', 'emerald');
    } catch {
      pushToast('Could not read that image file.', 'crimson');
    }
  };

  // Upload promo MP4 / WebM
  const handleUploadPromo = (file: File) => {
    if (promoVideoUrl) URL.revokeObjectURL(promoVideoUrl);
    const nextUrl = URL.createObjectURL(file);
    setPromoVideoUrl(nextUrl);
    setPromoFileName(file.name);
    setIsPromoMuted(true);
    pushToast(`Loaded promo: ${file.name}`, 'emerald');
  };

  const togglePromoMute = () => {
    setIsPromoMuted((prev) => {
      const next = !prev;
      if (promoVideoRef.current) promoVideoRef.current.muted = next;
      pushToast(next ? 'Promo video muted' : 'Promo video audio unmuted', 'cyan');
      return next;
    });
  };

  // Celebratory rising mini neon icon burst
  const spawnBurst = (
    e: React.MouseEvent<HTMLButtonElement>,
    symbol: string,
    color: string
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + 8;
    const created: BurstParticle[] = Array.from({ length: 9 }, (_, i) => {
      const spread = (Math.random() - 0.5) * 120;
      return {
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        x: originX + (Math.random() - 0.5) * 44,
        y: originY,
        symbol,
        color,
        bxMid: `${(spread * 0.45).toFixed(0)}px`,
        bxEnd: `${spread.toFixed(0)}px`,
        brotMid: `${((Math.random() - 0.5) * 28).toFixed(0)}deg`,
        brotEnd: `${((Math.random() - 0.5) * 52).toFixed(0)}deg`,
      };
    });
    setBursts((prev) => [...prev, ...created]);
    window.setTimeout(() => {
      const ids = new Set(created.map((p) => p.id));
      setBursts((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1050);
  };

  const handleLikeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextLiked = !engagement.liked;
    setEngagement((prev) => ({ ...prev, liked: nextLiked }));
    spawnBurst(e, '👍', '#00d2ff');
    pushToast(nextLiked ? 'Smash that LIKE! Thanks for the support!' : 'Like toggled off', 'cyan');
  };

  const handleCommentClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    spawnBurst(e, '💬', '#00d2ff');
    pushToast('Drop your reaction & video suggestions in live chat!', 'cyan');
  };

  const handleSubscribeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextSub = !engagement.subscribed;
    setEngagement((prev) => ({ ...prev, subscribed: nextSub }));
    spawnBurst(e, '❤️', '#ff003c');
    pushToast(
      nextSub
        ? `Subscribed to ${config.creatorName || 'LHORKAN MC'}!`
        : 'Subscription toggled off',
      'crimson'
    );
  };

  const handleShareClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const linkToCopy = activeWatchUrl || window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(linkToCopy).catch(() => {});
    }
    spawnBurst(e, '↪', '#00d2ff');
    pushToast(
      activeWatchUrl
        ? 'Copied YouTube reaction link to clipboard!'
        : 'No active video — copied overlay hub URL!',
      'cyan'
    );
  };

  const handleBellClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextBell = !engagement.bellActive;
    setEngagement((prev) => ({ ...prev, bellActive: nextBell }));
    spawnBurst(e, '🔔', '#ff003c');
    pushToast(
      nextBell ? 'All live notifications turned ON!' : 'Notifications silenced',
      'crimson'
    );
  };

  // Export single-file standalone HTML copy
  const handleExportStandaloneHtml = () => {
    const html = buildStandaloneHtml(config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = (config.creatorName || 'reaction-hub')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${slug || 'reaction-hub'}-streamyard-overlay.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast('Downloaded standalone single-file HTML overlay!', 'emerald');
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_CONFIG);
    setMicReactive(false);
    pushToast('Overlay reset to default settings', 'cyan');
  };

  const displayCreatorName = config.creatorName.trim() || 'LHORKAN MC';
  const displaySubtitle = config.subtitle.trim() || '▶ REACTION & WATCHING HUB';
  const displayPromoLabel = config.promoLabel.trim() || '⭐ FEATURED MEMBER / PROMO';

  return (
    <div
      className={`carbon-bg relative h-screen w-screen overflow-hidden ${
        config.performanceMode === 'chill' ? 'chill-mode' : ''
      }`}
    >
      {/* Full-viewport 60FPS Ember & Spark Canvas */}
      <EmberCanvas performanceMode={config.performanceMode} />

      {/* Top-Left Floating Broadcast Controls (Auto-Hideable in Stream Mode) */}
      {!isStreamMode ? (
        <div className="fixed top-3.5 left-4 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#00d2ff]/65 bg-[#0b101d]/88 px-3.5 py-1.5 text-xs font-bold tracking-wider text-slate-100 uppercase shadow-[0_0_16px_rgba(0,210,255,0.28)] backdrop-blur-md transition-all hover:border-[#00d2ff] hover:bg-[#0e1b30] hover:text-white whitespace-nowrap"
          >
            <Settings className="h-3.5 w-3.5 text-[#00d2ff]" />
            <span>Customize</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsDrawerOpen(false);
              setIsStreamMode(true);
              pushToast('Stream Mode ON — hover top-left corner to exit', 'cyan');
            }}
            className="flex items-center gap-1.5 rounded-full border border-[#ff003c]/70 bg-[#0b101d]/88 px-3.5 py-1.5 text-xs font-bold tracking-wider text-slate-100 uppercase shadow-[0_0_16px_rgba(255,0,60,0.3)] backdrop-blur-md transition-all hover:border-[#ff003c] hover:bg-[#240a14] hover:text-white whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5 text-[#ff003c]" />
            <span>Stream Mode</span>
          </button>
        </div>
      ) : (
        /* Subtle corner hover trigger to exit Stream Mode */
        <div className="group fixed top-0 left-0 z-30 flex h-14 w-44 items-start p-3">
          <button
            type="button"
            onClick={() => {
              setIsStreamMode(false);
              pushToast('Exited Stream Mode', 'cyan');
            }}
            className="flex items-center gap-1.5 rounded-full border border-[#ff003c]/70 bg-[#0b101d]/92 px-3 py-1.5 text-[11px] font-bold tracking-wider text-white uppercase opacity-0 shadow-[0_0_14px_rgba(255,0,60,0.45)] backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100 whitespace-nowrap"
          >
            <EyeOff className="h-3.5 w-3.5 text-[#ff003c]" />
            <span>Exit Stream Mode</span>
          </button>
        </div>
      )}

      {/* Centered Zero-Scroll 16:9 StreamYard Broadcast Stage (1600 x 900 logical) */}
      <div className="fixed inset-0 z-10 flex items-center justify-center overflow-hidden">
        <div
          style={{
            width: '1600px',
            height: '900px',
            transform: `scale(${stageScale})`,
            transformOrigin: 'center center',
          }}
          className="relative flex flex-col justify-between px-7 pt-2.5 pb-4 will-change-transform"
        >
          {/* ================= HEADER BAND (122px) ================= */}
          <header className="relative flex h-[122px] items-center justify-between px-6">
            {/* Top-Left Floating 3D Neon Headphones (pushed slightly inward to clear top-left pills) */}
            <div className="flex w-[260px] items-center justify-end pr-6 pt-3">
              <NeonHeadphonesGraphic />
            </div>

            {/* Top-Center Shimmering Metallic Silver Title + Flanking Cyan Equalizers + Red Ribbon */}
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-5">
                <EqualizerBars
                  levels={eqLevels}
                  variant="cyan"
                  count={11}
                  height={40}
                  barWidth={5}
                  gap={4}
                  mirror
                />
                <h1
                  data-text={displayCreatorName}
                  className="metallic-title max-w-[660px] truncate text-[64px] leading-none"
                >
                  {displayCreatorName}
                </h1>
                <EqualizerBars
                  levels={eqLevels}
                  variant="cyan"
                  count={11}
                  height={40}
                  barWidth={5}
                  gap={4}
                />
              </div>

              {/* Glowing Red Ribbon Banner */}
              <div
                className="ribbon-banner mt-1.5 bg-gradient-to-r from-[#88001f] via-[#ff003c] to-[#88001f] px-10 py-1 text-[19px] font-extrabold tracking-[0.14em] text-white uppercase shadow-[0_0_26px_rgba(255,0,60,0.72)]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {displaySubtitle}
              </div>
            </div>

            {/* Top-Right Floating Neon Clapperboard + YouTube Badge */}
            <div className="flex w-[260px] items-center justify-start pl-6 pt-2">
              <NeonClapperboardGraphic />
            </div>
          </header>

          {/* ================= MAIN 2-COLUMN ASYMMETRIC GRID (628px) ================= */}
          <main className="flex h-[628px] items-stretch gap-[22px]">
            {/* LEFT COLUMN (~66% — 1004px): Main 16:9 YouTube Screen + Integrated Metallic URL Bar */}
            <section className="flex w-[1004px] flex-col gap-[11px]">
              {/* Main YouTube Reaction Screen Frame (1004 x 565 -> 16:9 inner) */}
              <div className="neon-frame-main h-[565px] w-[1004px]">
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[10px] bg-[#050810]">
                  {activeEmbedUrl ? (
                    <iframe
                      key={activeEmbedUrl}
                      src={activeEmbedUrl}
                      title="YouTube Reaction Video Player"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    /* Default Idle State */
                    <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 bg-[radial-gradient(ellipse_at_center,rgba(255,0,60,0.12)_0%,rgba(5,8,16,0.96)_68%)] px-8 text-center">
                      {/* Subtle cyber reticle corner brackets */}
                      <div className="pointer-events-none absolute top-5 left-5 h-7 w-7 border-t-2 border-l-2 border-[#ff003c]/60" />
                      <div className="pointer-events-none absolute top-5 right-5 h-7 w-7 border-t-2 border-r-2 border-[#00d2ff]/60" />
                      <div className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b-2 border-l-2 border-[#00d2ff]/60" />
                      <div className="pointer-events-none absolute right-5 bottom-5 h-7 w-7 border-r-2 border-b-2 border-[#ff003c]/60" />

                      <div
                        className="flex h-[78px] w-[112px] items-center justify-center rounded-[22px] border border-[#ff4d79]/80 bg-gradient-to-br from-[#ff003c] via-[#d90429] to-[#7a001c]"
                        style={{
                          boxShadow:
                            '0 0 42px rgba(255, 0, 60, 0.7), 0 0 80px rgba(255, 0, 60, 0.25), inset 0 2px 0 rgba(255,255,255,0.45)',
                        }}
                      >
                        <Play className="ml-1.5 h-11 w-11 fill-white text-white" />
                      </div>

                      <div className="space-y-1.5">
                        <p
                          className="text-[28px] font-extrabold tracking-wide text-white uppercase"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Paste a YouTube link below to start reacting
                        </p>
                        <p className="text-sm font-medium text-slate-400">
                          Supports YouTube Watch, Shorts, Live Streams, Embeds &amp; youtu.be links
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Integrated Metallic URL Bar Directly Below Left Frame (52px) */}
              <form
                onSubmit={handlePlaySubmit}
                className={`armor-bevel flex h-[52px] w-full items-center gap-2.5 rounded-xl px-3 transition-opacity duration-200 ${
                  isStreamMode
                    ? 'opacity-20 hover:opacity-100 focus-within:opacity-100'
                    : 'opacity-100'
                }`}
              >
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste YouTube Link Here..."
                  aria-label="YouTube Video URL"
                  className="h-[38px] flex-1 rounded-full border-2 border-[#00d2ff]/40 bg-white px-4 text-[14px] font-semibold text-slate-900 placeholder-slate-400 shadow-inner outline-none transition-colors focus:border-[#ff003c]"
                />

                <button
                  type="submit"
                  className="flex h-[38px] items-center gap-1.5 rounded-full border border-[#ff5c82]/80 bg-gradient-to-b from-[#ff1e56] to-[#c9002f] px-6 text-[18px] font-extrabold tracking-wider text-white uppercase shadow-[0_0_20px_rgba(255,0,60,0.65)] transition-all hover:brightness-110 active:scale-95 whitespace-nowrap"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>PLAY</span>
                </button>

                {config.upNextQueue.length > 0 && (
                  <button
                    type="button"
                    onClick={handlePlayNextQueued}
                    title="Play next video from Up Next queue"
                    className="flex h-[38px] items-center gap-1 rounded-full border border-[#00d2ff]/60 bg-[#0b1b30] px-3.5 text-xs font-bold tracking-wide text-[#7dd3fc] uppercase transition-all hover:border-[#00d2ff] hover:bg-[#0f294a] hover:text-white whitespace-nowrap"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    <span>Next</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClearVideo}
                  className="flex h-[38px] items-center gap-1 rounded-full border border-slate-600/70 bg-slate-900/90 px-4 text-xs font-bold tracking-wide text-slate-300 uppercase transition-colors hover:border-slate-400 hover:text-white whitespace-nowrap"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </form>
            </section>

            {/* RIGHT COLUMN (~34% — 518px): Stacked Dual Strict 16:9 Boxes */}
            <aside className="flex w-[518px] flex-col gap-[20px]">
              {/* TOP BOX: Streamer Cam Frame (518 x 304 -> strict 16:9 inner) */}
              <div className="neon-frame-cam h-[304px] w-[518px]">
                <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#060911]">
                  {/* Source 1: Live Webcam */}
                  <video
                    ref={webcamVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`h-full w-full object-cover ${
                      config.camSource === 'webcam' ? 'block' : 'hidden'
                    }`}
                    style={{ transform: 'scaleX(-1)' }}
                  />

                  {/* Source 2: Uploaded Custom Static Image */}
                  {config.camSource === 'image' && config.customAvatarDataUrl && (
                    <img
                      src={config.customAvatarDataUrl}
                      alt={`${displayCreatorName} custom avatar`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}

                  {/* Source 3: Default Neon Gamer Silhouette (with SVG fallback) */}
                  {(config.camSource === 'default' ||
                    (config.camSource === 'image' && !config.customAvatarDataUrl)) &&
                    (!defaultImgFailed ? (
                      <img
                        src={DEFAULT_AVATAR_IMAGE}
                        alt="Neon cyberpunk gamer silhouette"
                        referrerPolicy="no-referrer"
                        onError={() => setDefaultImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <DefaultGamerSvgFallback />
                    ))}

                  {/* Bottom contrast scrim behind nameplate */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  {/* Bottom Border Glowing Red Nameplate flanked by animated red equalizer bars */}
                  <div className="absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-t-xl border border-b-0 border-[#ff6b8f]/75 bg-gradient-to-r from-[#88001f]/95 via-[#ff003c]/95 to-[#88001f]/95 px-5 py-1 shadow-[0_0_24px_rgba(255,0,60,0.85)]">
                    <EqualizerBars
                      levels={eqLevels}
                      variant="crimson"
                      count={6}
                      height={18}
                      barWidth={3.5}
                      gap={2.5}
                      mirror
                    />
                    <span
                      className="max-w-[260px] truncate text-[21px] leading-none font-extrabold tracking-[0.1em] text-white uppercase"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {displayCreatorName}
                    </span>
                    <EqualizerBars
                      levels={eqLevels}
                      variant="crimson"
                      count={6}
                      height={18}
                      barWidth={3.5}
                      gap={2.5}
                    />
                  </div>
                </div>
              </div>

              {/* BOTTOM BOX: Member / Sponsor Promo MP4 Box (518 x 304 -> strict 16:9 inner) */}
              <div className="neon-frame-promo group h-[304px] w-[518px]">
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[10px] bg-[#060911]">
                  {/* Top Centered Editable Promo Badge */}
                  <div
                    className="absolute top-0 left-1/2 z-20 max-w-[92%] -translate-x-1/2 truncate rounded-b-xl border border-t-0 border-white/35 bg-gradient-to-r from-[#7e22ce] via-[#e11d9a] to-[#0284c7] px-5 py-1 text-[15px] leading-none font-extrabold tracking-[0.1em] text-white uppercase shadow-[0_4px_20px_rgba(225,29,154,0.6)]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {displayPromoLabel}
                  </div>

                  {/* Hidden quick MP4 file picker */}
                  <input
                    ref={promoQuickInputRef}
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadPromo(file);
                      e.target.value = '';
                    }}
                  />

                  {promoVideoUrl ? (
                    <video
                      ref={promoVideoRef}
                      src={promoVideoUrl}
                      autoPlay
                      loop
                      muted={isPromoMuted}
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    /* Clean Idle Promo Slot */
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,rgba(225,29,154,0.14)_0%,rgba(6,9,17,0.96)_72%)] px-6 pt-5 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#e11d9a]/50 bg-[#e11d9a]/12 text-[#f472b6] shadow-[0_0_20px_rgba(225,29,154,0.3)]">
                        <FolderUp className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <p
                          className="text-[20px] font-extrabold tracking-wide text-white uppercase"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          16:9 Member &amp; Sponsor Promo
                        </p>
                        {!isStreamMode && (
                          <p className="text-xs text-slate-400">
                            Upload a local .MP4 or .WebM clip — autoplays on muted loop
                          </p>
                        )}
                      </div>
                      {!isStreamMode && (
                        <button
                          type="button"
                          onClick={() => promoQuickInputRef.current?.click()}
                          className="mt-0.5 flex items-center gap-1.5 rounded-lg border border-[#e11d9a]/75 bg-[#e11d9a]/20 px-4 py-1.5 text-xs font-bold tracking-wide text-white uppercase shadow-[0_0_16px_rgba(225,29,154,0.35)] transition-all hover:bg-[#e11d9a]/35 whitespace-nowrap"
                        >
                          <FolderUp className="h-3.5 w-3.5" />
                          <span>Upload Promo MP4</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Subtle Hover Overlay Controls (Mute/Unmute, Loop Indicator, Upload/Change MP4) */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pt-8 pb-2.5 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
                    <div className="flex items-center gap-2">
                      {promoVideoUrl && (
                        <button
                          type="button"
                          onClick={togglePromoMute}
                          className="flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#0b101d]/90 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#00d2ff]"
                        >
                          {isPromoMuted ? (
                            <>
                              <VolumeX className="h-3.5 w-3.5 text-[#ff4d79]" />
                              <span>Muted</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5 text-[#00d2ff]" />
                              <span>Audio On</span>
                            </>
                          )}
                        </button>
                      )}
                      <span className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#0b101d]/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300">
                        <Repeat className="h-3 w-3 text-[#00d2ff]" />
                        <span>Auto Loop</span>
                      </span>
                    </div>

                    {/* Quick Upload/Change MP4 button — auto-hides in Stream Mode */}
                    {!isStreamMode && (
                      <button
                        type="button"
                        onClick={() => promoQuickInputRef.current?.click()}
                        className="flex items-center gap-1.5 rounded-lg border border-[#e11d9a]/70 bg-[#1a0b24]/92 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#e11d9a]/40 whitespace-nowrap"
                      >
                        <FolderUp className="h-3.5 w-3.5 text-[#f472b6]" />
                        <span>Upload/Change MP4</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </main>

          {/* ================= BOTTOM ACTION BAR & CORNER SPECTRUMS (104px) ================= */}
          <footer className="relative flex h-[104px] items-end justify-between pt-2">
            {/* Bottom-Left Pink/Magenta-to-Blue Digital Spectrum Equalizer */}
            <div className="flex items-end pb-1">
              <EqualizerBars
                levels={eqLevels}
                variant="spectrum"
                count={18}
                height={74}
                barWidth={7}
                gap={5}
              />
            </div>

            {/* Centered Row of 5 Beveled Neon Gaming Buttons */}
            <div className="mb-2 flex items-center gap-3.5">
              {/* 1. LIKE (Neon Blue glow, toggles active state) */}
              <button
                type="button"
                onClick={handleLikeClick}
                aria-pressed={engagement.liked}
                className={`cyber-btn flex items-center gap-2 border px-7 py-3 text-[21px] font-extrabold uppercase whitespace-nowrap ${
                  engagement.liked
                    ? 'border-[#7dd3fc] bg-gradient-to-b from-[#00d2ff] to-[#0284c7] text-slate-950 shadow-[0_0_28px_rgba(0,210,255,0.85)]'
                    : 'border-[#00d2ff]/70 bg-gradient-to-b from-[#0d2744] to-[#081326] text-[#e0f2fe] shadow-[0_0_18px_rgba(0,210,255,0.34)]'
                }`}
              >
                <ThumbsUp
                  className={`h-5 w-5 ${engagement.liked ? 'fill-slate-950' : ''}`}
                />
                <span>{engagement.liked ? 'LIKED' : 'LIKE'}</span>
              </button>

              {/* 2. COMMENT (Neon Blue glow) */}
              <button
                type="button"
                onClick={handleCommentClick}
                className="cyber-btn flex items-center gap-2 border border-[#00d2ff]/70 bg-gradient-to-b from-[#0d2744] to-[#081326] px-7 py-3 text-[21px] font-extrabold text-[#e0f2fe] uppercase shadow-[0_0_18px_rgba(0,210,255,0.34)] whitespace-nowrap"
              >
                <MessageSquare className="h-5 w-5 text-[#00d2ff]" />
                <span>COMMENT</span>
              </button>

              {/* 3. SUBSCRIBE (Larger Center Button, Breathing Neon Red Glow, toggles to SUBSCRIBED) */}
              <button
                type="button"
                onClick={handleSubscribeClick}
                aria-pressed={engagement.subscribed}
                className={`cyber-btn btn-subscribe-breathe flex items-center gap-2.5 border px-10 py-3.5 text-[26px] font-extrabold uppercase whitespace-nowrap ${
                  engagement.subscribed
                    ? 'border-[#fda4af] bg-gradient-to-b from-[#be123c] to-[#7f1d1d] text-white'
                    : 'border-[#ff6b8f] bg-gradient-to-b from-[#ff1e56] via-[#e11d48] to-[#9f1239] text-white'
                }`}
              >
                <Play className="h-6 w-6 fill-white" />
                <span>{engagement.subscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}</span>
              </button>

              {/* 4. SHARE (Neon Blue glow, copies current YouTube URL) */}
              <button
                type="button"
                onClick={handleShareClick}
                className="cyber-btn flex items-center gap-2 border border-[#00d2ff]/70 bg-gradient-to-b from-[#0d2744] to-[#081326] px-7 py-3 text-[21px] font-extrabold text-[#e0f2fe] uppercase shadow-[0_0_18px_rgba(0,210,255,0.34)] whitespace-nowrap"
              >
                <Share2 className="h-5 w-5 text-[#00d2ff]" />
                <span>SHARE</span>
              </button>

              {/* 5. BELL Notification Icon (Neon Red glow, toggles active state) */}
              <button
                type="button"
                onClick={handleBellClick}
                aria-label="Toggle notification bell"
                aria-pressed={engagement.bellActive}
                className={`cyber-btn flex items-center justify-center border px-6 py-3 text-[21px] font-extrabold uppercase ${
                  engagement.bellActive
                    ? 'border-[#fda4af] bg-gradient-to-b from-[#ff1e56] to-[#be123c] text-white shadow-[0_0_28px_rgba(255,0,60,0.88)]'
                    : 'border-[#ff003c]/75 bg-gradient-to-b from-[#3b0a18] to-[#1a0710] text-[#ffe4e6] shadow-[0_0_18px_rgba(255,0,60,0.42)]'
                }`}
              >
                <Bell
                  className={`h-6 w-6 ${engagement.bellActive ? 'fill-white text-white' : 'text-[#ff4d79]'}`}
                />
              </button>
            </div>

            {/* Bottom-Right Pink/Magenta-to-Blue Digital Spectrum Equalizer */}
            <div className="flex items-end pb-1">
              <EqualizerBars
                levels={eqLevels}
                variant="spectrum"
                count={18}
                height={74}
                barWidth={7}
                gap={5}
                mirror
              />
            </div>
          </footer>
        </div>
      </div>

      {/* Left-Side Customization Drawer (Full Native Resolution Overlay) */}
      <CustomizeDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        config={config}
        onUpdateConfig={updateConfig}
        onUploadAvatar={handleUploadAvatar}
        onUploadPromo={handleUploadPromo}
        promoFileName={promoFileName}
        micReactive={micReactive}
        onToggleMicReactive={() => {
          setMicReactive((prev) => {
            const next = !prev;
            if (next) pushToast('Requesting microphone for live audio equalizers...', 'cyan');
            else pushToast('Switched to stylized equalizer waves', 'cyan');
            return next;
          });
        }}
        activeVideoId={activeVideoId}
        onPlayQueueItem={handlePlayQueueItem}
        onAddQueueItem={handleAddQueueItem}
        onRemoveQueueItem={handleRemoveQueueItem}
        onExportStandaloneHtml={handleExportStandaloneHtml}
        onResetDefaults={handleResetDefaults}
      />

      {/* Celebratory Floating Mini Neon Burst Particles */}
      {bursts.map((p) => (
        <div
          key={p.id}
          aria-hidden="true"
          className="burst-particle text-2xl"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              textShadow: `0 0 14px ${p.color}`,
              '--bx-mid': p.bxMid,
              '--bx-end': p.bxEnd,
              '--brot-mid': p.brotMid,
              '--brot-end': p.brotEnd,
            } as React.CSSProperties
          }
        >
          {p.symbol}
        </div>
      ))}

      {/* Sleek Broadcast Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-4 right-5 z-50 flex flex-col items-end gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.7)] backdrop-blur-md ${
              toast.tone === 'crimson'
                ? 'border-[#ff003c]/80 bg-[#1f0812]/92 shadow-[0_0_20px_rgba(255,0,60,0.35)]'
                : toast.tone === 'emerald'
                  ? 'border-emerald-400/75 bg-[#081f18]/92 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                  : 'border-[#00d2ff]/80 bg-[#081729]/92 shadow-[0_0_20px_rgba(0,210,255,0.35)]'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
