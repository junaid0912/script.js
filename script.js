/**
 * 🌸 Happy Girlfriend's Day - Standalone JavaScript Conversion
 * With Persistent Base64 Storage & Viewer Mode
 */

(function () {
  // ============================================================
  // 1. Persistent State Management with Base64
  // ============================================================
  const STORAGE_KEY = 'gf_day_photos';

  // Check if viewer mode (no upload option)
  const isViewerMode = window.location.search.includes('viewerMode=true');

  // Save photo base64 data to localStorage
  function savePhotoState(base64Data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ photos: base64Data, uploaded: true }));
    } catch (e) {
      console.warn('Could not save state:', e);
    }
  }

  // Load photo base64 data from localStorage
  function loadPhotoState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { photos: [], uploaded: false };
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.photos)) parsed.photos = [];
      return parsed;
    } catch (e) {
      console.warn('Could not load state:', e);
      return { photos: [], uploaded: false };
    }
  }

  // Convert file to base64
  function fileToBase64(file) {
    return new Promise(function(resolve, reject) {
      const reader = new FileReader();
      reader.onload = function(e) {
        resolve(e.target.result);
      };
      reader.onerror = function(e) {
        reject(e);
      };
      reader.readAsDataURL(file);
    });
  }

  // ============================================================
  // 2. Inject Styles
  // ============================================================
  const styleElement = document.createElement('style');
  styleElement.textContent = `
    :root {
      --bg-color: #fcf0f5;
      --pastel-pink: #ffd1dc;
      --soft-rose: #ffb3c6;
      --accent-pink: #ff4d6d;
      --gold-accent: #f7d070;
      --royal-gold: #d4af37;
      --shadow-color: rgba(255, 182, 193, 0.5);
      --cosmic-bg: #07030c;
      --royal-red: #580c1f;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Georgia', 'Caveat', cursive, serif;
      background-color: var(--bg-color);
      min-height: 100vh;
      overflow-x: hidden;
      user-select: none;
      -webkit-user-select: none;
    }

    #intro-screen {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle at 50% 30%, #1a0813 0%, #0d0309 50%, #050104 100%);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      transition: opacity 1.2s ease, visibility 1.2s;
      perspective: 1000px;
      overflow: hidden;
      padding: 20px;
    }

    #intro-screen::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 50%, rgba(214, 158, 46, 0.05) 0%, transparent 70%);
      pointer-events: none;
    }

    #intro-screen.hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .royal-frame-wrapper {
      position: relative;
      padding: 45px 55px;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: all 1s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .royal-frame-wrapper.frame-active {
      border: 1px solid rgba(212, 175, 55, 0.25);
      background: rgba(18, 7, 14, 0.45);
      backdrop-filter: blur(16px);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7), inset 0 0 20px rgba(212, 175, 55, 0.05);
    }

    .title-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      text-align: center;
    }

    .title-line {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
    }

    .letter {
      display: inline-block;
      font-family: 'Georgia', serif;
      font-size: clamp(1.4rem, 3.8vw, 2.4rem);
      font-weight: 300;
      letter-spacing: 5px;
      color: #f3e5ab;
      text-shadow: 0 0 15px rgba(212, 175, 55, 0.3), 0 0 30px rgba(186, 12, 47, 0.2);
      opacity: 0;
      animation: flyFromRandom 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .space {
      width: clamp(8px, 2vw, 16px);
    }

    @keyframes flyFromRandom {
      0% { opacity: 0; transform: translate3d(var(--rx), var(--ry), -1200px) rotate(var(--rot)); filter: blur(12px); }
      80% { opacity: 0.9; transform: translate3d(0, 0, 30px) rotate(0deg); filter: blur(0px); }
      100% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); filter: blur(0px); }
    }

    .bomb-wrapper {
      margin-top: 45px;
      display: flex;
      flex-direction: column;
      align-items: center;
      opacity: 0;
      transform: translateY(-250px);
      transition: opacity 1.5s ease, transform 2.5s cubic-bezier(0.25, 1, 0.5, 1);
    }

    .bomb-wrapper.drop-down {
      opacity: 1;
      transform: translateY(0);
    }

    .bomb-btn {
      font-size: 3rem;
      cursor: pointer;
      background: none;
      border: none;
      animation: floatGentle 3s ease-in-out infinite;
      filter: drop-shadow(0 0 15px rgba(212, 175, 55, 0.4));
      transition: transform 0.3s;
    }

    .bomb-btn:hover { transform: scale(1.15) rotate(8deg); }

    @keyframes floatGentle {
      0%, 100% { transform: translateY(0px) rotate(-3deg); }
      50% { transform: translateY(-10px) rotate(3deg); }
    }

    .bomb-hint {
      color: #c9b080;
      font-family: 'Georgia', serif;
      font-style: italic;
      font-size: 0.9rem;
      letter-spacing: 2px;
      margin-top: 12px;
      animation: pulse 2s infinite;
      text-shadow: 0 0 10px rgba(212, 175, 55, 0.3);
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 0.9; }
    }

    #explosion-overlay {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 2000;
      overflow: hidden;
    }

    .exploding-text {
      position: absolute;
      font-weight: 300;
      font-family: 'Georgia', serif;
      font-size: clamp(0.9rem, 3vw, 1.8rem);
      letter-spacing: 3px;
      white-space: nowrap;
      text-shadow: 0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px #d4af37;
      opacity: 0;
      animation: explodeLong 6s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
    }

    @keyframes explodeLong {
      0% { opacity: 0; transform: translate(-50%, -50%) scale(0.1) rotate(0deg); }
      10% { opacity: 1; }
      85% { opacity: 1; }
      100% { opacity: 0; transform: translate(var(--ex), var(--ey)) scale(1.2) rotate(var(--erot)); }
    }

    .start-btn-wrapper {
      margin-top: 40px;
      display: none;
      opacity: 0;
      animation: fadeInPrompt 1s ease forwards;
    }

    .start-btn-wrapper.visible {
      display: block;
      opacity: 1;
    }

    .start-btn {
      padding: 14px 36px;
      font-size: 0.95rem;
      font-family: 'Georgia', serif;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #fdfaf1;
      background: linear-gradient(135deg, #2b0b14 0%, #4a1020 100%);
      border: 1px solid var(--royal-gold);
      border-radius: 40px;
      cursor: pointer;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.8), 0 0 15px rgba(212, 175, 55, 0.3);
      transition: all 0.4s ease;
    }

    .start-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(0, 0, 0, 0.9), 0 0 25px rgba(212, 175, 55, 0.5);
      background: linear-gradient(135deg, #3d0f1d 0%, #63162b 100%);
    }

    .main-container {
      min-height: 100vh;
      padding: 50px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 1.5s ease, transform 1s ease;
      background: radial-gradient(circle at center, #2b0512 0%, #0d0106 100%);
      color: #fff;
    }

    .main-container.visible { opacity: 1; }
    .main-container.fade-out { opacity: 0; transform: translateY(-50px); pointer-events: none; }

    .experience-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 60px;
      justify-content: center;
      align-items: flex-start;
      max-width: 1100px;
      width: 100%;
      margin-top: 30px;
    }

    .turntable-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
    }

    .turntable-title {
      font-size: 1.3rem;
      color: var(--royal-gold);
      font-weight: bold;
      margin-bottom: 25px;
      letter-spacing: 1px;
      text-shadow: 0 0 10px rgba(212, 175, 55, 0.5);
    }

    .visualizer-ring {
      position: absolute;
      top: 50px;
      width: 250px;
      height: 250px;
      border-radius: 50%;
      border: 2px dashed var(--royal-gold);
      opacity: 0;
      pointer-events: none;
      transition: all 0.5s ease;
    }

    .turntable-wrapper.playing .visualizer-ring {
      opacity: 0.8;
      animation: pulsePulse 2s infinite ease-out;
    }

    @keyframes pulsePulse {
      0% { transform: scale(1); opacity: 0.8; }
      100% { transform: scale(1.4); opacity: 0; }
    }

    .vinyl-container {
      position: relative;
      width: 250px;
      height: 250px;
      cursor: pointer;
    }

    .vinyl-record {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: radial-gradient(circle, #333 18%, #111 20%, #222 40%, #111 60%, #222 80%, #000 100%);
      box-shadow: 0 12px 30px rgba(0,0,0,0.6), 0 0 15px rgba(212, 175, 55, 0.2);
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: transform 0.5s ease;
    }

    .vinyl-center-label {
      width: 80px;
      height: 80px;
      background: linear-gradient(45deg, #c9184a, #ff4d6d);
      border-radius: 50%;
      border: 3px solid var(--royal-gold);
      display: flex;
      justify-content: center;
      align-items: center;
      color: white;
      font-size: 1.8rem;
    }

    .turntable-wrapper.playing .vinyl-record {
      animation: spinVinyl 3.5s linear infinite;
    }

    @keyframes spinVinyl {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .tonearm {
      position: absolute;
      top: 10px;
      right: -10px;
      width: 80px;
      height: 120px;
      transform-origin: 65px 15px;
      transform: rotate(-35deg);
      transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      z-index: 10;
    }

    .tonearm-base { width: 28px; height: 28px; background: var(--royal-gold); border-radius: 50%; position: absolute; top: 0; right: 0; }
    .tonearm-stick { width: 6px; height: 100px; background: #e0e0e0; position: absolute; top: 14px; right: 11px; border-radius: 3px; }
    .tonearm-head { width: 16px; height: 24px; background: var(--accent-pink); position: absolute; bottom: -5px; right: 6px; border-radius: 3px; }

    .turntable-wrapper.playing .tonearm { transform: rotate(5deg); }
    .player-hint { margin-top: 25px; font-size: 0.95rem; color: #ffb3c6; text-align: center; }

    .envelope-area {
      position: relative;
      width: 380px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .envelope-3d {
      width: 100%;
      height: 240px;
      position: relative;
      perspective: 1000px;
      background: var(--royal-red);
      border-radius: 8px;
      box-shadow: 0 15px 35px rgba(0,0,0,0.7), 0 0 20px rgba(212, 175, 55, 0.3);
      border: 1px solid var(--royal-gold);
    }

    .envelope-flap {
      position: absolute;
      top: 0; left: 0; width: 100%; height: 0;
      border-left: 190px solid transparent;
      border-right: 190px solid transparent;
      border-top: 130px solid #420817;
      transform-origin: top center;
      transition: transform 0.8s ease-in-out;
      z-index: 5;
    }

    .envelope-3d.open .envelope-flap { transform: rotateX(180deg); z-index: 1; }

    .envelope-pocket {
      position: absolute; bottom: 0; left: 0; width: 100%; height: 100%;
      z-index: 3; pointer-events: none;
      background: linear-gradient(135deg, rgba(88,12,31,0.9) 0%, rgba(50,5,16,0.95) 100%);
      border-radius: 0 0 8px 8px;
    }

    .royal-wax-seal {
      width: 70px; height: 70px;
      background: radial-gradient(circle, #e63946 0%, #900c3f 100%);
      border-radius: 50%;
      border: 2px solid var(--royal-gold);
      box-shadow: 0 6px 15px rgba(0,0,0,0.6);
      display: flex; justify-content: center; align-items: center;
      font-size: 2rem; cursor: pointer;
      position: absolute; top: 90px; left: 50%;
      transform: translateX(-50%); z-index: 10;
      transition: transform 0.3s, opacity 0.5s;
    }

    .royal-wax-seal:hover { transform: translateX(-50%) scale(1.1); }
    .royal-wax-seal.broken { opacity: 0; pointer-events: none; transform: translateX(-50%) scale(1.6); }

    .parchment-letter {
      position: absolute; top: 10px; left: 15px; right: 15px;
      background: #fdfaf1;
      color: #2b1704; padding: 35px 25px;
      border-radius: 6px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      border: 1px solid #d4c3a3; z-index: 2; opacity: 0;
      transform: translateY(0px) scale(0.9);
      transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease;
      display: flex; flex-direction: column; align-items: center;
    }

    .envelope-3d.open .parchment-letter {
      opacity: 1; transform: translateY(-160px) scale(1); z-index: 6;
    }

    .shayari-text { font-family: 'Georgia', serif; font-size: 1.05rem; line-height: 1.8; text-align: center; font-style: italic; color: #4a2c11; white-space: pre-line; }
    .shayari-signature { margin-top: 22px; font-family: 'Caveat', cursive, serif; font-size: 1.4rem; font-weight: bold; color: #8c1d40; text-align: right; width: 100%; }

    .sky-transition-btn {
      margin-top: 25px; padding: 12px 24px;
      background: linear-gradient(45deg, #d4af37, #f7d070);
      color: #33000f; border: none; border-radius: 30px;
      font-family: 'Georgia', serif; font-weight: bold; font-size: 0.95rem; cursor: pointer;
      box-shadow: 0 0 15px rgba(212, 175, 55, 0.6); opacity: 0; transform: translateY(10px);
      transition: all 0.8s ease; pointer-events: none;
    }

    .envelope-3d.open .sky-transition-btn { opacity: 1; transform: translateY(0); pointer-events: auto; }
    .sky-transition-btn:hover { transform: scale(1.05); }

    #sky-layer {
      position: fixed; inset: 0;
      background: radial-gradient(ellipse at bottom, #1b2735 0%, #090a0f 100%);
      opacity: 0; visibility: hidden; transition: opacity 2s ease, visibility 2s;
      z-index: 500; overflow: hidden; cursor: crosshair;
    }

    #sky-layer.active { opacity: 1; visibility: visible; }
    .moon { position: absolute; top: 10%; right: 12%; width: 100px; height: 100px; background: radial-gradient(circle at 35% 35%, #ffffff, #e6e6e6 60%, #ccc 100%); border-radius: 50%; box-shadow: 0 0 40px rgba(255, 255, 255, 0.8); pointer-events: none; }
    .mountain-horizon { position: absolute; bottom: 0; width: 100%; height: 180px; background: linear-gradient(to top, #050608 20%, transparent 100%); clip-path: polygon(0 100%, 0 60%, 15% 45%, 30% 65%, 50% 35%, 70% 55%, 85% 40%, 100% 60%, 100% 100%); pointer-events: none; opacity: 0.7; }

    .sky-header { 
      position: absolute; 
      top: 40px; 
      left: 0;
      width: 100%; 
      text-align: center; 
      color: #fff; 
      pointer-events: none; 
      z-index: 20; 
      padding: 0 20px;
    }
    .sky-header h2 { 
      font-family: 'Georgia', serif; 
      font-size: clamp(2rem, 5vw, 2.8rem); 
      color: var(--royal-gold); 
      margin-bottom: 8px; 
      text-shadow: 0 0 20px rgba(212, 175, 55, 0.8), 0 0 40px rgba(255, 255, 255, 0.3);
      letter-spacing: 2px;
    }
    .sky-header p {
      font-size: clamp(0.9rem, 2.5vw, 1.15rem);
      color: #e0d0f0;
      font-style: italic;
      text-shadow: 0 0 10px rgba(0, 0, 0, 0.8);
    }

    .lantern {
      position: absolute; width: 45px; height: 60px;
      background: linear-gradient(to bottom, #ffb703, #fb8500 80%, #d4a373 100%);
      border-radius: 8px 8px 12px 12px; box-shadow: 0 0 25px #ffb703;
      pointer-events: none; animation: floatUp 12s linear forwards;
      display: flex; justify-content: center; align-items: flex-end; padding-bottom: 6px;
    }

    .promise-label {
      position: absolute; white-space: nowrap; font-family: 'Georgia', serif; font-size: 1.15rem; font-style: italic; color: #fff;
      text-shadow: 0 0 10px #f7d070; pointer-events: none; animation: floatUp 12s linear forwards, fadePromise 10s ease-in forwards;
    }

    .next-layer-trigger {
      position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%);
      padding: 14px 28px; background: linear-gradient(45deg, #d4af37, #f7d070);
      color: #33000f; border: none; border-radius: 30px; font-family: 'Georgia', serif; font-weight: bold; font-size: 1rem; cursor: pointer;
      box-shadow: 0 0 20px rgba(247, 208, 112, 0.8); z-index: 100;
    }

    #note-modal {
      position: fixed; inset: 0;
      background: rgba(8, 2, 6, 0.92); backdrop-filter: blur(10px);
      display: flex; justify-content: center; align-items: center;
      z-index: 2500; opacity: 0; visibility: hidden; transition: opacity 0.5s ease, visibility 0.5s;
    }

    #note-modal.active { opacity: 1; visibility: visible; }

    .note-card {
      background: #fdfaf1; border: 2px solid var(--royal-gold);
      padding: 35px 30px; border-radius: 16px; max-width: 440px; width: 90%;
      text-align: center; box-shadow: 0 0 40px rgba(212, 175, 55, 0.6); color: #2b1704;
      animation: popupScale 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes popupScale { from { transform: scale(0.7); } to { transform: scale(1); } }

    .note-card h3 { font-family: 'Georgia', serif; font-size: 1.6rem; color: var(--royal-red); margin-bottom: 15px; }
    .note-card p { font-family: 'Caveat', cursive, serif; font-size: 1.6rem; line-height: 1.5; color: #4a2c11; margin-bottom: 25px; }

    .proceed-btn {
      padding: 12px 28px; background: var(--royal-red); color: var(--royal-gold);
      border: 1px solid var(--royal-gold); border-radius: 25px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: transform 0.2s;
    }

    .proceed-btn:hover { transform: scale(1.05); }

    #map-layer {
      position: fixed; inset: 0;
      background: radial-gradient(circle at 50% 50%, #150022 0%, #05000a 100%);
      opacity: 0; visibility: hidden; transition: opacity 1.5s ease, visibility 1.5s;
      z-index: 600; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;
    }

    #map-layer.active { opacity: 1; visibility: visible; }

    .space-canvas {
      position: relative; width: 100vw; height: 100vh; overflow: hidden; display: flex; justify-content: center; align-items: center;
    }

    .orbit-title {
      position: absolute; top: 35px; width: 100%; text-align: center; color: #fff; z-index: 20; pointer-events: none;
      transition: opacity 0.8s ease;
    }

    .orbit-title h2 { font-family: 'Georgia', serif; font-size: 2.2rem; color: var(--royal-gold); text-shadow: 0 0 12px rgba(212,175,55,0.6); }
    .orbit-title p { font-size: 1rem; color: #ffb3c6; margin-top: 4px; font-style: italic; }

    .distance-badge {
      position: absolute; top: 110px; background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(247, 208, 112, 0.4); padding: 8px 18px; border-radius: 20px;
      color: #ffd1dc; font-family: 'Georgia', serif; font-size: 0.95rem; backdrop-filter: blur(6px); z-index: 20;
      transition: opacity 0.8s ease;
    }

    .planet {
      position: absolute; width: 110px; height: 110px; border-radius: 50%;
      cursor: grab; display: flex; flex-direction: column; justify-content: center; align-items: center;
      transition: transform 0.1s ease-out; z-index: 10; touch-action: none;
    }

    .planet:active { cursor: grabbing; scale: 1.08; }

    #planet-his {
      background: radial-gradient(circle at 30% 30%, #4ea8de, #2a6f97 60%, #014f86 100%);
      box-shadow: 0 0 30px #4ea8de, inset -8px -8px 20px rgba(0,0,0,0.6);
    }

    #planet-hers {
      background: radial-gradient(circle at 30% 30%, #ff4d6d, #c9184a 60%, #800f2f 100%);
      box-shadow: 0 0 30px #ff4d6d, inset -8px -8px 20px rgba(0,0,0,0.6);
    }

    .planet-date { font-size: 0.75rem; font-family: 'Georgia', serif; font-weight: bold; color: #ffffff; text-shadow: 0 0 4px #000; }
    .planet-name { font-size: 0.9rem; font-weight: bold; color: var(--gold-accent); text-shadow: 0 0 6px #000; }

    #white-glow-flash {
      position: fixed; inset: 0; background: #ffffff;
      z-index: 4000; opacity: 0; pointer-events: none; transition: opacity 1.5s ease-out;
    }

    #white-glow-flash.active { opacity: 1; }

    #royal-scroll-modal {
      position: fixed; inset: 0; background: rgba(5, 0, 10, 0.88); backdrop-filter: blur(12px);
      display: flex; justify-content: center; align-items: center; z-index: 3500;
      opacity: 0; visibility: hidden; transition: all 1s ease; padding: 20px;
    }

    #royal-scroll-modal.active { opacity: 1; visibility: visible; }

    .royal-scroll-card {
      background: linear-gradient(135deg, #fefae0 0%, #f7d070 40%, #fdfaf1 100%);
      border: 6px solid var(--royal-gold); border-radius: 12px;
      padding: 45px 35px; max-width: 500px; width: 100%;
      text-align: center; box-shadow: 0 0 50px rgba(212, 175, 55, 0.8), inset 0 0 20px rgba(144, 12, 63, 0.2);
      position: relative; transform: scale(0.6) rotate(-2deg);
      transition: transform 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    #royal-scroll-modal.active .royal-scroll-card { transform: scale(1) rotate(0deg); }

    .scroll-corner { position: absolute; width: 25px; height: 25px; border: 3px solid var(--royal-red); }
    .corner-tl { top: 8px; left: 8px; border-right: none; border-bottom: none; }
    .corner-tr { top: 8px; right: 8px; border-left: none; border-bottom: none; }
    .corner-bl { bottom: 8px; left: 8px; border-right: none; border-top: none; }
    .corner-br { bottom: 8px; right: 8px; border-left: none; border-top: none; }

    .scroll-header { font-family: 'Georgia', serif; font-size: 1.8rem; color: var(--royal-red); font-weight: bold; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px; }
    .quote-body { font-family: 'Georgia', serif; font-size: 1.25rem; line-height: 1.9; color: #2b1704; font-style: italic; margin-bottom: 25px; text-shadow: 0 0 1px rgba(0,0,0,0.1); }
    .quote-author { font-family: 'Caveat', cursive; font-size: 1.8rem; color: #800f2f; font-weight: bold; }

    .petal {
      position: absolute; width: 15px; height: 25px; background: #ff758f;
      border-radius: 15px 0 15px 0; opacity: 0.8; pointer-events: none;
      animation: petalFall 6s linear forwards; z-index: 4500;
    }

    @keyframes petalFall {
      0% { transform: translateY(-50px) rotate(0deg); opacity: 1; }
      100% { transform: translateY(105vh) rotate(360deg); opacity: 0; }
    }

    @keyframes floatUp {
      0% { transform: translateY(0) scale(0.6); opacity: 0.2; }
      10% { opacity: 1; transform: translateY(-50px) scale(1); }
      90% { opacity: 0.8; }
      100% { transform: translateY(-90vh) scale(0.4); opacity: 0; }
    }

    #sanctuary-layer {
      position: fixed; inset: 0; background: #020104; opacity: 0; visibility: hidden; transition: opacity 2s ease, visibility 2s; z-index: 5000; overflow: hidden;
    }

    #sanctuary-layer.active { opacity: 1; visibility: visible; }
    #candle-webgl-container { width: 100%; height: 100%; position: absolute; top: 0; left: 0; }

    .sanctuary-header {
      position: absolute; top: 30px; width: 100%; text-align: center; color: var(--royal-gold); font-family: 'Georgia', serif; z-index: 5010; pointer-events: none; text-shadow: 0 0 15px rgba(212, 175, 55, 0.7);
    }
    .sanctuary-header h2 { font-size: 2.2rem; letter-spacing: 2px; }
    .sanctuary-header p { font-size: 1rem; color: #f7d070; margin-top: 5px; font-style: italic; }

    .polaroid-layer-trigger {
      position: absolute; bottom: 35px; left: 50%; transform: translateX(-50%); padding: 14px 28px; background: linear-gradient(45deg, #d4af37, #f7d070); color: #33000f; border: none; border-radius: 30px; font-family: 'Georgia', serif; font-weight: bold; font-size: 0.95rem; cursor: pointer; box-shadow: 0 0 20px rgba(247, 208, 112, 0.8); z-index: 5100; transition: transform 0.2s;
    }
    .polaroid-layer-trigger:hover { transform: translateX(-50%) scale(1.05); }

    #secret-note-modal {
      position: fixed; inset: 0; background: rgba(4, 1, 6, 0.85); backdrop-filter: blur(8px); display: flex; justify-content: center; align-items: center; z-index: 5200; opacity: 0; visibility: hidden; transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); padding: 20px;
    }
    #secret-note-modal.active { opacity: 1; visibility: visible; }

    .parchment-note-card {
      background: linear-gradient(135deg, #fdfaf1 0%, #f4e4bc 100%); border: 3px solid var(--royal-gold); border-radius: 12px; padding: 35px 30px; max-width: 440px; width: 90%; max-height: 75vh; overflow-y: auto; text-align: center; box-shadow: 0 0 40px rgba(212, 175, 55, 0.6), inset 0 0 20px rgba(88, 12, 31, 0.15); position: relative; transform: scale(0.85); transition: transform 0.4s ease;
    }
    #secret-note-modal.active .parchment-note-card { transform: scale(1); }
    .parchment-note-card p { font-family: 'Caveat', cursive, serif; font-size: 1.8rem; color: #3d1c06; line-height: 1.5; margin-bottom: 25px; word-wrap: break-word; }

    .close-note-btn {
      padding: 10px 24px; background: var(--royal-red); color: var(--royal-gold); border: 1px solid var(--royal-gold); border-radius: 20px; font-weight: bold; font-size: 0.95rem; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
    }
    .close-note-btn:hover { transform: scale(1.05); box-shadow: 0 0 15px rgba(212, 175, 55, 0.5); }

    #polaroid-layer {
      position: fixed; inset: 0; background: radial-gradient(circle at center, #23121f 0%, #080309 100%); opacity: 0; visibility: hidden; transition: opacity 1.8s ease, visibility 1.8s; z-index: 6000; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow-y: auto; padding: 30px 20px;
    }
    #polaroid-layer.active { opacity: 1; visibility: visible; }

    .polaroid-header { text-align: center; color: var(--royal-gold); margin-bottom: 20px; }
    .polaroid-header h2 { font-size: 2.2rem; letter-spacing: 2px; text-shadow: 0 0 12px rgba(212, 175, 55, 0.5); }
    .polaroid-header p { color: #ffb3c6; font-size: 1rem; font-style: italic; margin-top: 5px; }

    .camera-wrapper { position: relative; width: 320px; display: flex; flex-direction: column; align-items: center; }
    .polaroid-camera-body {
      width: 300px; height: 250px; background: linear-gradient(145deg, #f3ede2 0%, #e1d5c1 100%); border-radius: 36px 36px 20px 20px; border: 4px solid var(--royal-gold); box-shadow: 0 20px 45px rgba(0, 0, 0, 0.8), 0 0 25px rgba(212, 175, 55, 0.3); position: relative; z-index: 20; display: flex; flex-direction: column; align-items: center;
    }

    .camera-stripe { position: absolute; top: 55px; width: 100%; height: 12px; background: linear-gradient(to right, #ff4d6d, #ffb703, #d4af37, #4ea8de); opacity: 0.85; }
    .camera-top-bar { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 15px 25px; z-index: 2; }
    .camera-flash-bulb { width: 38px; height: 38px; background: radial-gradient(circle, #ffffff 20%, #dcdcdc 60%, #888 100%); border: 3px solid #666; border-radius: 50%; box-shadow: 0 0 10px rgba(255, 255, 255, 0.8); }
    .camera-viewfinder-window { width: 32px; height: 32px; background: #111; border: 3px solid #888; border-radius: 6px; box-shadow: inset 0 0 6px rgba(0,0,0,0.8); }

    .shutter-btn {
      width: 44px; height: 44px; background: radial-gradient(circle, #ff4d6d 0%, #c9184a 100%); border: 3px solid var(--royal-gold); border-radius: 50%; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.4); transition: transform 0.1s, box-shadow 0.1s; outline: none;
    }
    .shutter-btn:active { transform: scale(0.92); box-shadow: 0 2px 4px rgba(0,0,0,0.6); }

    .camera-lens-outer {
      width: 160px; height: 160px; background: radial-gradient(circle, #333 30%, #111 70%, #000 100%); border-radius: 50%; border: 6px solid #d4af37; box-shadow: 0 8px 20px rgba(0,0,0,0.6); display: flex; justify-content: center; align-items: center; position: absolute; top: 55px; z-index: 5; overflow: hidden;
    }
    #webcam { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }

    .camera-ejection-slot { width: 250px; height: 10px; background: #1a0b12; border-radius: 5px; border: 1px solid var(--royal-gold); position: absolute; bottom: 12px; z-index: 10; }

    .polaroid-card {
      background: #fdfaf1; padding: 16px 16px 22px 16px; box-shadow: 0 15px 35px rgba(0, 0, 0, 0.8), 0 0 20px rgba(212, 175, 55, 0.4); border-radius: 4px; position: relative; margin-top: -10px; z-index: 1; opacity: 0; transform: translateY(-180px) scale(0.7); transition: transform 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.8s ease; text-align: center;
    }
    .polaroid-card.ejected { opacity: 1; transform: translateY(20px) scale(1) rotate(-2deg); }
    .photo-frame { width: 250px; height: 250px; background-color: #111; overflow: hidden; border-radius: 2px; }
    #polaroid-canvas { width: 100%; height: 100%; object-fit: cover; }
    .polaroid-caption { font-family: 'Caveat', cursive, serif; font-size: 2.1rem; color: #2b1704; text-align: center; margin-top: 14px; line-height: 1; }

    .retake-btn, .next-layer7-btn {
      margin-top: 25px; background: transparent; border: 1px solid var(--royal-gold); color: var(--gold-accent); padding: 12px 26px; border-radius: 30px; font-size: 0.95rem; cursor: pointer; transition: all 0.3s ease; font-family: 'Georgia', serif;
    }
    .retake-btn:hover, .next-layer7-btn:hover { background: rgba(212, 175, 55, 0.25); color: #fff; box-shadow: 0 0 15px rgba(212, 175, 55, 0.4); }

    #camera-flash-overlay { position: fixed; inset: 0; background: #ffffff; z-index: 7000; opacity: 0; pointer-events: none; }
    #camera-flash-overlay.flash { animation: cameraFlash 0.35s ease-out; }

    @keyframes cameraFlash { 0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; } }

    #photo-explosion-layer {
      position: fixed; inset: 0; background: radial-gradient(circle at center, #150510 0%, #050106 100%);
      opacity: 0; visibility: hidden; transition: opacity 2s ease, visibility 2s; z-index: 8000; overflow: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
    }
    #photo-explosion-layer.active { opacity: 1; visibility: visible; }

    .layer7-upload-container {
      position: absolute; z-index: 8200; text-align: center; background: rgba(15, 5, 12, 0.75);
      padding: 35px 30px; border-radius: 20px; border: 1px solid rgba(212, 175, 55, 0.3);
      backdrop-filter: blur(15px); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(212, 175, 55, 0.15);
      max-width: 480px; width: 90%; transition: all 0.8s ease;
    }
    .layer7-upload-container.fade-out { opacity: 0; transform: scale(0.8); pointer-events: none; }
    .layer7-title { font-family: 'Playfair Display', 'Georgia', serif; font-size: 2.2rem; color: var(--royal-gold); margin-bottom: 10px; text-shadow: 0 0 15px rgba(212, 175, 55, 0.4); }
    .layer7-subtitle { font-family: 'Georgia', serif; font-size: 0.95rem; color: #e0b0c0; font-style: italic; margin-bottom: 25px; }

    .upload-btn-label {
      display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #580c1f 0%, #800f2f 100%);
      color: var(--royal-gold); border: 1px solid var(--royal-gold); border-radius: 30px;
      font-family: 'Georgia', serif; font-size: 1rem; cursor: pointer; box-shadow: 0 0 20px rgba(128, 15, 47, 0.6);
      transition: all 0.3s ease;
    }
    .upload-btn-label:hover { transform: scale(1.05); box-shadow: 0 0 25px rgba(212, 175, 55, 0.5); }
    #photo-file-input { display: none; }

    .action-btn-group { display: flex; flex-direction: column; gap: 12px; align-items: center; margin-top: 20px; }
    .explode-now-btn, .generate-link-btn {
      padding: 12px 28px; border-radius: 30px; font-family: 'Georgia', serif; font-weight: bold;
      font-size: 0.95rem; cursor: pointer; transition: transform 0.3s; width: 100%; max-width: 280px;
    }
    .explode-now-btn { display: none; background: linear-gradient(45deg, #d4af37, #f7d070); color: #2b0512; border: none; box-shadow: 0 0 20px rgba(247, 208, 112, 0.8); }
    .generate-link-btn { display: none; background: transparent; color: var(--royal-gold); border: 1px solid var(--royal-gold); box-shadow: 0 0 15px rgba(212, 175, 55, 0.3); }
    .explode-now-btn:hover, .generate-link-btn:hover { transform: scale(1.05); }

    /* Hide upload option in viewer mode */
    .viewer-mode .upload-btn-label,
    .viewer-mode #photo-file-input,
    .viewer-mode #selected-count-msg,
    .viewer-mode .generate-link-btn {
      display: none !important;
    }

    .exploded-photo-card {
      position: absolute; width: clamp(140px, 18vw, 220px); background: #120a10; padding: 10px 10px 25px 10px;
      border-radius: 6px; border: 1px solid rgba(212, 175, 55, 0.4); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.9), 0 0 20px rgba(255, 77, 109, 0.2);
      pointer-events: none; opacity: 0; transform: translate(-50%, -50%) scale(0.1) rotate(0deg); z-index: 8100;
    }
    .exploded-photo-card img { width: 100%; height: clamp(140px, 18vw, 220px); object-fit: cover; border-radius: 4px; filter: contrast(1.05) brightness(0.95); }
    .exploded-photo-card.animate-explosion { animation: explodeCardAnim 8s cubic-bezier(0.15, 0.85, 0.35, 1) forwards; }

    @keyframes explodeCardAnim {
      0% { opacity: 0; transform: translate(-50%, -50%) scale(0.05) rotate(0deg); }
      15% { opacity: 1; }
      80% { opacity: 0.9; }
      100% { opacity: 0.85; transform: translate(var(--tx), var(--ty)) scale(var(--scl)) rotate(var(--rot)); }
    }

    #shiny-glow-screen {
      position: fixed; inset: 0; background: radial-gradient(circle at center, #ffffff 0%, #f7d070 40%, #0d0309 90%);
      z-index: 8500; opacity: 0; pointer-events: none; transition: opacity 1.8s ease-in-out;
    }
    #shiny-glow-screen.active { opacity: 1; }

    #romantic-desc-card {
      position: relative; z-index: 8800; max-width: 550px; width: 90%; background: rgba(18, 5, 14, 0.88);
      border: 1px solid var(--royal-gold); border-radius: 16px; padding: 45px 35px; text-align: center;
      backdrop-filter: blur(16px); box-shadow: 0 0 60px rgba(212, 175, 55, 0.4), inset 0 0 30px rgba(128, 15, 47, 0.3);
      opacity: 0; transform: translateY(30px) scale(0.9); transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1); display: none;
    }
    #romantic-desc-card.visible { display: block; opacity: 1; transform: translateY(0) scale(1); }
    .desc-header { font-family: 'Playfair Display', serif; font-size: 2.2rem; color: var(--royal-gold); margin-bottom: 20px; letter-spacing: 1.5px; }
    .desc-body { font-family: 'Georgia', serif; font-size: 1.15rem; line-height: 2; color: #f3e5ab; font-style: italic; margin-bottom: 30px; text-shadow: 0 0 10px rgba(0, 0, 0, 0.5); }

    .the-end-btn {
      padding: 14px 38px; background: linear-gradient(135deg, #800f2f 0%, #580c1f 100%); color: var(--royal-gold);
      border: 1px solid var(--royal-gold); border-radius: 40px; font-family: 'Georgia', serif; font-size: 1rem;
      letter-spacing: 2px; text-transform: uppercase; cursor: pointer; box-shadow: 0 0 20px rgba(212, 175, 55, 0.3);
      transition: all 0.4s ease;
    }
    .the-end-btn:hover { transform: scale(1.05); background: linear-gradient(135deg, #a4133c 0%, #800f2f 100%); box-shadow: 0 0 30px rgba(212, 175, 55, 0.6); }

    #final-outro-screen {
      position: fixed; inset: 0; background: #040105; z-index: 9000; display: flex; flex-direction: column;
      justify-content: center; align-items: center; opacity: 0; visibility: hidden; transition: opacity 2s ease, visibility 2s; padding: 20px; text-align: center;
    }
    #final-outro-screen.active { opacity: 1; visibility: visible; }
    .final-love-msg { font-family: 'Caveat', cursive; font-size: clamp(2.2rem, 6vw, 3.8rem); color: #ffb3c6; text-shadow: 0 0 20px rgba(255, 77, 109, 0.8), 0 0 40px rgba(212, 175, 55, 0.4); line-height: 1.4; animation: pulseEnding 3s infinite ease-in-out; }
    .final-signature { font-family: 'Georgia', serif; font-size: 1.5rem; color: var(--royal-gold); margin-top: 20px; font-style: italic; letter-spacing: 2px; }

    @keyframes pulseEnding {
      0%, 100% { transform: scale(1); opacity: 0.95; }
      50% { transform: scale(1.04); opacity: 1; }
    }
  `;
  document.head.appendChild(styleElement);

  // ============================================================
  // 2. Load Three.js
  // ============================================================
  function loadThreeJS() {
    return new Promise(function(resolve, reject) {
      if (typeof THREE !== 'undefined') {
        resolve();
        return;
      }
      var script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      script.onload = function() {
        if (typeof THREE !== 'undefined') {
          resolve();
        } else {
          reject(new Error('THREE not available after load'));
        }
      };
      script.onerror = function() {
        reject(new Error('Failed to load Three.js'));
      };
      document.head.appendChild(script);
    });
  }

  // ============================================================
  // 3. Inject HTML Body Structure
  // ============================================================
  const bodyContent = `
    <audio id="bg-music" loop>
      <source src="https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-acoustic-112163.mp3" type="audio/mpeg">
    </audio>

    <div id="explosion-overlay"></div>

    <div id="intro-screen">
      <div class="royal-frame-wrapper" id="royal-frame">
        <div class="title-container" id="title-container"></div>
      </div>
      <div class="bomb-wrapper" id="bomb-wrapper">
        <button class="bomb-btn" id="bomb-action-btn">💣</button>
        <div class="bomb-hint">TAP TO UNLOCK</div>
      </div>
      <div class="start-btn-wrapper" id="next-btn-wrapper">
        <button class="start-btn" id="enter-exp-btn">Enter The Experience</button>
      </div>
    </div>

    <div class="main-container" id="main-content">
      <h1 style="color: var(--royal-gold); font-size: 2.5rem; text-align: center; margin-bottom: 8px;">For My Beloved</h1>
      <p style="color: var(--soft-rose); margin-bottom: 30px; text-align: center;">Play our melody & break the wax seal...</p>

      <div class="experience-grid">
        <div class="turntable-wrapper" id="turntable">
          <div class="turntable-title">Our Special Song</div>
          <div class="visualizer-ring"></div>
          <div class="vinyl-container" id="vinyl-trigger">
            <div class="vinyl-record"><div class="vinyl-center-label"></div></div>
            <div class="tonearm"><div class="tonearm-base"></div><div class="tonearm-stick"></div><div class="tonearm-head"></div></div>
          </div>
          <div class="player-hint" id="player-status">Tap vinyl or needle to play</div>
        </div>

        <div class="envelope-area">
          <div class="envelope-3d" id="envelope">
            <div class="envelope-flap"></div>
            <div class="envelope-pocket"></div>
            <div class="royal-wax-seal" id="wax-seal"></div>

            <div class="parchment-letter">
              <div class="shayari-text">"Tera zikr aaye to dil mehak sa jaata hai,\n\nHar lamha tera khayaal muskurata hai.\n\nNa jaane kaisi kashish hai teri mohabbat mein,\nMera har sajda bas tere naam ho jaata hai."</div>
              <div class="shayari-signature">~ your beloved junaid</div>
              <button class="sky-transition-btn" id="sky-trans-btn">Send a Wish into the Sky</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="sky-layer">
      <div class="moon"></div>
      <div class="mountain-horizon"></div>
      <div class="sky-header">
        <h2>The Promise Sky</h2>
        <p>Tap anywhere on the night sky to launch a glowing lantern...</p>
      </div>
      <button class="next-layer-trigger" id="open-note-modal-btn">One Last Chapter...</button>
    </div>

    <div id="note-modal">
      <div class="note-card">
        <h3>A Royal Promise</h3>
        <p>"Yeah, promises nikahnama m likhwalena agr believe na ho toh 💍"</p>
        <button class="proceed-btn" id="go-map-btn">Enter Our Universe</button>
      </div>
    </div>

    <div id="map-layer">
      <div class="space-canvas" id="space-canvas">
        <div class="orbit-title" id="orbit-title">
          <h2>Orbiting Worlds</h2>
          <p>Drag the two worlds closer together to unite our stars...</p>
        </div>
        <div class="distance-badge" id="distance-badge">Distance: 450 km</div>
        <div class="planet" id="planet-his" style="left: 25%; top: 50%;">
          <span class="planet-name">His World</span>
          <span class="planet-date">03/09/2007</span>
        </div>
        <div class="planet" id="planet-hers" style="left: 65%; top: 50%;">
          <span class="planet-name">Her World</span>
          <span class="planet-date">09/12/2007</span>
        </div>
      </div>
    </div>

    <div id="white-glow-flash"></div>

    <div id="royal-scroll-modal">
      <div class="royal-scroll-card">
        <div class="scroll-corner corner-tl"></div>
        <div class="scroll-corner corner-tr"></div>
        <div class="scroll-corner corner-bl"></div>
        <div class="scroll-corner corner-br"></div>
        <div class="scroll-header">Written In The Stars</div>
        <div class="quote-body">
          "Two souls created from the same cosmic stardust, orbiting through time only to fall into each other's forever.<br><br>
          You are my missing constellation, my peaceful universe, and my sweetest destiny."
        </div>
        <div class="quote-author">Happy Girlfriend's Day, My Beloved Queen</div>
        <button class="proceed-btn" id="enter-sanctuary-btn" style="margin-top: 25px;">Enter Candle Sanctuary</button>
      </div>
    </div>

    <div id="sanctuary-layer">
      <div class="sanctuary-header">
        <h2>Sanctuary of 1,000 Candles</h2>
        <p id="sanctuary-hint">Tap the center candle to ignite the sanctuary...</p>
      </div>
      <button class="polaroid-layer-trigger" id="goto-polaroid-btn">Instant Polaroid 📸</button>
      <div id="candle-webgl-container"></div>
    </div>

    <div id="secret-note-modal">
      <div class="parchment-note-card">
        <p id="secret-note-text">"I love you"</p>
        <button class="close-note-btn" id="close-secret-modal-btn">Keep In My Heart</button>
      </div>
    </div>

    <div id="polaroid-layer">
      <div id="camera-flash-overlay"></div>
      <div class="polaroid-header">
        <h2>Instant Polaroid Camera</h2>
        <p>Tap the red shutter button on the camera to click your live photo ✨</p>
      </div>
      <div class="camera-wrapper">
        <div class="polaroid-camera-body">
          <div class="camera-stripe"></div>
          <div class="camera-top-bar">
            <div class="camera-flash-bulb"></div>
            <div class="camera-viewfinder-window"></div>
            <button class="shutter-btn" id="shutter-action-btn" title="Click Photo"></button>
          </div>
          <div class="camera-lens-outer">
            <video id="webcam" autoplay playsinline></video>
          </div>
          <div class="camera-ejection-slot"></div>
        </div>
        <div class="polaroid-card" id="polaroid-result">
          <div class="photo-frame">
            <canvas id="polaroid-canvas"></canvas>
          </div>
          <div class="polaroid-caption">My favourite person</div>
        </div>
        <div style="display: flex; gap: 15px; flex-wrap: wrap; justify-content: center;">
          <button class="retake-btn" id="retake-btn" style="display: none;">Click Another 📸</button>
          <button class="next-layer7-btn" id="next-layer7-btn" style="display: none;">The Photo Galaxy 💖</button>
        </div>
      </div>
    </div>

    <div id="photo-explosion-layer">
      <div class="layer7-upload-container" id="layer7-upload-box">
        <div class="layer7-title" id="layer7-title-text">Memories Exploding</div>
        <div class="layer7-subtitle" id="layer7-subtitle-text">Choose beautiful photos of your girlfriend to flood the dark aesthetic night...</div>
        <label for="photo-file-input" class="upload-btn-label" id="upload-label-btn">Select Girlfriend's Photos ✨</label>
        <input type="file" id="photo-file-input" multiple accept="image/*">
        <div id="selected-count-msg" style="margin-top: 15px; color: var(--gold-accent); font-size: 0.9rem;"></div>
        <div class="action-btn-group">
          <button class="explode-now-btn" id="explode-trigger-btn">Explode Memories 🎆</button>
          <button class="generate-link-btn" id="generate-link-btn">Generate Viewer Link 🔗</button>
        </div>
      </div>
      <div id="shiny-glow-screen"></div>
      <div id="romantic-desc-card">
        <div class="desc-header">My Eternal Sanctuary</div>
        <div class="desc-body">
          "In a universe full of fading stars, your smile remains my brightest light.<br>
          Every single photo of yours carries a piece of magic that captivates my heart over and over again.<br><br>
          You are my softest thought, my favorite reality, and the forever I always dreamed of."
        </div>
        <button class="the-end-btn" id="the-end-action-btn">The End</button>
      </div>
    </div>

    <div id="final-outro-screen">
      <div class="final-love-msg">I love you my baby, keep loving me</div>
      <div class="final-signature">~ junaid</div>
    </div>
  `;
  document.body.innerHTML = bodyContent;

  // ============================================================
  // 4. Main Application
  // ============================================================
  function initApp() {
    // If viewer mode, apply viewer class
    if (isViewerMode) {
      document.getElementById('layer7-upload-box').classList.add('viewer-mode');
      document.getElementById('layer7-subtitle-text').textContent = 'Tap the button below to explode the memories ✨';
      document.getElementById('upload-label-btn').style.display = 'none';
      document.getElementById('photo-file-input').style.display = 'none';
      document.getElementById('selected-count-msg').style.display = 'none';
      document.getElementById('generate-link-btn').style.display = 'none';
    }

    // Title animation
    const textLines = ["HAPPY", "GIRLFRIEND'S", "DAY BABY"];
    const titleContainer = document.getElementById('title-container');
    const royalFrame = document.getElementById('royal-frame');
    const bombWrapper = document.getElementById('bomb-wrapper');

    var letterDelay = 0.1;

    function getRandomDirection() {
      const angle = Math.random() * Math.PI * 2;
      const distance = 700 + Math.random() * 500;
      return { rx: (Math.cos(angle) * distance) + 'px', ry: (Math.sin(angle) * distance) + 'px', rot: ((Math.random() - 0.5) * 360) + 'deg' };
    }

    textLines.forEach(function(lineText) {
      const lineDiv = document.createElement('div');
      lineDiv.className = 'title-line';
      for (var i = 0; i < lineText.length; i++) {
        var char = lineText[i];
        if (char === ' ') {
          const spaceSpan = document.createElement('span');
          spaceSpan.className = 'space';
          lineDiv.appendChild(spaceSpan);
        } else {
          const letterSpan = document.createElement('span');
          letterSpan.className = 'letter';
          letterSpan.textContent = char;
          const dir = getRandomDirection();
          letterSpan.style.setProperty('--rx', dir.rx);
          letterSpan.style.setProperty('--ry', dir.ry);
          letterSpan.style.setProperty('--rot', dir.rot);
          letterSpan.style.animationDelay = letterDelay + 's';
          lineDiv.appendChild(letterSpan);
          letterDelay += 0.08;
        }
      }
      titleContainer.appendChild(lineDiv);
    });

    setTimeout(function() {
      royalFrame.classList.add('frame-active');
      setTimeout(function() { bombWrapper.classList.add('drop-down'); }, 400);
    }, (letterDelay + 1.2) * 1000);

    // Bomb click
    document.getElementById('bomb-action-btn').addEventListener('click', function(event) {
      bombWrapper.style.opacity = '0';
      bombWrapper.style.pointerEvents = 'none';

      const overlay = document.getElementById('explosion-overlay');
      const loveTexts = ["I LOVE YOU", "MY EVERYTHING", "FOREVER & ALWAYS", "YOU ARE MY WORLD"];
      const colors = ["#d4af37", "#f3e5ab", "#ffffff", "#c9b080", "#ffb3c6"];

      for (var i = 0; i < 90; i++) {
        const textNode = document.createElement('div');
        textNode.className = 'exploding-text';
        textNode.textContent = loveTexts[Math.floor(Math.random() * loveTexts.length)];
        textNode.style.left = (window.innerWidth / 2) + 'px';
        textNode.style.top = (window.innerHeight / 2) + 'px';
        textNode.style.color = colors[Math.floor(Math.random() * colors.length)];
        textNode.style.setProperty('--ex', ((Math.random() - 0.5) * window.innerWidth * 2.2) + 'px');
        textNode.style.setProperty('--ey', ((Math.random() - 0.5) * window.innerHeight * 2.2) + 'px');
        textNode.style.setProperty('--erot', ((Math.random() - 0.5) * 120) + 'deg');
        textNode.style.animationDelay = (Math.random() * 1.5) + 's';
        overlay.appendChild(textNode);
      }

      setTimeout(function() {
        document.getElementById('next-btn-wrapper').classList.add('visible');
      }, 4500);
    });

    // Enter experience
    const music = document.getElementById('bg-music');
    document.getElementById('enter-exp-btn').addEventListener('click', function() {
      document.getElementById('intro-screen').classList.add('hidden');
      document.getElementById('main-content').classList.add('visible');
    });

    // Vinyl player
    document.getElementById('vinyl-trigger').addEventListener('click', toggleVinylPlayer);
    function toggleVinylPlayer() {
      const turntable = document.getElementById('turntable');
      const status = document.getElementById('player-status');
      if (music.paused) {
        music.volume = 0.6;
        music.play();
        turntable.classList.add('playing');
        status.textContent = 'Playing your song';
      } else {
        music.pause();
        turntable.classList.remove('playing');
        status.textContent = 'Paused. Tap to spin again';
      }
    }

    // Wax seal
    document.getElementById('wax-seal').addEventListener('click', function() {
      document.getElementById('wax-seal').classList.add('broken');
      setTimeout(function() {
        document.getElementById('envelope').classList.add('open');
      }, 400);
    });

    // Sky transition
    document.getElementById('sky-trans-btn').addEventListener('click', function() {
      document.getElementById('main-content').classList.add('fade-out');
      setTimeout(function() {
        document.getElementById('sky-layer').classList.add('active');
      }, 1000);
    });

    // Sky promises
    const promises = ["I promise to love you every single day", "I promise to hold your hand through everything", "I promise to protect your heart as carefully as my own"];
    var promiseIndex = 0;

    document.getElementById('sky-layer').addEventListener('click', function(event) {
      if (event.target.id === 'open-note-modal-btn') return;
      const sky = document.getElementById('sky-layer');
      const lantern = document.createElement('div');
      lantern.className = 'lantern';
      lantern.style.left = (event.clientX - 22) + 'px';
      lantern.style.top = (event.clientY - 30) + 'px';

      const promiseText = document.createElement('div');
      promiseText.className = 'promise-label';
      promiseText.textContent = promises[promiseIndex];
      promiseText.style.left = (event.clientX + 35) + 'px';
      promiseText.style.top = (event.clientY - 15) + 'px';

      promiseIndex = (promiseIndex + 1) % promises.length;
      sky.appendChild(lantern);
      sky.appendChild(promiseText);

      setTimeout(function() { 
        if (lantern.parentNode) lantern.remove(); 
        if (promiseText.parentNode) promiseText.remove(); 
      }, 12000);
    });

    // Note modal
    document.getElementById('open-note-modal-btn').addEventListener('click', function(e) {
      e.stopPropagation();
      document.getElementById('note-modal').classList.add('active');
    });

    // Go to map
    document.getElementById('go-map-btn').addEventListener('click', function() {
      document.getElementById('note-modal').classList.remove('active');
      document.getElementById('sky-layer').style.opacity = '0';
      setTimeout(function() {
        document.getElementById('sky-layer').style.visibility = 'hidden';
        document.getElementById('map-layer').classList.add('active');
        initOrbitMechanic();
      }, 1000);
    });

    // Orbit mechanic
    var isFused = false;
    function initOrbitMechanic() {
      const pHis = document.getElementById('planet-his');
      const pHers = document.getElementById('planet-hers');
      const badge = document.getElementById('distance-badge');
      const orbitTitle = document.getElementById('orbit-title');
      const flashOverlay = document.getElementById('white-glow-flash');

      function makeDraggable(element) {
        var isDragging = false;
        var offsetX = 0, offsetY = 0;

        element.addEventListener('pointerdown', function(e) {
          if (isFused) return;
          isDragging = true;
          element.setPointerCapture(e.pointerId);
          const rect = element.getBoundingClientRect();
          offsetX = e.clientX - rect.left - rect.width / 2;
          offsetY = e.clientY - rect.top - rect.height / 2;
        });

        element.addEventListener('pointermove', function(e) {
          if (!isDragging || isFused) return;
          const parentRect = document.getElementById('space-canvas').getBoundingClientRect();
          var x = e.clientX - parentRect.left - offsetX;
          var y = e.clientY - parentRect.top - offsetY;

          element.style.left = x + 'px';
          element.style.top = y + 'px';

          checkDistance();
        });

        element.addEventListener('pointerup', function() { isDragging = false; });
      }

      makeDraggable(pHis);
      makeDraggable(pHers);

      function checkDistance() {
        const r1 = pHis.getBoundingClientRect();
        const r2 = pHers.getBoundingClientRect();
        const dist = Math.hypot((r2.left + r2.width / 2) - (r1.left + r1.width / 2), (r2.top + r2.height / 2) - (r1.top + r1.height / 2));
        const kmDistance = Math.max(0, Math.round(dist - 110));

        badge.textContent = 'Distance: ' + kmDistance + ' km';
        if (kmDistance <= 15 && !isFused) triggerFusion();
      }

      function triggerFusion() {
        isFused = true;
        pHis.style.transition = 'all 0.6s ease';
        pHers.style.transition = 'all 0.6s ease';
        pHis.style.opacity = '0';
        pHers.style.opacity = '0';
        badge.style.opacity = '0';
        orbitTitle.style.opacity = '0';
        flashOverlay.classList.add('active');

        for (var i = 0; i < 40; i++) {
          (function(index) {
            setTimeout(function() {
              const petal = document.createElement('div');
              petal.className = 'petal';
              petal.style.left = (Math.random() * 100) + 'vw';
              document.body.appendChild(petal);
              setTimeout(function() { if (petal.parentNode) petal.remove(); }, 6000);
            }, index * 100);
          })(i);
        }

        setTimeout(function() {
          document.getElementById('royal-scroll-modal').classList.add('active');
          setTimeout(function() { flashOverlay.classList.remove('active'); }, 800);
        }, 1200);
      }
    }

    // Enter sanctuary
    document.getElementById('enter-sanctuary-btn').addEventListener('click', function() {
      document.getElementById('royal-scroll-modal').classList.remove('active');
      document.getElementById('map-layer').style.opacity = '0';
      setTimeout(function() {
        document.getElementById('map-layer').style.visibility = 'hidden';
        document.getElementById('sanctuary-layer').classList.add('active');
        initCandleSanctuary();
      }, 1200);
    });

    // ============================================================
    // Candle Sanctuary
    // ============================================================
    var openedCandleCount = 0;
    var sanctuaryScene, sanctuaryCamera, sanctuaryRenderer;
    var sanctuaryLit = false;
    var centerFlame, centerLight, centerTaperMesh;
    var floatingCandles = [];
    var sanctuaryRaycaster = new THREE.Raycaster();
    var sanctuaryMouse = new THREE.Vector2();

    function initCandleSanctuary() {
      const container = document.getElementById('candle-webgl-container');
      if (container.children.length > 0) return;

      if (typeof THREE === 'undefined') {
        console.warn('THREE not loaded yet, retrying...');
        setTimeout(initCandleSanctuary, 500);
        return;
      }

      sanctuaryScene = new THREE.Scene();
      sanctuaryScene.fog = new THREE.FogExp2(0x020104, 0.015);

      sanctuaryCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
      sanctuaryCamera.position.set(0, 0, 10);

      sanctuaryRenderer = new THREE.WebGLRenderer({ antialias: true });
      sanctuaryRenderer.setSize(window.innerWidth, window.innerHeight);
      sanctuaryRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(sanctuaryRenderer.domElement);

      const ambLight = new THREE.AmbientLight(0x221133, 0.6);
      sanctuaryScene.add(ambLight);

      const waxMat = new THREE.MeshStandardMaterial({ color: 0xfffae6, roughness: 0.5 });
      const taperGeo = new THREE.CylinderGeometry(0.2, 0.25, 3, 32);
      centerTaperMesh = new THREE.Mesh(taperGeo, waxMat);
      centerTaperMesh.position.y = -0.3;
      sanctuaryScene.add(centerTaperMesh);

      const flameGeo = new THREE.ConeGeometry(0.12, 0.4, 16);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: 0 });
      centerFlame = new THREE.Mesh(flameGeo, flameMat);
      centerFlame.position.y = 1.45;
      sanctuaryScene.add(centerFlame);

      centerLight = new THREE.PointLight(0xffaa44, 0, 15);
      centerLight.position.y = 1.5;
      sanctuaryScene.add(centerLight);

      const candleGeometry = new THREE.CylinderGeometry(0.14, 0.14, 0.55, 16);
      const floatingCount = 180;

      for (var i = 0; i < floatingCount; i++) {
        const candleContainer = new THREE.Group();
        const radius = 3.2 + Math.random() * 22;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI * 0.85;

        candleContainer.position.x = radius * Math.cos(theta) * Math.cos(phi);
        candleContainer.position.y = radius * Math.sin(phi);
        candleContainer.position.z = -1.5 - Math.random() * 25;

        const body = new THREE.Mesh(candleGeometry, waxMat);
        candleContainer.add(body);

        const fGeo = new THREE.ConeGeometry(0.08, 0.25, 12);
        const fMat = new THREE.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: 0 });
        const flame = new THREE.Mesh(fGeo, fMat);
        flame.position.y = 0.38;
        candleContainer.add(flame);

        const light = new THREE.PointLight(0xff8822, 0, 7);
        light.position.y = 0.4;
        candleContainer.add(light);

        sanctuaryScene.add(candleContainer);

        floatingCandles.push({
          group: candleContainer, flame: flame, light: light, body: body,
          baseY: candleContainer.position.y,
          baseX: candleContainer.position.x,
          floatSpeedY: 0.5 + Math.random() * 1.0,
          floatSpeedX: 0.3 + Math.random() * 0.7,
          floatSpeedRot: 0.2 + Math.random() * 0.5,
          floatOffset: Math.random() * Math.PI * 2,
          lit: false,
          igniteDelay: radius * 0.08 + Math.random() * 0.5
        });
      }

      window.addEventListener('pointerdown', handleSanctuaryClick);
      const clock = new THREE.Clock();

      function animateSanctuary() {
        requestAnimationFrame(animateSanctuary);
        const elapsedTime = clock.getElapsedTime();

        if (sanctuaryLit) centerLight.intensity = 2.2 + Math.sin(elapsedTime * 12) * 0.2;
        centerTaperMesh.position.y = -0.3 + Math.sin(elapsedTime * 0.8) * 0.15;
        centerFlame.position.y = centerTaperMesh.position.y + 1.75;
        centerLight.position.y = centerTaperMesh.position.y + 1.8;

        floatingCandles.forEach(function(c) {
          c.group.position.y = c.baseY + Math.sin(elapsedTime * c.floatSpeedY + c.floatOffset) * 0.45;
          c.group.position.x = c.baseX + Math.cos(elapsedTime * c.floatSpeedX + c.floatOffset) * 0.25;
          c.group.rotation.z = Math.sin(elapsedTime * c.floatSpeedRot + c.floatOffset) * 0.08;

          if (sanctuaryLit && !c.lit && elapsedTime > c.igniteDelay) c.lit = true;
          if (c.lit && c.flame.material.opacity < 1) {
            c.flame.material.opacity += 0.03;
            c.light.intensity = c.flame.material.opacity * 1.5;
          }
        });

        sanctuaryRenderer.render(sanctuaryScene, sanctuaryCamera);
      }
      animateSanctuary();
    }

    function handleSanctuaryClick(e) {
      const sLayer = document.getElementById('sanctuary-layer');
      if (!sLayer.classList.contains('active') || e.target.classList.contains('polaroid-layer-trigger')) return;

      if (!sanctuaryLit) {
        sanctuaryLit = true;
        var op = 0;
        const interval = setInterval(function() {
          op += 0.05;
          centerFlame.material.opacity = op;
          centerLight.intensity = op * 2.5;
          if (op >= 1) {
            clearInterval(interval);
            document.getElementById('sanctuary-hint').innerText = "Tap any floating candle to reveal a secret note";
          }
        }, 30);
      } else {
        sanctuaryMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        sanctuaryMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        sanctuaryRaycaster.setFromCamera(sanctuaryMouse, sanctuaryCamera);

        const intersects = sanctuaryRaycaster.intersectObjects(floatingCandles.map(function(c) { return c.body; }));
        if (intersects.length > 0) {
          const candle = floatingCandles.find(function(c) { return c.body === intersects[0].object; });
          if (candle && candle.lit) {
            openedCandleCount++;
            document.getElementById('secret-note-text').innerText = '"' + Array(openedCandleCount).fill("I love you").join(" ") + '"';
            document.getElementById('secret-note-modal').classList.add('active');
          }
        }
      }
    }

    // Close secret modal
    document.getElementById('close-secret-modal-btn').addEventListener('click', function() {
      document.getElementById('secret-note-modal').classList.remove('active');
    });

    // Go to polaroid
    document.getElementById('goto-polaroid-btn').addEventListener('click', function() {
      document.getElementById('sanctuary-layer').style.opacity = '0';
      setTimeout(function() {
        document.getElementById('sanctuary-layer').style.visibility = 'hidden';
        document.getElementById('polaroid-layer').classList.add('active');
        initLayer6Camera();
      }, 1500);
    });

    // Polaroid camera
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('polaroid-canvas');
    const polaroidResult = document.getElementById('polaroid-result');
    const retakeBtn = document.getElementById('retake-btn');
    const nextLayer7Btn = document.getElementById('next-layer7-btn');
    var mediaStream = null;

    async function initLayer6Camera() {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
          audio: false
        });
        video.srcObject = mediaStream;
      } catch (err) {
        alert("Camera permission is required to capture your live Polaroid photo!");
      }
    }

    document.getElementById('shutter-action-btn').addEventListener('click', function() {
      const flashOverlay = document.getElementById('camera-flash-overlay');
      const context = canvas.getContext('2d');
      flashOverlay.classList.add('flash');

      setTimeout(function() {
        canvas.width = 600;
        canvas.height = 600;
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        if (mediaStream) mediaStream.getTracks().forEach(function(track) { track.stop(); });
        flashOverlay.classList.remove('flash');
        polaroidResult.classList.add('ejected');
        retakeBtn.style.display = 'block';
        nextLayer7Btn.style.display = 'block';
      }, 150);
    });

    retakeBtn.addEventListener('click', function() {
      polaroidResult.classList.remove('ejected');
      retakeBtn.style.display = 'none';
      nextLayer7Btn.style.display = 'none';
      initLayer6Camera();
    });

    // ============================================================
    // 5. Photo Upload & Explosion Logic with Base64 Storage
    // ============================================================
    var uploadedImageUrls = [];

    function loadPersistentPhotoState() {
      const savedState = loadPhotoState();
      if (savedState.photos && savedState.photos.length > 0) {
        uploadedImageUrls = savedState.photos.slice();
        // In viewer mode, auto trigger explosion or show button only
        if (isViewerMode) {
          document.getElementById('layer7-title-text').textContent = '💖 Your Memories Are Ready!';
          document.getElementById('layer7-subtitle-text').textContent = 'Tap the button below to watch the magic explode ✨';
          document.getElementById('selected-count-msg').textContent = uploadedImageUrls.length + ' Photo(s) loaded!';
          document.getElementById('selected-count-msg').style.display = 'block';
        } else {
          document.getElementById('selected-count-msg').textContent = uploadedImageUrls.length + ' Photo(s) loaded from storage!';
        }
        document.getElementById('explode-trigger-btn').style.display = 'inline-block';
      } else {
        // No photos found
        if (isViewerMode) {
          document.getElementById('layer7-title-text').textContent = '💔 No Memories Found';
          document.getElementById('layer7-subtitle-text').textContent = 'The creator hasn\'t uploaded any photos yet.';
          document.getElementById('selected-count-msg').textContent = 'Please ask your partner to upload photos first.';
          document.getElementById('selected-count-msg').style.display = 'block';
        }
      }
    }

    // Handle file upload - Convert to Base64 (only in non-viewer mode)
    if (!isViewerMode) {
      document.getElementById('photo-file-input').addEventListener('change', async function(e) {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const newBase64 = [];
        
        for (var i = 0; i < files.length; i++) {
          try {
            const base64Data = await fileToBase64(files[i]);
            newBase64.push(base64Data);
          } catch (err) {
            console.warn('Failed to convert file to base64:', err);
          }
        }

        if (newBase64.length === 0) {
          alert('No valid images found. Please try again.');
          return;
        }

        const currentState = loadPhotoState();
        const allPhotos = currentState.photos.concat(newBase64);
        uploadedImageUrls = allPhotos.slice();
        savePhotoState(uploadedImageUrls);

        document.getElementById('selected-count-msg').textContent = uploadedImageUrls.length + ' Photo(s) ready to explode!';
        document.getElementById('explode-trigger-btn').style.display = 'inline-block';
        document.getElementById('generate-link-btn').style.display = 'inline-block';
        
        // Hide upload option after first upload
        document.getElementById('upload-label-btn').style.display = 'none';
        document.getElementById('photo-file-input').style.display = 'none';
      });

      // Generate Viewer Link (only in non-viewer mode)
      document.getElementById('generate-link-btn').addEventListener('click', function() {
        savePhotoState(uploadedImageUrls);
        var viewerUrl = window.location.href.split('?')[0] + '?viewerMode=true';
        navigator.clipboard.writeText(viewerUrl).then(function() {
          alert("Viewer Link Copied! Share this link with your girlfriend ✨\n\nShe will only see the explode option, not the upload option!");
        }).catch(function() {
          prompt("Copy this Viewer Link to send:", viewerUrl);
        });
      });
    }

    // Explode Memories
    document.getElementById('explode-trigger-btn').addEventListener('click', function() {
      savePhotoState(uploadedImageUrls);
      document.getElementById('layer7-upload-box').classList.add('fade-out');
      var explosionContainer = document.getElementById('photo-explosion-layer');
      var fallbackImages = [
        "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=500",
        "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=500",
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=500"
      ];
      var activeImages = uploadedImageUrls.length > 0 ? uploadedImageUrls : fallbackImages;
      var totalExplosions = Math.max(35, activeImages.length * 5);

      for (var j = 0; j < totalExplosions; j++) {
        (function(index) {
          setTimeout(function() {
            var card = document.createElement('div');
            card.className = 'exploded-photo-card';
            var img = document.createElement('img');
            img.src = activeImages[index % activeImages.length];
            card.appendChild(img);

            card.style.left = '50%';
            card.style.top = '50%';
            card.style.setProperty('--tx', ((Math.random() - 0.5) * window.innerWidth * 1.6) + 'px');
            card.style.setProperty('--ty', ((Math.random() - 0.5) * window.innerHeight * 1.6) + 'px');
            card.style.setProperty('--rot', ((Math.random() - 0.5) * 90) + 'deg');
            card.style.setProperty('--scl', (0.6 + Math.random() * 0.7).toFixed(2));

            explosionContainer.appendChild(card);
            requestAnimationFrame(function() { card.classList.add('animate-explosion'); });
          }, index * 120);
        })(j);
      }

      setTimeout(function() {
        var glowScreen = document.getElementById('shiny-glow-screen');
        glowScreen.classList.add('active');
        setTimeout(function() {
          glowScreen.classList.remove('active');
          document.getElementById('romantic-desc-card').classList.add('visible');
        }, 1800);
      }, totalExplosions * 120 + 1200);
    });

    // Next Layer 7 button
    nextLayer7Btn.addEventListener('click', function() {
      document.getElementById('polaroid-layer').style.opacity = '0';
      setTimeout(function() {
        document.getElementById('polaroid-layer').style.visibility = 'hidden';
        document.getElementById('photo-explosion-layer').classList.add('active');
        loadPersistentPhotoState();
      }, 1500);
    });

    // The End button
    document.getElementById('the-end-action-btn').addEventListener('click', function() {
      document.getElementById('romantic-desc-card').style.opacity = '0';
      setTimeout(function() {
        document.getElementById('final-outro-screen').classList.add('active');
      }, 800);
    });

  }

  // ============================================================
  // 6. Start the application
  // ============================================================
  loadThreeJS().then(function() {
    initApp();
  }).catch(function(err) {
    console.warn('Three.js load failed: ' + err.message);
    initApp();
  });

})();
