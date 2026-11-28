import type { OverlayConfig } from '../types';

function escapeScriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Builds a complete, self-contained single-file HTML/CSS/JS broadcast overlay
 * with the creator's current profile, avatar, and queue safely baked in.
 */
export function buildStandaloneHtml(config: OverlayConfig): string {
  const safeName = escapeHtml(config.creatorName || 'LHORKAN MC');
  const safeSub = escapeHtml(config.subtitle || '▶ REACTION & WATCHING HUB');
  const safePromo = escapeHtml(config.promoLabel || '⭐ FEATURED MEMBER / PROMO');
  const bakedConfigJson = escapeScriptJson({
    creatorName: config.creatorName || 'LHORKAN MC',
    subtitle: config.subtitle || '▶ REACTION & WATCHING HUB',
    promoLabel: config.promoLabel || '⭐ FEATURED MEMBER / PROMO',
    camSource: config.camSource === 'webcam' ? 'default' : config.camSource,
    customAvatarDataUrl: config.customAvatarDataUrl,
    performanceMode: config.performanceMode,
    upNextQueue: config.upNextQueue,
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<title>${safeName} — Reaction &amp; Promo Hub</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
<style>
@property --chase-angle { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 100vw; height: 100vh; overflow: hidden;
  background: #07090f; color: #f1f5f9;
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  user-select: none;
}
input { user-select: text; }
.carbon-bg {
  position: fixed; inset: 0;
  background-color: #07090f;
  background-image:
    radial-gradient(circle at 12% 18%, rgba(255,0,60,.14), transparent 42%),
    radial-gradient(circle at 88% 18%, rgba(0,210,255,.14), transparent 42%),
    radial-gradient(circle at 50% 95%, rgba(225,29,154,.1), transparent 48%),
    linear-gradient(27deg, #0b0f19 5px, transparent 5px),
    linear-gradient(207deg, #0b0f19 5px, transparent 5px),
    linear-gradient(27deg, #101624 5px, transparent 5px),
    linear-gradient(207deg, #101624 5px, transparent 5px),
    linear-gradient(90deg, #090d16 10px, transparent 10px),
    linear-gradient(#0c111d 25%, #090d16 25%, #090d16 50%, transparent 50%, transparent 75%, #0f1524 75%, #0f1524);
  background-size: 100% 100%,100% 100%,100% 100%,20px 20px,20px 20px,20px 20px,20px 20px,20px 20px,20px 20px;
  background-position: 0 0,0 0,0 0,0 5px,10px 0,0 10px,10px 5px,0 0,0 0;
}
#embers { position: fixed; inset: 0; pointer-events: none; z-index: 1; }
.stage-wrap {
  position: fixed; inset: 0; z-index: 5;
  display: flex; align-items: center; justify-content: center;
}
.stage {
  width: 1600px; height: 900px; position: relative;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 12px 28px 16px;
  transform-origin: center center;
}
@keyframes chaseSpin { from { --chase-angle: 0deg; } to { --chase-angle: 360deg; } }
.frame {
  position: relative; border-radius: 14px; padding: 5px;
  background: linear-gradient(145deg, #25304a, #0d121e 50%, #1d2740);
  box-shadow: 0 18px 42px rgba(0,0,0,.72), inset 0 1px 0 rgba(255,255,255,.22);
}
.frame::before {
  content: ""; position: absolute; inset: 0; border-radius: 14px; padding: 3px;
  animation: chaseSpin 4.2s linear infinite;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
}
.frame-main::before { background: conic-gradient(from var(--chase-angle), #ff003c 0deg, #ff4d79 40deg, rgba(255,0,60,.14) 85deg, rgba(0,210,255,.14) 140deg, #00d2ff 185deg, #70ecff 220deg, rgba(0,210,255,.16) 275deg, #ff003c 360deg); }
.frame-cam::before { animation-duration: 3.6s; background: conic-gradient(from var(--chase-angle), #00d2ff 0deg, #66e8ff 42deg, rgba(0,210,255,.12) 95deg, #ff003c 195deg, #ff5c82 230deg, rgba(255,0,60,.14) 295deg, #00d2ff 360deg); }
.frame-promo::before { animation-duration: 4.8s; animation-direction: reverse; background: conic-gradient(from var(--chase-angle), #c026d3 0deg, #f43f5e 48deg, rgba(192,38,211,.14) 105deg, #00d2ff 175deg, #60a5fa 220deg, #ff003c 320deg, #c026d3 360deg); }
body.chill .frame::before { animation-duration: 7s; }
.header { height: 118px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: relative; }
.header-center { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.title-row { display: flex; align-items: center; gap: 18px; }
@keyframes shimmer { 0% { background-position: -160% 0; } 42% { background-position: 180% 0; } 100% { background-position: 180% 0; } }
.metallic-title {
  font-family: "Barlow Condensed", sans-serif; font-weight: 800; font-size: 62px; line-height: 1;
  letter-spacing: .06em; text-transform: uppercase; position: relative;
  background: linear-gradient(180deg,#fff,#e2e8f0 32%,#94a3b8 54%,#f8fafc 74%,#64748b);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 3px 0 #090d16) drop-shadow(0 6px 18px rgba(0,210,255,.25));
}
.metallic-title::after {
  content: attr(data-text); position: absolute; inset: 0;
  background: linear-gradient(112deg, transparent 24%, rgba(255,255,255,.95) 48%, rgba(0,210,255,.75) 52%, transparent 72%);
  background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: shimmer 4s ease-in-out infinite;
}
.ribbon {
  font-family: "Barlow Condensed", sans-serif; font-weight: 800; font-size: 19px; letter-spacing: .12em;
  text-transform: uppercase; color: #fff; padding: 4px 36px;
  background: linear-gradient(90deg, #9f1239, #ff003c 50%, #9f1239);
  clip-path: polygon(16px 0%, calc(100% - 16px) 0%, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0% 50%);
  box-shadow: 0 0 22px rgba(255,0,60,.65);
}
@keyframes levitate { 0%,100%{transform:translateY(0) rotate(-3deg);} 50%{transform:translateY(-8px) rotate(2deg);} }
@keyframes levitateAlt { 0%,100%{transform:translateY(-2px) rotate(3deg);} 50%{transform:translateY(7px) rotate(-2deg);} }
.float-l { animation: levitate 4.4s ease-in-out infinite; filter: drop-shadow(0 0 14px rgba(0,210,255,.55)); }
.float-r { animation: levitateAlt 4.9s ease-in-out infinite; display: flex; align-items: center; gap: 10px; filter: drop-shadow(0 0 14px rgba(255,0,60,.5)); }
.grid { display: flex; gap: 22px; height: 628px; }
.col-left { width: 1004px; display: flex; flex-direction: column; gap: 11px; }
.col-right { width: 518px; display: flex; flex-direction: column; gap: 20px; }
.main-screen { width: 1004px; height: 565px; }
.screen-inner {
  width: 100%; height: 100%; border-radius: 10px; overflow: hidden;
  background: #060911; position: relative; display: flex; align-items: center; justify-content: center;
}
.screen-inner iframe, .screen-inner video, .screen-inner img { width: 100%; height: 100%; border: 0; object-fit: cover; display: block; }
.url-bar {
  height: 52px; border-radius: 12px; padding: 6px 10px;
  display: flex; align-items: center; gap: 10px;
  background: linear-gradient(180deg, #1a2338, #0d1320 55%, #090d16);
  border: 1px solid rgba(148,163,184,.24);
  transition: opacity 220ms ease;
}
body.stream-mode .url-bar { opacity: .24; }
body.stream-mode .url-bar:hover, body.stream-mode .url-bar:focus-within { opacity: 1; }
.url-input {
  flex: 1; height: 38px; border-radius: 999px; border: 2px solid rgba(0,210,255,.35);
  background: #ffffff; color: #0f172a; padding: 0 16px; font-size: 14px; font-weight: 600; outline: none;
}
.url-input:focus { border-color: #ff003c; }
.btn-play {
  height: 38px; padding: 0 22px; border: 0; border-radius: 999px; cursor: pointer;
  background: linear-gradient(180deg, #ff2a5f, #d90429); color: #fff;
  font-family: "Barlow Condensed", sans-serif; font-weight: 800; font-size: 18px; letter-spacing: .08em;
  box-shadow: 0 0 18px rgba(255,0,60,.6);
}
.btn-clear {
  height: 38px; padding: 0 14px; border-radius: 999px; cursor: pointer;
  border: 1px solid rgba(148,163,184,.35); background: #0f172a; color: #cbd5e1;
  font-size: 13px; font-weight: 600;
}
.side-box { width: 518px; height: 304px; }
.nameplate {
  position: absolute; bottom: -2px; left: 50%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 10px; padding: 4px 18px; border-radius: 8px 8px 0 0;
  background: linear-gradient(90deg, rgba(136,0,31,.94), rgba(255,0,60,.94), rgba(136,0,31,.94));
  border: 1px solid rgba(255,120,150,.7); border-bottom: 0;
  box-shadow: 0 0 18px rgba(255,0,60,.7);
  white-space: nowrap;
}
.nameplate-text { font-family: "Barlow Condensed", sans-serif; font-weight: 800; font-size: 20px; letter-spacing: .08em; text-transform: uppercase; color: #fff; }
.promo-badge {
  position: absolute; top: 0; left: 50%; transform: translateX(-50%); z-index: 6;
  padding: 3px 16px; border-radius: 0 0 10px 10px;
  background: linear-gradient(90deg, #9333ea, #e11d9a, #0284c7);
  font-family: "Barlow Condensed", sans-serif; font-weight: 800; font-size: 15px; letter-spacing: .09em;
  color: #fff; text-transform: uppercase; white-space: nowrap;
  box-shadow: 0 4px 16px rgba(225,29,154,.5);
}
.promo-hover {
  position: absolute; inset: 0; z-index: 5; background: rgba(6,9,17,.58);
  display: flex; align-items: flex-end; justify-content: space-between; padding: 12px;
  opacity: 0; transition: opacity 180ms ease;
}
.side-box:hover .promo-hover { opacity: 1; }
.promo-ctrl-btn {
  border: 1px solid rgba(255,255,255,.3); background: rgba(15,23,42,.88); color: #fff;
  padding: 6px 11px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer;
}
body.stream-mode .hide-in-stream { display: none !important; }
.bottom-bar { height: 96px; display: flex; align-items: flex-end; justify-content: space-between; padding-bottom: 4px; }
.actions { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }
.cyber-btn {
  border: 1px solid rgba(0,210,255,.65); background: linear-gradient(180deg, #0c233b, #081324);
  color: #e0f2fe; padding: 11px 24px; cursor: pointer;
  font-family: "Barlow Condensed", sans-serif; font-weight: 800; font-size: 20px; letter-spacing: .07em;
  clip-path: polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%);
  box-shadow: 0 0 18px rgba(0,210,255,.32); transition: transform 150ms ease, filter 150ms ease;
  white-space: nowrap;
}
.cyber-btn:hover { transform: translateY(-2px); filter: brightness(1.15); }
.cyber-btn.active-blue { background: linear-gradient(180deg, #00d2ff, #0284c7); color: #050811; box-shadow: 0 0 24px rgba(0,210,255,.75); }
.cyber-btn.red { border-color: rgba(255,0,60,.8); background: linear-gradient(180deg, #3b0a18, #1c0710); color: #ffe4e6; box-shadow: 0 0 18px rgba(255,0,60,.45); }
.cyber-btn.active-red { background: linear-gradient(180deg, #ff2a5f, #be123c); color: #fff; box-shadow: 0 0 28px rgba(255,0,60,.85); }
@keyframes subBreathe { 0%,100%{transform:scale(1);box-shadow:0 0 20px rgba(255,0,60,.65);} 50%{transform:scale(1.03);box-shadow:0 0 38px rgba(255,0,60,.95);} }
.cyber-btn.sub-main { padding: 14px 34px; font-size: 24px; background: linear-gradient(180deg, #ff1e56, #b91c1c); color: #fff; animation: subBreathe 2.6s ease-in-out infinite; }
.eq { display: flex; align-items: flex-end; gap: 4px; }
.eq-bar { width: 5px; height: 100%; border-radius: 3px 3px 0 0; transform-origin: bottom center; transition: transform 75ms linear; }
.top-controls { position: fixed; top: 14px; left: 16px; z-index: 40; display: flex; gap: 8px; }
.pill-btn {
  padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(0,210,255,.6);
  background: rgba(11,16,29,.88); color: #f8fafc; font-size: 12px; font-weight: 700;
  cursor: pointer; backdrop-filter: blur(8px); box-shadow: 0 0 14px rgba(0,210,255,.25);
}
.stream-exit-zone {
  position: fixed; top: 0; left: 0; width: 150px; height: 54px; z-index: 45;
  display: none; align-items: center; padding-left: 12px;
}
body.stream-mode .stream-exit-zone { display: flex; }
.stream-exit-zone button { opacity: 0; transition: opacity 180ms ease; }
.stream-exit-zone:hover button { opacity: 1; }
.drawer {
  position: fixed; top: 0; left: 0; width: 370px; max-width: 92vw; height: 100vh; z-index: 60;
  background: rgba(11,16,29,.97); border-right: 1px solid rgba(0,210,255,.35);
  transform: translateX(-100%); transition: transform 200ms ease;
  display: flex; flex-direction: column; padding: 18px; gap: 14px; overflow-y: auto;
}
.drawer.open { transform: translateX(0); }
.drawer label { display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: #cbd5e1; font-weight: 600; }
.drawer input[type="text"], .drawer select {
  padding: 8px 10px; border-radius: 8px; border: 1px solid #334155; background: #070b14; color: #fff; font-size: 13px;
}
.drawer-btn {
  padding: 8px 12px; border-radius: 8px; border: 1px solid #334155; background: #111827; color: #fff;
  font-size: 12px; font-weight: 600; cursor: pointer;
}
.toast-wrap { position: fixed; top: 18px; right: 20px; z-index: 80; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
.toast {
  padding: 10px 16px; border-radius: 10px; background: rgba(11,16,29,.95);
  border: 1px solid #00d2ff; color: #fff; font-size: 13px; font-weight: 600;
  box-shadow: 0 8px 24px rgba(0,0,0,.6);
}
@keyframes burstRise { 0%{opacity:1;transform:translate(0,0) scale(.6);} 100%{opacity:0;transform:translate(var(--dx),-130px) scale(1.1);} }
.burst { position: fixed; z-index: 90; pointer-events: none; font-size: 22px; animation: burstRise .95s ease-out forwards; }
</style>
</head>
<body>
<div class="carbon-bg"></div>
<canvas id="embers"></canvas>

<div class="top-controls hide-in-stream">
  <button class="pill-btn" id="btnOpenDrawer">⚙️ CUSTOMIZE</button>
  <button class="pill-btn" id="btnStreamMode">👁️ STREAM MODE</button>
</div>
<div class="stream-exit-zone">
  <button class="pill-btn" id="btnExitStream">👁️ EXIT STREAM MODE</button>
</div>

<div class="stage-wrap">
  <div class="stage" id="stage">
    <header class="header">
      <div class="float-l" aria-hidden="true">
        <svg width="86" height="78" viewBox="0 0 110 100" fill="none">
          <path d="M20 56 C20 23, 90 23, 90 56" stroke="#00d2ff" stroke-width="7" stroke-linecap="round"/>
          <rect x="11" y="47" width="21" height="36" rx="9" fill="#0f172a" stroke="#00f0ff" stroke-width="2.5"/>
          <rect x="78" y="47" width="21" height="36" rx="9" fill="#0f172a" stroke="#ff2e93" stroke-width="2.5"/>
        </svg>
      </div>
      <div class="header-center">
        <div class="title-row">
          <div class="eq" id="eqHeadL" style="height:36px;"></div>
          <h1 class="metallic-title" id="hdrTitle" data-text="${safeName}">${safeName}</h1>
          <div class="eq" id="eqHeadR" style="height:36px;"></div>
        </div>
        <div class="ribbon" id="hdrSub">${safeSub}</div>
      </div>
      <div class="float-r" aria-hidden="true">
        <svg width="70" height="64" viewBox="0 0 92 84" fill="none">
          <g transform="rotate(-14 14 34)"><rect x="12" y="18" width="66" height="14" rx="3" fill="#0f172a" stroke="#00d2ff" stroke-width="2.2"/></g>
          <rect x="12" y="34" width="68" height="42" rx="6" fill="#0f172a" stroke="#ff003c" stroke-width="2.4"/>
          <polygon points="41,51 56,60 41,69" fill="#ff003c"/>
        </svg>
        <div style="width:50px;height:36px;border-radius:10px;background:#ff003c;display:flex;align-items:center;justify-content:center;box-shadow:0 0 16px rgba(255,0,60,.8);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><polygon points="8,5 19,12 8,19"/></svg>
        </div>
      </div>
    </header>

    <main class="grid">
      <section class="col-left">
        <div class="frame frame-main main-screen">
          <div class="screen-inner" id="ytContainer">
            <div id="ytIdle" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;">
              <div style="width:94px;height:66px;border-radius:18px;background:linear-gradient(135deg,#ff003c,#990024);display:flex;align-items:center;justify-content:center;box-shadow:0 0 36px rgba(255,0,60,.65);">
                <svg width="38" height="38" viewBox="0 0 24 24" fill="#fff"><polygon points="8,5 19,12 8,19"/></svg>
              </div>
              <p style="font-size:20px;font-weight:600;color:#cbd5e1;">Paste a YouTube link below to start reacting</p>
            </div>
          </div>
        </div>
        <div class="url-bar">
          <input id="ytUrlInput" class="url-input" type="text" placeholder="Paste YouTube Link Here..." />
          <button id="btnPlayYt" class="btn-play">▶ PLAY</button>
          <button id="btnClearYt" class="btn-clear">Clear</button>
        </div>
      </section>

      <aside class="col-right">
        <div class="frame frame-cam side-box">
          <div class="screen-inner" id="camInner">
            <video id="webcamVid" autoplay playsinline muted style="display:none;"></video>
            <img id="customAvatarImg" alt="Creator Avatar" style="display:none;" />
            <div id="defaultAvatar" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#141b2d,#060911);">
              <svg viewBox="0 0 320 180" style="width:100%;height:100%;" fill="none">
                <path d="M95 180 C102 135,128 124,160 124 C192 124,218 135,225 180 Z" fill="#0c1220" stroke="#ff003c" stroke-width="2.5"/>
                <circle cx="160" cy="78" r="34" fill="#0c1220" stroke="#00d2ff" stroke-width="2.5"/>
                <path d="M122 80 C122 36,198 36,198 80" stroke="#00d2ff" stroke-width="6" stroke-linecap="round"/>
                <rect x="115" y="68" width="13" height="26" rx="6" fill="#ff003c"/>
                <rect x="192" y="68" width="13" height="26" rx="6" fill="#00d2ff"/>
              </svg>
            </div>
            <div class="nameplate">
              <div class="eq" id="eqCamL" style="height:18px;"></div>
              <span class="nameplate-text" id="camName">${safeName}</span>
              <div class="eq" id="eqCamR" style="height:18px;"></div>
            </div>
          </div>
        </div>

        <div class="frame frame-promo side-box">
          <div class="screen-inner">
            <div class="promo-badge" id="promoBadge">${safePromo}</div>
            <video id="promoVid" autoplay loop muted playsinline style="display:none;"></video>
            <div id="promoIdle" style="text-align:center;padding:24px;color:#94a3b8;font-size:14px;">
              <p style="font-weight:700;color:#e2e8f0;margin-bottom:6px;">Member / Sponsor Promo Slot (16:9)</p>
              <p class="hide-in-stream">Hover &amp; click Upload MP4 or open Customize</p>
            </div>
            <div class="promo-hover">
              <div style="display:flex;gap:6px;">
                <button class="promo-ctrl-btn" id="btnPromoMute">🔇 Muted</button>
                <span class="promo-ctrl-btn" style="cursor:default;">🔁 Loop</span>
              </div>
              <button class="promo-ctrl-btn hide-in-stream" id="btnPromoHoverUpload">📁 Upload/Change MP4</button>
            </div>
          </div>
        </div>
      </aside>
    </main>

    <footer class="bottom-bar">
      <div class="eq" id="eqCornerL" style="height:68px;"></div>
      <div class="actions">
        <button class="cyber-btn" id="btnLike">👍 LIKE</button>
        <button class="cyber-btn" id="btnComment">💬 COMMENT</button>
        <button class="cyber-btn sub-main" id="btnSubscribe">▶ SUBSCRIBE</button>
        <button class="cyber-btn" id="btnShare">↪ SHARE</button>
        <button class="cyber-btn red" id="btnBell">🔔</button>
      </div>
      <div class="eq" id="eqCornerR" style="height:68px;"></div>
    </footer>
  </div>
</div>

<aside class="drawer" id="drawer">
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <strong style="font-family:'Barlow Condensed',sans-serif;font-size:22px;letter-spacing:.06em;">BROADCAST CUSTOMIZE</strong>
    <button class="drawer-btn" id="btnCloseDrawer">✕ Close</button>
  </div>
  <label>Channel / Creator Name <input type="text" id="inName" /></label>
  <label>Header Subtitle Ribbon <input type="text" id="inSub" /></label>
  <label>Promo Box Header Label <input type="text" id="inPromo" /></label>
  <label>Streamer Cam Source
    <select id="inCamSource">
      <option value="default">Default Gamer Avatar</option>
      <option value="webcam">Live Webcam</option>
      <option value="image">Custom Image</option>
    </select>
  </label>
  <input type="file" id="fileAvatar" accept="image/*" style="display:none;" />
  <button class="drawer-btn" id="btnPickAvatar">🖼️ Upload Custom Avatar Image</button>
  <input type="file" id="filePromo" accept="video/mp4,video/webm" style="display:none;" />
  <button class="drawer-btn" id="btnPickPromo">📁 Upload Promo MP4 / WebM</button>
  <button class="drawer-btn" id="btnToggleMic">🎙️ Mic-Reactive Equalizers: OFF</button>
  <label>Performance Mode
    <select id="inPerf">
      <option value="high">High Energy FX (60FPS)</option>
      <option value="chill">Chill / Low CPU</option>
    </select>
  </label>
  <div style="border-top:1px solid #1e293b;padding-top:10px;display:flex;flex-direction:column;gap:8px;">
    <strong style="font-size:12px;color:#00d2ff;">UP NEXT QUEUE</strong>
    <div style="display:flex;gap:6px;">
      <input type="text" id="inQueueUrl" placeholder="Paste YouTube URL..." style="flex:1;" />
      <button class="drawer-btn" id="btnAddQueue">+ Add</button>
    </div>
    <div id="queueList" style="display:flex;flex-direction:column;gap:6px;"></div>
  </div>
</aside>
<div class="toast-wrap" id="toastWrap"></div>

<script>
(function(){
  const STORAGE_KEY = 'cyber_reaction_hub_standalone_v1';
  const BAKED = ${bakedConfigJson};
  let state = Object.assign({}, BAKED);
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) state = Object.assign(state, JSON.parse(saved));
  } catch (e) {}

  let activeVideoUrl = '';
  let webcamStream = null;
  let promoObjUrl = null;
  let micEnabled = false;
  let analyser = null, freqBuf = null, micStream = null, audioCtx = null;

  const $ = (id) => document.getElementById(id);
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('toastWrap').appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }
  function burst(btn, symbol) {
    const rect = btn.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('div');
      p.className = 'burst';
      p.textContent = symbol;
      p.style.left = (rect.left + rect.width / 2 + (Math.random() - 0.5) * 40) + 'px';
      p.style.top = (rect.top + 8) + 'px';
      p.style.setProperty('--dx', ((Math.random() - 0.5) * 110).toFixed(0) + 'px');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 980);
    }
  }
  function parseYt(raw) {
    const s = (raw || '').trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube(?:-nocookie)?\\.com\\/(?:watch\\?.*?v=|shorts\\/|live\\/|embed\\/|v\\/)|youtu\\.be\\/)([a-zA-Z0-9_-]{11})/i);
    return m ? m[1] : null;
  }
  function buildEmbedUrl(id) {
    const base = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id);
    const params = new URLSearchParams({ autoplay: '1', rel: '0' });
    // Never attach an origin query param under file:// protocol (causes YouTube Error 153)
    if (window.location.protocol === 'file:') {
      params.delete('origin');
    }
    return base + '?' + params.toString();
  }
  function loadVideo(raw) {
    const id = parseYt(raw);
    if (!id) { toast('Invalid YouTube URL'); return; }
    activeVideoUrl = 'https://www.youtube.com/watch?v=' + id;
    $('ytContainer').textContent = '';
    const ifr = document.createElement('iframe');
    ifr.title = 'YouTube Reaction Video Player';
    ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    ifr.referrerPolicy = 'strict-origin-when-cross-origin';
    ifr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    ifr.allowFullscreen = true;
    ifr.src = buildEmbedUrl(id);
    $('ytContainer').appendChild(ifr);
    toast('Now playing reaction video');
  }
  function clearVideo() {
    activeVideoUrl = '';
    $('ytUrlInput').value = '';
    $('ytContainer').textContent = '';
    const idle = document.createElement('div');
    idle.style.cssText = 'text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;';
    const p = document.createElement('p');
    p.style.cssText = 'font-size:20px;font-weight:600;color:#cbd5e1;';
    p.textContent = 'Paste a YouTube link below to start reacting';
    idle.appendChild(p);
    $('ytContainer').appendChild(idle);
  }
  function stopCam() {
    if (webcamStream) { webcamStream.getTracks().forEach(t => t.stop()); webcamStream = null; }
  }
  function applyCam() {
    stopCam();
    $('webcamVid').style.display = 'none';
    $('customAvatarImg').style.display = 'none';
    $('defaultAvatar').style.display = 'none';
    if (state.camSource === 'webcam' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(s => {
        webcamStream = s;
        $('webcamVid').srcObject = s;
        $('webcamVid').style.display = 'block';
      }).catch(() => {
        toast('Webcam permission denied');
        state.camSource = 'default';
        $('inCamSource').value = 'default';
        $('defaultAvatar').style.display = 'flex';
      });
    } else if (state.camSource === 'image' && state.customAvatarDataUrl) {
      $('customAvatarImg').src = state.customAvatarDataUrl;
      $('customAvatarImg').style.display = 'block';
    } else {
      $('defaultAvatar').style.display = 'flex';
    }
  }
  function renderQueue() {
    const list = $('queueList');
    list.textContent = '';
    (state.upNextQueue || []).forEach((item, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border:1px solid #1e293b;border-radius:8px;background:#070b14;';
      const playBtn = document.createElement('button');
      playBtn.className = 'drawer-btn';
      playBtn.style.cssText = 'flex:1;text-align:left;border:0;background:transparent;padding:0;';
      playBtn.textContent = (idx + 1) + '. ' + (item.label || item.videoId);
      playBtn.onclick = () => { $('ytUrlInput').value = item.url; loadVideo(item.url); };
      const del = document.createElement('button');
      del.className = 'drawer-btn';
      del.textContent = '✕';
      del.onclick = () => { state.upNextQueue.splice(idx, 1); saveState(); renderQueue(); };
      row.appendChild(playBtn); row.appendChild(del);
      list.appendChild(row);
    });
  }
  function syncUI() {
    const nm = state.creatorName || 'LHORKAN MC';
    $('hdrTitle').textContent = nm; $('hdrTitle').setAttribute('data-text', nm);
    $('camName').textContent = nm;
    $('hdrSub').textContent = state.subtitle || '▶ REACTION & WATCHING HUB';
    $('promoBadge').textContent = state.promoLabel || '⭐ FEATURED MEMBER / PROMO';
    $('inName').value = nm;
    $('inSub').value = state.subtitle || '';
    $('inPromo').value = state.promoLabel || '';
    $('inCamSource').value = state.camSource || 'default';
    $('inPerf').value = state.performanceMode || 'high';
    document.body.classList.toggle('chill', state.performanceMode === 'chill');
    renderQueue();
  }
  function scaleStage() {
    const s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    $('stage').style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', scaleStage); scaleStage();

  // Build equalizer bars
  const eqConfigs = [
    { id: 'eqHeadL', count: 10, bg: 'linear-gradient(180deg,#a5f3fc,#00d2ff,#2563eb)' },
    { id: 'eqHeadR', count: 10, bg: 'linear-gradient(180deg,#a5f3fc,#00d2ff,#2563eb)' },
    { id: 'eqCamL', count: 5, bg: 'linear-gradient(180deg,#fda4af,#ff003c,#9f1239)' },
    { id: 'eqCamR', count: 5, bg: 'linear-gradient(180deg,#fda4af,#ff003c,#9f1239)' },
    { id: 'eqCornerL', count: 14, bg: 'linear-gradient(180deg,#f472b6,#e11d9a,#00d2ff)' },
    { id: 'eqCornerR', count: 14, bg: 'linear-gradient(180deg,#67e8f9,#00d2ff,#e11d9a)' },
  ];
  const eqBarGroups = eqConfigs.map(cfg => {
    const host = $(cfg.id);
    const bars = [];
    for (let i = 0; i < cfg.count; i++) {
      const b = document.createElement('div');
      b.className = 'eq-bar';
      b.style.background = cfg.bg;
      host.appendChild(b);
      bars.push(b);
    }
    return bars;
  });

  // Embers + Equalizer loop
  const canvas = $('embers');
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resetCanvas() {
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const cnt = state.performanceMode === 'chill' ? 30 : 85;
    particles = Array.from({ length: cnt }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4, vy: -(0.35 + Math.random() * 0.8),
      r: 1.5 + Math.random() * 2.5, c: Math.random() < 0.5 ? '#ff003c' : '#00d2ff'
    }));
  }
  window.addEventListener('resize', resetCanvas); resetCanvas();

  function frame(now) {
    requestAnimationFrame(frame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      ctx.globalAlpha = 0.65; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (micEnabled && analyser && freqBuf) analyser.getByteFrequencyData(freqBuf);
    const t = now * 0.0045;
    eqBarGroups.forEach((bars, gIdx) => {
      bars.forEach((bar, i) => {
        let v = (Math.sin(t * 1.4 + i * 0.5 + gIdx) + Math.cos(t * 2.1 - i * 0.3) + 2) * 0.25;
        if (micEnabled && freqBuf) { v = Math.max(0.15, (freqBuf[(i * 2) % freqBuf.length] / 255) * 1.3); }
        bar.style.transform = 'scaleY(' + Math.max(0.14, Math.min(1, v)).toFixed(2) + ')';
      });
    });
  }
  requestAnimationFrame(frame);

  // Wire controls
  $('btnOpenDrawer').onclick = () => $('drawer').classList.add('open');
  $('btnCloseDrawer').onclick = () => $('drawer').classList.remove('open');
  $('btnStreamMode').onclick = () => { $('drawer').classList.remove('open'); document.body.classList.add('stream-mode'); toast('Stream Mode active'); };
  $('btnExitStream').onclick = () => { document.body.classList.remove('stream-mode'); toast('Exited Stream Mode'); };
  $('btnPlayYt').onclick = () => loadVideo($('ytUrlInput').value);
  $('ytUrlInput').onkeydown = (e) => { if (e.key === 'Enter') loadVideo($('ytUrlInput').value); };
  $('btnClearYt').onclick = clearVideo;

  $('inName').oninput = (e) => { state.creatorName = e.target.value; saveState(); syncUI(); };
  $('inSub').oninput = (e) => { state.subtitle = e.target.value; saveState(); syncUI(); };
  $('inPromo').oninput = (e) => { state.promoLabel = e.target.value; saveState(); syncUI(); };
  $('inCamSource').onchange = (e) => { state.camSource = e.target.value; saveState(); applyCam(); };
  $('inPerf').onchange = (e) => { state.performanceMode = e.target.value; saveState(); syncUI(); resetCanvas(); };

  $('btnPickAvatar').onclick = () => $('fileAvatar').click();
  $('fileAvatar').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { state.customAvatarDataUrl = reader.result; state.camSource = 'image'; saveState(); syncUI(); applyCam(); };
    reader.readAsDataURL(f);
  };
  const pickPromo = () => $('filePromo').click();
  $('btnPickPromo').onclick = pickPromo;
  $('btnPromoHoverUpload').onclick = pickPromo;
  $('filePromo').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (promoObjUrl) URL.revokeObjectURL(promoObjUrl);
    promoObjUrl = URL.createObjectURL(f);
    $('promoVid').src = promoObjUrl;
    $('promoVid').style.display = 'block';
    $('promoIdle').style.display = 'none';
    $('promoVid').play().catch(() => {});
    toast('Promo video loaded');
  };
  $('btnPromoMute').onclick = () => {
    $('promoVid').muted = !$('promoVid').muted;
    $('btnPromoMute').textContent = $('promoVid').muted ? '🔇 Muted' : '🔊 Unmuted';
  };
  $('btnToggleMic').onclick = () => {
    if (micEnabled) {
      micEnabled = false;
      if (micStream) micStream.getTracks().forEach(t => t.stop());
      if (audioCtx) audioCtx.close().catch(() => {});
      $('btnToggleMic').textContent = '🎙️ Mic-Reactive Equalizers: OFF';
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(s => {
      micStream = s;
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(s);
      analyser = audioCtx.createAnalyser(); analyser.fftSize = 128;
      src.connect(analyser); freqBuf = new Uint8Array(analyser.frequencyBinCount);
      micEnabled = true;
      $('btnToggleMic').textContent = '🎙️ Mic-Reactive Equalizers: ON';
      toast('Mic-reactive equalizers active');
    }).catch(() => toast('Mic access denied'));
  };
  $('btnAddQueue').onclick = () => {
    const url = $('inQueueUrl').value.trim();
    const vid = parseYt(url);
    if (!vid) { toast('Enter a valid YouTube link'); return; }
    state.upNextQueue = state.upNextQueue || [];
    state.upNextQueue.push({ id: String(Date.now()), videoId: vid, url: 'https://www.youtube.com/watch?v=' + vid, label: 'Video ' + (state.upNextQueue.length + 1) });
    $('inQueueUrl').value = ''; saveState(); renderQueue();
  };

  $('btnLike').onclick = (e) => {
    const on = e.currentTarget.classList.toggle('active-blue');
    burst(e.currentTarget, '👍');
    toast(on ? 'Liked this reaction!' : 'Like removed');
  };
  $('btnComment').onclick = (e) => { burst(e.currentTarget, '💬'); toast('Drop your reaction in live chat!'); };
  $('btnSubscribe').onclick = (e) => {
    const on = e.currentTarget.classList.toggle('active-red');
    e.currentTarget.textContent = on ? '✓ SUBSCRIBED' : '▶ SUBSCRIBE';
    burst(e.currentTarget, '❤️');
    toast(on ? 'Subscribed to ' + (state.creatorName || 'Channel') + '!' : 'Subscription toggled off');
  };
  $('btnShare').onclick = (e) => {
    const target = activeVideoUrl || window.location.href;
    if (navigator.clipboard) navigator.clipboard.writeText(target).catch(() => {});
    burst(e.currentTarget, '↪');
    toast(activeVideoUrl ? 'Copied YouTube URL to clipboard!' : 'No active video — copied hub URL');
  };
  $('btnBell').onclick = (e) => {
    const on = e.currentTarget.classList.toggle('active-red');
    burst(e.currentTarget, '🔔');
    toast(on ? 'Notifications enabled!' : 'Notifications muted');
  };

  syncUI();
  applyCam();
})();
</script>
</body>
</html>`;
}
