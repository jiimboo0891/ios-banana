/**
 * iOS Banana - AI Image Generator PWA
 * v2.1.0
 * Multi-modèles (Replicate & OpenRouter)
 * Features: Offline, Favorites, Delete, Pinch-to-Zoom, Google Drive
 */

// ========================
// CONFIG & MODELS
// ========================

const APP_VERSION = '2.1.0';

const PROVIDERS = {
  Replicate: {
    base_url: '/api/replicate',
    key_prefix: 'r8_',
    credits_url: null,
  },
  OpenRouter: {
    base_url: '/api/openrouter',
    key_prefix: 'sk-or-',
    credits_url: '/api/openrouter/credits',
  },
  OpenAI: {
    base_url: '/api/openai',
    key_prefix: 'sk-',
    credits_url: null,
  },
};

const MODELS = {
  'Nano Banana (Flash)': {
    id: 'google/nano-banana',
    openrouter_id: 'google/gemini-2.5-flash-image',
    resolutions: [],
    aspect_ratios: ['1:1', '3:4', '4:3', '9:16', '16:9'],
    output_formats: ['jpg'],
    is_nano_banana: true,
    has_safety: false, has_fallback: false, has_sequential: false,
    has_camera: false, requires_image: false,
    description: 'Google - Flash original, rapide',
  },
  'Nano Banana 2': {
    id: 'google/nano-banana-2',
    openrouter_id: 'google/gemini-3.1-flash-image-preview',
    resolutions: ['1K', '2K', '4K'],
    aspect_ratios: ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'],
    output_formats: ['jpg', 'png'],
    is_nano_banana: true, has_google_search: true,
    has_safety: false, has_fallback: false, has_sequential: false,
    has_camera: false, requires_image: false,
    description: 'Google - 3.1 Flash + recherche web',
  },
  'Nano Banana Pro': {
    id: 'google/nano-banana-pro',
    openrouter_id: 'google/gemini-3-pro-image-preview',
    resolutions: ['1K', '2K', '4K'],
    aspect_ratios: ['1:1', '9:21', '2:3', '3:4', '4:5', '5:4', '4:3', '3:2', '21:9', '16:9', '9:16'],
    output_formats: ['jpg', 'png'],
    has_safety: true,
    safety_levels: { 'Peu restrictif': 'block_only_high', 'Moyen': 'block_medium_and_above', 'Strict': 'block_low_and_above' },
    has_fallback: true, has_sequential: false,
    has_camera: false, requires_image: false,
    description: 'Google - Pro, haute qualité',
  },
  'Seedream 4.5': {
    id: 'bytedance/seedream-4.5',
    openrouter_id: 'bytedance-seed/seedream-4.5',
    resolutions: ['2K', '4K'],
    aspect_ratios: ['1:1', '9:21', '2:3', '3:4', '4:5', '5:4', '4:3', '3:2', '21:9', '16:9', '9:16'],
    output_formats: ['jpg'],
    has_safety: false, has_fallback: false, has_sequential: true,
    has_camera: false, requires_image: false,
    description: 'ByteDance - Cinématique',
  },
  'Seedream 5.0 Lite': {
    id: 'bytedance/seedream-5-lite',
    openrouter_id: null,
    resolutions: ['2K', '3K'],
    aspect_ratios: ['1:1', '2:3', '3:4', '4:3', '3:2', '16:9', '9:16', '21:9'],
    output_formats: ['png', 'jpg'],
    has_safety: false, has_fallback: false, has_sequential: true,
    has_camera: false, requires_image: false,
    description: 'ByteDance - 5e gen, raisonnement',
  },
  'Qwen Edit MultiAngle': {
    id: 'qwen/qwen-edit-multiangle',
    openrouter_id: null,
    resolutions: [],
    aspect_ratios: ['match_input_image', '1:1', '16:9', '9:16', '4:3', '3:4'],
    output_formats: ['webp', 'jpg', 'png'],
    has_safety: false, has_fallback: false, has_sequential: false,
    has_camera: true, requires_image: true,
    description: 'Qwen - Rotation caméra & multi-angle',
  },
  'GPT-5.4 Image': {
    id: 'openai/gpt-image-2',
    openrouter_id: 'openai/gpt-image-2',
    resolutions: [],
    aspect_ratios: ['1:1', '9:16', '16:9', '3:4', '4:3', '2:3', '3:2'],
    output_formats: ['webp', 'png', 'jpg'],
    has_safety: false, has_fallback: false, has_sequential: false,
    has_camera: false, requires_image: false,
    is_gpt_image: true,
    description: 'OpenAI - GPT-5.4, génération d\'images',
  },
};

const DEFAULT_PRESETS = {
  'Portrait HD': { ratio: '3:4', resolution: '2K', format: 'png' },
  'Paysage cinéma': { ratio: '21:9', resolution: '2K', format: 'jpg' },
  'Carré social': { ratio: '1:1', resolution: '1K', format: 'jpg' },
  'Story / Reel': { ratio: '9:16', resolution: '2K', format: 'jpg' },
  'Ultra HD': { ratio: '16:9', resolution: '4K', format: 'png' },
};

const INSPIRE = {
  subjects: [
    'un chat', 'un dragon', 'une forêt enchantée', 'un robot', 'une ville futuriste',
    'un astronaute', 'un samouraï', 'une sirène', 'un château', 'un phénix',
    'un loup', 'une fée', 'un guerrier', 'un temple ancien', 'une cascade',
    'un cerf magique', 'un navire pirate', 'une montagne', 'un jardin japonais',
    'un aigle', 'une baleine', 'un renard', 'un arbre géant', 'un papillon',
    'une motocyclette', 'un paysage lunaire', 'un sous-marin', 'un phare',
    'un tigre', 'une geisha', 'un chevalier', 'un volcan', 'une méduse',
  ],
  styles: [
    'peinture à l\'huile', 'aquarelle', 'cyberpunk', 'anime', 'photoréaliste',
    'art déco', 'pixel art', 'steampunk', 'impressionniste', 'pop art',
    'art nouveau', 'minimaliste', 'noir et blanc', 'gothique', 'rétro 80s',
    'low-poly 3D', 'bande dessinée', 'vitrail', 'graffiti', 'pointillisme',
  ],
  moods: [
    'mystérieuse', 'joyeuse', 'dramatique', 'paisible', 'épique',
    'mélancolique', 'onirique', 'apocalyptique', 'romantique', 'sombre',
    'lumineuse', 'tropicale', 'hivernale', 'automnale', 'orageuse', 'cosmique',
  ],
  lighting: [
    'coucher de soleil doré', 'néon', 'clair de lune', 'lumière volumétrique',
    'éclairage cinématique', 'lumière naturelle', 'éclairage dramatique',
    'rétro-éclairage', 'aurore boréale', 'studio professionnel', 'bougies', 'brume',
  ],
};

const MYMEMORY_API = '/api/translate/get';

// Cost estimation ($/image base, avant multiplicateur résolution)
const COST_TABLE = {
  Replicate: {
    'Nano Banana (Flash)': 0.003,
    'Nano Banana 2': 0.003,
    'Nano Banana Pro': 0.005,
    'Seedream 4.5': 0.01,
    'Seedream 5.0 Lite': 0.008,
    'Qwen Edit MultiAngle': 0.015,
    'GPT-5.4 Image': 0.02,
  },
  OpenRouter: {
    'Nano Banana (Flash)': 0.0025,
    'Nano Banana 2': 0.0025,
    'Nano Banana Pro': 0.005,
    'Seedream 4.5': 0.008,
    'GPT-5.4 Image': 0.005,
  },
};
const RES_MULTIPLIER = { '0.5K': 0.5, '1K': 1, '2K': 1.5, '3K': 2, '4K': 3 };

// Google Drive config
const GDRIVE_CLIENT_ID = '174047916814-jkanjtk5tedqkkb6frk47deei8lrhbpe.apps.googleusercontent.com';
const GDRIVE_SCOPES = 'https://www.googleapis.com/auth/drive.file';

// ========================
// STATE
// ========================

