import React, { useRef, useState } from 'react';
import {
  Camera,
  Cpu,
  Download,
  Film,
  Image as ImageIcon,
  ListVideo,
  Mic,
  MicOff,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { CamSource, OverlayConfig, PerformanceMode, QueueItem } from '../types';
import { parseYouTubeUrl } from '../utils/youtube';

interface CustomizeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: OverlayConfig;
  onUpdateConfig: (patch: Partial<OverlayConfig>) => void;
  onUploadAvatar: (file: File) => void;
  onUploadPromo: (file: File) => void;
  promoFileName: string | null;
  micReactive: boolean;
  onToggleMicReactive: () => void;
  activeVideoId: string | null;
  onPlayQueueItem: (item: QueueItem) => void;
  onAddQueueItem: (url: string, label: string) => boolean;
  onRemoveQueueItem: (id: string) => void;
  onExportStandaloneHtml: () => void;
  onResetDefaults: () => void;
}

export function CustomizeDrawer({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onUploadAvatar,
  onUploadPromo,
  promoFileName,
  micReactive,
  onToggleMicReactive,
  activeVideoId,
  onPlayQueueItem,
  onAddQueueItem,
  onRemoveQueueItem,
  onExportStandaloneHtml,
  onResetDefaults,
}: CustomizeDrawerProps) {
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const promoInputRef = useRef<HTMLInputElement | null>(null);
  const [queueUrl, setQueueUrl] = useState('');
  const [queueLabel, setQueueLabel] = useState('');
  const [queueError, setQueueError] = useState<string | null>(null);

  const handleAddQueue = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYouTubeUrl(queueUrl);
    if (!parsed) {
      setQueueError('Paste a valid YouTube video, Shorts, or Live link.');
      return;
    }
    const ok = onAddQueueItem(queueUrl, queueLabel.trim());
    if (ok) {
      setQueueUrl('');
      setQueueLabel('');
      setQueueError(null);
    }
  };

  const handleCamSourceClick = (source: CamSource) => {
    if (source === 'image' && !config.customAvatarDataUrl) {
      avatarInputRef.current?.click();
      return;
    }
    onUpdateConfig({ camSource: source });
  };

  return (
    <>
      {/* Subtle backdrop scrim when open */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-opacity duration-200 ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Left-side glass-carbon customization drawer */}
      <aside
        aria-label="Customize Broadcast Overlay"
        className={`fixed top-0 left-0 z-50 flex h-screen w-[390px] max-w-[92vw] flex-col border-r border-[#00d2ff]/30 bg-[#0b101d]/96 text-slate-100 shadow-[8px_0_40px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-4">
          <div>
            <h2
              className="text-xl font-extrabold tracking-wider text-white uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Broadcast Studio Setup
            </h2>
            <p className="text-xs text-slate-400">Changes update live &amp; auto-save locally</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize drawer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/90 text-slate-300 transition-colors hover:border-[#ff003c] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="drawer-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Section 1: Channel Branding */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#00d2ff] uppercase">
              Channel Identity
            </h3>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">Channel / Creator Name</span>
              <input
                type="text"
                maxLength={28}
                value={config.creatorName}
                onChange={(e) => onUpdateConfig({ creatorName: e.target.value })}
                placeholder="LHORKAN MC"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070b14] px-3 py-2 text-sm font-medium text-white placeholder-slate-500 outline-none transition-colors focus:border-[#00d2ff]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">Header Subtitle Ribbon</span>
              <input
                type="text"
                maxLength={44}
                value={config.subtitle}
                onChange={(e) => onUpdateConfig({ subtitle: e.target.value })}
                placeholder="▶ REACTION & WATCHING HUB"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070b14] px-3 py-2 text-sm font-medium text-white placeholder-slate-500 outline-none transition-colors focus:border-[#ff003c]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">Promo Box Header Label</span>
              <input
                type="text"
                maxLength={40}
                value={config.promoLabel}
                onChange={(e) => onUpdateConfig({ promoLabel: e.target.value })}
                placeholder="⭐ FEATURED MEMBER / PROMO"
                className="w-full rounded-lg border border-slate-700/90 bg-[#070b14] px-3 py-2 text-sm font-medium text-white placeholder-slate-500 outline-none transition-colors focus:border-[#e11d9a]"
              />
            </label>
          </section>

          <hr className="border-slate-800/80" />

          {/* Section 2: Streamer Cam / Avatar */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#00d2ff] uppercase">
              Streamer Cam Source (16:9)
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'default', label: 'Gamer Avatar', icon: User },
                  { id: 'webcam', label: 'Live Webcam', icon: Camera },
                  { id: 'image', label: 'Custom Image', icon: ImageIcon },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = config.camSource === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleCamSourceClick(id)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-all ${
                      active
                        ? 'border-[#00d2ff] bg-[#00d2ff]/15 text-white shadow-[0_0_14px_rgba(0,210,255,0.28)]'
                        : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadAvatar(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#00d2ff] hover:text-white"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[#00d2ff]" />
                <span>{config.customAvatarDataUrl ? 'Replace Custom Image' : 'Upload Custom Image'}</span>
              </button>
              {config.customAvatarDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ customAvatarDataUrl: null, camSource: 'default' })}
                  className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-2 text-xs text-slate-400 transition-colors hover:border-[#ff003c] hover:text-[#ff003c]"
                  title="Remove custom avatar"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* Section 3: Member / Sponsor Promo MP4 */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wider text-[#e11d9a] uppercase">
              Member / Sponsor Promo Video
            </h3>
            <input
              ref={promoInputRef}
              type="file"
              accept="video/mp4,video/webm"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadPromo(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => promoInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#e11d9a]/50 bg-[#e11d9a]/12 px-3 py-2.5 text-xs font-semibold text-white transition-all hover:border-[#e11d9a] hover:bg-[#e11d9a]/22"
            >
              <Film className="h-4 w-4 text-[#f472b6]" />
              <span>{promoFileName ? 'Change Promo MP4 / WebM' : 'Upload Promo MP4 / WebM'}</span>
            </button>
            {promoFileName && (
              <p className="truncate text-xs text-slate-400">
                Loaded: <span className="font-medium text-slate-200">{promoFileName}</span>
              </p>
            )}
          </section>

          <hr className="border-slate-800/80" />

          {/* Section 4: Audio & Performance Modes */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#00d2ff] uppercase">
              Audio Equalizers &amp; Performance
            </h3>

            {/* Mic Reactive Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                {micReactive ? (
                  <Mic className="h-4 w-4 text-[#ff003c]" />
                ) : (
                  <MicOff className="h-4 w-4 text-slate-400" />
                )}
                <div>
                  <div className="text-xs font-semibold text-white">Mic-Reactive Equalizers</div>
                  <div className="text-[11px] text-slate-400">
                    {micReactive ? 'Live microphone audio active' : 'Stylized synthetic wave'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={micReactive}
                onClick={onToggleMicReactive}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  micReactive ? 'bg-[#ff003c]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                    micReactive ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Performance Mode Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Cpu className="h-3.5 w-3.5 text-[#00d2ff]" />
                <span>Performance Mode</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'high', label: 'High Energy FX (60FPS)' },
                    { id: 'chill', label: 'Chill / Low CPU' },
                  ] as { id: PerformanceMode; label: string }[]
                ).map(({ id, label }) => {
                  const active = config.performanceMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onUpdateConfig({ performanceMode: id })}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#ff003c] bg-[#ff003c]/18 text-white shadow-[0_0_12px_rgba(255,0,60,0.3)]'
                          : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* Section 5: Up Next Reaction Queue */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#00d2ff] uppercase">
                <ListVideo className="h-3.5 w-3.5" />
                <span>Up Next Queue</span>
              </div>
              <span
                className="text-xs text-slate-400"
                style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
              >
                {config.upNextQueue.length} queued
              </span>
            </div>

            <form onSubmit={handleAddQueue} className="space-y-2">
              <input
                type="text"
                value={queueUrl}
                onChange={(e) => {
                  setQueueUrl(e.target.value);
                  if (queueError) setQueueError(null);
                }}
                placeholder="Paste YouTube URL to queue..."
                className="w-full rounded-lg border border-slate-700/90 bg-[#070b14] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00d2ff]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={36}
                  value={queueLabel}
                  onChange={(e) => setQueueLabel(e.target.value)}
                  placeholder="Optional title (e.g. Match Finals)"
                  className="flex-1 rounded-lg border border-slate-700/90 bg-[#070b14] px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00d2ff]"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1 rounded-lg bg-[#00d2ff] px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-[#38e0ff] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {queueError && <p className="text-[11px] text-[#ff4d79]">{queueError}</p>}
            </form>

            {config.upNextQueue.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-800 px-3 py-3 text-center text-xs text-slate-500">
                Queue reaction links before going live to switch videos in one click.
              </p>
            ) : (
              <div className="space-y-1.5">
                {config.upNextQueue.map((item, index) => {
                  const isPlaying = activeVideoId === item.videoId;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                        isPlaying
                          ? 'border-[#ff003c]/80 bg-[#ff003c]/12'
                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onPlayQueueItem(item)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span
                          className="text-[11px] text-slate-500"
                          style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <Play className="h-3.5 w-3.5 shrink-0 text-[#ff003c]" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {item.label || `YouTube Video`}
                          </div>
                          <div
                            className="truncate text-[10px] text-slate-400"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            {item.videoId}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveQueueItem(item.id)}
                        aria-label={`Remove ${item.label || item.videoId}`}
                        className="rounded p-1 text-slate-500 transition-colors hover:text-[#ff003c]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions: Export Standalone Single-File HTML & Reset */}
        <div className="space-y-2 border-t border-slate-800/90 bg-[#070b14]/95 px-5 py-4">
          <button
            type="button"
            onClick={onExportStandaloneHtml}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#00d2ff]/70 bg-gradient-to-r from-[#0099cc] to-[#00d2ff] px-4 py-2.5 text-xs font-bold tracking-wide text-slate-950 uppercase shadow-[0_0_18px_rgba(0,210,255,0.3)] transition-all hover:brightness-110"
          >
            <Download className="h-4 w-4" />
            <span>Download Standalone HTML</span>
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-transparent px-3 py-1.5 text-[11px] font-medium text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Overlay Defaults</span>
          </button>
        </div>
      </aside>
    </>
  );
}