const state = {
  provider: 'Replicate',
  model: 'Nano Banana Pro',
  apiKeys: { Replicate: '''', OpenRouter: '''', muapi: '''', OpenAI: '' },
  ratio: '1:1',
  resolution: '2K',
  format: 'jpg',
  safety: 'Peu restrictif',
  fallback: false,
  sequential: false,
  negativePrompt: '',
  autoTranslate: true,
  theme: 'auto',
  // Camera (Qwen)
  rotate: 0, tilt: 0, forward: 0,
  wideAngle: false, multiAngle: false, angleStrength: 1, goFast: true,
  // Generation state
  generating: false,
  currentImage: null,
  currentBlob: null,
  sourceImage: null,
  sourceImages: [],
  sourceImageFile: null,
  // History & Gallery
  history: [],
  gallery: [],
  favorites: new Set(),
  galleryFilter: 'all',
  // Counters
  sessionCount: 0, sessionCost: 0,
  orCredits: null,
  muapiBalance: null,
  // Batch
  batchCount: 1,
  // Presets
  presets: { ...DEFAULT_PRESETS },
  // Google Drive
  gdriveToken: null,
  gdriveAutoUpload: false,
  // Auto-save local
  autoSaveEnabled: false,
  // Telegram
  telegramChatId: '7213524849',
  telegramAutoSend: false,
  // Offline
  isOffline: !navigator.onLine,
};

// ========================
// HELPERS
// ========================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function showToast(msg, duration = 2500) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function saveState() {
  const safeHistory = state.history.slice(0, 50).map(h => ({
    prompt: h.prompt, model: h.model, provider: h.provider,
    thumb: h.thumb || '', date: h.date, imageId: h.imageId || '',
  }));
  const safeGallery = state.gallery.slice(0, 200).map(g => ({
    thumb: g.thumb || '', prompt: g.prompt, model: g.model,
    date: g.date, fav: g.fav || false, imageId: g.imageId || '',
  }));
  const s = {
    provider: state.provider,
    model: state.model,
    apiKeys: state.apiKeys,
    theme: state.theme,
    autoTranslate: state.autoTranslate,
    presets: state.presets,
    history: safeHistory,
    gallery: safeGallery,
    favorites: Array.from(state.favorites),
    gdriveAutoUpload: state.gdriveAutoUpload,
    autoSaveEnabled: state.autoSaveEnabled,
    telegramChatId: state.telegramChatId,
    telegramAutoSend: state.telegramAutoSend,
  };
  try { localStorage.setItem('iosbanana', JSON.stringify(s)); } catch (e) {}
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem('iosbanana'));
    if (!s) return;
    if (s.provider) state.provider = s.provider;
    if (s.model && MODELS[s.model]) state.model = s.model;
    if (s.apiKeys) {
      if (s.apiKeys.Replicate) state.apiKeys.Replicate = s.apiKeys.Replicate;
      if (s.apiKeys.OpenRouter) state.apiKeys.OpenRouter = s.apiKeys.OpenRouter;
      if (s.apiKeys.muapi) state.apiKeys.muapi = s.apiKeys.muapi;
      if (s.apiKeys.OpenAI) state.apiKeys.OpenAI = s.apiKeys.OpenAI;
    }
    if (s.theme) state.theme = s.theme;
    if ('telegramChatId' in s) state.telegramChatId = s.telegramChatId;
    if (typeof s.telegramAutoSend === 'boolean') state.telegramAutoSend = s.telegramAutoSend;
    if (s.autoTranslate !== undefined) state.autoTranslate = s.autoTranslate;
    if (s.presets) state.presets = { ...DEFAULT_PRESETS, ...s.presets };
    if (s.history) state.history = s.history;
    if (s.gallery) state.gallery = s.gallery;
    if (s.favorites) state.favorites = new Set(s.favorites);
    if (s.gdriveAutoUpload) state.gdriveAutoUpload = s.gdriveAutoUpload;
    if (s.autoSaveEnabled !== undefined) state.autoSaveEnabled = s.autoSaveEnabled;
  } catch (e) {}
}

function detectFrench(text) {
  const frWords = new Set(['un','une','le','la','les','des','du','de','et','ou','dans','sur','avec','pour','qui','que','est','sont','pas','plus','très','comme','mais','cette','ce','mon','ton','son','je','tu','il','elle','nous','vous']);
  const words = text.toLowerCase().split(/\s+/);
  let count = 0;
  words.forEach(w => { if (frWords.has(w)) count++; });
  return count / Math.max(words.length, 1) > 0.15;
}

async function translateToEn(text) {
  try {
    const resp = await fetch(`${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=fr|en`);
    const data = await resp.json();
    if (data.responseStatus === 200) return data.responseData.translatedText;
  } catch (e) {}
  return text;
}

function imageToBase64(file, maxSize = 1024, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ========================
// IndexedDB Image Storage
// ========================

const IMG_DB_NAME = 'iOSBananaImages';
const IMG_DB_VERSION = 1;
const IMG_STORE = 'images';

function openImageDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IMG_DB_NAME, IMG_DB_VERSION);
    req.onupgradeneeded = () => { req.result.createObjectStore(IMG_STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveImageToDB(id, blobUrl) {
  try {
    const resp = await fetch(blobUrl);
    const blob = await resp.blob();
    const db = await openImageDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IMG_STORE, 'readwrite');
      tx.objectStore(IMG_STORE).put(blob, id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) { return false; }
}

async function getImageFromDB(id) {
  try {
    const db = await openImageDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IMG_STORE, 'readonly');
      const req = tx.objectStore(IMG_STORE).get(id);
      req.onsuccess = () => {
        if (req.result) resolve(URL.createObjectURL(req.result));
        else resolve(null);
      };
      req.onerror = () => resolve(null);
    });
  } catch (e) { return null; }
}

async function deleteImageFromDB(id) {
  try {
    const db = await openImageDB();
    const tx = db.transaction(IMG_STORE, 'readwrite');
    tx.objectStore(IMG_STORE).delete(id);
  } catch (e) {}
}

function base64ToBlobUrl(dataUrl) {
  try {
    const [header, b64] = dataUrl.split(',');
    const mime = header.match(/:(.*?);/)[1];
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch (e) {
    return dataUrl;
  }
}

async function fetchImageAsBlobUrl(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('fetch failed');
    const blob = await resp.blob();
    return URL.createObjectURL(blob);
  } catch (e) {
    return url;
  }
}

function createThumbnail(blobUrl, maxSize = 120) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      } catch (e) {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = blobUrl;
  });
}

// ========================
// OFFLINE DETECTION
// ========================

function updateOfflineStatus() {
  state.isOffline = !navigator.onLine;
  const banner = $('#offline-banner');
  if (state.isOffline) {
    banner.classList.remove('hidden');
    $('#generate-btn').disabled = true;
    $('#generate-btn').textContent = 'Hors ligne';
  } else {
    banner.classList.add('hidden');
    if (!state.generating) {
      $('#generate-btn').disabled = false;
      $('#generate-btn').innerHTML = '✨ Générer';
    }
  }
}

// ========================
// API CALLS
// ========================

function parseReplicateLogs(logs) {
  if (!logs) return null;
  // Parse from end — logs are cumulative
  const lines = logs.split('\n').reverse();
  for (const line of lines) {
    // "Step 23/50" or "step 23/50"
    const stepMatch = line.match(/[Ss]tep\s+(\d+)\s*\/\s*(\d+)/);
    if (stepMatch) return (parseInt(stepMatch[1]) / parseInt(stepMatch[2])) * 100;

    // "step 23 of 50"
    const ofMatch = line.match(/[Ss]tep\s+(\d+)\s+of\s+(\d+)/);
    if (ofMatch) return (parseInt(ofMatch[1]) / parseInt(ofMatch[2])) * 100;

    // "45%" or "Progress: 45%"
    const pctMatch = line.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) return parseFloat(pctMatch[1]);
  }
  return null;
}

async function pollPrediction(predictionId, key, signal) {
  const resp = await fetch(`${PROVIDERS.Replicate.base_url}/predictions/${predictionId}`, {
    headers: { 'Authorization': `Bearer ${key}` },
    signal,
  });
  if (!resp.ok) throw new Error(`Poll error ${resp.status}`);
  return resp.json();
}

function getAvgTime(model) {
  try {
    const avgs = JSON.parse(localStorage.getItem('iosbanana_avgtimes') || '{}');
    return avgs[model] || 30;
  } catch { return 30; }
}

function recordTime(model, seconds) {
  try {
    const avgs = JSON.parse(localStorage.getItem('iosbanana_avgtimes') || '{}');
    const arr = avgs[model + '_arr'] || [];
    arr.push(seconds);
    if (arr.length > 10) arr.shift();
    avgs[model + '_arr'] = arr;
    avgs[model] = arr.reduce((a, b) => a + b, 0) / arr.length;
    localStorage.setItem('iosbanana_avgtimes', JSON.stringify(avgs));
  } catch {}
}

async function generateViaReplicate(prompt, negPrompt) {
  const m = MODELS[state.model];
  const key = state.apiKeys.Replicate;
  if (!key) throw new Error('Clé API Replicate manquante');

  const inputs = { prompt };
  if (negPrompt) inputs.negative_prompt = negPrompt;

  if (m.is_nano_banana) {
    inputs.aspect_ratio = state.ratio;
    inputs.output_format = state.format;
    if (state.resolution && m.resolutions.length > 0) inputs.resolution = state.resolution;
    if (state.sourceImage) inputs.image = state.sourceImage;
  } else if (state.model === 'Nano Banana Pro') {
    inputs.aspect_ratio = state.ratio;
    inputs.output_format = state.format;
    if (state.resolution) inputs.resolution = state.resolution;
    if (m.has_safety && state.safety) {
      inputs.safety_filter_level = m.safety_levels[state.safety] || 'block_only_high';
    }
    if (state.fallback) inputs.add_watermark_to_fallback_image = true;
    if (state.sourceImages.length > 0) {
      inputs.image = state.sourceImages[0];
      inputs.reference_images = state.sourceImages;
    }
  } else if (state.model.startsWith('Seedream')) {
    inputs.aspect_ratio = state.ratio;
    inputs.output_format = state.format;
    if (state.resolution) inputs.size = state.resolution;
    if (state.sequential) inputs.sequential_mode = true;
    if (state.sourceImage) inputs.image = state.sourceImage;
  } else if (state.model === 'Qwen Edit MultiAngle') {
    if (!state.sourceImage) throw new Error('Qwen nécessite une image source');
    inputs.image = state.sourceImage;
    inputs.rotate_degrees = Math.round(state.rotate);
    inputs.vertical_tilt = Math.round(state.tilt * 100) / 100;
    inputs.move_forward = Math.round(state.forward);
    inputs.use_wide_angle = !!state.wideAngle;
    inputs.use_multiple_angles = !!state.multiAngle;
    inputs.multiple_angles_strength = Math.round(state.angleStrength * 100) / 100;
    inputs.go_fast = !!state.goFast;
    inputs.output_format = state.format;
    if (state.ratio !== 'match_input_image') inputs.aspect_ratio = state.ratio;
  } else if (m.is_gpt_image) {
    inputs.aspect_ratio = state.ratio;
    inputs.output_format = state.format || 'webp';
    inputs.quality = 'high';
    if (state.sourceImages.length > 0) inputs.input_images = state.sourceImages;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180000);

  try {
    // 1. Submit prediction (no Prefer: wait)
    const submitResp = await fetch(`${PROVIDERS.Replicate.base_url}/models/${m.id}/predictions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ input: inputs }),
      signal: controller.signal,
    });

    if (!submitResp.ok) {
      const err = await submitResp.json().catch(() => ({}));
      throw new Error(err.detail || err.title || `Erreur Replicate ${submitResp.status}`);
    }

    const prediction = await submitResp.json();
    const predictionId = prediction.id;

    // 2. Poll until terminal state
    const startTime = Date.now();
    const avgTime = getAvgTime(state.model);
    let consecutiveErrors = 0;

    progressUpdate(10, 'Démarrage du modèle...');

    while (true) {
      await new Promise(r => setTimeout(r, 1000));

      let data;
      try {
        data = await pollPrediction(predictionId, key, controller.signal);
        consecutiveErrors = 0;
      } catch (pollErr) {
        if (pollErr.name === 'AbortError') throw pollErr;
        consecutiveErrors++;
        if (consecutiveErrors >= 5) throw new Error('Polling échoué après 5 tentatives');
        continue;
      }

      const elapsed = (Date.now() - startTime) / 1000;

      if (data.status === 'failed' || data.status === 'canceled') {
        throw new Error(data.error || `Prediction ${data.status}`);
      }

      if (data.status === 'succeeded') {
        // Record time for average
        const gpuTime = data.metrics?.predict_time || 0;
        recordTime(state.model, gpuTime || elapsed);

        // Extract image URL
        let imageUrl = null;
        const output = data.output;
        if (typeof output === 'string') imageUrl = output;
        else if (Array.isArray(output)) imageUrl = output[0];
        else if (output && typeof output === 'object') {
          imageUrl = output.url || output.image || output.file || Object.values(output)[0];
        }
        if (!imageUrl) throw new Error('Aucune image dans la réponse');

        progressUpdate(95, 'Chargement image...');
        return { imageUrl, gpuTime };
      }

      // Future-proofing: show intermediate output if available
      if (data.status === 'processing' && data.output) {
        let intermediateUrl = null;
        const out = data.output;
        if (typeof out === 'string') intermediateUrl = out;
        else if (Array.isArray(out) && out.length > 0) intermediateUrl = out[out.length - 1];
        if (intermediateUrl) {
          try {
            const preview = $('#preview-image');
            const tmpUrl = await fetchImageAsBlobUrl(intermediateUrl);
            preview.src = tmpUrl;
            preview.classList.remove('hidden');
          } catch {}
        }
      }

      // Processing — update progress
      if (data.status === 'processing') {
        const logProgress = parseReplicateLogs(data.logs);
        let pct;
        let statusText;

        if (logProgress !== null) {
          pct = 15 + (logProgress / 100) * 80; // Map 0-100 to 15-95
          const stepMatch = data.logs?.match(/[Ss]tep\s+(\d+)\s*[\/]\s*(\d+)/);
          statusText = stepMatch
            ? `Génération · Étape ${stepMatch[1]}/${stepMatch[2]} · ${Math.round(elapsed)}s`
            : `Génération · ${Math.round(logProgress)}% · ${Math.round(elapsed)}s`;
        } else {
          pct = Math.min(85, 15 + (elapsed / avgTime) * 70);
          statusText = `Génération · ${Math.round(elapsed)}s écoulées`;
        }

        progressUpdate(pct, statusText);
      } else if (data.status === 'starting') {
        const pct = Math.min(15, 10 + (elapsed / 10) * 5);
        progressUpdate(pct, 'Démarrage du modèle...');
      }
    }
  } finally {
    clearTimeout(timeout);
  }
}

function compressForOpenRouter(b64, maxSize = 512, quality = 0.6) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxSize || height > maxSize) {
        const ratio = Math.min(maxSize / width, maxSize / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = b64;
  });
}

async function generateViaOpenRouter(prompt, negPrompt) {
  const m = MODELS[state.model];
  const key = state.apiKeys.OpenRouter;
  if (!key) throw new Error('Clé API OpenRouter manquante');
  if (!m.openrouter_id) throw new Error(`${state.model} non disponible sur OpenRouter`);

  let fullPrompt = prompt;
  if (negPrompt) fullPrompt += `\n\nNegative: ${negPrompt}`;

  const messages = [
    { role: 'system', content: 'You are an image generation AI. Always respond by generating an image based on the user\'s prompt. Never respond with text only.' },
  ];

  if (state.sourceImages.length > 0) {
    const compressed = await Promise.all(state.sourceImages.map(b64 => compressForOpenRouter(b64)));
    const content = compressed.map(b64 => ({ type: 'image_url', image_url: { url: b64 } }));
    content.push({ type: 'text', text: `Edit this image: ${fullPrompt}` });
    messages.push({ role: 'user', content });
  } else {
    messages.push({ role: 'user', content: `Generate an image: ${fullPrompt}` });
  }

  const isSeedream = state.model.startsWith('Seedream');
  const modalities = isSeedream ? ['image'] : ['image', 'text'];

  const imageConfig = {};
  if (state.ratio) imageConfig.aspect_ratio = state.ratio;
  if (state.format) imageConfig.output_format = state.format;

  const res = state.resolution || '';
  if (res && ['0.5K', '1K', '2K', '3K', '4K'].includes(res)) {
    imageConfig.image_size = res;
  }

  const body = {
    model: m.openrouter_id,
    messages,
    modalities,
    image_config: imageConfig,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 360000);

  const resp = await fetch(`${PROVIDERS.OpenRouter.base_url}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://ios-banana.app',
      'X-Title': 'iOS Banana',
    },
    body: JSON.stringify(body),
    signal: controller.signal,
  }).finally(() => clearTimeout(timeout));

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error?.message || `Erreur OpenRouter ${resp.status}`);
  }

  const data = await resp.json();
  let imageUrl = null;

  if (data.choices) {
    for (const choice of data.choices) {
      const msg = choice.message;
      if (imageUrl) break;

      // 1. message.images[] (dict ou string directe)
      if (msg?.images && Array.isArray(msg.images)) {
        for (const img of msg.images) {
          if (typeof img === 'string') { imageUrl = img; break; }
          if (img?.image_url?.url) { imageUrl = img.image_url.url; break; }
          if (img?.url) { imageUrl = img.url; break; }
        }
      }

      // 2. message.content
      if (!imageUrl && msg?.content) {
        if (typeof msg.content === 'string') {
          if (msg.content.startsWith('data:image/')) { imageUrl = msg.content; }
          else {
            const b64Match = msg.content.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/);
            const urlMatch = msg.content.match(/https?:\/\/[^\s"'<>]+\.(png|jpg|jpeg|webp)/i);
            if (b64Match) imageUrl = b64Match[0];
            else if (urlMatch) imageUrl = urlMatch[0];
          }
        } else if (Array.isArray(msg.content)) {
          for (const part of msg.content) {
            if (!part || typeof part !== 'object') continue;
            if (part.type === 'image_url') {
              imageUrl = part.image_url?.url || part.url;
              break;
            }
            if (part.type === 'image' && part.source?.data) {
              imageUrl = `data:image/jpeg;base64,${part.source.data}`;
              break;
            }
          }
        }
      }
    }
  }

  if (!imageUrl) throw new Error('Aucune image dans la réponse OpenRouter');

  return { imageUrl, gpuTime: 0 };
}


// ── OpenAI Direct (GPT-Image-2) ───────────────────────────────────────────────
async function generateViaOpenAI(prompt) {
  const key = state.apiKeys.OpenAI;
  if (!key) throw new Error('Clé API OpenAI manquante — configure-la dans Réglages');

  const t0 = Date.now();

  // ── Sizes accepted by OpenAI image API ──────────────────────────────────────
  const RATIO_SIZE = {
    '1:1':  '1024x1024',
    '16:9': '1536x1024',
    '9:16': '1024x1536',
    '4:3':  '1365x1024',
    '3:4':  '1024x1365',
    '3:2':  '1536x1024',
    '2:3':  '1024x1536',
    '21:9': '1792x1024',
    '9:21': '1024x1792',
  };
  const size = RATIO_SIZE[state.aspectRatio] || '1024x1024';

  // ── Image editing (img2img) — uses /images/edits with multipart ──────────────
  if (state.sourceImages.length > 0) {
    const b64full = state.sourceImages[0];
    const mime    = b64full.match(/^data:([^;]+)/)?.[1] || 'image/png';
    const b64data = b64full.split(',')[1];
    const binary  = atob(b64data);
    const bytes   = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const ext      = mime.includes('png') ? 'png' : 'jpg';
    const imgFile  = new File([bytes], `source.${ext}`, { type: mime });

    const form = new FormData();
    form.append('model',  'gpt-image-alpha');
    form.append('image',  imgFile);
    form.append('prompt', prompt);
    form.append('n',      '1');
    form.append('size',   size);
    form.append('response_format', 'b64_json');

    const resp = await fetch('/api/openai/images/edits', {
      method:  'POST',
      headers: { 'Authorization': `Bearer ${key}` },
      body:    form,
      signal:  AbortSignal.timeout(300000),
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error?.message || `Erreur OpenAI ${resp.status}`);

    const img = data.data?.[0];
    const imageUrl = img?.b64_json
      ? `data:image/png;base64,${img.b64_json}`
      : img?.url;
    if (!imageUrl) throw new Error('Aucune image dans la réponse OpenAI');

    return { imageUrl, gpuTime: (Date.now() - t0) / 1000 };
  }

  // ── Text-to-image — uses /images/generations ─────────────────────────────────
  const body = {
    model:           'gpt-image-alpha',
    prompt:          prompt,
    n:               1,
    size:            size,
    quality:         'high',
    response_format: 'b64_json',
  };

  const resp = await fetch('/api/openai/images/generations', {
    method:  'POST',
    headers: {
      'Authorization': `Bearer ${key}`,
      'Content-Type':  'application/json',
    },
    body:   JSON.stringify(body),
    signal: AbortSignal.timeout(300000),
  });

  const data = await resp.json();
  if (!resp.ok) throw new Error(data.error?.message || `Erreur OpenAI ${resp.status}`);

  const img = data.data?.[0];
  const imageUrl = img?.b64_json
    ? `data:image/png;base64,${img.b64_json}`
    : img?.url;
  if (!imageUrl) throw new Error('Aucune image dans la réponse OpenAI');

  return { imageUrl, gpuTime: (Date.now() - t0) / 1000 };
}

async function fetchOpenRouterCredits() {
  const key = state.apiKeys.OpenRouter;
  if (!key) return null;
  try {
    const resp = await fetch('/api/openrouter/credits', {
      headers: { 'Authorization': `Bearer ${key}` },
    });
    if (resp.ok) {
      const data = await resp.json();
      const d = data.data || {};
      return {
        total: d.total_credits || 0,
        used: d.total_usage || 0,
        remaining: (d.total_credits || 0) - (d.total_usage || 0),
      };
    }
  } catch (e) {}
  return null;
}

// ========================
// INSPIRE ME
// ========================

function inspireMe() {
  const subject = pick(INSPIRE.subjects);
  const style = pick(INSPIRE.styles);
  const mood = pick(INSPIRE.moods);
  const light = pick(INSPIRE.lighting);
  return `${subject}, style ${style}, ambiance ${mood}, ${light}`;
}

// ========================
// UI RENDERING
// ========================

function renderModelOptions() {
  const sel = $('#model-select');
  sel.innerHTML = '';
  Object.keys(MODELS).forEach(name => {
    const m = MODELS[name];
    if (state.provider === 'OpenRouter' && !m.openrouter_id) return;
    if (state.provider === 'Replicate' && !m.id) return;
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    if (name === state.model) opt.selected = true;
    sel.appendChild(opt);
  });
  if (!sel.querySelector(`[value="${state.model}"]`)) {
    state.model = sel.options[0]?.value || 'Nano Banana Pro';
    sel.value = state.model;
  }
}

function renderRatioChips() {
  const m = MODELS[state.model];
  const container = $('#ratio-chips');
  container.innerHTML = '';
  m.aspect_ratios.forEach(r => {
    const chip = document.createElement('button');
    chip.className = `chip${r === state.ratio ? ' active' : ''}`;
    chip.textContent = r;
    chip.onclick = () => {
      state.ratio = r;
      renderRatioChips();
    };
    container.appendChild(chip);
  });
}

function renderResolutionChips() {
  const m = MODELS[state.model];
  const container = $('#resolution-chips');
  const group = $('#resolution-group');
  if (!m.resolutions || m.resolutions.length === 0) {
    group.classList.add('hidden');
    return;
  }
  group.classList.remove('hidden');
  container.innerHTML = '';
  m.resolutions.forEach(r => {
    const chip = document.createElement('button');
    chip.className = `chip${r === state.resolution ? ' active' : ''}`;
    chip.textContent = r;
    chip.onclick = () => {
      state.resolution = r;
      renderResolutionChips();
      updateCostEstimate();
    };
    container.appendChild(chip);
  });
}

function renderFormatChips() {
  const m = MODELS[state.model];
  const container = $('#format-chips');
  container.innerHTML = '';
  m.output_formats.forEach(f => {
    const chip = document.createElement('button');
    chip.className = `chip${f === state.format ? ' active' : ''}`;
    chip.textContent = f.toUpperCase();
    chip.onclick = () => {
      state.format = f;
      renderFormatChips();
    };
    container.appendChild(chip);
  });
}

function renderPresets() {
  const container = $('#presets-row');
  container.innerHTML = '';
  Object.entries(state.presets).forEach(([name, p]) => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = name;
    btn.onclick = () => {
      const m = MODELS[state.model];
      if (p.ratio && m.aspect_ratios.includes(p.ratio)) {
        state.ratio = p.ratio;
      } else if (p.ratio) {
        showToast(`Ratio ${p.ratio} non supporté par ${state.model}`);
      }
      if (p.resolution && m.resolutions.length > 0 && m.resolutions.includes(p.resolution)) {
        state.resolution = p.resolution;
      } else if (p.resolution && m.resolutions.length > 0) {
        state.resolution = m.resolutions[m.resolutions.length - 1];
      }
      if (p.format && m.output_formats.includes(p.format)) {
        state.format = p.format;
      } else if (p.format) {
        state.format = m.output_formats[0];
      }
      renderRatioChips();
      renderResolutionChips();
      renderFormatChips();
      showToast(`Preset "${name}" appliqué`);
    };
    container.appendChild(btn);
  });
}

function renderSafetyOptions() {
  const m = MODELS[state.model];
  const group = $('#safety-group');
  if (!m.has_safety) { group.classList.add('hidden'); return; }
  group.classList.remove('hidden');
  const sel = $('#safety-select');
  sel.innerHTML = '';
  Object.keys(m.safety_levels).forEach(level => {
    const opt = document.createElement('option');
    opt.value = level;
    opt.textContent = level;
    if (level === state.safety) opt.selected = true;
    sel.appendChild(opt);
  });
}

function renderCameraControls() {
  const m = MODELS[state.model];
  const panel = $('#camera-panel');
  if (!m.has_camera) { panel.classList.remove('visible'); return; }
  panel.classList.add('visible');
}

function renderProviderSegments() {
  $$('.provider-seg').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.provider === state.provider);
  });
}

function updateModelUI() {
  const m = MODELS[state.model];
  if (m.resolutions.length > 0 && !m.resolutions.includes(state.resolution)) {
    state.resolution = m.resolutions[0];
  }
  if (!m.aspect_ratios.includes(state.ratio)) {
    state.ratio = m.aspect_ratios[0];
  }
  if (!m.output_formats.includes(state.format)) {
    state.format = m.output_formats[0];
  }

  renderRatioChips();
  renderResolutionChips();
  renderFormatChips();
  renderSafetyOptions();
  renderCameraControls();

  $('#fallback-row').classList.toggle('hidden', !m.has_fallback);
  $('#sequential-row').classList.toggle('hidden', !m.has_sequential);
  $('#source-group').classList.toggle('hidden', false);
  $('#model-desc').textContent = m.description;

  if (m.requires_image && state.sourceImages.length === 0) {
    $('#source-hint').textContent = '⚠️ Ce modèle nécessite une image source';
    $('#source-hint').classList.remove('hidden');
  } else {
    $('#source-hint').classList.add('hidden');
  }
}

function updateCreditsDisplay() {
  const badge = $('#credits-badge');
  const parts = [];
  if (state.provider === 'OpenRouter' && state.orCredits) {
    parts.push(`OR $${state.orCredits.remaining.toFixed(2)}`);
  }
  if (state.muapiBalance !== null && state.muapiBalance !== undefined) {
    parts.push(`muapi $${state.muapiBalance.toFixed(2)}`);
  }
  if (parts.length > 0) {
    badge.textContent = parts.join(' · ');
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function updateSessionBadge() {
  const badge = $('#session-badge');
  if (badge) badge.textContent = `${state.sessionCount} image${state.sessionCount > 1 ? 's' : ''}`;
}

function updateCostEstimate() {
  const el = $('#cost-estimate');
  if (!el) return;
  const baseCost = COST_TABLE[state.provider]?.[state.model];
  if (!baseCost) { el.textContent = ''; el.classList.add('hidden'); return; }
  const resMult = RES_MULTIPLIER[state.resolution] || 1;
  const count = state.batchCount || 1;
  const total = baseCost * resMult * count;
  el.textContent = `~$${total.toFixed(4)} estimé`;
  el.classList.remove('hidden');
}

// ========================
// HISTORY (with delete)
// ========================

function renderHistory() {
  const list = $('#history-list');
  list.innerHTML = '';
  if (state.history.length === 0) {
    list.innerHTML = '<div class="text-center text-muted" style="padding:40px">Aucun historique</div>';
    return;
  }
  state.history.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'history-item';
    const thumbSrc = item.thumb || '';

    const info = document.createElement('div');
    info.style.cssText = 'display:flex;align-items:center;gap:12px;flex:1;min-width:0;cursor:pointer;';

    if (thumbSrc) {
      const img = document.createElement('img');
      img.src = thumbSrc;
      img.className = 'history-thumb';
      info.appendChild(img);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'history-thumb';
      placeholder.style.background = 'var(--surface2)';
      info.appendChild(placeholder);
    }

    const textDiv = document.createElement('div');
    textDiv.className = 'history-info';
    textDiv.innerHTML = `
      <div class="history-prompt">${escapeHtml(item.prompt || '')}</div>
      <div class="history-meta">${escapeHtml(item.model || '')} • ${escapeHtml(item.provider || '')} • ${escapeHtml(item.date || '')}</div>
    `;
    info.appendChild(textDiv);

    info.onclick = async () => {
      $('#prompt-input').value = item.prompt || '';
      if (item.imageId) {
        const url = await getImageFromDB(item.imageId);
        if (url) {
          const preview = $('#preview-image');
          if (state.currentImage && state.currentImage.startsWith('blob:')) URL.revokeObjectURL(state.currentImage);
          preview.src = url;
          preview.classList.remove('hidden');
          $('#preview-placeholder').classList.add('hidden');
          $('#preview-actions').classList.remove('hidden');
          state.currentImage = url;
          switchTab('generate');
          showToast('Image restaurée');
          return;
        }
      }
      switchTab('generate');
      showToast('Prompt réutilisé (image non disponible)');
    };

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '🗑';
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteHistoryItem(i, div);
    };

    div.appendChild(info);
    div.appendChild(deleteBtn);
    list.appendChild(div);
  });
}

function deleteHistoryItem(index, element) {
  element.classList.add('fade-out');
  setTimeout(() => {
    const item = state.history[index];
    if (item?.imageId) deleteImageFromDB(item.imageId);
    state.history.splice(index, 1);
    saveState();
    renderHistory();
    showToast('Supprimé de l\'historique');
  }, 300);
}

// ========================
// GALLERY (with favorites & delete)
// ========================

function renderGallery() {
  const grid = $('#gallery-grid');
  grid.innerHTML = '';

  let items = state.gallery;
  if (state.galleryFilter === 'favs') {
    items = items.filter(g => g.fav);
  }

  if (items.length === 0) {
    const msg = state.galleryFilter === 'favs' ? 'Aucun favori' : 'Aucune image';
    grid.innerHTML = `<div class="text-center text-muted" style="padding:40px;grid-column:1/-1">${msg}</div>`;
    return;
  }
  items.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    const img = document.createElement('img');
    img.alt = `Image ${i + 1}`;
    img.src = item.thumb || '';
    if (item.imageId) {
      getImageFromDB(item.imageId).then(url => { if (url) { img.src = url; item.url = url; } });
    }
    div.appendChild(img);
    if (item.fav) {
      const badge = document.createElement('span');
      badge.className = 'fav-badge';
      badge.textContent = '⭐';
      div.appendChild(badge);
    }
    div.onclick = () => showGalleryImage(item);
    grid.appendChild(div);
  });
}

async function showGalleryImage(item) {
  const overlay = $('#image-modal');
  let imgSrc = item.url || item.thumb || '';
  if (item.imageId && (!item.url || item.url.startsWith('blob:'))) {
    const url = await getImageFromDB(item.imageId);
    if (url) { imgSrc = url; item.url = url; }
  }
  $('#modal-image').src = imgSrc;
  $('#modal-prompt').textContent = item.prompt || '';
  $('#modal-meta').textContent = `${item.model || ''} • ${item.date || ''}`;

  // Update fav button text
  const favBtn = $('#modal-fav-btn');
  favBtn.textContent = item.fav ? '⭐ Retirer favori' : '🤍 Favori';
  favBtn.onclick = () => {
    item.fav = !item.fav;
    if (item.fav) {
      state.favorites.add(item.date);
    } else {
      state.favorites.delete(item.date);
    }
    favBtn.textContent = item.fav ? '⭐ Retirer favori' : '🤍 Favori';
    saveState();
    showToast(item.fav ? 'Ajouté aux favoris' : 'Retiré des favoris');
  };

  // Delete button
  $('#modal-delete-btn').onclick = () => {
    const idx = state.gallery.indexOf(item);
    if (idx > -1) {
      if (item.url && item.url.startsWith('blob:')) URL.revokeObjectURL(item.url);
      if (item.imageId) deleteImageFromDB(item.imageId);
      state.gallery.splice(idx, 1);
      state.favorites.delete(item.date);
      saveState();
      renderGallery();
      closeModal('image-modal');
      showToast('Image supprimée');
    }
  };

  overlay.classList.add('active');
}

// ========================
// FAVORITES
// ========================

function toggleCurrentFavorite() {
  if (state.gallery.length === 0) return;
  const latest = state.gallery[0];
  latest.fav = !latest.fav;
  if (latest.fav) {
    state.favorites.add(latest.date);
  } else {
    state.favorites.delete(latest.date);
  }
  const favBtn = $('#btn-fav');
  favBtn.textContent = latest.fav ? '⭐ Favori' : '🤍 Favori';
  saveState();
  showToast(latest.fav ? 'Ajouté aux favoris' : 'Retiré des favoris');
}

// ========================
// PINCH-TO-ZOOM
// ========================

function initPinchToZoom() {
  const zoomOverlay = $('#zoom-modal');
  const zoomImg = $('#zoom-image');
  const zoomClose = $('#zoom-close');

  let scale = 1;
  let startDist = 0;
  let startScale = 1;
  let translateX = 0, translateY = 0;
  let startX = 0, startY = 0;
  let startTX = 0, startTY = 0;
  let isPanning = false;

  // Open zoom on preview image tap
  $('#preview-image').addEventListener('click', () => {
    if (!state.currentImage) return;
    zoomImg.src = state.currentImage;
    scale = 1;
    translateX = 0;
    translateY = 0;
    updateZoomTransform();
    zoomOverlay.classList.remove('hidden');
  });

  // Also open zoom from modal image
  $('#modal-image').addEventListener('click', (e) => {
    e.stopPropagation();
    const src = $('#modal-image').src;
    if (!src) return;
    zoomImg.src = src;
    scale = 1;
    translateX = 0;
    translateY = 0;
    updateZoomTransform();
    zoomOverlay.classList.remove('hidden');
  });

  zoomClose.addEventListener('click', () => {
    zoomOverlay.classList.add('hidden');
  });

  // Double-tap to toggle zoom
  let lastTap = 0;
  zoomOverlay.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTap < 300 && e.touches.length === 0) {
      if (scale > 1) {
        scale = 1;
        translateX = 0;
        translateY = 0;
      } else {
        scale = 3;
      }
      updateZoomTransform();
    }
    lastTap = now;
  });

  function getDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function updateZoomTransform() {
    zoomImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  }

  zoomOverlay.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      startDist = getDistance(e.touches);
      startScale = scale;
    } else if (e.touches.length === 1 && scale > 1) {
      isPanning = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTX = translateX;
      startTY = translateY;
    }
  }, { passive: false });

  zoomOverlay.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = getDistance(e.touches);
      scale = Math.min(Math.max(startScale * (dist / startDist), 1), 8);
      updateZoomTransform();
    } else if (e.touches.length === 1 && isPanning) {
      e.preventDefault();
      translateX = startTX + (e.touches[0].clientX - startX);
      translateY = startTY + (e.touches[0].clientY - startY);
      updateZoomTransform();
    }
  }, { passive: false });

  zoomOverlay.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) {
      isPanning = false;
    }
    // Snap back if scale is 1
    if (scale <= 1) {
      translateX = 0;
      translateY = 0;
      updateZoomTransform();
    }
  });

  // Mouse wheel zoom (desktop fallback)
  zoomOverlay.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    scale = Math.min(Math.max(scale * delta, 1), 8);
    if (scale <= 1) { translateX = 0; translateY = 0; }
    updateZoomTransform();
  }, { passive: false });

  // Escape key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !zoomOverlay.classList.contains('hidden')) {
      zoomOverlay.classList.add('hidden');
    }
  });
}

// ========================
// GOOGLE DRIVE
// ========================

let gdriveTokenClient = null;

function initGoogleDrive() {
  const connectBtn = $('#gdrive-connect-btn');
  const statusEl = $('#gdrive-status');

  connectBtn.onclick = () => {
    if (!window.google?.accounts?.oauth2) {
      showToast('Google Identity Services non chargé');
      return;
    }

    if (!GDRIVE_CLIENT_ID) {
      showToast('Client ID Google non configuré');
      statusEl.textContent = 'Configure GDRIVE_CLIENT_ID dans app.js';
      return;
    }

    gdriveTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: GDRIVE_CLIENT_ID,
      scope: GDRIVE_SCOPES,
      callback: (response) => {
        if (response.access_token) {
          state.gdriveToken = response.access_token;
          statusEl.textContent = 'Connecté à Google Drive';
          connectBtn.textContent = '✅ Connecté';
          showToast('Google Drive connecté !');
        } else {
          statusEl.textContent = 'Connexion échouée';
          showToast('Erreur de connexion Google Drive');
        }
      },
    });

    gdriveTokenClient.requestAccessToken();
  };

  // Preview Drive upload button
  const driveBtn = $('#btn-gdrive');
  if (driveBtn) {
    driveBtn.onclick = () => uploadCurrentToDrive();
  }
}

// Chercher ou créer un dossier sur Google Drive
async function getOrCreateDriveFolder(name, parentId) {
  const token = state.gdriveToken;
  // Chercher si le dossier existe déjà
  const q = `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false` +
    (parentId ? ` and '${parentId}' in parents` : ` and 'root' in parents`);
  const searchResp = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  if (searchResp.ok) {
    const data = await searchResp.json();
    if (data.files && data.files.length > 0) return data.files[0].id;
  }
  // Créer le dossier
  const metadata = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [parentId || 'root'],
  };
  const createResp = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(metadata),
  });
  if (createResp.ok) {
    const folder = await createResp.json();
    return folder.id;
  }
  return null;
}

async function uploadToDrive(blobUrl, filename) {
  if (!state.gdriveToken) {
    showToast('Connecte Google Drive dans les Réglages');
    return false;
  }

  try {
    // Créer BANANA / iOS Banana si nécessaire
    const bananaFolderId = await getOrCreateDriveFolder('BANANA', null);
    if (!bananaFolderId) { showToast('Erreur création dossier BANANA'); return false; }
    const subFolderId = await getOrCreateDriveFolder('iOS Banana', bananaFolderId);
    if (!subFolderId) { showToast('Erreur création sous-dossier'); return false; }

    // Fetch the blob
    const resp = await fetch(blobUrl);
    const blob = await resp.blob();

    // Create metadata
    const metadata = {
      name: filename,
      mimeType: blob.type,
      parents: [subFolderId],
    };

    // Multipart upload
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', blob);

    const uploadResp = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${state.gdriveToken}` },
      body: form,
    });

    if (uploadResp.ok) {
      showToast('Image sauvegardée sur Drive (BANANA/iOS Banana)');
      return true;
    } else if (uploadResp.status === 401) {
      state.gdriveToken = null;
      $('#gdrive-connect-btn').textContent = '☁️ Connecter Google Drive';
      $('#gdrive-status').textContent = 'Session expirée - reconnecte-toi';
      showToast('Session Google Drive expirée');
      return false;
    } else {
      showToast('Erreur upload Google Drive');
      return false;
    }
  } catch (e) {
    showToast('Erreur réseau Google Drive');
    return false;
  }
}

async function uploadCurrentToDrive() {
  if (!state.currentImage) {
    showToast('Aucune image à sauvegarder');
    return;
  }
  const filename = `ios-banana-${Date.now()}.${state.format}`;
  await uploadToDrive(state.currentImage, filename);
}

// ========================
// PROGRESS
// ========================

let progressInterval = null;
let progressValue = 0;

function progressUpdate(percent, statusText) {
  progressValue = percent;
  const bar = $('#progress-bar');
  const text = $('#progress-text');
  const wrap = $('#progress-wrap');

  wrap.classList.add('active');
  text.classList.add('active');
  bar.style.width = `${percent}%`;
  text.textContent = `${Math.round(percent)}%`;

  if (statusText) {
    $('#status-bar').textContent = statusText;
  }

  // Sync noise canvas opacity
  NoiseCanvas.updateOpacity(percent);
}

function progressStart() {
  progressValue = 0;
  const wrap = $('#progress-wrap');
  const bar = $('#progress-bar');
  const text = $('#progress-text');
  wrap.classList.add('active');
  text.classList.add('active');
  bar.style.width = '0%';
  text.textContent = '0%';

  // Start noise canvas
  NoiseCanvas.start();

  // For OpenRouter: fake progress (no polling available)
  if (state.provider === 'OpenRouter') {
    progressInterval = setInterval(() => {
      const remaining = 85 - progressValue;
      progressValue += remaining * 0.03;
      progressUpdate(progressValue, `Génération via OpenRouter · ${Math.round(progressValue)}%`);
    }, 200);
  }
}

function progressFinish() {
  if (progressInterval) clearInterval(progressInterval);
  progressInterval = null;
  progressUpdate(100, null);
  NoiseCanvas.flash();
  setTimeout(progressReset, 1500);
}

function progressReset() {
  if (progressInterval) clearInterval(progressInterval);
  progressInterval = null;
  progressValue = 0;
  $('#progress-wrap').classList.remove('active');
  $('#progress-text').classList.remove('active');
  $('#progress-bar').style.width = '0%';
  NoiseCanvas.destroy();
}

// ========================
// NOISE CANVAS (TV Static)
// ========================

const NoiseCanvas = {
  canvas: null,
  ctx: null,
  animId: null,
  running: false,
  opacity: 1,

  start() {
    const container = $('#preview-container');
    const canvas = $('#noise-canvas');
    if (!canvas || !container) return;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    canvas.classList.remove('hidden', 'flash');
    canvas.style.opacity = '1';

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opacity = 1;
    this.running = true;

    // Hide placeholder, show canvas
    const placeholder = $('#preview-placeholder');
    if (placeholder) placeholder.classList.add('hidden');

    this._draw();
  },

  _draw() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;
    const imageData = ctx.createImageData(w, h);
    const data = imageData.data;

    // Golden-tinted TV static
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() * 255;
      data[i]     = Math.min(255, v * 1.05);  // R (slightly warm)
      data[i + 1] = Math.min(255, v * 0.95);  // G
      data[i + 2] = v * 0.8;                  // B (less blue = golden tint)
      data[i + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);

    this.animId = requestAnimationFrame(() => this._draw());
  },

  updateOpacity(progress) {
    if (!this.canvas) return;
    this.opacity = Math.max(0, 1 - (progress / 100));
    this.canvas.style.opacity = this.opacity.toString();
  },

  flash() {
    if (!this.canvas) return;
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    // Clear canvas and fill white for the flash effect
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = 'white';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this.canvas.style.opacity = '1';
    this.canvas.classList.add('flash');
    setTimeout(() => this.destroy(), 300);
  },

  destroy() {
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    if (this.canvas) {
      this.canvas.classList.add('hidden');
      this.canvas.classList.remove('flash');
    }
    this.canvas = null;
    this.ctx = null;
    this.animId = null;
  },
};

// ========================
// GENERATE
// ========================

async function generate() {
  if (state.generating) return;
  if (state.isOffline) {
    showToast('Impossible de générer hors ligne');
    return;
  }

  let prompt = $('#prompt-input').value.trim();
  if (!prompt) {
    showToast('Écris un prompt d\'abord !');
    return;
  }

  const m = MODELS[state.model];
  if (m.requires_image && state.sourceImages.length === 0) {
    showToast('Ce modèle nécessite une image source');
    return;
  }

  const key = state.apiKeys[state.provider];
  if (!key) {
    showToast('Configure ta clé API dans les Réglages');
    switchTab('settings');
    return;
  }

  state.generating = true;
  $('#generate-btn').disabled = true;
  $('#generate-btn').innerHTML = '<span class="spinner"></span>';
  $('#status-bar').className = 'status-bar animate-pulse';
  progressStart();

  try {
    let finalPrompt = prompt;
    const neg = $('#negative-input')?.value?.trim() || '';

    if (state.autoTranslate && detectFrench(prompt)) {
      progressUpdate(2, 'Traduction FR → EN...');
      finalPrompt = await translateToEn(prompt);
    }

    let negEn = neg;
    if (state.autoTranslate && neg && detectFrench(neg)) {
      negEn = await translateToEn(neg);
    }

    let result;
    progressUpdate(5, `Envoi à ${state.provider}...`);
    if (state.provider === 'Replicate') {
      result = await generateViaReplicate(finalPrompt, negEn);
    } else if (state.provider === 'OpenAI') {
      let oaiSec = 0;
      const oaiTimer = setInterval(() => {
        oaiSec++;
        const mins = Math.floor(oaiSec / 60);
        const secs = oaiSec % 60;
        const timeStr = mins > 0 ? `${mins}m${secs.toString().padStart(2,'0')}s` : `${secs}s`;
        const pct = Math.min(90, 10 + (oaiSec / 120) * 80);
        progressUpdate(pct, `⏳ OpenAI génère… ${timeStr}`);
      }, 1000);
      try {
        result = await generateViaOpenAI(finalPrompt);
      } finally {
        clearInterval(oaiTimer);
      }
    } else {
      // Avertissement spécifique GPT-Image-2 (lent)
      const isGptImage = MODELS[state.model]?.is_gpt_image;
      if (isGptImage) {
        let elapsedSec = 0;
        const gptTimer = setInterval(() => {
          elapsedSec++;
          const mins = Math.floor(elapsedSec / 60);
          const secs = elapsedSec % 60;
          const timeStr = mins > 0 ? `${mins}m${secs.toString().padStart(2,'0')}s` : `${secs}s`;
          const pct = Math.min(90, 10 + (elapsedSec / 150) * 80);
          progressUpdate(pct, `⏳ GPT-Image-2 génère… ${timeStr} (1-3 min normal)`);
        }, 1000);
        try {
          result = await generateViaOpenRouter(finalPrompt, negEn);
        } finally {
          clearInterval(gptTimer);
        }
      } else {
      try {
        result = await generateViaOpenRouter(finalPrompt, negEn);
      } catch (orErr) {
        // Gemini sur OpenRouter refuse l'édition d'image → fallback Replicate
        if (state.sourceImages.length > 0 && state.apiKeys.Replicate) {
          progressUpdate(10, '⚠️ OpenRouter: image non supportée, bascule sur Replicate...');
          $('#status-bar').textContent = '⚠️ Fallback Replicate (édition image)';
          result = await generateViaReplicate(finalPrompt, negEn);
        } else {
          throw orErr;
        }
      }
      } // end non-gpt-image
    }

    progressUpdate(95, 'Chargement image...');
    let displayUrl;
    if (result.imageUrl.startsWith('data:image/')) {
      displayUrl = base64ToBlobUrl(result.imageUrl);
    } else {
      displayUrl = await fetchImageAsBlobUrl(result.imageUrl);
    }

    const preview = $('#preview-image');
    const placeholder = $('#preview-placeholder');
    preview.src = displayUrl;
    preview.classList.remove('hidden');
    placeholder.classList.add('hidden');

    if (state.currentImage && state.currentImage.startsWith('blob:')) {
      URL.revokeObjectURL(state.currentImage);
    }
    state.currentImage = displayUrl;
    state.sessionCount++;
    updateSessionBadge();

    let statusText = 'Générée !';
    if (result.gpuTime > 0) statusText += ` - ${result.gpuTime.toFixed(1)}s GPU`;
    $('#status-bar').textContent = statusText;
    $('#status-bar').className = 'status-bar success';

    const thumb = await createThumbnail(displayUrl);
    const imageId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await saveImageToDB(imageId, displayUrl);

    const historyItem = {
      prompt,
      model: state.model,
      provider: state.provider,
      thumb: thumb,
      date: new Date().toLocaleString('fr-FR'),
      ratio: state.ratio,
      resolution: state.resolution,
      imageId,
    };
    state.history.unshift(historyItem);

    const galleryItem = {
      url: displayUrl, thumb, prompt, model: state.model,
      date: historyItem.date, fav: false, imageId,
    };
    state.gallery.unshift(galleryItem);

    if (state.history.length > 100) state.history.pop();
    if (state.gallery.length > 200) {
      const removed = state.gallery.pop();
      if (removed?.url?.startsWith('blob:')) URL.revokeObjectURL(removed.url);
    }

    // Update favorite button for latest image
    $('#btn-fav').textContent = '🤍 Favori';

    // Show action buttons
    $('#preview-actions').classList.remove('hidden');

    // Auto-save to local folder
    if (state.autoSaveEnabled) {
      autoSaveImage(displayUrl, state.format).catch(() => {});
    }

    // Auto-upload to Google Drive if connected
    if (state.gdriveToken && state.gdriveAutoUpload) {
      uploadToDrive(displayUrl, `ios-banana-${Date.now()}.${state.format}`).catch(() => {});
    }

    // Auto-send to Telegram
    sendToTelegram(displayUrl, prompt).catch(() => {});

    // Refresh credits if OpenRouter
    if (state.provider === 'OpenRouter') refreshCredits();

    saveState();
    progressFinish();

  } catch (err) {
    progressReset();
    let msg = err.message || 'Erreur inconnue';
    if (err.name === 'AbortError') msg = 'Timeout - le serveur met trop de temps';
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) msg = 'Erreur réseau - vérifie ta connexion';
    $('#status-bar').textContent = `Erreur: ${msg}`;
    $('#status-bar').className = 'status-bar error';
    showToast(`Erreur: ${msg}`, 4000);
  } finally {
    state.generating = false;
    if (!state.isOffline) {
      $('#generate-btn').disabled = false;
      $('#generate-btn').innerHTML = '✨ Générer';
    }
  }
}

// ========================
// BATCH GENERATION
// ========================

async function generateBatch() {
  const count = state.batchCount;
  if (count <= 1) { generate(); return; }

  showToast(`Génération par lot : ${count} images`);
  for (let i = 0; i < count; i++) {
    $('#status-bar').textContent = `Lot ${i + 1}/${count}...`;
    await generate();
    if (i < count - 1) await new Promise(r => setTimeout(r, 500));
  }
  showToast(`${count} images générées !`);
}

// ========================
// CREDITS
// ========================

async function refreshCredits() {
  // OpenRouter credits
  if (state.provider === 'OpenRouter') {
    const credits = await fetchOpenRouterCredits();
    if (credits) state.orCredits = credits;
  }
  // muapi balance (always fetch if key exists)
  if (state.apiKeys.muapi) await refreshMuapiBalance();
  updateCreditsDisplay();
}

async function refreshMuapiBalance() {
  const key = state.apiKeys.muapi;
  if (!key) return;
  try {
    const resp = await fetch('/api/muapi/account/balance', {
      headers: { 'x-api-key': key },
    });
    if (resp.ok) {
      const data = await resp.json();
      state.muapiBalance = data.balance ?? null;
    }
  } catch (e) { /* ignore */ }
}

// ========================
// ACTIONS
// ========================

function downloadImage() {
  if (!state.currentImage) return;
  const a = document.createElement('a');
  a.href = state.currentImage;
  a.download = `ios-banana-${Date.now()}.${state.format}`;
  a.click();
  showToast('Téléchargement...');
}

// ========================
// TELEGRAM AUTO-SEND
// ========================

async function sendToTelegram(blobUrl, prompt) {
  if (!state.telegramAutoSend || !state.telegramChatId) return;

  try {
    const resp = await fetch(blobUrl);
    const blob = await resp.blob();

    const caption = `${prompt}\n\nModèle: ${state.model} | ${state.provider} | ${state.ratio} ${state.resolution || ''}`.slice(0, 1024);

    const filename = `ios-banana-${Date.now()}.${state.format}`;

    // Envoi en document (qualité originale, téléchargeable)
    const formDoc = new FormData();
    formDoc.append('chat_id', state.telegramChatId);
    formDoc.append('document', blob, filename);
    formDoc.append('caption', caption);

    const tgResp = await fetch('/api/telegram/sendDocument', {
      method: 'POST',
      body: formDoc,
    });

    if (!tgResp.ok) {
      console.warn('Telegram sendDocument error:', tgResp.status);
      showToast('Erreur envoi Telegram', 3000);
    }
  } catch (err) {
    console.warn('Telegram send failed:', err);
    showToast('Erreur envoi Telegram', 3000);
  }
}

// ========================
// UPSCALE (Real-ESRGAN 4x)
// ========================

async function upscaleImage() {
  if (!state.currentImage) { showToast('Aucune image à upscaler'); return; }
  const key = state.apiKeys.Replicate;
  if (!key) { showToast('Clé Replicate nécessaire pour upscaler'); switchTab('settings'); return; }

  const btn = $('#btn-upscale');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Upscale...'; }
  $('#status-bar').textContent = 'Upscale en cours (Real-ESRGAN 4x)...';
  $('#status-bar').className = 'status-bar animate-pulse';
  progressStart();

  try {
    const resp = await fetch(state.currentImage);
    const blob = await resp.blob();
    const b64 = await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });

    const predResp = await fetch('/api/replicate/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'wait',
      },
      body: JSON.stringify({
        version: 'f121d640bd286e1fdc67f9799164c1d5be36ff74576ee11c803ae5b665dd46aa',
        input: { image: b64, scale: 4, face_enhance: false },
      }),
    });

    if (!predResp.ok) throw new Error(`Erreur upscale ${predResp.status}`);
    const data = await predResp.json();
    let imageUrl = typeof data.output === 'string' ? data.output : data.output?.[0];
    if (!imageUrl) throw new Error('Pas d\'image upscalée');

    const displayUrl = await fetchImageAsBlobUrl(imageUrl);
    if (state.currentImage?.startsWith('blob:')) URL.revokeObjectURL(state.currentImage);
    $('#preview-image').src = displayUrl;
    state.currentImage = displayUrl;

    // Update gallery entry
    if (state.gallery.length > 0) {
      const latest = state.gallery[0];
      const newId = `img_up_${Date.now()}`;
      await saveImageToDB(newId, displayUrl);
      latest.imageId = newId;
      latest.url = displayUrl;
      latest.thumb = await createThumbnail(displayUrl);
      saveState();
    }

    progressFinish();
    $('#status-bar').textContent = 'Upscale 4x terminé !';
    $('#status-bar').className = 'status-bar success';
    showToast('Image upscalée en 4x !');
  } catch (err) {
    progressReset();
    $('#status-bar').textContent = `Erreur upscale: ${err.message}`;
    $('#status-bar').className = 'status-bar error';
    showToast(`Erreur: ${err.message}`, 4000);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔎 Upscale 4x'; }
  }
}

// ========================
// AUTO-SAVE TO LOCAL FOLDER (File System Access API)
// ========================

let autoSaveDirHandle = null;

async function pickAutoSaveFolder() {
  try {
    autoSaveDirHandle = await window.showDirectoryPicker({ mode: 'readwrite', startIn: 'pictures' });
    showToast(`Dossier auto-save : ${autoSaveDirHandle.name}`);
    state.autoSaveEnabled = true;
    saveState();
    return true;
  } catch (e) {
    showToast('Dossier non sélectionné');
    return false;
  }
}

async function autoSaveImage(blobUrl, format) {
  if (!state.autoSaveEnabled) return;
  try {
    if (!autoSaveDirHandle) {
      const ok = await pickAutoSaveFolder();
      if (!ok) return;
    }
    const perm = await autoSaveDirHandle.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') {
      const req = await autoSaveDirHandle.requestPermission({ mode: 'readwrite' });
      if (req !== 'granted') { showToast('Permission refusée pour le dossier'); return; }
    }
    const resp = await fetch(blobUrl);
    const blob = await resp.blob();
    const ext = format || 'jpg';
    const filename = `banana-${Date.now()}.${ext}`;
    const fileHandle = await autoSaveDirHandle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
    showToast(`Sauvegardé : ${filename}`);
  } catch (e) {
    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') {
      autoSaveDirHandle = null;
    }
  }
}

function fullscreenImage() {
  if (!state.currentImage) return;
  const overlay = $('#image-modal');
  $('#modal-image').src = state.currentImage;
  $('#modal-prompt').textContent = $('#prompt-input').value || '';
  $('#modal-meta').textContent = `${state.model} \u2022 ${state.provider}`;
  const favBtn = $('#modal-fav-btn');
  if (state.gallery.length > 0) {
    const latest = state.gallery[0];
    favBtn.textContent = latest.fav ? '⭐ Retirer favori' : '🤍 Favori';
    favBtn.onclick = () => {
      latest.fav = !latest.fav;
      if (latest.fav) state.favorites.add(latest.date);
      else state.favorites.delete(latest.date);
      favBtn.textContent = latest.fav ? '⭐ Retirer favori' : '🤍 Favori';
      saveState();
      showToast(latest.fav ? 'Ajouté aux favoris' : 'Retiré des favoris');
    };
  }
  overlay.classList.add('active');
}

function openInNewTab() {
  if (!state.currentImage) return;
  window.open(state.currentImage, '_blank');
}

async function shareImage() {
  if (!state.currentImage) return;
  if (navigator.share) {
    try {
      const resp = await fetch(state.currentImage);
      const blob = await resp.blob();
      const file = new File([blob], `ios-banana.${state.format}`, { type: blob.type });
      await navigator.share({
        title: 'iOS Banana - Image IA',
        files: [file],
      });
    } catch (e) {
      showToast('Partage annulé');
    }
  } else {
    await navigator.clipboard?.writeText(state.currentImage);
    showToast('URL copiée !');
  }
}

function copyImage() {
  if (!state.currentImage) return;
  fetch(state.currentImage)
    .then(r => r.blob())
    .then(blob => {
      navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      showToast('Image copiée !');
    })
    .catch(() => showToast('Copie non supportée'));
}

// ========================
// SOURCE IMAGE
// ========================

function handleSourceImage(file) {
  if (!file) return;
  if (state.sourceImages.length >= 10) { showToast('Maximum 10 images'); return; }
  imageToBase64(file, 768, 0.7).then(b64 => {
    state.sourceImages.push(b64);
    state.sourceImage = state.sourceImages[0];
    renderSourcePreviews();
    showToast(`Image source chargée (${state.sourceImages.length}/10)`);
    updateModelUI();
  });
}

function renderSourcePreviews() {
  const container = $('#source-previews');
  container.innerHTML = '';
  state.sourceImages.forEach((b64, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'source-thumb';
    thumb.innerHTML = `<img src="${b64}" /><button class="remove-thumb" data-idx="${i}">✕</button>`;
    thumb.querySelector('.remove-thumb').onclick = () => removeSourceImageAt(i);
    container.appendChild(thumb);
  });
  const hasImages = state.sourceImages.length > 0;
  $('#source-remove-btn').classList.toggle('hidden', !hasImages);
  const dropZoneEl = $('#drop-zone');
  if (dropZoneEl) dropZoneEl.classList.toggle('hidden', state.sourceImages.length >= 10);
  $('#source-count').textContent = hasImages ? `${state.sourceImages.length}/10` : '';
}

function removeSourceImageAt(idx) {
  state.sourceImages.splice(idx, 1);
  state.sourceImage = state.sourceImages[0] || null;
  renderSourcePreviews();
  updateModelUI();
}

function removeSourceImage() {
  state.sourceImages = [];
  state.sourceImage = null;
  state.sourceImageFile = null;
  renderSourcePreviews();
  $('#source-input').value = '';
  updateModelUI();
}

// ========================
// POSE EDITOR (3D — see pose3d.js)
// ========================
// Expose globals needed by pose3d.js module
window.state = state;
window.showToast = showToast;

/* OLD 2D pose editor removed — replaced by Three.js 3D mannequin in pose3d.js */

// [2D pose code removed — see pose3d.js]
const _POSE_UNUSED = [
  'head', 'neck',
  'shoulderL', 'elbowL', 'wristL',
  'shoulderR', 'elbowR', 'wristR',
  'hip', 'hipL', 'hipR',
  'kneeL', 'ankleL', 'footL',
  'kneeR', 'ankleR', 'footR',
];

const POSE_BONES = [
  ['head', 'neck'],
  ['neck', 'shoulderL'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'],
  ['neck', 'shoulderR'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR'],
  ['neck', 'hip'],
  ['hip', 'hipL'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'],
  ['hip', 'hipR'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR'],
];

// OpenPose color mapping per bone
const OPENPOSE_COLORS = [
  '#FF0000', // head-neck
  '#FF5500', '#FFAA00', '#FFFF00', // left arm
  '#00FF00', '#00FF55', '#00FFAA', // right arm
  '#00FFFF', // spine
  '#0055FF', '#0000FF', '#5500FF', '#7700FF', // left leg
  '#AA00FF', '#FF00FF', '#FF00AA', '#FF0055', // right leg
];

const BODY_TYPES = {
  average: { headR: 16, shoulderW: 70, hipW: 40, torsoL: 90, upperArm: 55, forearm: 50, upperLeg: 70, lowerLeg: 65, foot: 20 },
  muscular: { headR: 17, shoulderW: 85, hipW: 45, torsoL: 95, upperArm: 55, forearm: 50, upperLeg: 72, lowerLeg: 65, foot: 22 },
  slim: { headR: 15, shoulderW: 55, hipW: 35, torsoL: 88, upperArm: 52, forearm: 48, upperLeg: 68, lowerLeg: 63, foot: 18 },
  chibi: { headR: 28, shoulderW: 40, hipW: 30, torsoL: 50, upperArm: 35, forearm: 30, upperLeg: 40, lowerLeg: 35, foot: 14 },
  female: { headR: 15, shoulderW: 58, hipW: 50, torsoL: 85, upperArm: 48, forearm: 42, upperLeg: 68, lowerLeg: 62, foot: 18 },
};

const POSE_PRESETS = {
  'Debout': { head:[200,60], neck:[200,85], shoulderL:[130,105], elbowL:[110,160], wristL:[100,215], shoulderR:[270,105], elbowR:[290,160], wristR:[300,215], hip:[200,175], hipL:[175,185], hipR:[225,185], kneeL:[170,270], ankleL:[165,355], footL:[155,370], kneeR:[230,270], ankleR:[235,355], footR:[245,370] },
  'Marche': { head:[200,60], neck:[200,85], shoulderL:[135,105], elbowL:[105,155], wristL:[120,205], shoulderR:[265,105], elbowR:[290,155], wristR:[275,205], hip:[200,175], hipL:[178,185], hipR:[222,185], kneeL:[145,265], ankleL:[160,355], footL:[150,370], kneeR:[250,260], ankleR:[225,350], footR:[235,365] },
  'Course': { head:[200,55], neck:[200,80], shoulderL:[140,100], elbowL:[95,125], wristL:[110,170], shoulderR:[260,100], elbowR:[300,140], wristR:[280,95], hip:[200,170], hipL:[175,180], hipR:[225,180], kneeL:[135,240], ankleL:[180,330], footL:[170,345], kneeR:[275,235], ankleR:[240,320], footR:[250,335] },
  'Assis': { head:[200,60], neck:[200,85], shoulderL:[135,105], elbowL:[110,160], wristL:[105,215], shoulderR:[265,105], elbowR:[290,160], wristR:[295,215], hip:[200,175], hipL:[175,185], hipR:[225,185], kneeL:[120,250], ankleL:[120,340], footL:[110,355], kneeR:[280,250], ankleR:[280,340], footR:[290,355] },
  'Combat': { head:[210,65], neck:[210,90], shoulderL:[145,105], elbowL:[100,100], wristL:[85,60], shoulderR:[275,105], elbowR:[320,80], wristR:[340,50], hip:[210,180], hipL:[185,190], hipR:[235,190], kneeL:[165,270], ankleL:[160,355], footL:[148,370], kneeR:[275,255], ankleR:[290,340], footR:[300,355] },
  'Danse': { head:[190,55], neck:[195,80], shoulderL:[135,95], elbowL:[80,70], wristL:[55,35], shoulderR:[260,95], elbowR:[310,65], wristR:[330,95], hip:[200,175], hipL:[175,185], hipR:[225,185], kneeL:[140,255], ankleL:[170,345], footL:[160,360], kneeR:[270,250], ankleR:[250,340], footR:[260,355] },
  'Saut': { head:[200,40], neck:[200,65], shoulderL:[135,80], elbowL:[95,50], wristL:[70,30], shoulderR:[265,80], elbowR:[305,50], wristR:[330,30], hip:[200,155], hipL:[175,165], hipR:[225,165], kneeL:[150,225], ankleL:[165,290], footL:[155,305], kneeR:[250,225], ankleR:[235,290], footR:[245,305] },
  'Accroupi': { head:[200,100], neck:[200,125], shoulderL:[140,140], elbowL:[110,190], wristL:[90,230], shoulderR:[260,140], elbowR:[290,190], wristR:[310,230], hip:[200,215], hipL:[175,225], hipR:[225,225], kneeL:[140,280], ankleL:[160,355], footL:[145,370], kneeR:[260,280], ankleR:[240,355], footR:[255,370] },
  'Yoga': { head:[200,55], neck:[200,80], shoulderL:[135,100], elbowL:[80,135], wristL:[55,100], shoulderR:[265,100], elbowR:[320,135], wristR:[345,100], hip:[200,175], hipL:[175,185], hipR:[225,185], kneeL:[130,245], ankleL:[200,300], footL:[200,315], kneeR:[270,245], ankleR:[200,300], footR:[200,315] },
  'Coup de pied': { head:[200,60], neck:[200,85], shoulderL:[140,105], elbowL:[100,130], wristL:[85,170], shoulderR:[260,105], elbowR:[300,80], wristR:[310,50], hip:[200,175], hipL:[180,185], hipR:[220,185], kneeL:[160,265], ankleL:[155,350], footL:[145,365], kneeR:[310,220], ankleR:[350,190], footR:[365,185] },
  'Salut': { head:[200,60], neck:[200,85], shoulderL:[135,105], elbowL:[110,160], wristL:[100,215], shoulderR:[265,105], elbowR:[290,70], wristR:[300,25], hip:[200,175], hipL:[175,185], hipR:[225,185], kneeL:[170,270], ankleL:[165,355], footL:[155,370], kneeR:[230,270], ankleR:[235,355], footR:[245,370] },
  'Penseur': { head:[195,65], neck:[200,90], shoulderL:[140,108], elbowL:[110,155], wristL:[135,100], shoulderR:[260,108], elbowR:[290,160], wristR:[290,215], hip:[200,178], hipL:[175,188], hipR:[225,188], kneeL:[155,265], ankleL:[160,350], footL:[150,365], kneeR:[240,260], ankleR:[240,345], footR:[250,360] },
};

let poseJoints = {};
let poseHistory = [];
let poseBg = '#1a1a2e';
let poseColor = '#e0e0e0';
let poseThickness = 6;
let poseShowJoints = true;
let poseDragging = null;
let poseBodyType = 'average';

function initPoseEditor() {
  // Set default pose
  loadPosePreset('Debout');

  const canvas = $('#pose-canvas');
  const ctx = canvas.getContext('2d');

  // Resize canvas to container width
  function resizeCanvas() {
    const w = canvas.parentElement.clientWidth - 24;
    canvas.width = Math.min(w, 500);
    canvas.height = Math.round(canvas.width * 1.25);
    drawPose();
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Mouse / Touch dragging
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return [t.clientX - rect.left, t.clientY - rect.top];
  }

  function scaleJoints() {
    // Scale joints from 400x500 reference to actual canvas size
    const sx = canvas.width / 400;
    const sy = canvas.height / 500;
    return { sx, sy };
  }

  function findJoint(x, y) {
    const { sx, sy } = scaleJoints();
    let closest = null, minD = 25;
    for (const [name, [jx, jy]] of Object.entries(poseJoints)) {
      const d = Math.hypot(x - jx * sx, y - jy * sy);
      if (d < minD) { closest = name; minD = d; }
    }
    return closest;
  }

  canvas.addEventListener('mousedown', (e) => {
    const [x, y] = getPos(e);
    poseDragging = findJoint(x, y);
    if (poseDragging) savePoseHistory();
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!poseDragging) return;
    const [x, y] = getPos(e);
    const { sx, sy } = scaleJoints();
    poseJoints[poseDragging] = [x / sx, y / sy];
    drawPose();
  });
  canvas.addEventListener('mouseup', () => { poseDragging = null; });
  canvas.addEventListener('mouseleave', () => { poseDragging = null; });

  // Touch
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const [x, y] = getPos(e);
    poseDragging = findJoint(x, y);
    if (poseDragging) savePoseHistory();
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!poseDragging) return;
    const [x, y] = getPos(e);
    const { sx, sy } = scaleJoints();
    poseJoints[poseDragging] = [x / sx, y / sy];
    drawPose();
  }, { passive: false });
  canvas.addEventListener('touchend', () => { poseDragging = null; });

  // Preset buttons
  const presetsDiv = $('#pose-presets');
  for (const name of Object.keys(POSE_PRESETS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = name;
    btn.onclick = () => {
      savePoseHistory();
      loadPosePreset(name);
      drawPose();
    };
    presetsDiv.appendChild(btn);
  }

  // Buttons
  $('#pose-mirror-btn').onclick = () => { savePoseHistory(); mirrorPose(); drawPose(); };
  $('#pose-flip-v-btn').onclick = () => { savePoseHistory(); flipPoseV(); drawPose(); };
  $('#pose-reset-btn').onclick = () => { loadPosePreset('Debout'); drawPose(); };
  $('#pose-undo-btn').onclick = () => { undoPose(); drawPose(); };

  // Color
  $('#pose-color-btn').onclick = () => $('#pose-color-picker').click();
  $('#pose-color-picker').oninput = (e) => { poseColor = e.target.value; drawPose(); };

  // Background
  $$('.pose-bg').forEach(btn => {
    btn.onclick = () => {
      $$('.pose-bg').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      poseBg = btn.dataset.bg;
      drawPose();
    };
  });

  // Thickness
  $('#pose-thickness').oninput = (e) => {
    poseThickness = +e.target.value;
    $('#pose-thickness-val').textContent = poseThickness;
    drawPose();
  };

  // Show joints
  $('#pose-show-joints').onchange = (e) => { poseShowJoints = e.target.checked; drawPose(); };

  // Body type
  $('#pose-body-type').onchange = (e) => { poseBodyType = e.target.value; drawPose(); };

  // Export PNG
  $('#pose-export-png').onclick = () => exportPose('normal');
  $('#pose-export-openpose').onclick = () => exportPose('openpose');
  $('#pose-use-source').onclick = () => {
    exportPoseToSource();
    showToast('Pose ajoutée comme image source');
    switchTab('generate');
  };

  drawPose();
}

function loadPosePreset(name) {
  const preset = POSE_PRESETS[name];
  if (!preset) return;
  poseJoints = {};
  for (const [k, v] of Object.entries(preset)) {
    poseJoints[k] = [...v];
  }
}

function savePoseHistory() {
  const snap = {};
  for (const [k, v] of Object.entries(poseJoints)) snap[k] = [...v];
  poseHistory.push(snap);
  if (poseHistory.length > 30) poseHistory.shift();
}

function undoPose() {
  if (!poseHistory.length) return;
  const snap = poseHistory.pop();
  poseJoints = snap;
}

function mirrorPose() {
  for (const [k, [x, y]] of Object.entries(poseJoints)) {
    poseJoints[k] = [400 - x, y];
  }
  // Swap L and R
  const swaps = [['shoulderL','shoulderR'],['elbowL','elbowR'],['wristL','wristR'],['hipL','hipR'],['kneeL','kneeR'],['ankleL','ankleR'],['footL','footR']];
  for (const [a, b] of swaps) {
    [poseJoints[a], poseJoints[b]] = [poseJoints[b], poseJoints[a]];
  }
}

function flipPoseV() {
  for (const [k, [x, y]] of Object.entries(poseJoints)) {
    poseJoints[k] = [x, 500 - y];
  }
}

function drawPose(canvasEl, mode) {
  const canvas = canvasEl || $('#pose-canvas');
  const ctx = canvas.getContext('2d');
  const isOpenpose = mode === 'openpose';
  const { sx, sy } = { sx: canvas.width / 400, sy: canvas.height / 500 };

  // Background
  if (isOpenpose) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (poseBg === 'transparent') {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = poseBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const thick = poseThickness * sx;

  // Draw bones
  POSE_BONES.forEach(([a, b], i) => {
    const ja = poseJoints[a], jb = poseJoints[b];
    if (!ja || !jb) return;
    ctx.beginPath();
    ctx.moveTo(ja[0] * sx, ja[1] * sy);
    ctx.lineTo(jb[0] * sx, jb[1] * sy);
    ctx.strokeStyle = isOpenpose ? OPENPOSE_COLORS[i % OPENPOSE_COLORS.length] : poseColor;
    ctx.lineWidth = isOpenpose ? thick * 1.2 : thick;
    ctx.lineCap = 'round';
    ctx.stroke();
  });

  // Draw head circle
  const head = poseJoints.head;
  const neck = poseJoints.neck;
  if (head && neck) {
    const bt = BODY_TYPES[poseBodyType] || BODY_TYPES.average;
    const headR = bt.headR * sx;
    ctx.beginPath();
    ctx.arc(head[0] * sx, head[1] * sy, headR, 0, Math.PI * 2);
    if (isOpenpose) {
      ctx.strokeStyle = OPENPOSE_COLORS[0];
      ctx.lineWidth = thick * 1.2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = poseColor;
      ctx.lineWidth = thick;
      ctx.stroke();
    }
  }

  // Draw joints
  if (poseShowJoints && !isOpenpose) {
    for (const [name, [jx, jy]] of Object.entries(poseJoints)) {
      if (name === 'head') continue;
      ctx.beginPath();
      ctx.arc(jx * sx, jy * sy, thick * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = poseDragging === name ? '#d4a017' : 'rgba(255,255,255,0.7)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // OpenPose joints
  if (isOpenpose) {
    for (const [name, [jx, jy]] of Object.entries(poseJoints)) {
      ctx.beginPath();
      ctx.arc(jx * sx, jy * sy, thick * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }
}

function exportPose(mode) {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = 512;
  exportCanvas.height = 640;
  drawPose(exportCanvas, mode);

  exportCanvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'openpose' ? 'pose-openpose.png' : 'pose.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }, 'image/png');
}

function exportPoseToSource() {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = 512;
  exportCanvas.height = 640;
  drawPose(exportCanvas, 'normal');

  const dataUrl = exportCanvas.toDataURL('image/png');
  // Inject into source image
  state.sourceImages = [dataUrl];
  state.sourceImage = dataUrl;

  // Update source preview UI
  const previews = $('#source-previews');
  if (previews) {
    previews.innerHTML = `<div class="source-thumb"><img src="${dataUrl}" style="width:60px;height:60px;object-fit:cover;border-radius:8px" /></div>`;
  }
  const removeBtn = $('#source-remove-btn');
  if (removeBtn) removeBtn.classList.remove('hidden');
  const dropZone = $('#drop-zone');
  if (dropZone) {
    const hint = $('#source-hint');
    if (hint) { hint.textContent = '1 image (pose)'; hint.classList.remove('hidden'); }
  }
}

// ========================
// IMAGE ANALYSIS (Analyser tab)
// ========================

const ANALYZE_MODES = {
  detail: {
    label: 'Description détaillée',
    prompt: 'Describe this image in great detail. Include every visible element: subjects, objects, colors, lighting, composition, textures, mood, and atmosphere. Be thorough and descriptive.',
  },
  brief: {
    label: 'Description brève',
    prompt: 'Describe this image briefly in 2-3 sentences. Focus on the main subject and key elements.',
  },
  person: {
    label: 'Décrire la personne',
    prompt: 'Describe the person(s) in this image in detail: appearance, clothing, pose, expression, estimated age, distinguishing features. If no person is visible, say so.',
  },
  objects: {
    label: 'Reconnaître les objets',
    prompt: 'List and identify every distinct object visible in this image. For each object, provide a brief description and its approximate position in the image. Format as a numbered list.',
  },
  art: {
    label: 'Analyser le style',
    prompt: 'Analyze the artistic style of this image. Identify the medium (photo, painting, digital art, etc.), art style, influences, color palette, composition techniques, and any notable artistic choices.',
  },
  ocr: {
    label: 'Extraire le texte (OCR)',
    prompt: 'Extract ALL text visible in this image. Reproduce the text exactly as it appears, preserving formatting and layout as much as possible. If no text is visible, say so.',
  },
  prompt: {
    label: 'Prompt générique',
    prompt: 'Generate an AI image generation prompt that would recreate this image as faithfully as possible. The prompt should be detailed, describing subject, style, lighting, colors, composition, mood. Format: a single detailed paragraph prompt.',
  },
  flux: {
    label: 'Prompt Flux',
    prompt: 'Generate an AI image generation prompt optimized for the Flux model that would recreate this image. Flux works best with natural language descriptions. Be descriptive about subject, style, lighting, colors, composition. Format: a single detailed paragraph starting directly with the description, no prefix.',
  },
  midjourney: {
    label: 'Prompt Midjourney',
    prompt: 'Generate a Midjourney prompt that would recreate this image. Use Midjourney-style formatting with comma-separated descriptors. Include style, lighting, camera angle, mood. End with relevant Midjourney parameters like --ar, --style, --v 6.1. Format: prompt text followed by parameters.',
  },
  sd: {
    label: 'Prompt Stable Diffusion',
    prompt: 'Generate a Stable Diffusion prompt that would recreate this image. Use comma-separated tags and descriptors typical of SD prompts. Include quality tags (masterpiece, best quality, etc.), subject description, style, lighting. Also provide a suggested negative prompt. Format:\nPrompt: ...\nNegative: ...',
  },
  custom: {
    label: 'Question personnalisée',
    prompt: null, // user provides
  },
};

const ANALYZE_LANG_NAMES = {
  fr: 'French', en: 'English', es: 'Spanish', de: 'German', it: 'Italian',
  pt: 'Portuguese', ar: 'Arabic', zh: 'Chinese', ja: 'Japanese', ko: 'Korean',
  ru: 'Russian', tr: 'Turkish', hi: 'Hindi',
};

let analyzeImageB64 = null;
let analyzeMode = 'detail';
let analyzeHistory = JSON.parse(localStorage.getItem('analyzeHistory') || '[]');

function initAnalyzeTab() {
  const dropZone = $('#analyze-drop-zone');
  const fileInput = $('#analyze-input');
  const preview = $('#analyze-preview');
  const previewWrap = $('#analyze-preview-wrap');

  // File input
  fileInput.onchange = (e) => {
    if (e.target.files[0]) loadAnalyzeImage(e.target.files[0]);
  };

  // Drag & drop
  dropZone.ondragover = (e) => { e.preventDefault(); dropZone.classList.add('dragover'); };
  dropZone.ondragleave = () => dropZone.classList.remove('dragover');
  dropZone.ondrop = (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files[0]) loadAnalyzeImage(e.dataTransfer.files[0]);
  };

  // Remove image
  $('#analyze-remove-btn').onclick = () => {
    analyzeImageB64 = null;
    preview.src = '';
    previewWrap.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
  };

  // Mode chips
  $$('.analyze-mode').forEach(btn => {
    btn.onclick = () => {
      $$('.analyze-mode').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      analyzeMode = btn.dataset.mode;
      $('#analyze-custom-wrap').classList.toggle('hidden', analyzeMode !== 'custom');
    };
  });

  // Analyze button
  $('#analyze-btn').onclick = analyzeImage;

  // Copy button
  $('#analyze-copy-btn').onclick = () => {
    const text = $('#analyze-result').textContent;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast('Copié !'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copié !');
    }
  };

  // Use as prompt button
  $('#analyze-use-prompt-btn').onclick = () => {
    const text = $('#analyze-result').textContent;
    $('#prompt-input').value = text;
    switchTab('generate');
    showToast('Prompt injecté !');
  };

  // Clear history
  $('#analyze-clear-history').onclick = () => {
    analyzeHistory = [];
    localStorage.setItem('analyzeHistory', '[]');
    renderAnalyzeHistory();
    showToast('Historique vidé');
  };

  renderAnalyzeHistory();
}

function loadAnalyzeImage(file) {
  if (file.size > 4 * 1024 * 1024) {
    showToast('Image trop lourde (max 4 Mo)');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    analyzeImageB64 = e.target.result;
    $('#analyze-preview').src = analyzeImageB64;
    $('#analyze-preview-wrap').classList.remove('hidden');
    $('#analyze-drop-zone').classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

async function analyzeImage() {
  if (!analyzeImageB64) {
    showToast('Ajoute une image à analyser');
    return;
  }

  const key = state.apiKeys.OpenRouter;
  if (!key) {
    showToast('Clé OpenRouter nécessaire');
    switchTab('settings');
    return;
  }

  const mode = ANALYZE_MODES[analyzeMode];
  let systemPrompt = mode.prompt;

  if (analyzeMode === 'custom') {
    systemPrompt = $('#analyze-custom-input').value.trim();
    if (!systemPrompt) {
      showToast('Écris ta question');
      return;
    }
  }

  const lang = $('#analyze-lang').value;
  const langName = ANALYZE_LANG_NAMES[lang] || 'French';
  const langInstruction = lang === 'en' ? '' : ` Respond entirely in ${langName}.`;

  const btn = $('#analyze-btn');
  const statusBar = $('#analyze-status');
  btn.disabled = true;
  btn.textContent = '⏳ Analyse en cours...';
  statusBar.textContent = 'Analyse en cours...';
  statusBar.className = 'status-bar animate-pulse';
  statusBar.classList.remove('hidden');
  $('#analyze-result-wrap').classList.add('hidden');

  try {
    const resp = await fetch('/api/openrouter/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: analyzeImageB64 } },
            { type: 'text', text: systemPrompt + langInstruction },
          ],
        }],
      }),
      signal: AbortSignal.timeout(180000),
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Erreur ${resp.status}`);
    }

    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content || 'Aucune réponse';

    // Display result
    $('#analyze-result').textContent = text;
    $('#analyze-result-wrap').classList.remove('hidden');

    // Show "use as prompt" button for prompt modes
    const isPromptMode = ['prompt', 'flux', 'midjourney', 'sd'].includes(analyzeMode);
    $('#analyze-use-prompt-btn').classList.toggle('hidden', !isPromptMode);

    statusBar.textContent = 'Analyse terminée !';
    statusBar.className = 'status-bar success';

    // Save to history
    const histItem = {
      mode: ANALYZE_MODES[analyzeMode].label || 'Question personnalisée',
      result: text.slice(0, 500),
      date: new Date().toLocaleString('fr-FR'),
    };
    analyzeHistory.unshift(histItem);
    if (analyzeHistory.length > 50) analyzeHistory.pop();
    localStorage.setItem('analyzeHistory', JSON.stringify(analyzeHistory));
    renderAnalyzeHistory();

  } catch (err) {
    statusBar.textContent = `Erreur : ${err.message}`;
    statusBar.className = 'status-bar error';
  } finally {
    btn.disabled = false;
    btn.textContent = '🔍 Analyser';
  }
}

function renderAnalyzeHistory() {
  const wrap = $('#analyze-history-wrap');
  const list = $('#analyze-history-list');
  if (!analyzeHistory.length) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  list.innerHTML = analyzeHistory.map((h, i) => `
    <div class="analyze-history-item">
      <div class="flex-row" style="justify-content:space-between">
        <span class="text-small text-accent">${h.mode}</span>
        <span class="text-small text-muted">${h.date}</span>
      </div>
      <p class="text-small mt-4" style="white-space:pre-wrap">${h.result}</p>
    </div>
  `).join('');
}

// ========================
// TABS
// ========================

function switchTab(tabId) {
  $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tabId}`));
  $$('.tab-item').forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));

  if (tabId === 'history') renderHistory();
  if (tabId === 'gallery') renderGallery();
  if (tabId === 'analyze') renderAnalyzeHistory();
}

// ========================
// MODALS
// ========================

function openModal(id) {
  $(`#${id}`).classList.add('active');
}

function closeModal(id) {
  $(`#${id}`).classList.remove('active');
}

// ========================
// THEME
// ========================

function getAutoTheme() {
  const h = new Date().getHours();
  return (h >= 20 || h < 7) ? 'dark' : 'light';
}

function applyTheme(effective) {
  document.documentElement.setAttribute('data-theme', effective === 'light' ? 'light' : '');
  document.querySelector('meta[name="theme-color"]').content = effective === 'light' ? '#f2f2f7' : '#1a1a2e';
  const icons = { dark: '🌙', light: '☀️' };
  $('#theme-icon').textContent = state.theme === 'auto' ? '🔄' : icons[effective] || '🌙';
}

function resolveTheme() {
  return state.theme === 'auto' ? getAutoTheme() : state.theme;
}

let autoThemeInterval = null;
function startAutoThemeCheck() {
  if (autoThemeInterval) clearInterval(autoThemeInterval);
  if (state.theme === 'auto') {
    autoThemeInterval = setInterval(() => applyTheme(resolveTheme()), 60000);
  }
}

function toggleTheme() {
  const cycle = { auto: 'dark', dark: 'light', light: 'auto' };
  state.theme = cycle[state.theme] || 'auto';
  applyTheme(resolveTheme());
  startAutoThemeCheck();
  saveState();
  const labels = { auto: 'Thème auto (jour/nuit)', dark: 'Thème sombre', light: 'Thème clair' };
  showToast(labels[state.theme]);
}

// ========================
// INIT
// ========================

function init() {
  loadState();

  // Theme (auto/dark/light)
  applyTheme(resolveTheme());
  startAutoThemeCheck();

  // Offline detection
  updateOfflineStatus();
  window.addEventListener('online', () => {
    updateOfflineStatus();
    showToast('Connexion rétablie');
  });
  window.addEventListener('offline', () => {
    updateOfflineStatus();
    showToast('Hors ligne - galerie et historique disponibles');
  });

  // Provider segments
  renderProviderSegments();
  $$('.provider-seg').forEach(btn => {
    btn.onclick = () => {
      const p = btn.dataset.provider;
      const m = MODELS[state.model];
      if (p === 'OpenRouter' && !m.openrouter_id) {
        showToast(`${state.model} non dispo sur OpenRouter`);
        return;
      }
      state.provider = p;
      renderProviderSegments();
      renderModelOptions();
      refreshCredits();
      updateCostEstimate();
      saveState();
    };
  });

  // Model select
  renderModelOptions();
  $('#model-select').onchange = (e) => {
    state.model = e.target.value;
    updateModelUI();
    updateCostEstimate();
    saveState();
  };

  // Render all UI
  updateModelUI();
  renderPresets();
  updateSessionBadge();
  updateCostEstimate();

  // Prompt
  $('#prompt-input').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generate(); }
  };

  // Inspire button
  $('#inspire-btn').onclick = (e) => {
    e.preventDefault();
    $('#prompt-input').value = inspireMe();
    showToast('Prompt inspiré !');
  };

  // Generate
  $('#generate-btn').onclick = () => {
    if (state.batchCount > 1) generateBatch();
    else generate();
  };

  // Batch
  $('#batch-input').onchange = (e) => {
    state.batchCount = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
    updateCostEstimate();
  };

  // Safety
  $('#safety-select').onchange = (e) => { state.safety = e.target.value; };

  // Toggles
  $('#toggle-fallback').onchange = (e) => { state.fallback = e.target.checked; };
  $('#toggle-sequential').onchange = (e) => { state.sequential = e.target.checked; };
  $('#toggle-translate').onchange = (e) => {
    state.autoTranslate = e.target.checked;
    saveState();
  };
  $('#toggle-translate').checked = state.autoTranslate;

  // Camera controls (Qwen)
  $('#cam-rotate').oninput = (e) => {
    state.rotate = parseInt(e.target.value);
    $('#cam-rotate-val').textContent = `${state.rotate}°`;
  };
  $('#cam-tilt').oninput = (e) => {
    state.tilt = parseFloat(e.target.value);
    $('#cam-tilt-val').textContent = state.tilt.toFixed(1);
  };
  $('#cam-forward').oninput = (e) => {
    state.forward = parseInt(e.target.value);
    $('#cam-forward-val').textContent = state.forward;
  };
  $('#cam-wide').onchange = (e) => { state.wideAngle = e.target.checked; };
  $('#cam-multi').onchange = (e) => { state.multiAngle = e.target.checked; };
  $('#cam-strength').oninput = (e) => {
    state.angleStrength = parseFloat(e.target.value);
    $('#cam-strength-val').textContent = state.angleStrength.toFixed(1);
  };
  $('#cam-fast').onchange = (e) => { state.goFast = e.target.checked; };

  // Source image
  $('#source-input').onchange = (e) => { Array.from(e.target.files).forEach(f => handleSourceImage(f)); e.target.value = ''; };
  const dropZone = $('#drop-zone');
  if (dropZone) {
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault(); dropZone.classList.remove('dragover');
      const files = Array.from(e.dataTransfer?.files || []);
      files.filter(f => f.type.startsWith('image/')).forEach(f => handleSourceImage(f));
    });
  }
  $('#source-remove-btn').onclick = removeSourceImage;

  // Preview actions
  $('#btn-download').onclick = downloadImage;
  $('#btn-share').onclick = shareImage;
  $('#btn-copy').onclick = copyImage;
  $('#btn-fav').onclick = toggleCurrentFavorite;
  const fullscreenBtn = $('#btn-fullscreen');
  if (fullscreenBtn) fullscreenBtn.onclick = fullscreenImage;
  const newtabBtn = $('#btn-newtab');
  if (newtabBtn) newtabBtn.onclick = openInNewTab;
  const upscaleBtn = $('#btn-upscale');
  if (upscaleBtn) upscaleBtn.onclick = upscaleImage;

  // Gallery filter buttons
  $$('.gallery-filter-btn').forEach(btn => {
    btn.onclick = () => {
      $$('.gallery-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.galleryFilter = btn.dataset.filter;
      renderGallery();
    };
  });

  // Tabs
  $$('.tab-item').forEach(t => {
    t.onclick = () => switchTab(t.dataset.tab);
  });

  // Image modal close
  $('#image-modal').onclick = (e) => {
    if (e.target.id === 'image-modal') closeModal('image-modal');
  };

  // Settings - API keys
  $('#key-replicate').value = state.apiKeys.Replicate || '';
  $('#key-openrouter').value = state.apiKeys.OpenRouter || '';
  $('#key-replicate').onchange = (e) => {
    state.apiKeys.Replicate = e.target.value.trim();
    saveState();
    showToast('Clé Replicate sauvegardée');
  };
  $('#key-openrouter').onchange = (e) => {
    state.apiKeys.OpenRouter = e.target.value.trim();
    saveState();
    showToast('Clé OpenRouter sauvegardée');
    refreshCredits();
  };

  // Auto-save local
  const toggleAutosave = $('#toggle-autosave');
  if (toggleAutosave) {
    toggleAutosave.checked = state.autoSaveEnabled;
    toggleAutosave.onchange = (e) => {
      state.autoSaveEnabled = e.target.checked;
      if (e.target.checked && !autoSaveDirHandle) pickAutoSaveFolder();
      saveState();
    };
  }
  const autosaveFolderBtn = $('#autosave-folder-btn');
  if (autosaveFolderBtn) autosaveFolderBtn.onclick = () => pickAutoSaveFolder();

  // Telegram
  const telegramId = $('#telegram-chat-id');
  if (telegramId) {
    telegramId.value = state.telegramChatId || '';
    telegramId.onchange = (e) => {
      state.telegramChatId = e.target.value.trim();
      saveState();
      showToast('Chat ID Telegram sauvegardé');
    };
  }
  const toggleTelegram = $('#toggle-telegram');
  if (toggleTelegram) {
    toggleTelegram.checked = state.telegramAutoSend;
    toggleTelegram.onchange = (e) => {
      state.telegramAutoSend = e.target.checked;
      saveState();
      showToast(e.target.checked ? 'Envoi Telegram activé' : 'Envoi Telegram désactivé');
    };
  }

  // Theme toggle
  $('#theme-btn').onclick = toggleTheme;

  // Credits
  refreshCredits();

  // Pinch-to-zoom
  initPinchToZoom();

  // Google Drive
  initGoogleDrive();

  // Analyze tab
  initAnalyzeTab();

  // muapi key
  const keyMuapi = $('#key-muapi');
  if (keyMuapi) {
    keyMuapi.value = state.apiKeys.muapi || '';
    keyMuapi.onchange = (e) => {
      state.apiKeys.muapi = e.target.value.trim();
      saveState();
      showToast('Cle muapi sauvegardee');
    };
  }

  // OpenAI key
  const keyOpenAI = $('#key-openai');
  if (keyOpenAI) {
    keyOpenAI.value = state.apiKeys.OpenAI || '';
    keyOpenAI.onchange = (e) => {
      state.apiKeys.OpenAI = e.target.value.trim();
      saveState();
      showToast('Clé OpenAI sauvegardée ✅');
    };
  }

  // Video tab
  initVideoTab();

  // Prompt Library
  initLibrary();
  initBananaPod();
  initPortraitTab();

  // Pose editor (handled by pose3d.js module)
  // Expose switchTab for pose3d.js
  window.switchTab = switchTab;

  // Register SW
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // PWA install prompt
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    $('#install-btn').classList.remove('hidden');
    $('#install-btn').onclick = () => {
      deferredPrompt.prompt();
      deferredPrompt = null;
      $('#install-btn').classList.add('hidden');
    };
  });
}

// ========================
// VIDEO TAB (Seedance 2.0 via muapi)
// ========================

const VIDEO_INSPIRE = [
  'un chat qui marche lentement dans un jardin japonais',
  'une vague qui s\'ecrase sur des rochers au coucher du soleil',
  'un astronaute flottant dans l\'espace avec la Terre en arriere-plan',
  'un dragon qui survole une montagne enneigee',
  'une danseuse qui tournoie sous la pluie',
  'un feu de camp qui crepite dans une foret la nuit',
  'un timelapse d\'une fleur qui eclot',
  'un train qui traverse un pont au-dessus des nuages',
  'une ville cyberpunk avec des neons et de la pluie',
  'un cerf majestueux dans une foret brumeuse au lever du soleil',
];

const videoState = {
  provider: 'muapi',  // 'muapi' or 'replicate'
  model: 'i2v',  // 'i2v' or 't2v' (muapi only)
  ratio: '16:9',
  duration: 6,
  resolution: '720p',  // replicate only
  generateAudio: true,  // replicate only
  sourceImages: [],  // array of data URLs, max 9
  generating: false,
  currentVideoUrl: null,
  currentVideoBlob: null,
};

function updateVideoProviderUI() {
  const isReplicate = videoState.provider === 'replicate';
  const isOpenRouter = videoState.provider === 'openrouter';
  // muapi-only: model card (i2v/t2v selector)
  const modelCard = $('#video-model-card');
  if (modelCard) modelCard.style.display = (isReplicate || isOpenRouter) ? 'none' : '';
  // replicate-only: resolution, audio
  const resCard = $('#video-resolution-card');
  if (resCard) resCard.style.display = isReplicate ? '' : 'none';
  const audioCard = $('#video-audio-card');
  if (audioCard) audioCard.style.display = isReplicate ? '' : 'none';
  // Source images: show for replicate & openrouter (both support i2v), muapi only for i2v mode
  const sourceGroup = $('#video-source-group');
  if (sourceGroup) {
    if (isReplicate || isOpenRouter) {
      sourceGroup.style.display = '';
    } else {
      sourceGroup.style.display = videoState.model === 'i2v' ? '' : 'none';
    }
  }
  // Update ratio chips for replicate (add 'adaptive')
  const ratioChips = $('#video-ratio-chips');
  if (ratioChips) {
    const hasAdaptive = ratioChips.querySelector('[data-ratio="adaptive"]');
    if ((isReplicate || isOpenRouter) && !hasAdaptive) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip video-ratio';
      btn.dataset.ratio = 'adaptive';
      btn.textContent = 'Auto';
      btn.onclick = () => {
        $$('.video-ratio').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        videoState.ratio = 'adaptive';
      };
      ratioChips.appendChild(btn);
    } else if (!isReplicate && !isOpenRouter && hasAdaptive) {
      hasAdaptive.remove();
      if (videoState.ratio === 'adaptive') {
        videoState.ratio = '16:9';
        $$('.video-ratio').forEach(c => c.classList.toggle('active', c.dataset.ratio === '16:9'));
      }
    }
  }
}

function initVideoTab() {
  // Provider segmented control
  $$('.video-provider-seg').forEach(btn => {
    btn.onclick = () => {
      $$('.video-provider-seg').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      videoState.provider = btn.dataset.vprovider;
      updateVideoProviderUI();
    };
  });

  // Model segmented control (muapi)
  $$('.video-model-seg').forEach(btn => {
    btn.onclick = () => {
      $$('.video-model-seg').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      videoState.model = btn.dataset.vmodel;
      const sourceGroup = $('#video-source-group');
      if (sourceGroup) {
        sourceGroup.style.display = videoState.model === 'i2v' ? '' : 'none';
      }
    };
  });

  // Resolution chips (replicate)
  $$('.video-resolution').forEach(chip => {
    chip.onclick = () => {
      $$('.video-resolution').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      videoState.resolution = chip.dataset.res;
    };
  });

  // Audio toggle (replicate)
  const audioToggle = $('#video-toggle-audio');
  if (audioToggle) {
    audioToggle.onchange = () => { videoState.generateAudio = audioToggle.checked; };
  }

  // Ratio chips
  $$('.video-ratio').forEach(chip => {
    chip.onclick = () => {
      $$('.video-ratio').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      videoState.ratio = chip.dataset.ratio;
    };
  });

  // Duration chips
  $$('.video-duration').forEach(chip => {
    chip.onclick = () => {
      $$('.video-duration').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      videoState.duration = parseInt(chip.dataset.dur);
    };
  });

  // Source images upload (multi, max 9)
  const videoSourceInput = $('#video-source-input');
  const videoDropZone = $('#video-drop-zone');

  if (videoSourceInput) {
    videoSourceInput.onchange = (e) => {
      for (const file of e.target.files) {
        if (videoState.sourceImages.length >= 9) break;
        if (file.type.startsWith('image/')) loadVideoSourceImage(file);
      }
      videoSourceInput.value = '';
    };
  }

  if (videoDropZone) {
    videoDropZone.addEventListener('dragover', (e) => { e.preventDefault(); videoDropZone.classList.add('dragover'); });
    videoDropZone.addEventListener('dragleave', () => videoDropZone.classList.remove('dragover'));
    videoDropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      videoDropZone.classList.remove('dragover');
      for (const file of e.dataTransfer.files) {
        if (videoState.sourceImages.length >= 9) break;
        if (file.type.startsWith('image/')) loadVideoSourceImage(file);
      }
    });
  }

  const videoRemoveBtn = $('#video-source-remove-btn');
  if (videoRemoveBtn) {
    videoRemoveBtn.onclick = () => {
      videoState.sourceImages = [];
      renderVideoSourcePreviews();
    };
  }

  // Inspire button
  const videoInspireBtn = $('#video-inspire-btn');
  if (videoInspireBtn) {
    videoInspireBtn.onclick = () => {
      const prompt = pick(VIDEO_INSPIRE);
      $('#video-prompt-input').value = prompt;
    };
  }

  // Enhance prompt button
  const videoEnhanceBtn = $('#video-enhance-btn');
  if (videoEnhanceBtn) {
    videoEnhanceBtn.onclick = enhanceVideoPrompt;
  }

  // Generate button
  const videoGenBtn = $('#video-generate-btn');
  if (videoGenBtn) {
    videoGenBtn.onclick = generateVideo;
  }

  // Download button
  const videoDlBtn = $('#video-btn-download');
  if (videoDlBtn) {
    videoDlBtn.onclick = () => {
      if (videoState.currentVideoBlob) {
        const a = document.createElement('a');
        a.href = videoState.currentVideoUrl;
        a.download = `seedance_${Date.now()}.mp4`;
        a.click();
      }
    };
  }

  // Share button
  const videoShareBtn = $('#video-btn-share');
  if (videoShareBtn) {
    videoShareBtn.onclick = async () => {
      if (videoState.currentVideoBlob && navigator.share) {
        try {
          const file = new File([videoState.currentVideoBlob], 'seedance.mp4', { type: 'video/mp4' });
          await navigator.share({ files: [file], title: 'Seedance Video' });
        } catch (e) { /* cancelled */ }
      }
    };
  }

  // New tab button
  const videoNewTabBtn = $('#video-btn-newtab');
  if (videoNewTabBtn) {
    videoNewTabBtn.onclick = () => {
      if (videoState.currentVideoUrl) window.open(videoState.currentVideoUrl, '_blank');
    };
  }

  // Init provider UI
  updateVideoProviderUI();
}

function loadVideoSourceImage(file) {
  if (videoState.sourceImages.length >= 9) {
    showToast('Maximum 9 images');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    videoState.sourceImages.push(e.target.result);
    renderVideoSourcePreviews();
  };
  reader.readAsDataURL(file);
}

function renderVideoSourcePreviews() {
  const container = $('#video-source-previews');
  const countEl = $('#video-source-count');
  const removeBtn = $('#video-source-remove-btn');
  const dropZone = $('#video-drop-zone');

  if (countEl) countEl.textContent = videoState.sourceImages.length > 0 ? `(${videoState.sourceImages.length}/9)` : '';

  container.innerHTML = videoState.sourceImages.map((src, i) => `
    <div class="source-thumb">
      <img src="${src}" alt="image ${i + 1}" />
      <span style="position:absolute;bottom:2px;left:4px;font-size:10px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.8);font-weight:700">@image${i + 1}</span>
      <button class="remove-thumb" data-idx="${i}">✕</button>
    </div>
  `).join('');

  // Remove individual image
  container.querySelectorAll('.remove-thumb').forEach(btn => {
    btn.onclick = () => {
      videoState.sourceImages.splice(parseInt(btn.dataset.idx), 1);
      renderVideoSourcePreviews();
    };
  });

  if (videoState.sourceImages.length > 0) {
    removeBtn.classList.remove('hidden');
  } else {
    removeBtn.classList.add('hidden');
  }

  // Hide drop zone if max reached
  if (videoState.sourceImages.length >= 9) {
    dropZone.style.display = 'none';
  } else {
    dropZone.style.display = '';
  }
}

function videoProgress(percent, text) {
  const wrap = $('#video-progress-wrap');
  const bar = $('#video-progress-bar');
  const txt = $('#video-progress-text');
  if (percent > 0) {
    wrap.classList.add('active');
    txt.classList.add('active');
    bar.style.width = percent + '%';
  } else {
    wrap.classList.remove('active');
    txt.classList.remove('active');
    bar.style.width = '0%';
  }
  txt.textContent = text || '';
}

function videoStatus(msg, type = '') {
  const bar = $('#video-status-bar');
  bar.textContent = msg;
  bar.className = 'status-bar' + (type ? ' ' + type : '');
}

async function uploadImageForVideo(dataUrl) {
  // Upload to our own server to get a public URL (muapi needs publicly accessible URLs)
  const resp = await fetch('/api/banana-upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: dataUrl }),
  });

  if (!resp.ok) throw new Error(`Upload failed: ${resp.status}`);
  const data = await resp.json();
  if (!data.url) throw new Error('Upload: pas d\'URL retournee');
  return data.url;
}

// Director's Formula system prompt — based on Emily2040/seedance-2.0 v5.0
const SEEDANCE_ENHANCE_PROMPT = `You are a professional AI video prompt engineer using the Director's Formula for Seedance 2.0.

TASK: Transform the user's simple description into a production-ready prompt. Output ONLY the enhanced prompt, nothing else.

## Director's Formula
[Subject] + [Action] + [Scene] + [Camera] + [Style] + [Constraints]

## Hard Rules
- TARGET: 30-100 words. Never exceed 100 words.
- Write in English.
- ONE camera move per shot (The One-Move Rule). Never stack moves.
- If @image references exist, keep them and ONLY describe motion/camera — do NOT re-describe what's in the image.

## Genre Router — adapt emphasis:
- Product/E-commerce: lead with Subject, 30-50 words
- Lifestyle/Social: lead with Action, 40-60 words
- Drama/Narrative: lead with Scene, 60-100 words
- Music Video: lead with Style, 50-80 words
- Landscape/Travel: lead with Scene, 30-60 words

## Camera Contract (pick ONE move):
locked-off | dolly push-in | dolly pull-out | slow pan left/right | tilt up/down | orbit | handheld | crane up/down | tracking

## Style Anchors (pick ONE primary):
anamorphic | vintage softness | spherical | subtle film grain | digital clean
Palette: muted | desaturated | warm highlights cold shadows | neon-saturated

## Lighting — always name a source:
Bad: "dramatic lighting" / Good: "single overhead tungsten, deep shadows camera-right"
Types: golden hour | overcast soft | neon reflections | rim light from behind | candlelight flicker

## Anti-Slop — NEVER use these hollow words:
beautiful, stunning, epic, amazing, breathtaking, masterful, gorgeous, captivating, mesmerizing, dynamic, energetic, cinematic camera movement, cool transition
The test: "Can a camera, light meter, or stopwatch measure this?" If no, delete it.

## Physics & Motion — use concrete language:
Bad: "moves energetically" / Good: "lunges forward, gravel sprays from under boots"
Use degree adverbs: slowly, violently, gently, frantically — the model cannot infer intensity.

## Compression Engine:
- Verbs > Adjectives: "catching the last light" not "beautiful stunning shot"
- Show don't tell: "shoulders slump" not "he is sad"
- Trust the model: "gourmet hamburger ad, macro shot" not a long description of a hamburger`;

async function enhanceVideoPrompt() {
  const input = $('#video-prompt-input');
  const prompt = input.value.trim();
  if (!prompt) { showToast('Entre un prompt a enrichir'); return; }

  const key = state.apiKeys.OpenRouter;
  if (!key) { showToast('Configure ta cle OpenRouter dans Reglages'); return; }

  const btn = $('#video-enhance-btn');
  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = '⏳...';

  // Detect I2V mode to add context
  const isI2V = videoState.model === 'i2v' && videoState.sourceImages.length > 0;
  const modeHint = isI2V
    ? '\n\n[CONTEXT: I2V mode — reference images are attached. Only describe MOTION and CAMERA. Do NOT describe static visual elements visible in the images.]'
    : '\n\n[CONTEXT: T2V mode — no reference images. Describe all visual elements from scratch.]';

  try {
    const resp = await fetch('/api/openrouter/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: SEEDANCE_ENHANCE_PROMPT },
          { role: 'user', content: prompt + modeHint },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Erreur ${resp.status}`);
    }

    const data = await resp.json();
    const enhanced = data.choices?.[0]?.message?.content?.trim();
    if (enhanced) {
      input.value = enhanced;
      showToast('Prompt enrichi !');
    } else {
      throw new Error('Pas de reponse');
    }
  } catch (e) {
    showToast(`Erreur: ${e.message}`);
  } finally {
    btn.disabled = false;
    btn.textContent = origText;
  }
}

async function uploadImageToReplicate(dataUrl) {
  // Convert data URL to blob and upload to Replicate file API
  const resp = await fetch(dataUrl);
  const blob = await resp.blob();
  const formData = new FormData();
  formData.append('content', blob, 'image.jpg');

  const apiKey = state.apiKeys.Replicate;
  const uploadResp = await fetch('/api/replicate/files', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}` },
    body: formData,
  });

  if (!uploadResp.ok) throw new Error(`Upload Replicate failed: ${uploadResp.status}`);
  const data = await uploadResp.json();
  return data.urls?.get || data.url;
}

async function generateVideoReplicate(finalPrompt) {
  const apiKey = state.apiKeys.Replicate;
  if (!apiKey) throw new Error('Configure ta cle Replicate dans Reglages');

  const input = {
    prompt: finalPrompt,
    duration: videoState.duration,
    resolution: videoState.resolution,
    aspect_ratio: videoState.ratio,
    generate_audio: videoState.generateAudio,
  };

  // Upload source image if provided (I2V)
  if (videoState.sourceImages.length > 0) {
    videoStatus('📤 Upload image vers Replicate...');
    videoProgress(10, 'Upload image...');
    input.image = await uploadImageToReplicate(videoState.sourceImages[0]);
  }

  // Submit prediction
  videoStatus('🎬 Soumission a Seedance 2.0 Fast (Replicate)...');
  videoProgress(20, 'Envoi a Replicate...');

  const resp = await fetch('/api/replicate/models/bytedance/seedance-2.0-fast/predictions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input }),
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.detail || err.title || `Erreur Replicate ${resp.status}`);
  }

  const data = await resp.json();
  console.log('Replicate video response:', data);

  if (data.status === 'failed') {
    throw new Error(data.error || 'Replicate video prediction failed');
  }

  // If already succeeded (unlikely for video)
  if (data.status === 'succeeded') {
    const output = data.output;
    if (typeof output === 'string') return output;
    if (Array.isArray(output) && output.length > 0) return output[0];
    throw new Error('Pas de video dans la reponse Replicate');
  }

  // Poll for result
  const pollUrl = `/api/replicate/predictions/${data.id}`;
  videoStatus(`🔄 Generation en cours (Replicate)...`);
  videoProgress(30, 'Generation en cours...');

  const maxAttempts = 200; // ~10 min
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(r => setTimeout(r, 3000));

    const pct = 30 + Math.min(60, (i / maxAttempts) * 60);
    const elapsed = i * 3;
    const min = Math.floor(elapsed / 60);
    const sec = elapsed % 60;
    const timeStr = min > 0 ? `${min}m${sec.toString().padStart(2, '0')}s` : `${sec}s`;
    videoProgress(pct, `Generation en cours... (${timeStr})`);

    try {
      const pollResp = await fetch(pollUrl, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });

      if (!pollResp.ok) continue;
      const pollData = await pollResp.json();

      if (pollData.status === 'succeeded') {
        const output = pollData.output;
        if (typeof output === 'string') return output;
        if (Array.isArray(output) && output.length > 0) return output[0];
        if (output && typeof output === 'object') return output.url || output.video || Object.values(output)[0];
        throw new Error('Pas de video dans la reponse Replicate');
      }

      if (pollData.status === 'failed') {
        throw new Error(pollData.error || 'Generation video echouee');
      }

      videoStatus(`🔄 ${pollData.status || 'processing'}... (${timeStr})`);
    } catch (e) {
      if (e.message.includes('echouee') || e.message.includes('video') || e.message.includes('failed')) throw e;
    }
  }

  throw new Error('Timeout: generation trop longue (10 min max)');
}

async function generateVideoOpenRouter(finalPrompt) {
  const apiKey = state.apiKeys.OpenRouter;
  if (!apiKey) throw new Error('Configure ta cle OpenRouter dans Reglages');

  videoStatus('🎬 Soumission a Seedance 2.0 (OpenRouter)...');
  videoProgress(20, 'Envoi a OpenRouter...');

  const messages = [];
  if (videoState.sourceImages.length > 0) {
    const content = [];
    content.push({ type: 'image_url', image_url: { url: videoState.sourceImages[0] } });
    content.push({ type: 'text', text: finalPrompt });
    messages.push({ role: 'user', content });
  } else {
    messages.push({ role: 'user', content: finalPrompt });
  }

  const resp = await fetch('/api/openrouter/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'bytedance/seedance-2.0',
      messages,
    }),
    signal: AbortSignal.timeout(600000),
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Erreur OpenRouter ${resp.status}`);
  }

  videoStatus('🔄 Generation en cours (OpenRouter)...');
  videoProgress(50, 'Generation en cours...');

  const data = await resp.json();
  console.log('OpenRouter video response:', data);

  // Chercher l'URL vidéo dans la réponse
  for (const choice of (data.choices || [])) {
    const msg = choice.message || {};
    const content = msg.content;

    if (Array.isArray(content)) {
      for (const part of content) {
        if (typeof part === 'object') {
          if (part.type === 'video_url') {
            return part.video_url?.url || part.url;
          }
          if (part.type === 'image_url') {
            return part.image_url?.url || part.url;
          }
          if (part.type === 'text' && part.text?.startsWith('http')) {
            return part.text.trim();
          }
        }
      }
    } else if (typeof content === 'string') {
      if (content.startsWith('http') || content.startsWith('data:video/')) {
        return content.trim();
      }
    }
  }

  throw new Error('Aucune video dans la reponse OpenRouter');
}

async function generateVideo() {
  if (videoState.generating) return;

  const prompt = $('#video-prompt-input').value.trim();
  if (!prompt) { showToast('Entre un prompt pour la video'); return; }

  const isReplicate = videoState.provider === 'replicate';
  const isOpenRouter = videoState.provider === 'openrouter';

  if (isOpenRouter) {
    const orKey = state.apiKeys.OpenRouter;
    if (!orKey) { showToast('Configure ta cle OpenRouter dans Reglages'); return; }
  } else if (!isReplicate) {
    const muapiKey = state.apiKeys.muapi;
    if (!muapiKey) { showToast('Configure ta cle muapi dans Reglages'); return; }
  } else {
    const repKey = state.apiKeys.Replicate;
    if (!repKey) { showToast('Configure ta cle Replicate dans Reglages'); return; }
  }

  // muapi i2v needs at least one source image
  if (!isReplicate && !isOpenRouter && videoState.model === 'i2v' && videoState.sourceImages.length === 0) {
    showToast('Ajoute au moins une image source pour Image→Video');
    return;
  }

  videoState.generating = true;
  const btn = $('#video-generate-btn');
  btn.disabled = true;
  btn.textContent = '⏳ Generation...';

  // Hide previous video
  $('#video-preview').classList.add('hidden');
  $('#video-preview-placeholder').classList.remove('hidden');
  $('#video-preview-actions').classList.add('hidden');

  try {
    // Translate if needed
    let finalPrompt = prompt;
    const shouldTranslate = $('#video-toggle-translate')?.checked;
    if (shouldTranslate && detectFrench(prompt)) {
      videoStatus('🌐 Traduction FR → EN...');
      videoProgress(5, 'Traduction...');
      finalPrompt = await translateToEn(prompt);
    }

    let videoUrl;

    if (isOpenRouter) {
      // ===== OPENROUTER (Seedance 2.0) =====
      videoUrl = await generateVideoOpenRouter(finalPrompt);
    } else if (isReplicate) {
      // ===== REPLICATE (Seedance 2.0 Fast) =====
      videoUrl = await generateVideoReplicate(finalPrompt);
    } else {
      // ===== MUAPI (Seedance 2.0) =====
      const isI2V = videoState.model === 'i2v';
      const endpoint = isI2V ? 'seedance-2.0-i2v-480p' : 'seedance-2.0-t2v-480p';

      const payload = {
        prompt: finalPrompt,
        duration: videoState.duration,
        aspect_ratio: videoState.ratio,
      };

      if (isI2V) {
        const total = videoState.sourceImages.length;
        videoStatus(`📤 Upload des images (0/${total})...`);
        videoProgress(10, `Upload images...`);

        const imageUrls = [];
        for (let i = 0; i < total; i++) {
          videoStatus(`📤 Upload image ${i + 1}/${total}...`);
          videoProgress(10 + (i / total) * 10, `Upload ${i + 1}/${total}...`);
          const url = await uploadImageForVideo(videoState.sourceImages[i]);
          imageUrls.push(url);
        }

        payload.images_list = imageUrls;
        if (!finalPrompt.includes('@image')) {
          if (total === 1) {
            payload.prompt = `The subject in @image1 ${finalPrompt}`;
          } else {
            const refs = imageUrls.map((_, i) => `@image${i + 1}`).join(', ');
            payload.prompt = `Using ${refs}: ${finalPrompt}`;
          }
        } else {
          payload.prompt = finalPrompt;
        }
      }

      videoStatus(`🎬 Soumission a Seedance 2.0 (${isI2V ? 'i2v' : 't2v'})...`);
      videoProgress(20, 'Envoi a muapi...');

      const muapiKey = state.apiKeys.muapi;
      const resp = await fetch(`/api/muapi/${endpoint}`, {
        method: 'POST',
        headers: {
          'x-api-key': muapiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        let errMsg = `Erreur muapi ${resp.status}`;
        try {
          const err = JSON.parse(errText);
          errMsg = (typeof err.detail === 'string' ? err.detail : null) || err.message || errMsg;
        } catch (_) { if (errText) errMsg = errText.slice(0, 200); }
        throw new Error(errMsg);
      }

      const data = await resp.json();
      console.log('muapi response:', data);
      const requestId = data.request_id || data.id || data.prediction_id;

      if (!requestId) {
        const directUrl = data.video_url || data.output || data.url;
        if (directUrl) {
          await displayVideo(directUrl);
          return;
        }
        throw new Error('Pas de request_id dans la reponse');
      }

      videoStatus(`🔄 Generation en cours (ID: ${requestId.slice(0, 8)}...)...`);
      videoProgress(30, 'Generation en cours...');

      videoUrl = await pollVideoResult(requestId, muapiKey);
    }

    await displayVideo(videoUrl);

  } catch (e) {
    const msg = (e instanceof Error) ? e.message : String(e);
    console.error('Video generation error:', e);
    videoStatus(`❌ ${msg}`, 'error');
    videoProgress(0);
    showToast(`Erreur: ${msg}`, 4000);
  } finally {
    videoState.generating = false;
    btn.disabled = false;
    btn.textContent = '🎬 Generer la video';
  }
}

async function pollVideoResult(requestId, apiKey) {
  const maxAttempts = 200; // ~10 min with 3s interval
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(r => setTimeout(r, 3000));

    const pct = 30 + Math.min(60, (i / maxAttempts) * 60);
    const elapsed = i * 3;
    const min = Math.floor(elapsed / 60);
    const sec = elapsed % 60;
    const timeStr = min > 0 ? `${min}m${sec.toString().padStart(2,'0')}s` : `${sec}s`;
    videoProgress(pct, `Generation en cours... (${timeStr})`);

    try {
      const resp = await fetch(`/api/muapi/predictions/${requestId}/result`, {
        headers: { 'x-api-key': apiKey },
      });

      if (resp.status === 404) continue;

      const data = await resp.json();

      // muapi can return error in detail object on 400
      if (!resp.ok) {
        const detail = data.detail || data;
        const errStatus = (typeof detail === 'object' ? detail.status : '').toLowerCase();
        const errMsg = (typeof detail === 'object' ? detail.error : detail) || `Erreur ${resp.status}`;
        if (errStatus === 'failed') throw new Error(String(errMsg));
        continue;
      }

      const status = (data.status || '').toLowerCase();

      if (status === 'completed' || status === 'succeeded' || status === 'success') {
        // muapi returns video in outputs array
        const outputs = data.outputs || [];
        const url = outputs[0] || data.video_url || data.output || data.result?.video_url || data.url;
        if (url) return url;
        throw new Error('Video terminee mais pas d\'URL');
      }

      if (status === 'failed' || status === 'error') {
        throw new Error(data.error || data.message || 'Generation echouee');
      }

      // pending, processing, queued — keep polling
      videoStatus(`🔄 ${status || 'processing'}... (${timeStr})`);
    } catch (e) {
      if (e.message.includes('echouee') || e.message.includes('URL') || e.message.includes('failed') || e.message.includes('Erreur')) throw e;
    }
  }
  throw new Error('Timeout: generation trop longue (10 min max)');
}

async function displayVideo(videoUrl) {
  videoStatus('📥 Telechargement de la video...');
  videoProgress(90, 'Telechargement...');
  console.log('Video URL:', videoUrl);

  const resp = await fetch(videoUrl).catch(() => null);
  if (!resp || !resp.ok) {
    // CORS issue? Try loading directly in video element
    console.warn('Direct fetch failed, loading via src');
    videoState.currentVideoUrl = videoUrl;
    videoState.currentVideoBlob = null;
    const videoEl = $('#video-preview');
    videoEl.src = videoUrl;
    videoEl.classList.remove('hidden');
    $('#video-preview-placeholder').classList.add('hidden');
    $('#video-preview-actions').classList.remove('hidden');
    videoProgress(100, 'Termine !');
    videoStatus('✅ Video generee avec succes !', 'success');
    setTimeout(() => videoProgress(0), 2000);
    refreshMuapiBalance().then(() => updateCreditsDisplay());
    return;
  }

  const blob = await resp.blob();
  const blobUrl = URL.createObjectURL(blob);

  videoState.currentVideoUrl = blobUrl;
  videoState.currentVideoBlob = blob;

  const videoEl = $('#video-preview');
  videoEl.src = blobUrl;
  videoEl.classList.remove('hidden');
  $('#video-preview-placeholder').classList.add('hidden');
  $('#video-preview-actions').classList.remove('hidden');

  videoProgress(100, 'Termine !');
  videoStatus('✅ Video generee avec succes !', 'success');

  setTimeout(() => videoProgress(0), 2000);

  // Refresh muapi balance
  refreshMuapiBalance().then(() => updateCreditsDisplay());
}


// ════════════════════════════════════════════════════════════════════
// PROMPT LIBRARY
// ════════════════════════════════════════════════════════════════════

const CAT_META = {
  all:          { name: 'Tous',         icon: '✨', color: '#d4a017' },
  portrait:     { name: 'Portrait',     icon: '🧑', color: '#e74c3c' },
  poster:       { name: 'Poster',       icon: '🎨', color: '#9b59b6' },
  character:    { name: 'Personnage',   icon: '🦸', color: '#2980b9' },
  ui:           { name: 'UI/Mockup',    icon: '📱', color: '#27ae60' },
  cinematic:    { name: 'Cinéma',       icon: '🎬', color: '#d35400' },
  fantasy:      { name: 'Fantasy',      icon: '🔮', color: '#8e44ad' },
  architecture: { name: 'Architecture', icon: '🏛️', color: '#7f8c8d' },
  product:      { name: 'Produit',      icon: '🛍️', color: '#16a085' },
};

const PROMPT_LIBRARY = [
  // ── PORTRAIT ────────────────────────────────────────────────────
  { id:1, cat:'portrait', title:'Neon Convenience Portrait',
    tags:['neon','film','35mm','night'],
    prompt:'Analog 35mm film photography, harsh convenience store fluorescent lighting mixed with neon signs through rain-wet windows, candid medium portrait of a young woman in oversized jacket, film grain, ISO 1600, shallow depth of field, authentic street moment',
    neg:'digital look, over-processed, plastic skin, watermark' },
  { id:2, cat:'portrait', title:'Japanese Soft Window Light',
    tags:['japanese','film','soft','aesthetic'],
    prompt:'Analog film photography, soft airy Japanese aesthetic, gentle diffused natural window light, slightly warm tones, muted pastel colors, young woman in casual outfit, intimate indoor portrait, Fujifilm Pro 400H film stock, soft bokeh background',
    neg:'harsh light, neon, over-saturated' },
  { id:3, cat:'portrait', title:'Korean Idol Studio Shoot',
    tags:['korean','studio','fashion','idol'],
    prompt:'Professional Korean idol concept photoshoot, clean studio setup with soft box lighting, young woman in elegant outfit, flawless skin, slight dreamy atmosphere, magazine editorial quality, pastel gradient background, high-end fashion photography',
    neg:'harsh shadows, casual, grainy' },
  { id:4, cat:'portrait', title:'Street Candid 35mm',
    tags:['street','candid','35mm','urban'],
    prompt:'Candid street photography shot on 35mm film, Tokyo urban street background at dusk, natural unposed moment, person in casual streetwear, shallow depth of field, slight motion blur in background, authentic documentary feel, Kodak Portra 400',
    neg:'posed, studio, artificial light' },
  { id:5, cat:'portrait', title:'Golden Hour Rooftop',
    tags:['golden hour','rooftop','sunset','warm'],
    prompt:'Rooftop portrait at magic hour, warm golden sunset light, city skyline out of focus in background, young woman with wind in hair, cinematic warm color grading, medium shot, backlit silhouette with rim light, editorial fashion mood',
    neg:'cold tones, overcast, indoor' },
  { id:6, cat:'portrait', title:'Film Noir Portrait',
    tags:['noir','cinematic','dramatic','moody'],
    prompt:'Film noir cinematic portrait, dramatic chiaroscuro lighting with single hard light source, deep shadows, high contrast black and white with slight blue toning, detective aesthetic, smoke in background, 1940s style fashion, moody atmospheric lighting',
    neg:'bright, cheerful, flat lighting' },
  { id:7, cat:'portrait', title:'High Fashion Editorial',
    tags:['fashion','editorial','magazine','luxury'],
    prompt:'High-end fashion editorial photography, minimalist white studio, dramatic structured clothing, model in avant-garde outfit, professional lighting setup, Vogue magazine aesthetic, sharp focus, luxurious textures, contemporary art direction',
    neg:'casual, outdoor, snapshot' },
  { id:8, cat:'portrait', title:'Japanese Onsen Steam Portrait',
    tags:['japanese','onsen','steam','atmospheric'],
    prompt:'Japanese onsen hot spring photography, steam rising in soft morning light, person in traditional yukata robe, misty atmospheric mood, warm wooden architecture, soft diffused light through steam, serene zen aesthetic, medium shot portrait',
    neg:'harsh light, modern setting, cold tones' },
  { id:9, cat:'portrait', title:'Y2K CCD Flash Party',
    tags:['CCD','flash','party','y2k','candid'],
    prompt:'Y2K era CCD camera party photo aesthetic, direct on-camera flash, slight overexposure, person in 2000s fashion at nightclub, neon wristband, candid moment, red-eye effect, slight motion blur, authentic early 2000s digital camera look, saturated colors',
    neg:'professional, DSLR, studio' },
  { id:10, cat:'portrait', title:'Winter Snow Outdoor Portrait',
    tags:['winter','outdoor','snow','portrait'],
    prompt:'Outdoor winter portrait, falling snow captured in motion, person in cozy wool coat and scarf, breath visible in cold air, soft overcast winter light, snowy city street background softly blurred, clean fresh aesthetic, desaturated cool tones with warm skin contrast',
    neg:'summer, tropical, harsh light' },
  { id:11, cat:'portrait', title:'Desert Nomad Documentary',
    tags:['desert','nomad','cultural','documentary'],
    prompt:'Documentary portrait of desert nomad, weathered face with character lines telling life stories, traditional woven fabric and jewelry details, harsh desert sun diffused through thin clouds, color palette of amber and terracotta, medium close-up, National Geographic editorial quality',
    neg:'studio, urban, modern' },

  // ── POSTER ──────────────────────────────────────────────────────
  { id:12, cat:'poster', title:'Dark Epic Concept Poster',
    tags:['dark','epic','fantasy','concept art'],
    prompt:'Top-tier dark epic concept art poster, dramatic fantasy atmosphere, towering ancient architecture against stormy sky, god rays breaking through clouds, silhouette of lone warrior at bottom, cinematic wide format, painting style blending photo-realism and digital art',
    neg:'cheerful, bright colors, cartoon' },
  { id:13, cat:'poster', title:'Vintage Travel City Poster',
    tags:['vintage','travel','retro','1950s'],
    prompt:'Retro vintage travel poster art style, 1950s graphic design aesthetic, Paris Eiffel Tower illustration, limited color palette with bold shapes, art deco typography, clean geometric composition, screen print texture, collectible poster quality',
    neg:'photorealistic, modern design, busy' },
  { id:14, cat:'poster', title:'Cyberpunk Neon Movie Poster',
    tags:['neon','movie','cyberpunk','poster'],
    prompt:'Cyberpunk movie poster design, neon-drenched rainy cityscape at night, towering megastructure buildings, flying cars, dramatic composition with title text area at bottom, purple and cyan color scheme, cinematic atmosphere, professional movie poster layout',
    neg:'daytime, warm colors, rural' },
  { id:15, cat:'poster', title:'Science Encyclopedia Infographic',
    tags:['infographic','science','educational','design'],
    prompt:'High quality vertical science encyclopedia infographic poster, detailed anatomical or astronomical subject, clean professional layout with labeled diagrams, modern scientific illustration style, navy and white color scheme with gold accents, educational publication quality',
    neg:'dark, artistic, abstract' },
  { id:16, cat:'poster', title:'Epic Fantasy Book Cover',
    tags:['fantasy','book cover','epic','illustration'],
    prompt:'Epic fantasy novel book cover illustration, dragon soaring over ancient ruined city, magic glowing in the distance, dramatic sky with twin moons, detailed digital painting, cinematic light, heroic atmosphere, suitable for vertical book cover format',
    neg:'modern, photorealistic, urban' },
  { id:17, cat:'poster', title:'Art Deco Luxury Poster',
    tags:['art deco','typography','geometric','luxury'],
    prompt:'Art deco luxury poster design, gold and black geometric patterns, elegant serif typography layout, symmetrical architectural motifs, 1920s Gatsby aesthetic, metallic textures, ornate decorative borders, sophisticated and timeless design',
    neg:'modern, casual, colorful' },
  { id:18, cat:'poster', title:'Retro 80s Sci-Fi Poster',
    tags:['80s','retro','sci-fi','synthwave'],
    prompt:'Retro 1980s science fiction movie poster, synthwave aesthetic, grid landscape with purple and orange sunset, planet in background, chrome typography effect, VHS aesthetic with slight scan lines, neon grid floor, nostalgia retro-futurism style',
    neg:'modern design, photorealistic, minimalist' },
  { id:19, cat:'poster', title:'Botanical Illustration Poster',
    tags:['botanical','illustration','nature','vintage'],
    prompt:'Victorian botanical illustration poster, highly detailed scientific plant illustration, exotic tropical flowers and leaves, white background with delicate linework and watercolor fills, gold decorative border, Latin classification text, 19th century natural history style, Royal Botanical Gardens quality',
    neg:'photo, modern, dark' },
  { id:20, cat:'poster', title:'Concert Event Poster',
    tags:['concert','music','event','neon'],
    prompt:'Electrifying concert event poster design, performer silhouette on massive stage with laser beams cutting through fog, crowd as glowing sea of phone lights below, dramatic backlit composition, electric neon color palette, EDM festival aesthetic, bold typography space',
    neg:'quiet, subtle, classical' },
  { id:21, cat:'poster', title:'Music Album Cover',
    tags:['music','album','artistic','cover'],
    prompt:'Artistic music album cover design, abstract landscape merging with portrait, double exposure photographic effect, moody atmospheric color palette of deep blues and burnt orange, minimalist text placement, vinyl record aesthetic, contemporary music art direction',
    neg:'commercial, corporate, busy' },

  // ── CHARACTER ───────────────────────────────────────────────────
  { id:22, cat:'character', title:'Anime Character Reference Sheet',
    tags:['anime','character','reference','design sheet'],
    prompt:'Professional anime character design reference sheet, full body character on clean white background, front view and side view, detailed costume design, consistent art style, color palette swatches included, clean line art with cel shading, studio-quality character design document',
    neg:'background, scene, realistic' },
  { id:23, cat:'character', title:'Game Character Intro Card',
    tags:['game','character','card','RPG','gacha'],
    prompt:'Video game character introduction card design, full body character render with dramatic lighting, level and stats display, class badge, dark gradient background with glowing effects, gacha game aesthetic, high detail character art, premium card border design',
    neg:'hand drawn, simple, flat' },
  { id:24, cat:'character', title:'Fantasy Warrior Full Body',
    tags:['fantasy','warrior','armor','concept art'],
    prompt:'Epic fantasy warrior character concept art, heavily detailed plate armor with glowing runes, dual-wielding magical swords, heroic pose, dramatic back-lighting with particle effects, dark fantasy atmosphere, concept art style, detailed texture rendering',
    neg:'simple, flat colors, cartoon' },
  { id:25, cat:'character', title:'Cyberpunk Mercenary',
    tags:['cyberpunk','character','sci-fi','mercenary'],
    prompt:'Cyberpunk mercenary character concept art, heavy tactical gear with glowing cyber implants, neon-lit rainy alley background, rain reflections, detailed mechanical arm prosthetic, aggressive attitude pose, pink and blue neon color palette, gritty urban future aesthetic',
    neg:'fantasy, medieval, bright colors' },
  { id:26, cat:'character', title:'Magical Girl Character',
    tags:['anime','magical girl','cute','fantasy'],
    prompt:'Magical girl character full body illustration, elaborate flowing costume with star and moon motifs, pink and white color scheme, sparkle particle effects, dynamic transformation pose, pastel magical girl anime style, detailed outfit with ribbon accessories, joyful expression',
    neg:'dark, realistic, gritty' },
  { id:27, cat:'character', title:'Dark Villain Dramatic Poster',
    tags:['villain','dark','dramatic','character'],
    prompt:'Menacing villain character dramatic poster composition, imposing figure in ornate dark robes, crackling dark energy surrounding hands, blood moon behind, shadow creatures at feet, cinematic dramatic lighting, single cool light cutting through darkness, powerful threatening presence',
    neg:'cute, pastel, friendly' },
  { id:28, cat:'character', title:'Sci-Fi Soldier Design Sheet',
    tags:['sci-fi','soldier','armor','design sheet'],
    prompt:'Military sci-fi soldier character design sheet, advanced exosuit armor system breakdown, equipment detail callouts, multiple angle views, color variations, hard surface industrial design aesthetic, technical blueprint annotations, clean professional concept art',
    neg:'fantasy, medieval, hand drawn' },
  { id:29, cat:'character', title:'Chibi Kawaii Character',
    tags:['chibi','kawaii','cute','anime'],
    prompt:'Super cute chibi character illustration, exaggerated cute proportions with large head and eyes, soft pastel colors, minimalist outfit, simple clean line art, kawaii aesthetic, single character on white background, cheerful happy expression, Japanese cute art style',
    neg:'realistic, dark, serious' },
  { id:30, cat:'character', title:'Mecha Robot Gundam',
    tags:['mecha','robot','sci-fi','gundam'],
    prompt:'Mecha robot character design poster, massive humanoid battle mech in detailed mechanical design, Gundam inspired proportions, chrome and crimson color scheme, battle-damaged surface details, dramatic sunset sky background, scale shown by tiny buildings below, Sunrise anime studio quality',
    neg:'organic, fantasy, soft' },
  { id:31, cat:'character', title:'Anime Movie Poster Ghibli',
    tags:['anime','movie','poster','studio ghibli'],
    prompt:'Official anime movie poster art in Studio Ghibli style, young protagonist standing on hilltop looking over vast fantastical landscape, dramatic sky with swirling clouds, warm orange and purple sunset palette, hand-painted watercolor texture, peaceful adventure mood, Japanese animation quality',
    neg:'dark, violent, sketch' },

  // ── UI / MOCKUP ──────────────────────────────────────────────────
  { id:32, cat:'ui', title:'iOS Dark Mode App Mockup',
    tags:['ios','app','mockup','dark mode'],
    prompt:'Realistic iPhone 16 Pro mockup in dark mode, sleek mobile app UI design, dark navy background with purple accent colors, clean card layouts, smooth typography, social media style interface, professional app store quality screenshot, 9:16 vertical format',
    neg:'light mode, android, sketch' },
  { id:33, cat:'ui', title:'TikTok Livestream Screenshot',
    tags:['tiktok','livestream','social','screenshot'],
    prompt:'Realistic TikTok livestream screen screenshot, influencer doing makeup tutorial, live viewer count 50K, gift effects flying across screen, chat comments scrolling, hearts and roses animations, authentic mobile UI overlays, 9:16 vertical format, modern social media aesthetic',
    neg:'youtube, twitch, landscape' },
  { id:34, cat:'ui', title:'Cyberpunk Game HUD',
    tags:['game','HUD','cyberpunk','interface'],
    prompt:'First-person game HUD interface in cyberpunk style, neon green holographic overlays, health and ammo indicators with glitch effects, minimap in corner, target reticle, scan lines, translucent dark panels, Night City inspired UI design, dramatic gameplay screenshot',
    neg:'fantasy, medieval, bright colors' },
  { id:35, cat:'ui', title:'Holographic Futuristic UI',
    tags:['holographic','futuristic','sci-fi','interface'],
    prompt:'Futuristic holographic user interface floating in mid-air, transparent blue panels with data visualization, circular radar displays, waveform graphs, particle data streams, clean sci-fi aesthetic, stark dark background with glowing teal accents, Iron Man JARVIS inspired',
    neg:'old, vintage, physical' },
  { id:36, cat:'ui', title:'Premium E-Commerce Product Page',
    tags:['e-commerce','product','UI','shopping'],
    prompt:'Premium e-commerce mobile app product page mockup, luxury watch detailed view, multiple product image carousel, clean price display, add to cart button, review stars, minimalist white design with black accents, high-end shopping experience UI, iOS style',
    neg:'cluttered, dark, desktop only' },
  { id:37, cat:'ui', title:'Analytics Dashboard Dark',
    tags:['dashboard','data','analytics','UI'],
    prompt:'Modern analytics dashboard dark theme, multiple data visualization widgets, line charts, pie charts, real-time stats, dark charcoal background with cyan and green accent colors, clean grid layout, professional business intelligence tool, desktop web app mockup',
    neg:'simple, light mode, mobile only' },
  { id:38, cat:'ui', title:'Instagram Aesthetic Profile',
    tags:['social media','profile','mockup','instagram'],
    prompt:'Instagram profile page mockup, aesthetic lifestyle influencer account, consistent pastel color theme throughout grid, 9 posts visible, story highlights, follower count display, clean modern Instagram UI, high-quality curated content grid layout, 9:16 mobile format',
    neg:'cluttered grid, dark mode, desktop' },
  { id:39, cat:'ui', title:'App Store Feature Banner',
    tags:['app store','banner','marketing','design'],
    prompt:'Apple App Store featuring banner design, premium app mockup with device frames, gradient hero background, key features illustrated with clean icons, professional app marketing design, bold typography, lifestyle photography element blended with UI elements',
    neg:'google play, android, dark' },
  { id:40, cat:'ui', title:'Terminal Hacker Interface',
    tags:['terminal','hacker','matrix','interface'],
    prompt:'Hacker terminal interface screenshot, cascading green code on black background, multiple floating monitor windows with code and system diagnostics, matrix-inspired aesthetic, command line prompts, network topology visualization, dramatic mysterious atmosphere, cybersecurity aesthetic',
    neg:'colorful, friendly, bright' },
  { id:41, cat:'ui', title:'Minimal iOS Settings Screen',
    tags:['settings','minimal','clean','iOS'],
    prompt:'Clean minimal iOS settings app mockup, white background with subtle separators, toggle switches, grouped table view layout, SF Symbols icons, apple design language, accessibility settings screen, light and airy feel, sharp typography, native iOS design patterns',
    neg:'dark, android, colorful' },

  // ── CINEMATIC ────────────────────────────────────────────────────
  { id:42, cat:'cinematic', title:'Epic Wide Establishing Shot',
    tags:['cinematic','wide shot','epic','landscape'],
    prompt:'Cinematic ultra-wide establishing shot, lone figure standing at edge of massive canyon at golden hour, dramatic sky with storm clouds, god rays, dust in air, anamorphic lens flare, IMAX film quality, desaturated with warm highlights, 21:9 aspect ratio',
    neg:'close-up, indoor, flat' },
  { id:43, cat:'cinematic', title:'Wuxia Martial Arts Rain Scene',
    tags:['wuxia','martial arts','action','cinematic'],
    prompt:'Wuxia cinematic action scene, martial artist leaping between temple rooftops in heavy rain, bamboo forest background, slow motion water droplets frozen mid-air, dramatic silk cloth flowing, moonlit atmosphere, Zhang Yimou visual style, Hero film aesthetic, dramatic lighting',
    neg:'western, modern, static' },
  { id:44, cat:'cinematic', title:'Post-Apocalyptic Wasteland',
    tags:['post-apocalyptic','wasteland','Mad Max','desert'],
    prompt:'Post-apocalyptic wasteland cinematic scene, rusted abandoned skyscrapers half buried in red sand desert, caravan of survivors with modified vehicles on horizon, dust storm approaching, orange and brown color palette, Mad Max Fury Road aesthetic, wide angle lens',
    neg:'green, lush, peaceful' },
  { id:45, cat:'cinematic', title:'Space Opera Nebula Scene',
    tags:['space','sci-fi','nebula','cinematic'],
    prompt:'Epic space opera cinematic shot, massive spacecraft emerging from colorful nebula, lens flare from distant star, asteroid field in foreground, deep space scale, Star Wars inspired composition, dramatic lighting from nebula colors, photorealistic CGI quality',
    neg:'earth-based, interior, close-up' },
  { id:46, cat:'cinematic', title:'Horror Atmospheric Forest',
    tags:['horror','atmospheric','forest','dark'],
    prompt:'Horror film cinematic shot, misty dark forest at night, single figure walking away on dirt path, moonlight filtering through dead trees, wisps of fog at ground level, cold blue color palette, isolated lonely mood, Hereditary visual style, unsettling atmospheric tension',
    neg:'bright, sunny, cheerful' },
  { id:47, cat:'cinematic', title:'Action Explosion Freeze Frame',
    tags:['action','explosion','freeze frame','cinematic'],
    prompt:'Cinematic action movie freeze frame, hero diving forward from massive explosion behind them, slow motion debris and fire frozen mid-air, dramatic backlighting creating silhouette effect, dust particles catching light, adrenaline-filled composition, summer blockbuster visual style',
    neg:'static, peaceful, indoor' },
  { id:48, cat:'cinematic', title:'Historical Period Drama',
    tags:['historical','period','drama','cinematic'],
    prompt:'Cinematic historical period drama shot, lavish 17th century French palace interior, candlelit grand ballroom with dozens of costumed courtiers, sweeping crane shot perspective, Versailles grandeur, warm candlelight reflected in marble floors and mirrors, Barry Lyndon natural light',
    neg:'modern, outdoor, bright' },
  { id:49, cat:'cinematic', title:'Deep Sea Sci-Fi Submarine',
    tags:['underwater','sci-fi','submarine','cinematic'],
    prompt:'Cinematic deep sea sci-fi scene, massive research submarine navigating through dark abyssal waters, bioluminescent creatures drifting past portholes, searchlights cutting through darkness, pressure-proof glass reflections, claustrophobic tension, dramatic blue-green palette',
    neg:'surface, bright, simple' },

  // ── FANTASY ─────────────────────────────────────────────────────
  { id:50, cat:'fantasy', title:'Dragon Mountain Kingdom',
    tags:['dragon','landscape','fantasy','epic'],
    prompt:'Epic fantasy landscape, colossal dragon perched on mountaintop overlooking vast kingdom, sunrise light breaking through clouds below, scale comparison with tiny village visible, detailed scales and wings, massive cliffside waterfalls, magical atmosphere, landscape painting quality',
    neg:'urban, modern, realistic' },
  { id:51, cat:'fantasy', title:'Ancient Forest Temple',
    tags:['forest','temple','nature','mystical'],
    prompt:'Ancient mystical temple engulfed by massive tree roots, bioluminescent plants glowing in twilight, stone carvings covered in moss, fireflies floating in misty air, shafts of ethereal light through canopy, lost civilization aesthetic, Studio Ghibli environmental mood, photorealistic magical realism',
    neg:'modern, urban, harsh lighting' },
  { id:52, cat:'fantasy', title:'Crystal Cave Underground',
    tags:['crystal','cave','underground','glowing'],
    prompt:'Vast underground crystal cave, enormous amethyst and quartz formations glowing with inner light, underground lake reflecting purple light, tiny explorer figure for scale, mysterious magical atmosphere, photorealistic crystal textures, deep purples and blues with warm crystal glow',
    neg:'outdoor, daytime, realistic cave' },
  { id:53, cat:'fantasy', title:'Sunken Underwater City',
    tags:['underwater','city','ancient','ocean'],
    prompt:'Sunken ancient civilization underwater, massive marble columns and temples covered in coral and sea life, dappled sunlight filtering down from surface, school of colorful fish swimming through ruined archways, Atlantis aesthetic, photorealistic underwater photography, rays of light through clear ocean water',
    neg:'surface, modern, dark' },
  { id:54, cat:'fantasy', title:'Steampunk Victorian City',
    tags:['steampunk','victorian','city','mechanical'],
    prompt:'Steampunk Victorian city panorama at dusk, massive airships docked at sky towers, steam venting from brass pipes, intricate clockwork architecture, amber gaslight glow below storm clouds, detailed mechanical infrastructure, alternate history 1880s aesthetic, photorealistic concept art',
    neg:'modern, digital, clean' },
  { id:55, cat:'fantasy', title:'Time Portal Magic Chamber',
    tags:['time portal','magic','vortex','mystical'],
    prompt:'Magical time portal vortex in ancient stone chamber, swirling galaxies and clock faces visible through circular portal, glowing runes on stone floor, hooded figure stepping toward portal, dramatic light emanating from gateway, clockwork mechanisms on walls, digital painting style',
    neg:'realistic, modern, daylight' },
  { id:56, cat:'fantasy', title:'Enchanted Fairy Forest',
    tags:['fairy','enchanted','forest','magical'],
    prompt:'Enchanted fairy forest at twilight, glowing mushrooms and flowers, tiny fairy lights floating everywhere, giant ancient oak tree with hollows for fairy homes, morning mist, rainbow-colored butterfly creatures, magical portal in tree hollow, soft warm dappled light, ethereal whimsical atmosphere',
    neg:'dark, scary, industrial' },
  { id:57, cat:'fantasy', title:'Floating Cloud Kingdom',
    tags:['cloud','kingdom','floating','fantasy'],
    prompt:'Floating cloud kingdom city, grand architecture built on islands of cloud, connected by elegant bridges and waterfalls flowing into the sky below, warm ethereal light, white marble temples with gold trim, hot air balloons and flying creatures, Castle in the Sky inspired, photorealistic fantasy',
    neg:'underground, dark, industrial' },

  // ── ARCHITECTURE ─────────────────────────────────────────────────
  { id:58, cat:'architecture', title:'Japanese Zen Interior',
    tags:['japanese','minimalist','interior','zen'],
    prompt:'Japanese minimalist interior design, tatami floor room with sliding shoji paper screens, filtered morning light creating soft shadows, low wooden furniture, single ikebana flower arrangement, natural material textures of wood and stone, ma concept of negative space, editorial interior photography',
    neg:'cluttered, western, maximalist' },
  { id:59, cat:'architecture', title:'Brutalist Concrete Architecture',
    tags:['brutalist','concrete','architecture','dramatic'],
    prompt:'Dramatic brutalist architecture photography, imposing raw concrete structure with geometric repetition, strong directional light creating deep shadows in concrete texture, overcast dramatic sky, minimal surrounding, black and white with selective color, architectural photography perspective, grand scale',
    neg:'warm, cozy, organic' },
  { id:60, cat:'architecture', title:'Gothic Cathedral Interior',
    tags:['gothic','cathedral','interior','light'],
    prompt:'Breathtaking Gothic cathedral interior, soaring ribbed vaulted ceiling, massive stained glass windows casting rainbow patterns on stone floor, dusty light rays through tall nave, medieval stone pillars, empty pews stretching to distant altar, sacred and awe-inspiring atmosphere, ultra-wide interior architectural photography',
    neg:'modern, exterior, dark' },
  { id:61, cat:'architecture', title:'Futuristic Glass Skyscraper',
    tags:['futuristic','skyscraper','glass','modern'],
    prompt:'Futuristic glass and steel skyscraper exterior, parametric architectural design with organic flowing curves, reflective glass surface mirroring dramatic sky, surrounding city skyline, drone low-angle shot, golden hour reflections, contemporary architectural photography, Zaha Hadid inspired design language',
    neg:'old, concrete, brutalist' },
  { id:62, cat:'architecture', title:'Cozy Café Interior',
    tags:['café','cozy','interior','warm'],
    prompt:'Warm cozy café interior editorial photography, exposed brick walls, hanging Edison bulb lights, wooden tables with latte art coffees, bookshelf in background, afternoon golden light through large windows, plants on shelves, quiet intimate atmosphere, film photography warmth, lifestyle editorial',
    neg:'modern, cold, industrial' },
  { id:63, cat:'architecture', title:'Luxury Penthouse Night View',
    tags:['luxury','penthouse','interior','city view'],
    prompt:'Ultra-luxury penthouse interior at night, floor-to-ceiling windows overlooking city lights, minimalist furniture with marble and gold accents, glowing cityscape reflection on polished floor, art on walls, interior design magazine quality photography, aspirational lifestyle aesthetic',
    neg:'suburban, dated, cluttered' },
  { id:64, cat:'architecture', title:'Abandoned Industrial Space',
    tags:['abandoned','industrial','urban','decay'],
    prompt:'Urban exploration photography, abandoned industrial factory interior, shafts of light through broken skylights illuminating dust particles, peeling paint and rust textures, old machinery left behind, overgrown plants reclaiming the space, cinematic wide angle, atmospheric decay',
    neg:'clean, modern, functional' },

  // ── PRODUCT ──────────────────────────────────────────────────────
  { id:65, cat:'product', title:'Luxury Perfume Shot',
    tags:['perfume','luxury','product','macro'],
    prompt:'Luxury perfume bottle product photography, crystal clear glass bottle with golden cap, dramatic dark background, single spotlight creating reflections and shadows, droplets of liquid catching light, flower petals scattered, shallow depth of field, commercial product photography quality',
    neg:'cluttered, bright, casual' },
  { id:66, cat:'product', title:'Tech Flat Lay Minimal',
    tags:['tech','flat lay','product','minimal'],
    prompt:'Minimalist tech product flat lay, MacBook, iPhone, AirPods and accessories arranged on clean white surface, overhead bird-eye view, soft diffused window light from side, subtle shadows, clean negative space, Apple aesthetic, lifestyle product photography, editorial quality',
    neg:'cluttered, dark, angled' },
  { id:67, cat:'product', title:'Michelin Star Food Photography',
    tags:['food','gourmet','restaurant','photography'],
    prompt:'Michelin star restaurant gourmet food photography, beautifully plated single dish on dark slate plate, micro greens and sauce artistry, steam wisping from hot dish, warm side-lighting revealing texture and moisture, shallow depth of field, editorial food photography, rich deep colors',
    neg:'bright overhead, fast food, white plate' },
  { id:68, cat:'product', title:'Sneaker Lifestyle Urban',
    tags:['sneaker','shoe','lifestyle','urban'],
    prompt:'Premium sneaker lifestyle product photography, rare limited edition sneaker on textured concrete background, dynamic angle showing sole detail, urban setting with bokeh background, dramatic side lighting highlighting material textures, Nike or Jordan style brand photography, strong graphic composition',
    neg:'studio white, formal, indoors only' },
  { id:69, cat:'product', title:'Diamond Jewelry Macro',
    tags:['jewelry','macro','luxury','sparkle'],
    prompt:'Ultra-macro luxury jewelry photography, diamond ring extreme close-up showing facets and sparkle, black velvet background, professional ring light creating rainbow prism effects, sharp crystal clarity, high jewelry brand commercial quality, Tiffany-style elegant presentation',
    neg:'wide shot, casual, matte' },
  { id:70, cat:'product', title:'Beverage Splash Advertisement',
    tags:['beverage','splash','advertising','dynamic'],
    prompt:'Dynamic beverage advertisement photography, ice cold drink can surrounded by frozen water splash, frozen mid-air droplets and ice crystals, extreme high-speed photography effect, vibrant color of drink liquid splashing, dark gradient background, professional commercial advertising quality',
    neg:'static, hot, dull' },
  { id:71, cat:'product', title:'Skincare Minimal Beauty',
    tags:['skincare','beauty','minimal','product'],
    prompt:'Minimalist skincare product photography, clean glass serum bottle on marble surface, fresh botanicals and flowers arranged around product, natural morning window light casting soft shadows, brand-appropriate clean aesthetic, white and cream color palette, beauty editorial magazine quality',
    neg:'dark background, cluttered, harsh light' },
  // ── GitHub Repo Prompts (awesome-gpt-image-2-prompts) ──
  {id:201,cat:'poster',title:'Game Status Screen from Image',tags:['ja','Kashiko_AIart'],lang:'ja',prompt:'この画像からゲームのステータス画面を作ってください。情報量多め。言語は日本語。',img:'https://pbs.twimg.com/media/HGVi-N3bgAAMqi-.jpg',source:'https://x.com/Kashiko_AIart/status/2046154976159035613',likes:546},
  {id:202,cat:'poster',title:'Science Encyclopedia Infographic',tags:['zh','MrLarus'],lang:'zh',prompt:'请根据【主题】生成一张高质量竖版「科普百科图」。 \n\n这张图不是普通海报，也不是单纯插画，而是一张兼具“图鉴感、百科感、信息结构感、收藏感”的模块化科普信息图。整体风格参考高级博物图鉴、现代百科书页、生活方式知识卡和社交媒体高传播信息图的结合。\n\n请让画面包含：\n- 一个清晰漂亮的主题主视觉\n- 若干局部特征放大细节\n- 多个圆角模块化信息分区\n- 清楚的标题层级与重点标签\n- 简洁但丰富的百科内容\n- 可视化评分、要点总结或Top 5模块\n\n内容栏目请根据主题自动适配，优先从这些方向中选择并合理组合：\n基础档案、分类信息、外观特征、习性/生态、形成机制/结构组成、生长或使用条件、养护或维护建议、风险与注意事项、适合人群或适用场景、优缺点对比、快速评分卡。\n\n视觉要求：\n浅色干净背景，柔和配色，轻阴影，精致小图标，圆角信息框，整洁排版，信息密度高但不拥挤，阅读体验好。整体必须像真正可以发布、阅读、收藏、系列化生产的科普百科卡，而不是广告图。\n\n请不要做成普通商业宣传海报。要突出“知识整理 + 模块信息 + 图鉴式展示”的特征。',img:'https://pbs.twimg.com/media/HGWr_g5W8AAfcpm.jpg',source:'https://x.com/MrLarus/status/2046231542817497392',likes:441},
  {id:203,cat:'portrait',title:'9:16 vertical — a 3x3 grid collage (nine images) forming a Korean idol...',tags:['en','BubbleBrain'],lang:'en',prompt:'9:16 vertical — a 3x3 grid collage (nine images) forming a Korean idol portrait photoshoot series. Each frame features the same young Korean female idol, maintaining 100% consistency in facial features, proportions, hairstyle, and identity across all nine shots.   Natural, ultra-realistic skin texture, no retouching, no smoothing. Clean idol-style minimal makeup, soft glow, subtle imperfections.   Hair: long, voluminous dark hair, slightly tousled, consistent across all frames (natural loose flow, slight movement).  Outfit: cohesive Korean idol photoshoot styling — white shirt + short bottoms (or simple neutral-toned outfit), youthful, clean, slightly casual but styled. Same outfit across all frames.  Setting: minimal studio or simple indoor environment (plain wall, soft window light, clean background). Focus on subject, not environment.  Lighting: soft diffused natural light, gentle highlights, low contrast, slightly airy tones, subtle film-like softness.  Camera style: intimate portrait photography, slightly handheld feel, subtle imperfections (minor grain, slight blur in motion frames, imperfect framing).  Frame breakdown (3x3 grid):  Top row: - Top left: standing naturally, looking slightly away, relaxed expression - Top center: facing camera, casual mid-motion (hair or body slight movement) - Top right: slight side angle, soft gaze, natural candid feel  Middle row: - Center left: looking slightly upward, soft thoughtful expression - Center: close-up portrait, direct eye contact, gentle idol smile - Center right: turning body slightly, mid-motion candid frame  Bottom row: - Bottom left: seated or leaning casually, relaxed posture - Bottom center: back partially turned, looking over shoulder toward camera - Bottom right: standing close to frame, slightly playful or soft expression  Mood: Korean idol photobook / photocard aesthetic, intimate, soft, natural, everyday charm.  Quality: ultra-realistic, 8K detail, subtle analog film grain, natural imperfections, soft dreamy tone',img:'https://pbs.twimg.com/media/HGVkD6bbMAA_sZD.jpg',source:'https://x.com/BubbleBrain/status/2046151898621993364',likes:406},
  {id:204,cat:'portrait',title:'Analog 35mm film photography, soft airy Japanese-style aesthetic, gent...',tags:['en','BubbleBrain'],lang:'en',prompt:'Analog 35mm film photography, soft airy Japanese-style aesthetic, gentle diffused natural window light, slight overexposure, pastel tones, low contrast, soft highlights,  minimal indoor setting near a window with white curtains, clean light-colored wall, natural composition, eye-level, slightly closer full-body framing (mid-thigh to head),  young East Asian woman, natural minimal makeup, soft realistic skin texture, long slightly messy dark hair,  oversized white button-up shirt, light casual shorts, barefoot, simple and relaxed styling,  standing naturally with relaxed posture, arms loosely at sides or slightly behind, facing camera, gentle soft smile, subtle stillness,  focus on light, air, and quiet everyday mood, soft film grain, dreamy and understated atmosphere --ar 9:16',img:'https://pbs.twimg.com/media/HGVC87TaIAAYLc8.jpg',source:'https://x.com/BubbleBrain/status/2046115431144902732',likes:363},
  {id:205,cat:'portrait',title:'{   "prompt": {     "style_and_tech": "mobile phone photo, old CCD cam...',tags:['en','BubbleBrain'],lang:'en',prompt:'{   "prompt": {     "style_and_tech": "mobile phone photo, old CCD camera aesthetic, harsh flash, grainy, dim messy indoor lighting, candid snapshot feeling, slight motion blur",      "subject": "young Korean female idol, soft innocent look",      "pose": "mid-action, slightly turning head toward camera as if just noticed being photographed, shoulders slightly raised",      "expression": "eyes widened slightly, lips parted in surprise, shy and caught-off-guard expression",      "clothing": "loose soft homewear (thin cardigan + inner top), slightly slipping off one shoulder but not revealing",      "vibe": "unprepared, intimate, accidental moment, evokes curiosity and protectiveness"，   "aspect ratio":"9:16"    } }',img:'https://pbs.twimg.com/media/HGWHOnPbMAE6u8n.jpg',source:'https://x.com/BubbleBrain/status/2046190539213885806',likes:190},
  {id:206,cat:'portrait',title:'9:16 vertical — editorial portrait, single subject  soft black mist fi...',tags:['en','BubbleBrain'],lang:'en',prompt:'9:16 vertical — editorial portrait, single subject  soft black mist filter, subtle haze, gentle highlight bloom, muted tones  minimal indoor space, clean background, slight texture  young Korean woman, minimal makeup, natural skin texture  outfit: fitted ribbed knit top or soft camisole layered under a loose shirt, paired with high-waisted shorts or skirt; fabric slightly clings to body shape, soft and natural, no revealing elements  hair: slightly messy, natural volume  pose: sitting on floor with one leg bent and the other relaxed, body slightly leaning, shoulders not aligned, head tilted  composition: subject slightly off-center, negative space present  expression: calm, slightly distant, natural lips  lighting: soft side light, gentle shadow falloff  mood: understated, quiet, subtly sensual through natural body lines, relaxed and unposed  quality: fine grain, slight softness, realistic look',img:'https://pbs.twimg.com/media/HGZlWQiakAAAlF_.jpg',source:'https://x.com/BubbleBrain/status/2046434670724907395',likes:183},
  {id:207,cat:'poster',title:'Fictional Anime Movie Poster',tags:['ja','seiiiiiiiiiiru'],lang:'ja',prompt:'架空のアニメ映画のポスターをGPT image2で作成。',img:'https://pbs.twimg.com/media/HGao-GgakAAooqf.jpg',source:'https://x.com/seiiiiiiiiiiru/status/2046509734954741780',likes:98},
  {id:208,cat:'portrait',title:'9:16 vertical — Korean idol portrait photoshoot, 3x3 grid (nine frames...',tags:['en','BubbleBrain'],lang:'en',prompt:'9:16 vertical — Korean idol portrait photoshoot, 3x3 grid (nine frames), same person in all images, consistent facial features and styling.\n\nsoft black mist filter effect, lowered contrast, blooming highlights, subtle glow around light sources, slightly faded blacks\n\nnatural indoor setting near window, white curtains, clean wall background\n\nyoung Korean female idol, minimal makeup, soft realistic skin texture, slight imperfections\n\noutfit: white shirt + shorts, simple and relaxed styling\n\nhair: long dark hair, slightly messy, naturally flowing\n\nposes vary across nine frames: standing, slight movement, seated, looking away, close-up, over-shoulder glance, candid transitions\n\nlighting: diffused daylight, soft shadows, gentle highlight bloom\n\nmood: quiet, intimate, everyday poetic moment, photobook aesthetic\n\nquality: ultra-realistic, subtle film grain, soft focus edges, dreamy atmosphere',img:'https://pbs.twimg.com/media/HGXOoEMaAAU8itf.jpg',source:'https://x.com/BubbleBrain/status/2046268941941850575',likes:89},
  {id:209,cat:'poster',title:'Product Ad Redesign - Pro Designer',tags:['ja','genel_ai'],lang:'ja',prompt:'この商品広告をプロのデザイナー目線でリデザインして。\n今のトレンド、ターゲットに合わせた洗練されたデザインで。',img:'https://pbs.twimg.com/media/HGafRaKbAAADlrb.jpg',source:'https://x.com/genel_ai/status/2046498264774791514',likes:99},
  {id:210,cat:'ui',title:'Game Battle Poster + Collage',tags:['zh','joshesye'],lang:'zh',prompt:'1、生成不知火舞和貂蝉的游戏对战海报图\n2、生成一张K-pop团体时尚专辑封面\n3、请你生成 《斗破苍穹》 的关键人物关系图\n4、帮我截一张上传图片的抖音首页的女网红图',img:'https://pbs.twimg.com/media/HGaa7B2a0AAkDM9.jpg',source:'https://x.com/joshesye/status/2046493442428039212',likes:35},
  {id:211,cat:'poster',title:'New Chinese Ink Landscape Poster',tags:['zh','liyue_ai'],lang:'zh',prompt:'新中式水墨山水海报，竖版9:16构图，东方极简美学风格，\n大面积留白，整体色调为春日清晨氛围（青绿色、雾蓝、淡灰、浅墨），低饱和、清透柔和，高级质感。\n画面主体为奇峻巍峨的群山，从中间平静湖面的两侧拔地而起，占据左右两侧画面，\n山体以水墨晕染表现，浓淡干湿变化丰富，局部融入淡青绿色渲染，体现春意生机。\n山峰被湿润轻柔的晨雾包裹，雾气层层递进，与浅青蓝天空自然融合，形成空气透视与空间纵深。\n\n湖面如镜面般平静，呈现微青绿色调，倒映山体与天空，反射略带柔焦与雾化扩散效果，增强春日湿润与梦幻氛围。\n中景一艘带弧形篷顶的小木舟缓慢漂浮，船桨轻触水面形成细腻涟漪，水纹自然扩散，整体保持极静状态。\n\n船上为一位红衣渔女，体量较小（远景比例），人物简化处理为水墨剪影 + 轻微设色，\n身着低饱和朱砂红传统服饰（非鲜艳红），颜色略被雾气柔化，\n人物面部不刻画细节，仅保留轮廓与姿态（如轻扶船篷或执桨），\n红色在水面形成淡淡倒影，作为画面唯一暖色视觉焦点。\n\n岸边点缀疏林与春季新生植被，采用淡墨 + 淡青绿点染，虚实结合，增强节奏与生命气息。\n\n少量飞鸟在远空掠过，轻盈疏散分布，增强空间层次与灵动感。\n\n画面顶部居中竖排书法：“东方美学”，采用传统手写行书或行草风格（王羲之笔意），\n笔触自然起伏、提按分明，带飞白与墨韵扩散效果，避免字体感。\n书法颜色为深墨青或柔和墨黑，与整体画面统一。\n整体风格：水墨 + 现代极简设计融合，春日禅意、空灵湿润、宁静氛围，\n冷暖对比克制，电影感光影，高级艺术海报质感，8K超清细节。',img:'https://pbs.twimg.com/media/HGWd3PRbAAA0IZ3.jpg',source:'https://x.com/liyue_ai/status/2046215276249993720',likes:46},
  {id:212,cat:'portrait',title:'9:16 vertical — Japanese Fuji film style portrait, single subject  Fuj...',tags:['en','BubbleBrain'],lang:'en',prompt:'9:16 vertical — Japanese Fuji film style portrait, single subject  Fujifilm analog aesthetic (Pro 400H / Superia feel), soft pastel tones, slight green-magenta shift, low contrast, gentle highlight roll-off, fine film grain, subtle halation, slight vignette  bright natural daylight, diffused sunlight through window, soft shadows, airy atmosphere  young Japanese female idol, natural minimal makeup, fresh glowing skin, realistic texture, slight imperfections  outfit: Japanese school uniform (sailor-style or blazer uniform), neatly styled, non-revealing, youthful and clean  hair: natural dark hair, straight or softly flowing, a few loose strands  pose: front-facing or slight angle toward camera, relaxed posture; one hand gently holding a strawberry near lips, mid-action as if about to take a bite; shoulders relaxed, subtle natural body curve  expression: soft playful gaze, light smile or neutral lips, gentle eye contact with camera  setting: minimal indoor near window or simple outdoor corner, clean background, everyday atmosphere  composition: slightly off-center framing, intimate distance, candid feel  mood: fresh, youthful, sweet everyday moment, understated charm  quality: ultra-realistic, analog film look, natural imperfections, soft dreamy finish',img:'https://pbs.twimg.com/media/HGaRl7_agAEgn0s.jpg',source:'https://x.com/BubbleBrain/status/2046483268019884384',likes:42},
  {id:213,cat:'portrait',title:'A mecha girl mid-teens, pale skin smudged with soot and salt spray, sh...',tags:['en','old_pgmrs_will'],lang:'en',prompt:'A mecha girl mid-teens, pale skin smudged with soot and salt spray, sharp amber eyes with glowing HUD reticles, waist-length ash-white hair tied in a high ponytail whipping in the sea wind, matte gunmetal exoskeleton armor plating her shoulders, forearms and shins, exposed hydraulic pistons at the joints, chest rig with glowing cyan coolant lines, oversized oil-stained hangar jacket half slipping off one shoulder, a massive rail cannon resting on her right shoulder, dog tags and frayed red ribbon at her collar , standing off-center to the left on the rusted edge of a tilted steel platform jutting out over dark water, weight shifted onto one leg, left hand gripping the cannon strap, head turned slightly toward camera with a quiet defiant stare, steam venting from her back thrusters, her ponytail and jacket streaming sideways in the salt wind , a vast derelict sea-city at dusk, colossal megastructures of unknown purpose rising from the ocean in staggered silhouettes, bone-white monolithic towers fused with barnacled steel, cyclopean ring-shaped constructs canted at broken angles, rusted skeletal gantries threaded with dead cables, dark swells rolling between the pylons, shipwrecks half-swallowed at their feet, thick sea fog clinging to the bases while the upper structures pierce into a bruised sky, scattered faint lights blinking high in the towers like distant eyes , moody low-key lighting, cold teal ambient from the overcast sky, warm amber sodium glow leaking from a distant structure camera-right, hard backlight from a low sun behind the towers carving her silhouette, volumetric god rays cutting through sea mist, wet specular highlights on her armor , 35mm anamorphic lens, slight low angle looking up past her shoulder toward the structures, medium-wide shot, shallow depth of field with foreground rust in soft focus, horizontal lens flares, fine atmospheric haze compressing the distant megastructures into layered silhouettes , cinematic anime key visual, painterly digital illustration with crisp line art, desaturated oceanic palette of teal, bone-white and rust punched by small warm accent lights, film grain, high-contrast editorial poster aesthetic . Format 16:9.',img:'https://pbs.twimg.com/media/HGVdySnbQAANZ0i.jpg',source:'https://x.com/old_pgmrs_will/status/2046144801071079612',likes:30},
  {id:215,cat:'poster',title:'Character Visual Poster - Sabato',tags:['ja','tebasaki3D'],lang:'ja',prompt:'「神層37区　特級執行官　神巫サバト」この名称のキャラクターと世界観に合ったビジュアルイメージを、プロのデザイナーとして縦長のポスターイメージとして制作して',img:'https://pbs.twimg.com/media/HGYrpGwaIAAPUzE.jpg',source:'https://x.com/tebasaki3D/status/2046371076402503709',likes:29},
  {id:216,cat:'portrait',title:'9:16 vertical — Korean idol portrait photography, single subject  soft...',tags:['en','BubbleBrain'],lang:'en',prompt:'9:16 vertical — Korean idol portrait photography, single subject  soft black mist filter effect, lowered contrast, gentle highlight bloom, subtle glow, soft diffusion, slightly faded blacks  minimal indoor setting near window, white curtains, clean light-toned background  young Korean female idol, natural minimal makeup, dewy realistic skin texture, subtle imperfections  outfit: oversized white button-up shirt + short bottoms, slightly loose fit, soft and casual styling, no revealing elements  hair: long dark hair, slightly messy, natural volume, softly flowing  pose: relaxed standing or slight lean, body subtly angled, one leg slightly forward, shoulders relaxed; one hand lightly touching collar or resting near neckline, the other relaxed; gentle body curve without exaggeration  expression: soft cute smile, slightly playful eyes, direct or slightly off-camera gaze  camera: close to mid-body framing, eye-level, intimate distance, slight handheld feel  lighting: diffused natural daylight, soft shadows, gentle light wrapping around face and body  mood: cute yet subtly sensual, intimate, everyday softness, quiet romantic atmosphere  quality: ultra-realistic, fine film grain, slight softness at edges, natural imperfections, dreamy understated tone',img:'https://pbs.twimg.com/media/HGaxLqdbkAAToA_.jpg',source:'https://x.com/BubbleBrain/status/2046518189509734903',likes:23},
  {id:217,cat:'poster',title:'Oriental Fantasy City Poster',tags:['zh','liyue_ai'],lang:'zh',prompt:'平面插画，东方幻想风格高端城市海报设计，竖版9:16构图，整体采用对角线+S型流动构图，从左下向右上延展，画面以深邃黑色为背景，自上而下渐变至浓烈暗红色，形成强烈冷暖对比与空间纵深，背景带微弱星尘与颗粒质感。画面中央一条金色流动能量线条如火焰般蜿蜒贯穿，自底部向上延伸，具有流体质感、粒子光效与渐变高光，局部带细微能量碎屑与体积光。\n\n金色流光中逐层浮现广州城市地标建筑群：广州塔为视觉核心，比例突出，周围融合珠江新城高楼群、猎德大桥及现代与岭南建筑元素，建筑采用“精细线描 + 金色发光体块”表现，轮廓清晰、细节丰富，在金色光晕映衬下仿佛悬浮于虚空，形成超现实空间层次，远景轻微雾化增强纵深感。\n\n画面底部为一位东方白发女性形象，长发飘逸，如烟似雾，与金色流光自然衔接并逐渐融合，发丝半透明带渐变光感，姿态柔美，双目微闭，神情宁静，怀抱一束多彩鲜花，花间点缀微光粒子与星点效果，象征人与城市能量的精神连接，人物细节适度简化以突出整体设计感。\n\n光影集中于金色流线、建筑与人物轮廓，形成强烈明暗对比与视觉聚焦，整体氛围宏大、神秘、具有东方神话意境且略带治愈感。色彩以黑与暗红为基底，高亮鎏金为主视觉强调，金色具备丰富明暗层次，辅以小面积高饱和花束色彩点缀，整体高级克制。\n\n页面文字与画面融合排版：顶部居中宋体大字“广州·中国”，下方小字“2026/04/20”，再下方小字“LIYUE”，文字采用淡金色或柔和暖白色，与整体光影统一。高品质细节，电影级光影表现，体积光与粒子细节丰富，画面干净无噪点，超高清8K分辨率，商业级海报质感。',img:'https://pbs.twimg.com/media/HGW3PphaIAEANfl.jpg',source:'https://x.com/liyue_ai/status/2046243132774494607',likes:25},
  {id:219,cat:'portrait',title:'9:16 vertical — Japanese Fuji film style couple portrait, two subjects...',tags:['en','BubbleBrain'],lang:'en',prompt:'9:16 vertical — Japanese Fuji film style couple portrait, two subjects  Fujifilm analog aesthetic (Pro 400H / Superia feel), soft pastel tones, slight green-magenta shift, low contrast, gentle highlight roll-off, fine film grain, subtle halation  bright natural daylight, diffused sunlight through window, soft shadows, airy atmosphere  young Japanese couple, natural minimal makeup, realistic skin texture, slight imperfections  female outfit: oversized button-up shirt with loose shorts, relaxed fit, soft casual styling   male outfit: simple t-shirt or light shirt, clean and understated  hair: natural, slightly tousled for both  pose: close intimate distance — sitting or standing close together; the girl gently leaning toward him, one hand lightly resting on his shoulder or chest; the boy slightly leaning in, faces close, almost touching, capturing the moment just before a kiss  expression: soft smiles or gentle gaze toward each other, relaxed and natural, emotional connection visible  camera: close framing (waist-up), eye-level, intimate distance, slight handheld feel  setting: minimal indoor near window, light curtains, clean soft background  lighting: diffused daylight, gentle highlight bloom, soft shadow transitions  mood: warm, romantic, intimate everyday moment, natural affection  quality: ultra-realistic, analog film look, fine grain, slight softness, natural imperfections',img:'https://pbs.twimg.com/media/HGai4GebkAAfesB.jpg',source:'https://x.com/BubbleBrain/status/2046502288102170757',likes:20},
  {id:222,cat:'ui',title:'Douyin TikTok Livestream Screenshot',tags:['zh','xiaohu'],lang:'zh',prompt:'生成一个抖音直播的截图 里面是一个美女在直播，在卖丝袜和内衣，她的在线人数是99996，热度是18+，有个叫小互的大哥，给她刷了一个飞机礼物',img:'https://pbs.twimg.com/media/HGbB4--bAAAfGnL.jpg',source:'https://x.com/xiaohu/status/2046536551681954207',likes:19},
  {id:223,cat:'ui',title:'an ingame screenshot of rust',tags:['en','FixlationAI'],lang:'en',prompt:'an ingame screenshot of rust',img:'https://pbs.twimg.com/media/HGXRG3IbUAA4iTM.jpg',source:'https://x.com/FixlationAI/status/2046272578705068476',likes:16},
  {id:225,cat:'poster',title:'Create a Science fiction movie poster',tags:['en','underwoodxie96'],lang:'en',prompt:'Create a Science fiction movie poster',img:'https://pbs.twimg.com/media/HGatt-VasAAVQq2.jpg',source:'https://x.com/underwoodxie96/status/2046514205529088501',likes:10},
  {id:226,cat:'poster',title:'Refreshing Summer Food Imagery',tags:['ja','genel_ai'],lang:'ja',prompt:'少し暑くなってきた今の時期に、さわやかにさっぱりしたい、みずみずしさ、みたいなところをもっと強く感じたい。冷たいうどんやナス、つゆを口に含んだ時の爽快感、みたいなものをもっと感じるように',img:'https://pbs.twimg.com/media/HGag91IbAAAo4du.jpg',source:'https://x.com/genel_ai/status/2046501692246470871',likes:8},
  {id:228,cat:'poster',title:'10 Fictional Service Advertisements',tags:['ja','Yuupapa_free'],lang:'ja',prompt:'在りそうでないサービスの広告を10サービズ(1サービス1枚)作成して下さい',img:'',source:'https://x.com/Yuupapa_free/status/2046388238982771123',likes:3},
  {id:230,cat:'poster',title:'Saint Seiya Gold Saints Card Grid',tags:['zh','songguoxiansen'],lang:'zh',prompt:'生成圣斗士星矢12个黄金圣斗士的12宫格卡牌图片，每张卡牌上写上对应的中文名，每行4个，宽高比16:9。',img:'https://pbs.twimg.com/media/HGaLQTfbkAA3xpN.jpg',source:'https://x.com/songguoxiansen/status/2046476566537080849',likes:5},
  {id:232,cat:'poster',title:'A refined 2026 Silicon Valley city promotional poster with a futuristi...',tags:['en','carsonyungos'],lang:'en',prompt:'A refined 2026 Silicon Valley city promotional poster with a futuristic yet elegant atmosphere.\n\nDouble exposure composition, preserving an S-shaped sense of flowing movement. On a pure white textured background, in the lower-right corner, a miniature figure dressed in sleek modern techwear is releasing a long ribbon of luminous silver-blue light. The ribbon flows gracefully through the air, showing a soft silk-like texture, and as it drifts toward the upper-left, it magically transforms into a grand landscape of rolling hills, coastline, data streams, and illuminated urban terrain.\n\nWithin this flowing “river of light,” overlay a hand-drawn panoramic map of Silicon Valley, blending technology, nature, innovation, and California sunlight. The scene feels visionary, expansive, sophisticated, and inspiring.\n\nInclude iconic Silicon Valley and Bay Area elements: Stanford University arches, Apple Park, Google campus-inspired buildings, Meta-like glass offices, Tesla-style innovation imagery, venture capital offices on Sand Hill Road, Palo Alto tree-lined streets, San Jose skyline, the Santa Cruz Mountains, San Francisco Bay, highways, autonomous vehicles, startup labs, semiconductor patterns, AI data centers, and subtle circuit-board textures.\n\nSurrounded by soft mist, golden California light, floating clouds, and delicate digital particles. Rich colors, complex structure, highly detailed, grand and breathtaking, yet still fresh and minimal because of the large areas of white space.\n\nIn the lower-left corner, elegant typography reads “SILICON VALLEY 2026” with a vertical promotional slogan: “Where Ideas Shape Tomorrow.” Beautiful editorial layout, graceful spacing, clear and complete lettering, premium city branding poster, cinematic lighting, sophisticated details, 9:16 aspect ratio.',img:'https://pbs.twimg.com/media/HGa1gocaAAAqVzg.jpg',source:'https://x.com/carsonyungos/status/2046523198116889064',likes:1},
  {id:233,cat:'poster',title:'generate image: Selfie of Sam Altman riding a bear',tags:['en','JustinGorya'],lang:'en',prompt:'generate image: Selfie of Sam Altman riding a bear\n\nEdit prompt: Remove the background make it transparent',img:'https://pbs.twimg.com/media/HGaqvhiXoAA3SBQ.jpg',source:'https://x.com/JustinGorya/status/2046510831832006970',likes:4},
  {id:235,cat:'ui',title:'3D X Profile Breakout Illustration',tags:['zh','GoSailGlobal'],lang:'zh',prompt:'创作一幅超逼真的 3D 插画，描绘一个略微倾斜的 Twitter/X 个人资料页面，背景为简洁的灰色。保留原有的卡通头像。界面必须与真实的 X 截图相似，包含真实的布局、认证徽章、粉丝统计、个人资料横幅和推文部分。\n\n个人资料详情：\n\n一位时尚的年轻男子，有着蓬松的亮黑色短发和白皙的皮肤，从个人资料页面的右侧撕开的纸片中跃然而出。他保留了原有的面部特征，只是将表情改为自然自信的微笑。他握着撕开的纸片边缘，纸屑四处飞溅，营造出强烈的 3D 突破效果。\n\n柔和的影棚灯光、电影级的阴影、景深、超高细节、清晰的焦点、逼真的皮肤、逼真的 UI 反射、优质的构图、4K 分辨率、逼真与微妙的皮克斯风格融合。\n\n重要提示：\n\n- 请勿更改头像\n\n- 保持 X UI 界面准确\n\n- 保留原有的面部特征\n\n- 角色为男性\n\n- 仅增强笑容\n\n- 确保所有中文文字清晰易读',img:'https://pbs.twimg.com/media/HGaYpIJbIAE8rsz.jpg',source:'https://x.com/GoSailGlobal/status/2046491397424111659',likes:4},
  {id:236,cat:'character',title:'Generate a high-quality vertical "science popularization encyclopedia ...',tags:['en','pfanis'],lang:'en',prompt:'Generate a high-quality vertical "science popularization encyclopedia image" based on [Theme].  \n\n This image is not an ordinary poster, nor is it purely an illustration; it\'s a modular science information graphic that combines "atlas-like feel, encyclopedic feel, information structure, and collectible appeal." The overall style references a blend of advanced natural history atlases, modern encyclopedia pages, lifestyle knowledge cards, and highly shareable social media infographics.  Please include in the image: - A clear and beautiful main visual of the theme - Several magnified close-up details of partial features - Multiple rounded modular information sections - Clear title hierarchy and key labels - Concise yet rich encyclopedic content - Visualized ratings, key point summaries, or Top 5 modules  Content sections should automatically adapt based on the theme, prioritizing selection and reasonable combination from these directions: Basic profile, classification info, appearance features, habits/ecology, formation mechanism/structure composition, growth or usage conditions, care or maintenance tips, risks and precautions, suitable people or application scenarios, pros and cons comparison, quick rating card.  Visual requirements: Light, clean background; soft color palette; subtle shadows; refined small icons; rounded info boxes; neat typography; high information density without clutter; excellent reading experience. The overall design must feel like a genuine science encyclopedia card that can be published, read, collected, and produced in series—not like an ad graphic.  Please don\'t make it into an ordinary commercial promotional poster. Emphasize the features of "knowledge organization + modular info + atlas-style presentation.',img:'https://pbs.twimg.com/media/HGZSJzFbEAAc0IO.jpg',source:'https://x.com/pfanis/status/2046413660147314714',likes:1},
  {id:239,cat:'poster',title:'Palm Reading Detailed Report',tags:['ja','agi_aibusi'],lang:'ja',prompt:'GPT-image-2でこの手相を診断して詳細な鑑定書を作って\n生命線・知能線・感情線・運命線・太陽線・財運線・結婚線を、線の形状・濃淡・枝分かれ・起点終点まで分析すること。\n助言を重点的に高品質な占い鑑定書にまとめること。',img:'https://pbs.twimg.com/media/HGa8bFSbsAA6rpa.jpg',source:'https://x.com/agi_aibusi/status/2046530764871696750',likes:3},
  {id:240,cat:'poster',title:'Programmer Museum 2D Cartoon',tags:['zh','XiaohuiAI666'],lang:'zh',prompt:'在计算机博物馆里，一个程序员在展厅中央，正在演示C语言编程，很多参观者在围观，屏幕上的代码清晰可见。旁边的牌子写着：古法编程，现场表演。2D卡通画风，16:9',img:'https://pbs.twimg.com/media/HGaumsnbYAAxaPl.jpg',source:'https://x.com/XiaohuiAI666/status/2046515319947354603',likes:3},
  {id:243,cat:'poster',title:'Donki-Style Ad Pop Design',tags:['ja','loglogrog'],lang:'ja',prompt:'GPT Image 2を使って、OpenClawの情報を調べてドンキの広告ポップ風に実際のドンキに貼っているような感じで画像生成してください',img:'https://pbs.twimg.com/media/HGZnLqbboAAGFRB.jpg',source:'https://x.com/loglogrog/status/2046437230127034774',likes:3},
  {id:244,cat:'ui',title:'Supermarket Sale Flyer Design',tags:['ja','weel_corp'],lang:'ja',prompt:'『賑やかで魅力的なスーパーマーケットの折り込みチラシの画像。上部には「特売」の大きな文字と今週の日付。カラフルな商品写真（野菜・果物・牛肉・鮮魚）、赤枠の価格タグ、「超目玉商品」「家計応援」のキャッチ…』',img:'https://pbs.twimg.com/media/HGatbcobIAAuNfa.jpg',source:'https://x.com/weel_corp/status/2046514558064586782',likes:2},
  {id:245,cat:'poster',title:'Character Relationship Map Poster',tags:['zh','MrLarus'],lang:'zh',prompt:'请根据【主题】，生成一张高设计感的人物关系图海报。要求这张图不是普通插画，而是兼具信息可视化、叙事结构、海报设计感和作品风格还原度的人物关系图。\n\n请自动完成以下内容：\n- 识别该主题对应的作品及其核心设定\n- 提取最具代表性的 6–12 位关键人物，必要时不超过 15 位\n- 识别并展示关键人物关系，包括血缘、爱情、友情、联盟、敌对、师徒、主从、操控、背叛、秘密关系等\n- 自动按作品特点选择合适的构图方式，如主角中心型、双核心对峙型、阵营分区型、家族谱系型或时间演变型\n- 自动提炼作品的风格DNA，包括色彩、世界观符号、材质纹理、情绪氛围、排版语言和代表性元素\n- 将这些风格元素转化为人物关系图的整体视觉设计，而不是简单复制某张官方海报\n- 用不同颜色、线型、箭头区分不同关系，保证线条清晰、层次分明、不杂乱\n- 核心人物最突出，重要人物次之，次级人物弱化，形成明确视觉层级\n- 每个人物名称清晰可读，必要时可加入身份或阵营标签\n\n最终成品应满足：\n- 一眼看懂人物主次和关键关系\n- 具有明显的原作品气质与设定感\n- 兼具信息图的清晰度与海报的高级设计感\n- 画面统一、精致、完整、适合社交媒体传播或海报展示\n- 避免廉价流程图感、避免杂乱堆砌、避免信息过载',img:'https://pbs.twimg.com/media/HGXHhQcbAAAFcYA.jpg',source:'https://x.com/MrLarus/status/2046263153546174935',likes:2},
  {id:246,cat:'poster',title:'Dark Epic Cinematic Concept Poster',tags:['zh','A9Quant'],lang:'zh',prompt:'围绕【主题】自动生成一张顶级暗黑史诗概念海报 / 电影感信息图海报。\n\n唯一需要输入的变量只有：\n【主题】：___特朗普的思考____ \n\n除【主题】之外，其余全部由 AI 自动适配完成，包括但不限于：\n- 核心主体（自动判断更适合人物、守护者、战士、产品、器物、雕像、抽象象征或其他主视觉对象）\n- 中央承载结构（自动判断更适合王座、石座、祭坛、机械基座、遗迹、高台或其他支撑体）\n- 环境空间（自动判断更适合洞穴、神殿、废墟、深渊、地下宫殿、密室或其他封闭史诗空间）\n- 上方开口与光源形式（自动判断更适合月光、神光、能量束、审判之光、圣光或其他单一强光）\n- 象征元素（自动判断更适合骷髅、徽记、残碑、纹章、符文、能量环、神性符号等）\n- 色彩体系\n- 材质组合\n- 标题、副标题、辅助文案\n- 排版与整体叙事气质\n\n【总风格】\n高预算 90 年代好莱坞史诗大片海报气质，融合 cinematic matte painting、超写实摄影质感、极强明暗对比、厚重空间叙事、暗黑英雄主义与仪式感构图。整体必须像一张真正的电影主海报，而不是普通插画或电商图。\n\n【核心结构锁定】\n整张海报必须保留以下结构基因：\n1. 一个巨大、压迫感极强的黑暗封闭空间\n2. 一束从上方斜向切入的强烈体积光，作为画面的第一视觉秩序\n3. 中央偏右或光束终点位置的核心主体与承载结构\n4. 左下角作为高密度标题与信息锚点\n5. 四周保留大量纯黑或近黑负空间，形成电影感呼吸区\n\n【自动适配规则】\nAI 必须依据【主题】自动推导最适合的视觉系统：\n- 如果【主题】偏暗黑英雄、复仇、正义、孤独、宿命，则自动偏向石质王座、孤高人物、冷色神光、废墟或洞穴感空间\n- 如果【主题】偏神秘、幽灵、潜行、幻影、夜行，则自动偏向月光、迷雾、冷蓝色体积光、深渊式黑暗空间\n- 如果【主题】偏权力、统治、王者、秩序，则自动强化 throne / altar / crown-like symbol / ritual space 的表达\n- 如果【主题】偏科技、AI、未来、机械，则自动将王座和空间替换为机械神座、能量基座、金属洞窟、工业神殿等未来化形态\n- 如果【主题】偏产品、品牌、器物，则自动把核心主体替换为最合适的 hero object，并保留被神光审判式凸显的史诗构图\n\n【画布与色彩系统】\n- 背景底层必须是极深、近乎吞噬一切的黑暗空间\n- 主环境色由 AI 根据【主题】自动决定，但整体必须克制，以暗色为主\n- 强光区域色彩必须高度集中，只服务于体积光与主体高光\n- 主题色 / 强调色只能集中用于主视觉核心，不允许全画面泛滥\n- 必须建立明确的“黑暗底色 + 单一主光 + 少量主题强调色”的层级秩序\n\n【构图与视觉重力】\n- 采用强烈的斜向张力与向中心汇聚的视觉引导\n- 视觉重力从上方光源强势落下，最终压在核心主体之上\n- 主体必须处于被命运、审判、神性或权力照中的位置\n- 边缘必须自然融入黑暗，不能出现无意义背景填充\n- 所有元素必须服务于唯一的主叙事核心\n\n【材质与光影】\n- 不使用轮廓线，不使用平面化描边\n- 完全依赖体积光、阴影切割、反射、高光、雾气、粉尘、湿润岩石或其他真实材质来建构画面\n- 材质必须形成明显对比，例如：\n  粗粝岩石 / 冷硬金属 / 柔韧织物 / 古老石雕 / 湿润表面 / 尘雾光柱\n- 光束必须具有强烈 Tyndall effect，真实、厚重、可感知体积密度\n\n【排版系统】\n- 整体 80% 视觉，20% 文字\n- AI 根据【主题】自动生成主标题、副标题和底部信息块\n- 主标题应尽量简洁、有气势、有电影海报感\n- 若主题更适合中文，则优先中文；若更适合英文，则自动英文；也可双语，但必须统一\n- 主标题可沿光束垂直排布，仿佛由光本身构成\n- 左下角设置一个高密度信息模块，包括副标题、小字信息、电影 credits 风格占位文字或品牌说明\n- 文字必须锐利、干净、真实嵌入环境，不得廉价漂浮\n\n【模块结构 —— 必须严格保持 3 块】\n[MOD 1: TOP-TO-CENTER BEAM]\n从顶部开口斜向切下的巨大体积光柱，作为第一视觉通道，并承载主标题或主视觉文字。\n\n[MOD 2: CENTER-RIGHT CORE]\n位于光束终点的核心主体与承载结构，形成整张海报的权力中心 / 命运中心 / 叙事中心。\n\n[MOD 3: BOTTOM-LEFT TEXT]\n位于左下角负空间中的高密度排版区，包含副标题、说明文字、credits 风格信息块、品牌信息或活动信息。\n\n【作者署名】\n在底部角落自然加入作者署名：\n@a9quant\n署名要小而清晰，精致、克制、高级，不喧宾夺主，像正式电影概念海报或艺术作品落款。\n\n【输出要求】\n输出为单张统一构图海报。\n所有视觉系统必须内部一致，不能有风格污染。\n画面必须具备：暗黑感、史诗感、压迫感、仪式感、命运感、电影完成度。\n最大细节密度，超清，电影级，印刷级，高端成片质感。',img:'https://pbs.twimg.com/media/HGWmfbHbsAAGkvK.jpg',source:'https://x.com/A9Quant/status/2046224777208361126',likes:2},
  {id:247,cat:'poster',title:'Seal Escaping Tax Platforms (Video)',tags:['ja','seedsbiz'],lang:'ja',prompt:'アザラシが重税プラットフォーマーから逃げている映像を作って。',img:'',source:'https://x.com/seedsbiz/status/2046114427972600131',likes:2},
  {id:249,cat:'poster',title:'Character Face from Chaotic Notes',tags:['ja','loglogrog'],lang:'ja',prompt:'# 混沌としたメモ書き・記号の集合体からキャラクターの顔を浮かび上がらせるアート\n\n--- スタイル\n- 白い紙の上に黒インクで描かれた大量の手書きメモ、数式、記号、ランダムな線。\n- 紙いっぱいに散らばる書き殴り風のカオス。\n- 所々に赤インクの強調（ライン、塗り潰し、マーカー風の塊）。\n- アナログのノート落書きのような質感。\n\n--- 構図\n- ランダムなメモや記号が全体を覆い尽くす。\n- 黒インクの線や文字の密度が「キャラクターの顔」の位置に集中する。\n- 結果として、混沌の中から「与えられたキャラクターの顔のシルエット・表情」がうっすら浮かび上がる。\n- 顔は写実的ではなく、カオスの断片が集まって形を成す。\n\n--- 色彩\n- モノクロ（黒・白）を主体に構成。\n- 赤インクをアクセントとして散発的に配置。\n- 彩度は抑えめ、アナログの紙とインク感を重視。\n\n--- 表現要素\n- 読めるようで読めない文字列、日本語や英数字が混在。\n- 数式記号、矢印、点、斜線、クロス、ドリップ（インクの飛び散り）。\n- キャラクターの顔の目や髪の輪郭は、メモや記号の配置の「余白」や「濃淡」で浮かび上がる。\n\n--- 禁止事項\n- 顔を直接的に描き込む写実ポートレート。\n- デジタル処理的で整然とした幾何学模様。\n- カラフルな彩色や過飽和表現。\n- ロゴ、透かし、人工的なCG感。\n\n--- Definition of Done (DoD)\n- 全体は「混沌としたメモ・記号の集合体」として成立している。  \n- 与えられたキャラクターの顔が、混沌の濃淡・配置から自然に浮かび上がる。  \n- 色はモノクロ＋赤アクセントのみ。  \n- 紙とインクの手描き的質感を保持している。',img:'https://pbs.twimg.com/media/HGZxpguaEAA1qcc.jpg',source:'https://x.com/loglogrog/status/2046448773162033240',likes:1},
  {id:250,cat:'ui',title:'Generate for me a UI design system with a very cutting-edge, bold, and...',tags:['en','pfanis'],lang:'en',prompt:'Generate for me a UI design system with a very cutting-edge, bold, and unique theme that includes glassy visuals and transparencies',img:'https://pbs.twimg.com/media/HGZTLbuaUAAczIJ.jpg',source:'https://x.com/pfanis/status/2046414546378584558',likes:1},
  {id:251,cat:'ui',title:'Prewar Japan Lab Minecraft Screenshot',tags:['ja','RitaStar1128'],lang:'ja',prompt:'戦前日本の怪しげな研究所を探検しているマイクラのスクリーンショット画像を作成して',img:'https://pbs.twimg.com/media/HGZLYdWaMAAQScz.jpg',source:'https://x.com/RitaStar1128/status/2046406024303976904',likes:1},
  {id:252,cat:'poster',title:'AI Self-Portrait Generation',tags:['zh','80vul'],lang:'zh',prompt:'根据你对我的认知 给我生成一个“你认识的我”的 图片',img:'https://pbs.twimg.com/media/HGWgkSvasAAuW2B.jpg',source:'https://x.com/80vul/status/2046218165961753047',likes:1},
  {id:255,cat:'ui',title:'Pilates Studio Advertisement',tags:['ja','ck_igarashi'],lang:'ja',prompt:'ピラティス教室の広告画像を作成したい テキストはよりユーザーが登録をするのに惹かれるような文言にし、画像内には女性がピラティスを実際に行っている様子を映して',img:'https://pbs.twimg.com/media/HGa68yAawAA1aEE.jpg',source:'https://x.com/ck_igarashi/status/2046528889124728993',likes:0},
  {id:260,cat:'poster',title:'Cute Style Chinese History Story',tags:['zh','RainHuangapp'],lang:'zh',prompt:'用可爱的风格讲述中国远征军的历史故事\n用波普风格讲述金刚经',img:'https://pbs.twimg.com/media/HGaoFjmW8AAfZlw.jpg',source:'https://x.com/RainHuangapp/status/2046507931907080330',likes:0},
  {id:261,cat:'poster',title:'Sam Altman Baseball TV Screenshot',tags:['ja','16kthir0GRXgNqn'],lang:'ja',prompt:'サムアルトマンがメジャーリーガーでバットを構えている。よくあるようなテレビ画面の構図',img:'https://pbs.twimg.com/media/HGanmTua8AAnw3k.jpg',source:'https://x.com/16kthir0GRXgNqn/status/2046507362266259832',likes:0},
  {id:262,cat:'ui',title:'A 9:16 vertical version, high-detail realistic style Chinese TikTok li...',tags:['en','Shinning1010'],lang:'en',prompt:'A 9:16 vertical version, high-detail realistic style Chinese TikTok live screenshot, Elon Musk is talking to the mobile phone camera in the live broadcast room, excited, smiling, and the live atmosphere is warm and real. He held a white handwritten sign in one hand, which clearly said: "Thank you Shinning". There are obvious Chinese TikTok interface elements in the live broadcast screen, including likes, comments and share icons arranged vertically on the right, scrolling Chinese bullet screens and interactive comments below, and the "live broadcast" logo at the top, which looks like a real mobile phone screenshot. There is an eye-catching gift prompt special effect in the screen: "Shinning sent TikTok No. 1", with gift animation light effect and platform-style prompt box. Musk is in a professional live broadcast environment, with a mobile phone holder, a ring fill light and a desktop microphone in front of him. The background is a modern technology live broadcast room with bright lights and a slight neon atmosphere. The composition is real and natural, like the ongoing live screenshot of the Chinese short video platform. The interface information is rich but not messy, the characters are clear, the expression is vivid, the details are rich, the sense of real photography, the depth of field, high definition, cinematic, photorealistic, realistic livestream screenshot, social media UI, Chinese Douyin live room, detailed lighting, natural skin texture.\n\nNegative prompts:\n\nLow definition, blur, cartoon, illustration, too strong CG sense, two-dimensional, deformed fingers, wrong text, scrambled code, multiple mobile phones, multiple brands, character repetition, face collapse, facial features distortion, excessive skin polishing, overexposure, too dark, messy background, wrong UI, non-Chinese short video interface, too many English bullet screens, gift special effects are not obvious, cropping error, proportional error\n\nSupplementary reinforcement words:\n\nReal mobile phone screen recording screenshot feeling, the live broadcast UI is complete, the gift prompt box conforms to the style of the Chinese short video platform, the Chinese comment area is active, the number of people online in the live broadcast room is clearly displayed, and the time, power and signal bar are visible.',img:'https://pbs.twimg.com/media/HGaiU_8XoAAAkaS.jpg',source:'https://x.com/Shinning1010/status/2046501587762188535',likes:0},
  {id:263,cat:'ui',title:'Celebrity Douyin Livestream Screenshot',tags:['zh','kylegeeks'],lang:'zh',prompt:'9:16 的图片比例，生成一张抖音直播的截图，里面是 刘亦菲 在直播，刘亦菲 手里拿着牌子，牌子里写着 今晚直播，欢迎来参亦菲畅聊！',img:'https://pbs.twimg.com/media/HGaNNPeb0AEXZ5K.jpg',source:'https://x.com/kylegeeks/status/2046479783765397629',likes:0},
  {id:264,cat:'ui',title:'Cyberpunk Neon UI Design System',tags:['zh','AZLnfvp'],lang:'zh',prompt:'用未来都市风格生成UI设计系统，灵感来自赛博朋克城市夜景，包含霓虹灯、玻璃建筑反射、高对比光影，配色以紫色、蓝色、粉色霓虹为主，设计网页Dashboard、移动端界面、卡片、按钮、控件等，视觉炫酷、层次丰富、科技感极强',img:'https://pbs.twimg.com/media/HGaD4PcbUAAOTRf.jpg',source:'https://x.com/AZLnfvp/status/2046468976092533180',likes:0},
  {id:265,cat:'ui',title:'counter strike in game screenshot, mixed with Terraria',tags:['en','yssrski'],lang:'en',prompt:'counter strike in game screenshot, mixed with Terraria',img:'https://pbs.twimg.com/media/HGZPY4FbAAAljq3.jpg',source:'https://x.com/yssrski/status/2046410519595348397',likes:0},
  {id:266,cat:'poster',title:'Science Encyclopedia Infographic',tags:['zh','alanlovelq'],lang:'zh',prompt:'请根据【主题】生成一张高质量竖版「科普百科图」。 \n\n这张图不是普通海报，也不是单纯插画，而是一张兼具“图鉴感、百科感、信息结构感、收藏感”的模块化科普信息图。整体风格参考高级博物图鉴、现代百科书页、生活方式知识卡和社交媒体高传播信息图的结合。\n\n请让画面包含：\n- 一个清晰漂亮的主题主视觉\n- 若干局部特征放大细节\n- 多个圆角模块化信息分区\n- 清楚的标题层级与重点标签\n- 简洁但丰富的百科内容\n- 可视化评分、要点总结或Top 5模块\n\n内容栏目请根据主题自动适配，优先从这些方向中选择并合理组合：\n基础档案、分类信息、外观特征、习性/生态、形成机制/结构组成、生长或使用条件、养护或维护建议、风险与注意事项、适合人群或适用场景、优缺点对比、快速评分卡。\n\n视觉要求：\n浅色干净背景，柔和配色，轻阴影，精致小图标，圆角信息框，整洁排版，信息密度高但不拥挤，阅读体验好。整体必须像真正可以发布、阅读、收藏、系列化生产的科普百科卡，而不是广告图。\n\n请不要做成普通商业宣传海报。要突出“知识整理 + 模块信息 + 图鉴式展示”的特征。',img:'https://pbs.twimg.com/media/HGYyHmBaQAA6qFD.jpg',source:'https://x.com/alanlovelq/status/2046378199681257920',likes:0},
  {id:268,cat:'ui',title:'Recipe Step-by-Step Flowchart',tags:['zh','Kurt_Rousey466'],lang:'zh',prompt:'帮我制作辣椒炒肉这道菜的详细制作流程图，真实风格，适用于小红书图文比例',img:'https://pbs.twimg.com/media/HGXNeVCaAAQ7dMa.jpg',source:'https://x.com/Kurt_Rousey466/status/2046267707881029934',likes:0},
  {id:269,cat:'poster',title:'Epic Concept Movie Poster',tags:['zh','A9Quant'],lang:'zh',prompt:'请围绕【主题】自动生成一张顶级概念海报 / 信息图式电影海报。\n\n唯一输入变量只有：\n【主题】：__中国历史上的皇帝排名_         \n\n要求 AI 根据这个主题，自动推导并统一设计以下全部视觉系统，不需要我额外指定：\n- 核心主体（可以自动判断更适合人物、产品、建筑、器物、符号、场景或抽象意象）\n- 底部支撑结构\n- 上方悬浮符号或精神象征\n- 场景包裹元素\n- 隐喻系统\n- 色彩层级\n- 材质对比\n- 光影逻辑\n- 标题、副标题、辅助文案\n- 品牌感与高级感表达方式\n\n最终画面必须是：\n一张震撼、精密、统一、电影级、超高细节、可用于高端印刷的概念主视觉海报。\n\n【总风格】\n超写实 3D 商业 CGI 渲染，融合电影级布光、奢侈品视觉语言、未来感概念设计与史诗级构图。画面必须具有“唯一主视觉核心”，不能杂乱，不能像拼贴，不能像普通电商海报。\n\n【自动推导规则】\nAI 必须依据【主题】自动决定最合适的：\n1. 核心视觉隐喻\n2. 主体类型与姿态\n3. 支撑结构形式\n4. 悬浮元素形式\n5. 场景外壳与空间氛围\n6. 主色、辅色、强调色\n7. 材质组合\n8. 文字气质与版式风格\n\n例如：\n- 如果主题偏权力、秩序、资本、统治，则自动偏向王座、冠冕、机械、神殿、红幕、金属、权力结构\n- 如果主题偏科技、AI、芯片、未来，则自动偏向机械结构、能量核心、光束、深色金属、全息感\n- 如果主题偏奢侈品、高定、稀缺、收藏，则自动偏向珠宝、镜面材质、黑金体系、展台、博物馆式布光\n- 如果主题偏人物、IP、角色，则自动以人物为主视觉核心，并自动匹配对应世界观与象征系统\n- 如果主题偏城市、文明、史诗、命运，则自动转化为宏大叙事型空间结构与仪式感场景\n\n【构图规则】\n- 绝对高级感\n- 强烈中心秩序，整体统一\n- 允许中轴对称或接近中轴的史诗级构图\n- 视觉重力明确，从上到下形成清晰的层级落点\n- 边缘负空间干净、克制、有呼吸感\n- 不允许无意义装饰，不允许风格污染，不允许多个系统互相打架\n\n【视觉质量】\n- 超高细节\n- 体积光清晰\n- 材质真实\n- 反射、折射、阴影、雾气、景深自然\n- 每个元素都像经过工业级视觉总监审美控制\n- 整体达到高端品牌 campaign key visual / luxury invitation poster / conceptual editorial poster 水准\n\n【排版系统】\n- 整体为 90% 视觉，10% 文字\n- AI 根据【主题】自动生成最匹配的主标题和副标题\n- 标题必须简洁、锋利、有气势\n- 文案分布在安全负空间内，不压主体\n- 若主题适合中文，则优先生成中文标题；若主题更适合英文，则自动生成英文标题；也可中英结合，但必须统一高级\n- 文字必须尽量少而准，不要堆字\n\n【署名要求】\n在画面底部角落自然加入作者署名：\n@a9quant\n署名要小，但清晰、精致、高级，不喧宾夺主，像顶级视觉作品中的正式作者落款。\n\n【输出要求】\n输出为单张统一构图海报。\n自动根据【主题】完成全部视觉决策。\n画面必须具备史诗感、秩序感、控制力、仪式感、商业完成度。\n最大细节密度，超清，电影级，印刷级，高端成片质感。',img:'https://pbs.twimg.com/media/HGWoYypbYAE7oiM.jpg',source:'https://x.com/A9Quant/status/2046228485841334559',likes:0},
  {id:270,cat:'poster',title:'Graffiti Sketch Style Illustration',tags:['zh','opc_8838'],lang:'zh',prompt:'以涂鸦速写风表现【一个厉害的AI builder】，整体呈现快速勾勒、自由变形、即兴手绘与草稿式的视觉效果。线条随手、夸张、可粗细不一，略显凌乱但具有节奏和表现力，强调概括、夸张、趣味和随性，而不是严谨写实或精细刻画。  颜色采用粗糙、干刷感明显的块面表现，可保留不均匀的涂抹痕迹、刷痕、飞白与覆盖感，色彩根据【主题/主体】自动适配，但整体保持涂鸦式、速写式、概括式的表达。不要透明水彩晕染效果，不要细腻水彩过渡，不要纸纹理，不要柔和雾化，不要梦幻质感。  背景以留白为主，保持简洁、轻松、未完成感和设计感，可加入少量辅助性符号、箭头、记号、圈画、重复线、随手写的文字或其他涂鸦元素，以增强速写本或随笔式视觉语言，但不可过于拥挤，不可破坏主体和留白气质。  画面内容不需要预先写清楚，由【一个厉害的AI builder】自动推演并生成最适合的主体形象、动作、相关元素、符号或简化场景，整体保持统一的涂鸦速写风和夸张概括的表现方式，避免复杂写实背景和过度铺陈。 画面中需自然加入专属签名"BlanPlan"，作为画面的一部分，位置低调但清晰，可放在左下角、右下角或标题附近，风格需与整体版式统一，像作品署名或设计落款；签名字体精致、克制、高级，不可过大，不可破坏主体构图，不可显得突兀或廉价。',img:'https://pbs.twimg.com/media/HGVtZCHaEAAGxYP.jpg',source:'https://x.com/opc_8838/status/2046162334440448339',likes:0},
  {id:271,cat:'ui',title:'Viral Social Media Collage',tags:['zh','alanlovelq'],lang:'zh',prompt:'1、生成特朗普和金正恩在抖音直播间打PK的截图  \n2、生成不知火舞的小红书主页截图  \n3、生成图片: 手写在教室黑板上的出师表全文，真实感的粉笔字迹，晴朗白天用iPhone手机实拍  \n4、生成图片: T-800机器人的淘宝商品详情页，展示: 机器人的正面侧面背面三视图， 产品价格， 产品细节， 功能和使用场景等',img:'https://pbs.twimg.com/media/HGUGld9bAAAUe_s.jpg',source:'https://x.com/alanlovelq/status/2046048929490612464',likes:0}
];

const LIB_STATE = { cat: 'all', search: '' };

function initLibrary() {
  renderLibrary();

  $$('.lib-cat').forEach(btn => {
    btn.onclick = () => {
      LIB_STATE.cat = btn.dataset.cat;
      $$('.lib-cat').forEach(b => b.classList.toggle('active', b.dataset.cat === LIB_STATE.cat));
      renderLibrary();
    };
  });

  const searchEl = $('#lib-search');
  if (searchEl) {
    searchEl.oninput = (e) => {
      LIB_STATE.search = e.target.value.toLowerCase();
      renderLibrary();
    };
  }

  // Event delegation sur le grid (robuste pour innerHTML dynamique)
  const libGrid = $('#lib-grid');
  if (libGrid) {
    libGrid.addEventListener('click', (e) => {
      const useBtn  = e.target.closest('[data-lib-use]');
      const copyBtn = e.target.closest('[data-lib-copy]');
      if (useBtn)  useLibPrompt(parseInt(useBtn.dataset.libUse, 10));
      if (copyBtn) copyLibPrompt(parseInt(copyBtn.dataset.libCopy, 10));
    });
  }

  // Exposition globale en secours
  window.useLibPrompt  = useLibPrompt;
  window.copyLibPrompt = copyLibPrompt;
}

function renderLibrary() {
  const grid = $('#lib-grid');
  const countEl = $('#lib-count');
  if (!grid) return;

  const q = LIB_STATE.search;
  const cat = LIB_STATE.cat;

  const filtered = PROMPT_LIBRARY.filter(p => {
    if (cat !== 'all' && p.cat !== cat) return false;
    if (q) {
      const haystack = (p.title + ' ' + p.prompt + ' ' + (p.tags || []).join(' ')).toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} prompt${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="text-muted text-center" style="padding:24px">Aucun résultat</p>';
    return;
  }

  // Construire les cartes
  const cards = filtered.map(p => {
    const cm = CAT_META[p.cat] || CAT_META.all;
    const preview = p.prompt.length > 110 ? p.prompt.slice(0, 110) + '…' : p.prompt;
    const promptLenLabel = p.prompt.length > 500 ? ' · 📝 Long' : p.prompt.length > 200 ? '' : ' · ⚡ Court';
    const langBadge = p.lang === 'zh' ? '<span class="lib-tag" style="background:rgba(220,50,50,0.15);color:#e05">🇨🇳</span>' :
                    p.lang === 'ja' ? '<span class="lib-tag" style="background:rgba(50,50,220,0.12);color:#55e">🇯🇵</span>' : '';
    const tagsHtml = langBadge + (p.tags || []).filter(t => t !== p.lang).slice(0, 3).map(t => `<span class="lib-tag">${escapeHtml(t)}</span>`).join('');
    const imgHtml = p.img ? `<img class="lib-card-img" src="${escapeHtml(p.img)}" loading="lazy" alt="" onerror="this.style.display='none'" />` : '';
    const sourceHtml = p.source ? `<a class="lib-source-link" href="${escapeHtml(p.source)}" target="_blank" rel="noopener">🔗 Source${p.likes ? ` · ${p.likes} ❤` : ''}</a>` : '';
    return { id: p.id, html: `<div class="lib-card">
  <div class="lib-card-header">
    <span class="lib-cat-badge" style="background:${cm.color}">${cm.icon} ${escapeHtml(cm.name)}${promptLenLabel}</span>
    <span class="lib-card-title">${escapeHtml(p.title)}</span>
  </div>
  ${imgHtml}
  <p class="lib-prompt-preview">${escapeHtml(preview)}</p>
  <div class="lib-tags">${tagsHtml}</div>
  ${sourceHtml}
  <div class="lib-card-actions">
    <button type="button" class="lib-use-btn btn btn-primary btn-small flex-1">✨ Utiliser</button>
    <button type="button" class="lib-copy-btn btn btn-secondary btn-small" title="Copier le prompt">📋</button>
  </div>
</div>` };
  });

  grid.innerHTML = cards.map(c => c.html).join('');

  // Attacher les listeners directement sur chaque bouton après rendu
  const cardEls = grid.querySelectorAll('.lib-card');
  cardEls.forEach((el, i) => {
    const id = filtered[i].id;
    const useBtn  = el.querySelector('.lib-use-btn');
    const copyBtn = el.querySelector('.lib-copy-btn');
    if (useBtn)  useBtn.addEventListener('click',  () => useLibPrompt(id));
    if (copyBtn) copyBtn.addEventListener('click', () => copyLibPrompt(id));
  });
}

function useLibPrompt(id) {
  const p = PROMPT_LIBRARY.find(x => x.id === id);
  if (!p) { showToast('❌ Prompt introuvable (id=' + id + ')'); return; }

  const promptEl = $('#prompt-input');
  const negEl    = $('#negative-input');

  if (promptEl) {
    promptEl.value = p.prompt;
    // Feedback visuel sur la textarea
    promptEl.style.transition = 'box-shadow 0.3s';
    promptEl.style.boxShadow  = '0 0 0 3px var(--accent)';
    setTimeout(() => { promptEl.style.boxShadow = ''; }, 1500);
  }
  if (negEl && p.neg) negEl.value = p.neg;

  switchTab('generate');

  // Scroller vers la textarea
  setTimeout(() => {
    if (promptEl) promptEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 150);

  const langLabel = p.lang === 'zh' ? ' 🇨🇳 Prompt en chinois' :
                    p.lang === 'ja' ? ' 🇯🇵 Prompt en japonais' : '';
  showToast('✨ Chargé : ' + p.title + langLabel);
}

function copyLibPrompt(id) {
  const p = PROMPT_LIBRARY.find(x => x.id === id);
  if (!p) { showToast('❌ Prompt introuvable'); return; }
  navigator.clipboard.writeText(p.prompt)
    .then(() => showToast('📋 Copié ! (' + p.prompt.length + ' chars)'))
    .catch(() => {
      // Fallback sans clipboard API
      const ta = document.createElement('textarea');
      ta.value = p.prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('📋 Prompt copié !');
    });
}


// ══════════════════════════════════════════════════════════════
// PORTRAIT / PERSONNES TAB
// ══════════════════════════════════════════════════════════════

const PORTRAIT_PRESETS = {
  portrait: [
    { label: '🖼️ Peinture huile',   prompt: 'Transform this person into an oil painting portrait, classical museum style, rich brushstrokes, warm colors, Rembrandt lighting' },
    { label: '🎌 Anime',             prompt: 'Transform this person into a high-quality anime character portrait, Studio Ghibli inspired, large detailed eyes, clean vibrant lines' },
    { label: '💧 Aquarelle',         prompt: 'Transform this person into a watercolor portrait, soft color washes, artistic paper texture, dreamy delicate atmosphere' },
    { label: '✏️ Dessin fusain',     prompt: 'Transform this person into a fine art charcoal drawing portrait, dramatic contrast, expressive strokes, black and white' },
    { label: '💥 Style BD',          prompt: 'Transform this person into a comic book portrait, Marvel style, bold outlines, halftone dots, vibrant flat colors, hero feel' },
    { label: '📸 Hyperréaliste',     prompt: 'Transform this person into an ultra-realistic portrait photograph, professional studio lighting, 8K detail, magazine quality' },
    { label: '🎨 Renaissance',       prompt: 'Transform this person into a Renaissance portrait painting, Leonardo da Vinci or Raphael style, dramatic chiaroscuro, classical composition' },
    { label: '🌈 Pop Art',           prompt: 'Transform this person into a pop art portrait, Andy Warhol style, bold flat neon colors, silk-screen print effect' },
    { label: '🎬 Cinématique',       prompt: 'Transform this person into a cinematic portrait, Hollywood movie still, dramatic rim lighting, shallow depth of field' },
    { label: '🌸 Illustration',      prompt: 'Transform this person into a beautiful editorial illustration, modern flat art style, bold palette, graphic design quality' },
  ],
  character: [
    { label: '🦸 Super-héros',       prompt: 'Transform this person into a Marvel superhero, wearing a detailed superhero costume, heroic confident pose, dramatic comic book style' },
    { label: '⚔️ Chevalier',         prompt: 'Transform this person into a medieval knight in shining armor, holding a sword, epic fantasy castle background, cinematic lighting' },
    { label: '🚀 Astronaute',        prompt: 'Transform this person into a NASA astronaut in a spacesuit, floating in space, Earth and stars visible in background, realistic' },
    { label: '⚡ Jedi / Sith',       prompt: 'Transform this person into a Jedi or Sith from Star Wars, holding a glowing lightsaber, dramatic atmospheric lighting, epic atmosphere' },
    { label: '🪖 Viking',            prompt: 'Transform this person into a powerful Norse Viking warrior, wearing fur cloak and metal armor, dramatic fjord background' },
    { label: '🧝 Elfe fantasy',      prompt: 'Transform this person into a beautiful fantasy elf, pointed ears, flowing elvish garments, glowing magical forest background' },
    { label: '🗡️ Samouraï',          prompt: 'Transform this person into a Japanese samurai warrior in traditional yoroi armor, cherry blossom petals, cinematic composition' },
    { label: '🧙 Sorcier',           prompt: 'Transform this person into a powerful wizard or witch, wearing a dark robe, magical glowing staff, mystical spell effects around them' },
    { label: '🏎️ Pilote F1',         prompt: 'Transform this person into a Formula 1 racing driver wearing a racing suit, helmet under arm, pit lane or podium background' },
    { label: '👔 PDG Tech',          prompt: 'Transform this person into a powerful tech billionaire CEO, sharp tailored suit, modern glass office, authoritative professional portrait' },
  ],
  scene: [
    { label: '🌙 Lune',             prompt: 'Place this person on the lunar surface, NASA spacesuit, Earth rising above the horizon in the black starry sky, ultra-realistic' },
    { label: '🏝️ Plage tropicale',  prompt: 'Place this person on a paradise tropical beach, turquoise water, white sand, swaying palm trees, warm golden hour light' },
    { label: '🗼 Tokyo nuit',       prompt: 'Place this person in the neon-lit streets of Tokyo at night, rain reflections, glowing signs in Japanese, cinematic atmosphere' },
    { label: '🏔️ Montagne',         prompt: 'Place this person on a dramatic mountain summit above the clouds, golden sunrise light, epic wide landscape in background' },
    { label: '🌲 Forêt magique',    prompt: 'Place this person in an enchanted fantasy forest, magical glowing fireflies, ethereal mist, rays of light through ancient trees' },
    { label: '🗽 New York',         prompt: 'Place this person in New York City, iconic skyline with skyscrapers in background, Brooklyn Bridge or Central Park, cinematic golden hour' },
    { label: '🗼 Paris',            prompt: 'Place this person in romantic Paris, Eiffel Tower beautifully lit in the background, soft Parisian light, elegant atmosphere' },
    { label: '🏜️ Désert',           prompt: 'Place this person in a vast Sahara desert at golden hour, dramatic sand dunes stretching to the horizon, warm orange tones' },
    { label: '🐠 Sous l\'eau',      prompt: 'Place this person in a magical underwater scene, colorful tropical fish swimming around, coral reef, turquoise light from above' },
    { label: '🏰 Château médiéval', prompt: 'Place this person in front of a majestic medieval castle, dramatic stormy sky, green rolling hills, epic historical atmosphere' },
  ],
  style: [
    { label: '🤖 Cyberpunk',        prompt: 'Dress this person in futuristic cyberpunk fashion, neon-lit city background, tech augmentations, rain-slicked streets, Blade Runner aesthetic' },
    { label: '🌸 Cottagecore',      prompt: 'Dress this person in cottagecore style, flowing floral dress, flower crown, soft warm natural light, cozy English countryside' },
    { label: '💿 Y2K Rétro',        prompt: 'Dress this person in Y2K early-2000s fashion, metallic fabrics, butterfly clips, platform shoes, nostalgic pop star aesthetic' },
    { label: '🎌 Harajuku',         prompt: 'Dress this person in bold Harajuku street fashion from Tokyo, colorful eclectic outfit, layered accessories, Takeshita Street vibe' },
    { label: '🥂 Mode parisienne',  prompt: 'Dress this person in elegant Parisian high fashion, chic French style, timeless sophisticated outfit, soft Parisian light background' },
    { label: '📚 Dark Academia',    prompt: 'Dress this person in dark academia aesthetic, vintage tweed blazer, high-waisted trousers, Oxford setting, moody warm tones' },
    { label: '🌺 Bohème',           prompt: 'Dress this person in boho-chic fashion, flowing maxi dress, earthy tones, layered jewelry, golden hour festival aesthetic' },
    { label: '⚽ Streetwear',       prompt: 'Dress this person in high-end streetwear, Nike or Jordan brand, oversized hoodie, rare sneakers, urban city background' },
    { label: '🌑 Gothique',         prompt: 'Dress this person in elegant gothic fashion, dark velvet clothing, dramatic makeup, Victorian architecture background, moody atmosphere' },
    { label: '🩺 Médecin futur',    prompt: 'Dress this person as a futuristic doctor or scientist, white high-tech lab coat, holographic displays, clean clinical sci-fi setting' },
  ],
  video: [
    { label: '✨ Animation douce',   prompt: 'gentle smooth animation, subtle natural movement, lifelike breathing' },
    { label: '💃 Danse',             prompt: 'dancing gracefully with fluid smooth choreography, rhythmic joyful movement' },
    { label: '😊 Expressions',       prompt: 'natural facial micro-expressions, warm smile, eyes blinking, head slight tilt' },
    { label: '💨 Vent cheveux',      prompt: 'hair blowing gently in the breeze, soft natural wind movement, serene' },
    { label: '🎬 Dolly cinéma',      prompt: 'slow cinematic dolly push-in, dramatic lighting shift, movie quality' },
    { label: '🌊 Fond animé',        prompt: 'background in motion, bokeh lights moving, person stays still, depth effect' },
  ],
};

const portraitState = {
  photo: null,
  mode: 'portrait',
  presetPrompt: '',
  provider: 'openrouter',   // 'openrouter' | 'openai' | 'replicate'
  isGenerating: false,
};

const PORTRAIT_PROVIDER_HINTS = {
  openrouter: 'GPT-Image-2 via OpenRouter — haute qualité (1-3 min)',
  openai:     'GPT-Image-2 en accès direct OpenAI — meilleure précision',
  replicate:  'Stable Diffusion img2img via Replicate — rapide',
};


function showPortraitSpinner(show) {
  const spinner  = $('#portrait-spinner');
  const placeholder = $('#portrait-placeholder');
  const img      = $('#portrait-result-img');
  if (show) {
    if (spinner)     spinner.classList.remove('hidden');
    if (placeholder) placeholder.classList.add('hidden');
    if (img)         img.classList.add('hidden');
  } else {
    if (spinner) spinner.classList.add('hidden');
  }
}

function showPortraitResult(imageUrl) {
  const img         = $('#portrait-result-img');
  const placeholder = $('#portrait-placeholder');
  const spinner     = $('#portrait-spinner');
  if (img) {
    img.src = imageUrl;
    img.classList.remove('hidden');
    img.onclick = () => {
      // Pinch-zoom compatible
      const zoom = $('#zoom-modal');
      const zoomImg = $('#zoom-image');
      if (zoom && zoomImg) { zoomImg.src = imageUrl; zoom.classList.remove('hidden'); }
    };
  }
  if (placeholder) placeholder.classList.add('hidden');
  if (spinner)     spinner.classList.add('hidden');
}


// ========================
// BANANAPOD
// ========================

function initBananaPod() {
  const canvas   = $('#bp-canvas');
  if (!canvas) return;

  const ctx               = canvas.getContext('2d');
  const uploadZone        = $('#bp-upload-zone');
  const sourcePreviewWrap = $('#bp-source-preview-wrap');
  const sourcePreview     = $('#bp-source-preview');
  const removeSourceBtn   = $('#bp-remove-source');
  const generateBtn       = $('#bp-generate-btn');
  const resultsEl         = $('#bp-results');
  const promptEl          = $('#bp-prompt');
  const canvasHint        = $('#bp-canvas-hint');
  const bpModelSelect     = $('#bp-model-select');

  // ── BananaPod state ───────────────────────────────────
  const bp = {
    mode:           'sketch',   // sketch | edit | style
    tool:           'brush',    // brush | eraser
    brushSize:      8,
    brushColor:     '#222222',  // dark on white canvas
    bgColor:        '#ffffff',  // canvas background (white for sketch)
    drawing:        false,
    lastX:          0,
    lastY:          0,
    style:          '',
    sourceImageB64: null,
    generating:     false,
  };

  // ── Init canvas (white background) ────────────────────
  function fillCanvas(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  fillCanvas(bp.bgColor);

  // ── Populate model selector ───────────────────────────
  if (bpModelSelect && bpModelSelect.options.length === 0) {
    Object.entries(MODELS).forEach(([name, m]) => {
      if (!m.openrouter_id) return;
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name + (m.description ? '  —  ' + m.description : '');
      if (name === 'Nano Banana (Flash)') opt.selected = true;
      bpModelSelect.appendChild(opt);
    });
  }

  // ── Mode buttons ──────────────────────────────────────
  $$('.bp-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.bp-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      bp.mode = btn.dataset.bpMode;
      applyModeDefaults();
      updateModeUI();
    });
  });

  function applyModeDefaults() {
    if (bp.mode === 'sketch') {
      bp.bgColor    = '#ffffff';
      bp.brushColor = '#222222';
      fillCanvas(bp.bgColor);
      if (colorEl) colorEl.value = bp.brushColor;
    } else if (bp.mode === 'edit') {
      // Red mask brush for edit mode
      bp.brushColor = '#ff2222';
      if (colorEl) colorEl.value = bp.brushColor;
    }
  }

  function updateModeUI() {
    const needsSource = (bp.mode === 'edit' || bp.mode === 'style');
    const hasSource   = !!bp.sourceImageB64;
    const showCanvas  = (bp.mode !== 'style');

    if (uploadZone)        uploadZone.classList.toggle('hidden', !needsSource || hasSource);
    if (sourcePreviewWrap) sourcePreviewWrap.classList.toggle('hidden', !hasSource);
    const cw = $('#bp-canvas-wrap');
    if (cw) cw.classList.toggle('hidden', !showCanvas);
    if (canvasHint) {
      canvasHint.textContent = bp.mode === 'edit'
        ? 'Peins en rouge les zones à modifier 🖊️'
        : 'Esquisse ton idée sur le canvas 🖊️';
      canvasHint.classList.toggle('hidden', bp.mode === 'style');
    }
  }

  // ── Tool buttons ──────────────────────────────────────
  const brushBtn  = $('#bp-tool-brush');
  const eraserBtn = $('#bp-tool-eraser');
  const sizeEl    = $('#bp-brush-size');
  const colorEl   = $('#bp-brush-color');
  const clearBtn  = $('#bp-clear-btn');

  if (colorEl) colorEl.value = bp.brushColor;

  if (brushBtn) brushBtn.addEventListener('click', () => {
    bp.tool = 'brush';
    brushBtn.classList.add('active');
    if (eraserBtn) eraserBtn.classList.remove('active');
  });
  if (eraserBtn) eraserBtn.addEventListener('click', () => {
    bp.tool = 'eraser';
    eraserBtn.classList.add('active');
    if (brushBtn) brushBtn.classList.remove('active');
  });
  if (sizeEl)  sizeEl.addEventListener('input',  e => { bp.brushSize  = parseInt(e.target.value, 10); });
  if (colorEl) colorEl.addEventListener('input', e => { bp.brushColor = e.target.value; });
  if (clearBtn) clearBtn.addEventListener('click', () => {
    fillCanvas(bp.bgColor);
    showToast('Canvas effacé');
  });

  // ── Drawing ───────────────────────────────────────────
  function getPos(e) {
    const rect   = canvas.getBoundingClientRect();
    const scaleX = canvas.width  / rect.width;
    const scaleY = canvas.height / rect.height;
    const src    = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * scaleX,
      y: (src.clientY - rect.top)  * scaleY,
    };
  }

  function paintDot(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, bp.brushSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = bp.tool === 'eraser' ? bp.bgColor : bp.brushColor;
    ctx.fill();
  }

  function paintLine(x0, y0, x1, y1) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = bp.tool === 'eraser' ? bp.bgColor : bp.brushColor;
    ctx.lineWidth   = bp.brushSize;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.stroke();
  }

  function startDraw(e) {
    if (bp.mode === 'style') return;
    e.preventDefault();
    bp.drawing = true;
    const { x, y } = getPos(e);
    bp.lastX = x; bp.lastY = y;
    paintDot(x, y);
  }

  function doDraw(e) {
    if (!bp.drawing) return;
    e.preventDefault();
    const { x, y } = getPos(e);
    paintLine(bp.lastX, bp.lastY, x, y);
    bp.lastX = x; bp.lastY = y;
  }

  function stopDraw() { bp.drawing = false; }

  canvas.addEventListener('mousedown',  startDraw);
  canvas.addEventListener('mousemove',  doDraw);
  canvas.addEventListener('mouseup',    stopDraw);
  canvas.addEventListener('mouseleave', stopDraw);
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove',  doDraw,    { passive: false });
  canvas.addEventListener('touchend',   stopDraw);

  // ── Source image upload ───────────────────────────────
  function loadSourceImage(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => {
      bp.sourceImageB64 = ev.target.result;
      if (sourcePreview) sourcePreview.src = ev.target.result;
      if (bp.mode === 'edit') {
        // Draw source image as canvas background
        const img = new Image();
        img.onload = () => {
          bp.bgColor = null;  // no solid fill — image is background
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = ev.target.result;
      }
      updateModeUI();
    };
    reader.readAsDataURL(file);
  }

  const sourceInput = $('#bp-source-input');
  if (sourceInput) {
    sourceInput.addEventListener('change', e => {
      if (e.target.files[0]) loadSourceImage(e.target.files[0]);
    });
  }
  if (uploadZone) {
    uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('dragover'); });
    uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
    uploadZone.addEventListener('drop', e => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) loadSourceImage(e.dataTransfer.files[0]);
    });
  }
  if (removeSourceBtn) {
    removeSourceBtn.addEventListener('click', () => {
      bp.sourceImageB64 = null;
      if (sourcePreview) sourcePreview.src = '';
      bp.bgColor = '#ffffff';
      fillCanvas(bp.bgColor);
      updateModeUI();
    });
  }

  // ── Style chips ───────────────────────────────────────
  $$('.bp-style-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      $$('.bp-style-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      bp.style = chip.dataset.style || '';
    });
  });

  // ── Generate ──────────────────────────────────────────
  if (generateBtn) generateBtn.addEventListener('click', generateBananaPod);

  function isCanvasBlank() {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] < 240 || data[i+1] < 240 || data[i+2] < 240) return false;
    }
    return true;
  }

  async function generateBananaPod() {
    if (bp.generating) return;

    const basePrompt = promptEl ? promptEl.value.trim() : '';
    const fullPrompt = [basePrompt, bp.style].filter(Boolean).join(', ');
    if (!fullPrompt) { showToast('Ecris une description'); return; }
    if (bp.mode === 'sketch' && isCanvasBlank()) { showToast('Dessine quelque chose !'); return; }
    if ((bp.mode === 'edit' || bp.mode === 'style') && !bp.sourceImageB64) {
      showToast('Charge une image source'); return;
    }

    bp.generating           = true;
    generateBtn.disabled    = true;
    generateBtn.textContent = 'Generation...';
    if (resultsEl) {
      resultsEl.classList.remove('hidden');
      resultsEl.innerHTML = '<div class="text-muted text-center" style="padding:24px;grid-column:1/-1">En cours...</div>';
    }

    const savedModel    = state.model;
    const savedSources  = state.sourceImages.slice();
    const savedProvider = state.provider;

    try {
      // First Replicate-compatible model available
      const repModel = Object.keys(MODELS).find(k => MODELS[k].id && !MODELS[k].id.startsWith('bytedance'));
      state.sourceImages = [];

      let result;

      if (state.provider === 'Replicate' && state.apiKeys.Replicate) {
        state.model = repModel || savedModel;
        result = await generateViaReplicate(fullPrompt, '');

      } else if (state.provider === 'OpenAI' && state.apiKeys.OpenAI) {
        result = await generateViaOpenAI(fullPrompt);

      } else if (state.apiKeys.OpenRouter) {
        const bpModel = (bpModelSelect && bpModelSelect.value) ? bpModelSelect.value : savedModel;
        state.model = bpModel;
        try {
          result = await generateViaOpenRouter(fullPrompt, '');
        } catch (_orErr) {
          // Fallback to Replicate when OpenRouter fails
          if (state.apiKeys.Replicate && repModel) {
            showToast('OpenRouter KO, bascule sur Replicate...');
            state.model = repModel;
            result = await generateViaReplicate(fullPrompt, '');
          } else {
            throw _orErr;
          }
        }

      } else if (state.apiKeys.Replicate) {
        state.model = repModel || savedModel;
        result = await generateViaReplicate(fullPrompt, '');

      } else {
        throw new Error('Aucune cle API valide — configure Replicate ou OpenRouter dans Reglages');
      }

      const imgSrc = result.imageUrl;
      const itemId = 'bp-' + Date.now();
      let displaySrc = imgSrc;
      if (!imgSrc.startsWith('data:') && !imgSrc.startsWith('blob:')) {
        try { displaySrc = await fetchImageAsBlobUrl(imgSrc); } catch (_) {}
      }
      if (resultsEl) {
        resultsEl.innerHTML =
          '<div class="bp-result-item" id="' + itemId + '">'
          + '<img src="' + displaySrc + '" alt="BananaPod" loading="lazy" />'
          + '<div class="bp-result-actions">'
          + '<button class="bp-result-btn" onclick="bpSaveResult(\'' + itemId + '\')">💾 Sauver</button>'
          + '<button class="bp-result-btn" onclick="bpUseAsSource(\'' + itemId + '\')">🔄 Reutiliser</button>'
          + '</div></div>';
      }

    } catch (err) {
      const msg = err.message || 'Erreur';
      showToast(msg);
      if (resultsEl) resultsEl.innerHTML = '<p class="text-muted" style="grid-column:1/-1;padding:16px">' + escapeHtml(msg) + '</p>';
    } finally {
      state.model        = savedModel;
      state.sourceImages = savedSources;
      state.provider     = savedProvider;
      bp.generating           = false;
      generateBtn.disabled    = false;
      generateBtn.textContent = '🍌 Generer';
    }
  }

  window.bpSaveResult = function(itemId) {
    const img = document.querySelector('#' + itemId + ' img');
    if (!img) return;
    const a    = document.createElement('a');
    a.href     = img.src;
    a.download = 'bananapod_' + Date.now() + '.png';
    a.click();
    showToast('Image sauvegardee !');
  };

  window.bpUseAsSource = function(itemId) {
    const img = document.querySelector('#' + itemId + ' img');
    if (!img) return;
    bp.sourceImageB64 = img.src;
    if (sourcePreview) sourcePreview.src = img.src;
    $$('.bp-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.bpMode === 'edit'));
    bp.mode = 'edit';
    applyModeDefaults();
    updateModeUI();
    showToast('Image chargee comme source');
  };
}

function initPortraitTab() {
  const input    = $('#portrait-input');
  const dropZone = $('#portrait-drop-zone');
  const removeBtn = $('#portrait-remove-btn');

  if (input) {
    input.onchange = (e) => {
      if (e.target.files[0]) loadPortraitPhoto(e.target.files[0]);
      input.value = '';
    };
  }

  if (dropZone) {
    dropZone.addEventListener('dragover',  (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', ()  => { dropZone.classList.remove('dragover'); });
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) loadPortraitPhoto(e.dataTransfer.files[0]);
    });
  }

  if (removeBtn) {
    removeBtn.onclick = () => {
      portraitState.photo = null;
      $('#portrait-preview-wrap').classList.add('hidden');
      $('#portrait-drop-zone').classList.remove('hidden');
    };
  }

  // Provider selector
  $$('.portrait-provider-seg').forEach(btn => {
    btn.onclick = () => {
      $$('.portrait-provider-seg').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      portraitState.provider = btn.dataset.pprovider;
      const hint = $('#portrait-provider-hint');
      if (hint) hint.textContent = PORTRAIT_PROVIDER_HINTS[portraitState.provider] || '';
      // Masquer le mode vidéo si pas muapi provider
      renderPortraitPresets();
    };
  });

  // Mode chips
  $$('.portrait-mode').forEach(chip => {
    chip.onclick = () => {
      $$('.portrait-mode').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      portraitState.mode = chip.dataset.mode;
      portraitState.presetPrompt = '';
      renderPortraitPresets();
    };
  });

  // Generate
  const genBtn = $('#portrait-generate-btn');
  if (genBtn) genBtn.onclick = generatePortrait;

  // Download
  const dlBtn = $('#portrait-dl-btn');
  if (dlBtn) {
    dlBtn.onclick = () => {
      const img = $('#portrait-result-img');
      if (!img || !img.src) return;
      const a = document.createElement('a');
      a.href = img.src;
      a.download = `portrait_${Date.now()}.jpg`;
      a.click();
    };
  }

  // Use as source image in Generate tab
  const useBtn = $('#portrait-use-btn');
  if (useBtn) {
    useBtn.onclick = async () => {
      const img = $('#portrait-result-img');
      if (!img || !img.src) return;
      try {
        const resp = await fetch(img.src);
        const blob = await resp.blob();
        const reader = new FileReader();
        reader.onload = (e) => {
          state.sourceImages = [e.target.result];
          renderSourcePreviews();
          switchTab('generate');
          showToast('Image chargée comme source dans Créer');
        };
        reader.readAsDataURL(blob);
      } catch (e) {
        showToast('Erreur: ' + e.message);
      }
    };
  }

  renderPortraitPresets();
}

function loadPortraitPhoto(file) {
  if (!file.type.startsWith('image/')) { showToast('Fichier image requis'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    portraitState.photo = e.target.result;
    const preview     = $('#portrait-preview');
    const previewWrap = $('#portrait-preview-wrap');
    const dropZone    = $('#portrait-drop-zone');
    if (preview)     preview.src = portraitState.photo;
    if (previewWrap) previewWrap.classList.remove('hidden');
    if (dropZone)    dropZone.classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

function renderPortraitPresets() {
  const container = $('#portrait-presets');
  const label     = $('#portrait-presets-label');
  if (!container) return;

  const labels = {
    portrait:  '🎨 Style artistique',
    character: '🦸 Choisir un personnage',
    scene:     '🌍 Choisir un décor',
    style:     '👗 Style vestimentaire',
    video:     '🎬 Type d\'animation',
  };
  if (label) label.textContent = labels[portraitState.mode] || 'Style';

  const presets = PORTRAIT_PRESETS[portraitState.mode] || [];
  container.innerHTML = presets.map(p =>
    `<button type="button" class="chip portrait-preset" data-prompt="${escapeHtml(p.prompt)}">${p.label}</button>`
  ).join('');

  $$('.portrait-preset').forEach(chip => {
    chip.onclick = () => {
      $$('.portrait-preset').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      portraitState.presetPrompt = chip.dataset.prompt;
    };
  });
}

async function generatePortrait() {
  if (!portraitState.photo) {
    showToast('📸 Ajoute d\'abord une photo !');
    return;
  }

  const extra   = ($('#portrait-extra')?.value || '').trim();
  const statusEl = $('#portrait-status');
  const genBtn   = $('#portrait-generate-btn');

  portraitState.isGenerating = true;
  if (genBtn)   genBtn.disabled = true;
  if (statusEl) { statusEl.classList.remove('hidden'); statusEl.textContent = '⏳ Préparation…'; }
  showPortraitSpinner(true);

  try {
    if (portraitState.mode === 'video') {
      await generatePortraitVideo(extra, statusEl);
      return;
    }

    // Build prompt
    const basePrompt = portraitState.presetPrompt
      || 'Transform this person into a beautiful artistic AI portrait, high quality, detailed, professional';
    const fullPrompt = extra ? `${basePrompt}. Additional details: ${extra}` : basePrompt;

    // Route based on selected provider
    const prov = portraitState.provider;
    if (prov === 'openai') {
      if (!state.apiKeys.OpenAI) throw new Error('Clé OpenAI manquante — configure-la dans Réglages');
    } else if (prov === 'replicate') {
      if (!state.apiKeys.Replicate) throw new Error('Clé Replicate manquante — configure-la dans Réglages');
    } else {
      if (!state.apiKeys.OpenRouter) throw new Error('Clé OpenRouter manquante — configure-la dans Réglages');
    }
    const hasOpenAI    = prov === 'openai';
    const hasOpenRouter = prov === 'openrouter' || (prov !== 'openai' && prov !== 'replicate');

    if (statusEl) statusEl.textContent = '🎨 GPT-Image-2 génère ton portrait…';

    let imageUrl = null;

    if (hasOpenAI) {
      // ── OpenAI direct — image edits API ─────────────────────────────────────
      const b64full = portraitState.photo;
      const mime    = b64full.match(/^data:([^;]+)/)?.[1] || 'image/png';
      const b64data = b64full.split(',')[1];
      const binary  = atob(b64data);
      const bytes   = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const ext     = mime.includes('png') ? 'png' : 'jpg';
      const imgFile = new File([bytes], `portrait.${ext}`, { type: mime });

      const form = new FormData();
      form.append('model',  'gpt-image-alpha');
      form.append('image',  imgFile);
      form.append('prompt', fullPrompt);
      form.append('n',      '1');
      form.append('size',   '1024x1024');
      form.append('response_format', 'b64_json');

      let portraitSec = 0;
    const portraitTimer = setInterval(() => {
      portraitSec++;
      const mins = Math.floor(portraitSec / 60);
      const secs = portraitSec % 60;
      const ts = mins > 0 ? `${mins}m${secs.toString().padStart(2,'0')}s` : `${secs}s`;
      if (statusEl) statusEl.textContent = `🎨 GPT-Image-2 génère ton portrait… ${ts} (1-3 min)`;
    }, 1000);
    if (statusEl) statusEl.textContent = '🎨 OpenAI GPT-Image-2 (direct)…';

      const resp = await fetch('/api/openai/images/edits', {
        method:  'POST',
        headers: { 'Authorization': `Bearer ${state.apiKeys.OpenAI}` },
        body:    form,
        signal:  AbortSignal.timeout(300000),
      });
      const data = await resp.json();
      clearInterval(portraitTimer);
      if (!resp.ok) throw new Error(data.error?.message || `Erreur OpenAI ${resp.status}`);
      const img = data.data?.[0];
      imageUrl = img?.b64_json ? `data:image/png;base64,${img.b64_json}` : img?.url;

    } else {
      // ── OpenRouter fallback — GPT-Image-2 via chat completions ───────────────
      const compressed = await compressForOpenRouter(portraitState.photo.split(',')[1]);
      let portraitOrSec = 0;
      const portraitOrTimer = setInterval(() => {
        portraitOrSec++;
        const mins = Math.floor(portraitOrSec / 60);
        const secs = portraitOrSec % 60;
        const ts = mins > 0 ? `${mins}m${secs.toString().padStart(2,'0')}s` : `${secs}s`;
        if (statusEl) statusEl.textContent = `🎨 GPT-Image-2 génère… ${ts} (1-3 min normal)`;
      }, 1000);
      if (statusEl) statusEl.textContent = '🎨 GPT-Image-2 via OpenRouter…';

      const resp = await fetch('/api/openrouter/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${state.apiKeys.OpenRouter}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://ios-banana.app',
          'X-Title': 'iOS Banana Personnes',
        },
        body: JSON.stringify({
          model: 'openai/gpt-image-2',
          messages: [{
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${compressed}` } },
              { type: 'text', text: fullPrompt },
            ],
          }],
        }),
        signal: AbortSignal.timeout(300000),
      });
      const data = await resp.json();
      clearInterval(portraitOrTimer);
      if (!resp.ok) throw new Error(data.error?.message || `Erreur OpenRouter ${resp.status}`);

      for (const choice of (data.choices || [])) {
        const msg = choice.message || choice.delta;
        if (!msg) continue;
        const content = Array.isArray(msg.content) ? msg.content : [];
        for (const part of content) {
          if (part.type === 'image_url') { imageUrl = part.image_url?.url; break; }
          if (part.type === 'image')     { imageUrl = part.source?.url || (part.source?.data ? `data:image/jpeg;base64,${part.source.data}` : null); break; }
        }
        if (!imageUrl && typeof msg.content === 'string' && msg.content.startsWith('data:')) imageUrl = msg.content;
        if (imageUrl) break;
      }
    }

    // Replicate img2img branch
    if (prov === 'replicate') {
      if (!portraitState.photo) throw new Error('Photo requise pour Replicate');
      if (statusEl) statusEl.textContent = '🎨 Replicate génère…';
      const rKey = state.apiKeys.Replicate;
      // Use Replicate SDXL img2img style transfer
      const b64 = portraitState.photo;
      const submitResp = await fetch('/api/replicate/models/stability-ai/sdxl/predictions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${rKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: {
          prompt: fullPrompt,
          image: b64,
          prompt_strength: 0.7,
          num_inference_steps: 30,
          guidance_scale: 7.5,
        }}),
      });
      const pred = await submitResp.json();
      if (!submitResp.ok) throw new Error(pred.detail || `Replicate ${submitResp.status}`);
      // Poll
      const predId = pred.id;
      for (let i = 0; i < 120; i++) {
        await new Promise(r => setTimeout(r, 2000));
        const poll = await fetch(`/api/replicate/predictions/${predId}`, {
          headers: { 'Authorization': `Bearer ${rKey}` }
        });
        const pd = await poll.json();
        if (pd.status === 'succeeded') {
          imageUrl = Array.isArray(pd.output) ? pd.output[0] : pd.output;
          break;
        }
        if (pd.status === 'failed') throw new Error(pd.error || 'Replicate échoué');
      }
      if (!imageUrl) throw new Error('Timeout Replicate');
    }

    if (!imageUrl) throw new Error('Aucune image dans la réponse');

    // Show result
    showPortraitResult(imageUrl);
    if (statusEl) statusEl.classList.add('hidden');
    showToast('✅ Portrait généré !');

  } catch (err) {
    if (statusEl) statusEl.textContent = `❌ ${err.message}`;
    showToast('Erreur: ' + err.message);
  } finally {
    portraitState.isGenerating = false;
    if (genBtn) genBtn.disabled = false;
    showPortraitSpinner(false);
  }
}

async function generatePortraitVideo(extra, statusEl) {
  const key = state.apiKeys.muapi;
  if (!key) throw new Error('Clé muapi manquante — configure-la dans Réglages');
  const genBtn = $('#portrait-generate-btn');

  try {
    if (statusEl) statusEl.textContent = '📤 Upload de la photo…';

    // Upload photo to get a public URL (muapi requires it)
    const uploadResp = await uploadImageForVideo(portraitState.photo);
    const photoUrl = typeof uploadResp === 'string' ? uploadResp : uploadResp.url;
    if (!photoUrl) throw new Error('Échec upload photo');

    if (statusEl) statusEl.textContent = '🎬 Seedance anime la photo…';

    const motionPrompt = portraitState.presetPrompt || 'smooth lifelike animation, natural movement, cinematic quality';
    const fullPrompt = extra ? `${motionPrompt}, ${extra}` : motionPrompt;

    const resp = await fetch('/api/muapi/video/generations', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'seedance-1-lite',
        prompt: fullPrompt,
        image_url: photoUrl,
        size: '1280x720',
        duration: 5,
      }),
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.message || `Erreur muapi ${resp.status}`);

    const taskId = data.id || data.task_id;
    if (!taskId) throw new Error('Pas de task_id muapi');

    // Poll for completion
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, 5000));
      if (statusEl) statusEl.textContent = `⏳ Animation en cours… ${(i+1)*5}s`;

      const poll = await fetch(`/api/muapi/video/generations/${taskId}`, {
        headers: { 'Authorization': `Bearer ${key}` },
      });
      const pollData = await poll.json();

      if (pollData.status === 'succeeded' || pollData.status === 'completed') {
        const videoUrl = pollData.video_url || pollData.output?.url || pollData.url;
        if (!videoUrl) throw new Error('URL vidéo introuvable');
        // Load into video tab
        videoState.currentVideoUrl = videoUrl;
        videoState.currentVideoBlob = null;
        const videoEl = $('#video-result');
        if (videoEl) { videoEl.src = videoUrl; videoEl.style.display = 'block'; }
        $('#video-result-wrap')?.classList.remove('hidden');
        switchTab('video');
        showToast('🎬 Animation prête ! Voir dans Vidéo');
        if (statusEl) statusEl.classList.add('hidden');
        return;
      }
      if (pollData.status === 'failed') throw new Error('Génération vidéo échouée côté muapi');
    }
    throw new Error('Timeout — la vidéo prend trop de temps');

  } catch (err) {
    if (statusEl) statusEl.textContent = `❌ ${err.message}`;
    showToast('Erreur: ' + err.message);
    portraitState.isGenerating = false;
    if (genBtn) genBtn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', init);
