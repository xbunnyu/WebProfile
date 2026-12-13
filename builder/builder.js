/**
 * BadgeCard Builder Logic
 * - Real-time Live Preview
 * - LocalStorage auto-save draft
 * - Photo upload (auto-compressed) & URL support
 * - Shareable URL encoder (UTF-8 safe Base64 hash -> view.html)
 * - Standalone HTML Export (single self-contained file)
 */

const STORAGE_KEY = 'badgecard_builder_draft_v1';
const ANALYTICS_KEY = 'badgecard_demo_analytics_v1';

const AVAILABLE_STICKERS = ['✨', '⭐', '💖', '🔥', '🐱', '🐰', '🎮', '🎵', '☕', '🌸', '👑', '🦋'];

const SOCIAL_PLATFORMS = {
  ig:      { label: 'Instagram',   icon: 'fa-brands fa-instagram',  cls: 'card-ig',      placeholder: 'https://instagram.com/username' },
  tiktok:  { label: 'TikTok',      icon: 'fa-brands fa-tiktok',     cls: 'card-tiktok',  placeholder: 'https://tiktok.com/@username' },
  fb:      { label: 'Facebook',    icon: 'fa-brands fa-facebook-f', cls: 'card-fb',      placeholder: 'https://facebook.com/username' },
  line:    { label: 'LINE',        icon: 'fa-brands fa-line',       cls: 'card-line',    placeholder: 'https://line.me/ti/p/...' },
  x:       { label: 'X / Twitter', icon: 'fa-brands fa-x-twitter',  cls: 'card-x',       placeholder: 'https://x.com/username' },
  yt:      { label: 'YouTube',     icon: 'fa-brands fa-youtube',    cls: 'card-yt',      placeholder: 'https://youtube.com/@channel' },
  threads: { label: 'Threads',     icon: 'fa-brands fa-threads',    cls: 'card-threads', placeholder: 'https://threads.net/@username' },
  github:  { label: 'GitHub',      icon: 'fa-brands fa-github',     cls: 'card-github',  placeholder: 'https://github.com/username' },
  mail:    { label: 'Email',       icon: 'fa-solid fa-envelope',    cls: 'card-mail',    placeholder: 'mailto:you@example.com' },
  web:     { label: 'Website',     icon: 'fa-solid fa-globe',       cls: 'card-web',     placeholder: 'https://yourwebsite.com' },
};

const DEFAULT_STATE = {
  name: 'YOUR NAME',
  subName: '@username',
  role: 'CREATOR • PROFILE',
  deptBadge: 'ID-2026',
  headerTitle: 'Profile Card',
  showPhoto: true,
  photoData: '', // Base64 or URL
  photoUrl: '',
  holderColor: '#e6502c',
  headerColor: '#76638b',
  theme: 'light',
  stickers: [],
  socials: [
    { platform: 'ig', url: 'https://instagram.com/' },
    { platform: 'tiktok', url: 'https://tiktok.com/' },
    { platform: 'fb', url: 'https://facebook.com/' },
    { platform: 'line', url: 'https://line.me/' },
  ],
};

let state = loadDraft();

// UTF-8 safe URL-safe Base64 encode/decode
function encodeConfig(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveDraft() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota exceeded for large images
  }
}

// Color utility: darken hex for border/shadow accents
function darkenHex(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, ((num >> 16) & 255) - Math.round(2.55 * percent));
  const g = Math.max(0, ((num >> 8) & 255) - Math.round(2.55 * percent));
  const b = Math.max(0, (num & 255) - Math.round(2.55 * percent));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  // Inputs
  const inputName = document.getElementById('inputName');
  const inputSubName = document.getElementById('inputSubName');
  const inputRole = document.getElementById('inputRole');
  const inputDeptBadge = document.getElementById('inputDeptBadge');
  const inputHeaderTitle = document.getElementById('inputHeaderTitle');
  const toggleShowPhoto = document.getElementById('toggleShowPhoto');
  const photoControlsWrap = document.getElementById('photoControlsWrap');
  const inputPhotoFile = document.getElementById('inputPhotoFile');
  const inputPhotoUrl = document.getElementById('inputPhotoUrl');
  const clearPhotoBtn = document.getElementById('clearPhotoBtn');
  const inputHolderColor = document.getElementById('inputHolderColor');
  const inputHeaderColor = document.getElementById('inputHeaderColor');
  const holderSwatches = document.getElementById('holderSwatches');
  const headerSwatches = document.getElementById('headerSwatches');
  const socialLinksList = document.getElementById('socialLinksList');
  const addSocialBtn = document.getElementById('addSocialBtn');
  const stickerPickerGrid = document.getElementById('stickerPickerGrid');
  const previewStickersLayer = document.getElementById('previewStickersLayer');
  const statViewsCount = document.getElementById('statViewsCount');
  const statClicksCount = document.getElementById('statClicksCount');

  // Preview elements
  const previewStage = document.getElementById('previewStage');
  const previewViewport = document.getElementById('previewViewport');
  const lanyardScaleBox = document.getElementById('lanyardScaleBox');
  const lanyardWrapper = document.getElementById('lanyardWrapper');
  const badgeHolder = document.getElementById('badgeHolder');
  const previewHeaderTitle = document.getElementById('previewHeaderTitle');
  const previewDeptBadge = document.getElementById('previewDeptBadge');
  const previewBody = document.getElementById('previewBody');
  const previewPhotoImg = document.getElementById('previewPhotoImg');
  const previewPhotoPlaceholder = document.getElementById('previewPhotoPlaceholder');
  const previewName = document.getElementById('previewName');
  const previewSubName = document.getElementById('previewSubName');
  const previewRole = document.getElementById('previewRole');
  const previewSocialGrid = document.getElementById('previewSocialGrid');

  // Buttons
  const previewThemeBtn = document.getElementById('previewThemeBtn');
  const shareLinkBtn = document.getElementById('shareLinkBtn');
  const exportHtmlBtn = document.getElementById('exportHtmlBtn');
  const openStandaloneBtn = document.getElementById('openStandaloneBtn');
  const resetDraftBtn = document.getElementById('resetDraftBtn');
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');

  let toastTimer;
  function showToast(message) {
    toastMsg.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function syncInputsFromState() {
    inputName.value = state.name;
    inputSubName.value = state.subName;
    inputRole.value = state.role;
    inputDeptBadge.value = state.deptBadge;
    inputHeaderTitle.value = state.headerTitle;
    toggleShowPhoto.checked = state.showPhoto;
    inputPhotoUrl.value = state.photoUrl || '';
    inputHolderColor.value = state.holderColor;
    inputHeaderColor.value = state.headerColor;
    photoControlsWrap.style.display = state.showPhoto ? 'block' : 'none';
    updateActiveSwatch(holderSwatches, state.holderColor);
    updateActiveSwatch(headerSwatches, state.headerColor);
    renderStickerPicker();
    renderSocialEditor();
    renderPreview();
    renderAnalyticsPreview();
  }

  function renderAnalyticsPreview() {
    if (!statViewsCount || !statClicksCount) return;
    try {
      const stats = JSON.parse(localStorage.getItem(ANALYTICS_KEY) || '{"views":0,"clicks":0}');
      statViewsCount.textContent = (stats.views || 0).toLocaleString();
      statClicksCount.textContent = (stats.clicks || 0).toLocaleString();
    } catch {
      statViewsCount.textContent = '0';
      statClicksCount.textContent = '0';
    }
  }

  function renderStickerPicker() {
    if (!stickerPickerGrid) return;
    const selected = Array.isArray(state.stickers) ? state.stickers : [];
    stickerPickerGrid.innerHTML = '';
    AVAILABLE_STICKERS.forEach((emoji) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-pick-btn' + (selected.includes(emoji) ? ' active' : '');
      btn.textContent = emoji;
      btn.title = selected.includes(emoji) ? 'คลิกเพื่อนำออก' : 'คลิกเพื่อติดบนการ์ด';
      btn.addEventListener('click', () => {
        const list = Array.isArray(state.stickers) ? [...state.stickers] : [];
        const idx = list.indexOf(emoji);
        if (idx >= 0) {
          list.splice(idx, 1);
        } else {
          if (list.length >= 4) {
            showToast('ติดสติ๊กเกอร์ได้สูงสุด 4 ชิ้นครับ');
            return;
          }
          list.push(emoji);
        }
        state.stickers = list;
        saveDraft();
        renderStickerPicker();
        renderPreview();
      });
      stickerPickerGrid.appendChild(btn);
    });
  }

  function updateActiveSwatch(container, hex) {
    const lower = hex.toLowerCase();
    container.querySelectorAll('.swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.color.toLowerCase() === lower);
    });
  }

  function renderSocialEditor() {
    socialLinksList.innerHTML = '';
    state.socials.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'social-item-row';

      const select = document.createElement('select');
      Object.entries(SOCIAL_PLATFORMS).forEach(([key, info]) => {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = info.label;
        if (key === item.platform) opt.selected = true;
        select.appendChild(opt);
      });

      const input = document.createElement('input');
      input.type = 'url';
      input.value = item.url || '';
      input.placeholder = SOCIAL_PLATFORMS[item.platform]?.placeholder || 'https://...';

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-social-btn';
      removeBtn.title = 'ลบลิงก์';
      removeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';

      select.addEventListener('change', () => {
        state.socials[idx].platform = select.value;
        input.placeholder = SOCIAL_PLATFORMS[select.value]?.placeholder || 'https://...';
        saveDraft();
        renderPreview();
      });

      input.addEventListener('input', () => {
        state.socials[idx].url = input.value.trim();
        saveDraft();
        renderPreview();
      });

      removeBtn.addEventListener('click', () => {
        state.socials.splice(idx, 1);
        saveDraft();
        renderSocialEditor();
        renderPreview();
      });

      row.append(select, input, removeBtn);
      socialLinksList.appendChild(row);
    });
  }

  function renderPreview() {
    // Colors & theme
    previewStage.setAttribute('data-theme', state.theme);
    previewStage.style.setProperty('--holder-bg', state.holderColor);
    previewStage.style.setProperty('--holder-border', darkenHex(state.holderColor, 48));
    previewStage.style.setProperty('--holder-inner-border', darkenHex(state.holderColor, 30));
    previewStage.style.setProperty('--card-header', state.headerColor);

    const themeIcon = previewThemeBtn.querySelector('i');
    if (state.theme === 'dark') {
      themeIcon.className = 'fa-solid fa-sun';
      themeIcon.style.color = '#f59e0b';
    } else {
      themeIcon.className = 'fa-solid fa-moon';
      themeIcon.style.color = '';
    }

    // Text content
    previewHeaderTitle.textContent = state.headerTitle || 'Profile Card';
    previewDeptBadge.textContent = state.deptBadge || '';
    previewDeptBadge.style.display = state.deptBadge ? 'block' : 'none';

    previewName.textContent = state.name || 'YOUR NAME';
    previewSubName.textContent = state.subName || '';
    previewSubName.style.display = state.subName ? 'block' : 'none';

    previewRole.textContent = state.role || '';
    previewRole.style.display = state.role ? 'inline-block' : 'none';

    // Photo mode
    previewBody.classList.toggle('no-photo', !state.showPhoto);
    const activeImgSrc = state.photoData || state.photoUrl;
    if (state.showPhoto && activeImgSrc) {
      previewPhotoImg.src = activeImgSrc;
      previewPhotoImg.style.display = 'block';
      previewPhotoPlaceholder.style.display = 'none';
    } else {
      previewPhotoImg.style.display = 'none';
      previewPhotoPlaceholder.style.display = 'flex';
    }

    // Social grid: 1-4 normal, 5-8 compact 2 rows (4x2), 9-12 ultra-compact 2 rows (6x2)
    const validSocials = state.socials.filter((s) => SOCIAL_PLATFORMS[s.platform]).slice(0, 12);
    const isUltra = validSocials.length > 8;
    const isCompact = validSocials.length > 4 && !isUltra;
    previewSocialGrid.classList.toggle('is-compact', isCompact);
    previewSocialGrid.classList.toggle('is-ultra-compact', isUltra);
    previewSocialGrid.parentElement.classList.toggle('has-compact-socials', validSocials.length > 4);
    previewSocialGrid.style.gridTemplateColumns = '';
    previewSocialGrid.innerHTML = '';

    validSocials.forEach((s) => {
      const info = SOCIAL_PLATFORMS[s.platform];
      const a = document.createElement('a');
      a.className = `social-card ${info.cls}`;
      a.href = s.url || '#';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.title = info.label;
      a.innerHTML = `<i class="${info.icon}"></i>`;
      previewSocialGrid.appendChild(a);
    });

    // Stickers overlay on card corners
    if (previewStickersLayer) {
      const stickers = Array.isArray(state.stickers) ? state.stickers.slice(0, 4) : [];
      previewStickersLayer.innerHTML = stickers
        .map((emoji, idx) => `<span class="card-sticker-badge pos-${idx}">${emoji}</span>`)
        .join('');
    }
  }

  // Bind text inputs
  const bindText = (el, key) => {
    el.addEventListener('input', () => {
      state[key] = el.value;
      saveDraft();
      renderPreview();
    });
  };
  bindText(inputName, 'name');
  bindText(inputSubName, 'subName');
  bindText(inputRole, 'role');
  bindText(inputDeptBadge, 'deptBadge');
  bindText(inputHeaderTitle, 'headerTitle');

  toggleShowPhoto.addEventListener('change', () => {
    state.showPhoto = toggleShowPhoto.checked;
    photoControlsWrap.style.display = state.showPhoto ? 'block' : 'none';
    saveDraft();
    renderPreview();
  });

  // Image file upload with automatic canvas resize (max 420px, JPEG 0.82)
  inputPhotoFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        state.photoData = canvas.toDataURL('image/jpeg', 0.82);
        state.photoUrl = '';
        inputPhotoUrl.value = '';
        saveDraft();
        renderPreview();
        showToast('อัปโหลดรูปภาพเรียบร้อย!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  inputPhotoUrl.addEventListener('input', () => {
    state.photoUrl = inputPhotoUrl.value.trim();
    if (state.photoUrl) state.photoData = '';
    saveDraft();
    renderPreview();
  });

  clearPhotoBtn.addEventListener('click', () => {
    state.photoData = '';
    state.photoUrl = '';
    inputPhotoUrl.value = '';
    inputPhotoFile.value = '';
    saveDraft();
    renderPreview();
    showToast('ลบรูปภาพแล้ว');
  });

  // Color pickers
  holderSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch');
    if (!btn) return;
    state.holderColor = btn.dataset.color;
    inputHolderColor.value = state.holderColor;
    updateActiveSwatch(holderSwatches, state.holderColor);
    saveDraft();
    renderPreview();
  });

  inputHolderColor.addEventListener('input', () => {
    state.holderColor = inputHolderColor.value;
    updateActiveSwatch(holderSwatches, state.holderColor);
    saveDraft();
    renderPreview();
  });

  headerSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch');
    if (!btn) return;
    state.headerColor = btn.dataset.color;
    inputHeaderColor.value = state.headerColor;
    updateActiveSwatch(headerSwatches, state.headerColor);
    saveDraft();
    renderPreview();
  });

  inputHeaderColor.addEventListener('input', () => {
    state.headerColor = inputHeaderColor.value;
    updateActiveSwatch(headerSwatches, state.headerColor);
    saveDraft();
    renderPreview();
  });

  // Add social link (up to 12, auto-shrinks into stacked rows after 4)
  addSocialBtn.addEventListener('click', () => {
    if (state.socials.length >= 12) {
      showToast('เพิ่มได้สูงสุด 12 ช่องทางครับ');
      return;
    }
    state.socials.push({ platform: 'web', url: '' });
    saveDraft();
    renderSocialEditor();
    renderPreview();
  });

  // Toggle Preview Theme
  previewThemeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveDraft();
    renderPreview();
  });

  // Proportional PC-to-Mobile Scaling (exact X/Y center on every screen)
  const DESIGN_WIDTH = 582;
  const DESIGN_HEIGHT = 440;
  function updatePreviewScale() {
    if (!previewViewport || !lanyardWrapper) return;
    const availW = previewViewport.clientWidth;
    const availH = previewViewport.clientHeight;
    const scaleW = availW / DESIGN_WIDTH;
    const scaleH = availH > 0 ? availH / DESIGN_HEIGHT : 1;
    const scale = Math.min(1, scaleW, scaleH);
    lanyardWrapper.style.setProperty('--card-scale', Math.max(0.38, scale));
  }

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => updatePreviewScale()).observe(previewViewport);
  }
  window.addEventListener('resize', updatePreviewScale);

  // Viewport Switcher (Desktop / Mobile)
  document.querySelectorAll('.vp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.vp-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      previewViewport.classList.toggle('is-mobile', btn.dataset.vp === 'mobile');
      requestAnimationFrame(updatePreviewScale);
    });
  });

  // 3D Tilt on Preview Stage
  if (window.matchMedia('(hover: hover)').matches) {
    previewStage.addEventListener('mousemove', (e) => {
      const rect = badgeHolder.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (previewStage.clientWidth / 2);
      const dy = (e.clientY - cy) / (previewStage.clientHeight / 2);
      badgeHolder.style.transform = `perspective(1000px) rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg)`;
    });
    previewStage.addEventListener('mouseleave', () => {
      badgeHolder.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }

  // Build Shareable URL (strips base64 photo if too long for URL, keeps photoUrl)
  function buildShareUrl() {
    const sharePayload = {
      name: state.name,
      subName: state.subName,
      role: state.role,
      deptBadge: state.deptBadge,
      headerTitle: state.headerTitle,
      showPhoto: state.showPhoto,
      photoUrl: state.photoUrl || '',
      holderColor: state.holderColor,
      headerColor: state.headerColor,
      theme: state.theme,
      stickers: Array.isArray(state.stickers) ? state.stickers.slice(0, 4) : [],
      socials: state.socials.filter((s) => s.url).slice(0, 12),
    };
    const encoded = encodeConfig(sharePayload);
    const base = new URL('view.html', window.location.href).href;
    return `${base}#c=${encoded}`;
  }

  shareLinkBtn.addEventListener('click', () => {
    const url = buildShareUrl();
    const hasLocalUpload = state.showPhoto && state.photoData && !state.photoUrl;
    const msg = hasLocalUpload
      ? 'คัดลอกลิงก์แล้ว! (หมายเหตุ: รูปที่อัปโหลดจากเครื่องจะติดไปด้วยเมื่อใช้ Export HTML หรือเชื่อม Storage)'
      : 'คัดลอกลิงก์แชร์การ์ดเรียบร้อยแล้ว!';
    navigator.clipboard.writeText(url).then(() => showToast(msg)).catch(() => {
      prompt('คัดลอกลิงก์ด้านล่าง:', url);
    });
  });

  openStandaloneBtn.addEventListener('click', () => {
    saveDraft();
    window.open(buildShareUrl(), '_blank', 'noopener');
  });

  resetDraftBtn.addEventListener('click', () => {
    if (!confirm('รีเซ็ตข้อมูลการ์ดกลับเป็นค่าเริ่มต้นใช่ไหมครับ?')) return;
    state = structuredClone(DEFAULT_STATE);
    saveDraft();
    syncInputsFromState();
    showToast('รีเซ็ตค่าเริ่มต้นแล้ว');
  });

  // Export Standalone Single-File HTML
  exportHtmlBtn.addEventListener('click', () => {
    const html = generateStandaloneHtml(state);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    const safeName = (state.name || 'profile').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'profile';
    a.href = URL.createObjectURL(blob);
    a.download = `${safeName}-badge-card.html`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('ดาวน์โหลดไฟล์ HTML เรียบร้อยแล้ว!');
  });

  function generateStandaloneHtml(cfg) {
    const holderBorder = darkenHex(cfg.holderColor, 48);
    const holderInner = darkenHex(cfg.holderColor, 30);
    const imgSrc = cfg.photoData || cfg.photoUrl || '';
    const validList = cfg.socials.filter((s) => SOCIAL_PLATFORMS[s.platform]).slice(0, 12);
    const socialModeClass = validList.length > 8 ? 'is-ultra-compact' : (validList.length > 4 ? 'is-compact' : '');
    const infoCompactClass = validList.length > 4 ? 'has-compact-socials' : '';
    const stickersHtml = (Array.isArray(cfg.stickers) ? cfg.stickers.slice(0, 4) : [])
      .map((emoji, idx) => `<span class="card-sticker-badge pos-${idx}">${escapeHtml(emoji)}</span>`)
      .join('');
    const socialsHtml = validList
      .map((s) => {
        const info = SOCIAL_PLATFORMS[s.platform];
        return `<a href="${escapeHtml(s.url || '#')}" target="_blank" rel="noopener noreferrer" class="social-card ${info.cls}" title="${info.label}" aria-label="${info.label}"><i class="${info.icon}"></i></a>`;
      })
      .join('\n');

    return `<!DOCTYPE html>
<html lang="th" data-theme="${escapeHtml(cfg.theme)}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(cfg.name)} — Profile ID Card</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Prompt:wght@400;600;700;800&family=Rubik:wght@600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
<style>
:root{--font-prompt:'Prompt',sans-serif;--font-badge:'Rubik','Prompt',sans-serif;--bg-canvas:#f0f1ec;--strap-color:#383042;--strap-border:#1c1722;--holder-bg:${escapeHtml(cfg.holderColor)};--holder-border:${holderBorder};--holder-inner-border:${holderInner};--slot-bg:#210603;--card-bg:#fff;--card-header:${escapeHtml(cfg.headerColor)};--card-header-text:#fff;--card-border:#3d3448;--text-dark:#37333d;--text-sub:#7b7584;--dashed-line:#9c92a6;--badge-glow:rgba(0,0,0,.18)}
[data-theme="dark"]{--bg-canvas:#181922;--strap-color:#25202c;--strap-border:#130f17;--card-bg:#272834;--card-border:#1a1722;--text-dark:#f0f0f5;--text-sub:#9e9cb0;--dashed-line:#5a5468;--badge-glow:rgba(0,0,0,.5)}
*{box-sizing:border-box;margin:0;padding:0}html,body{overflow-x:hidden;width:100%}
body{font-family:var(--font-prompt);background:var(--bg-canvas);color:var(--text-dark);height:100dvh;min-height:100dvh;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:background .35s,color .35s;perspective:1200px}
.bg-pattern{position:fixed;inset:0;opacity:.12;pointer-events:none;background-image:radial-gradient(var(--text-sub) 1.5px,transparent 1.5px),radial-gradient(var(--text-sub) 1.5px,transparent 1.5px);background-size:32px 32px;background-position:0 0,16px 16px}
.floating-theme-btn{position:fixed;top:16px;right:16px;width:42px;height:42px;border-radius:50%;border:2px solid var(--holder-border);background:var(--card-bg);color:var(--text-dark);cursor:pointer;font-size:1.1rem;z-index:50;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 15px var(--badge-glow)}
.lanyard-scale-box{position:fixed;inset:0;width:100%;height:100%;overflow:hidden}
.lanyard-wrapper{position:absolute;top:50%;left:50%;z-index:1;width:550px;min-width:550px;padding:0;transform:translate(-50%,-50%) scale(var(--card-scale,1));transform-origin:center center}
.lanyard-swing{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;transform-origin:50% -40vh;animation:swing 3.5s ease-in-out infinite alternate}
@keyframes swing{0%{transform:rotate(-.8deg)}100%{transform:rotate(.8deg)}}
.lanyard-strap{position:absolute;bottom:calc(100% + 14px);left:50%;transform:translateX(-50%);z-index:20;width:56px;height:120vh;background:var(--strap-color);border-left:3.5px solid var(--strap-border);border-right:3.5px solid var(--strap-border);display:flex;justify-content:space-between;padding:0 5px}
.strap-stitching{width:2px;height:100%;border-left:2px dashed rgba(255,255,255,.28)}
.strap-end-crimp{position:absolute;bottom:-4px;left:-2px;right:-2px;height:12px;background:linear-gradient(180deg,#e2e8f0,#94a3b8,#64748b);border:2.5px solid var(--strap-border);border-radius:3px}
.badge-holder{position:relative;z-index:5;width:100%;max-width:550px;background:var(--holder-bg);border:4.5px solid var(--holder-border);border-radius:32px;padding:20px 20px 24px;box-shadow:0 18px 45px var(--badge-glow),0 5px 0 var(--holder-inner-border);margin-top:0;transition:transform .2s ease}
.capsule-connector{position:absolute;top:-24px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;z-index:1}
.capsule-ring{width:38px;height:21px;background:linear-gradient(180deg,#fff,#cbd5e1,#94a3b8);border:3.5px solid var(--holder-border);border-radius:12px}
.capsule-body{width:17px;height:25px;background:linear-gradient(180deg,#f1f5f9,#cbd5e1,#64748b);border:3px solid var(--holder-border);border-radius:8px;margin-top:-6px}
.holder-slots{position:relative;z-index:3;display:flex;justify-content:center;align-items:center;gap:18px;margin-bottom:14px}
.slot{height:9px;background:var(--slot-bg);border-radius:6px;border:2px solid var(--holder-border)}
.slot-center{width:62px;height:11px}.slot-left,.slot-right{width:26px}
.id-card{background:var(--card-bg);border:3.5px solid var(--card-border);border-radius:20px;overflow:hidden}
.id-header{background:var(--card-header);color:var(--card-header-text);padding:13px 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:3.5px solid var(--card-border)}
.id-logo-wrap{display:flex;align-items:center;gap:10px}
.id-mascot-icon{width:34px;height:34px;background:#fff;color:var(--card-header);border-radius:50%;display:flex;align-items:center;justify-content:center}
.id-logo-text{font-family:var(--font-badge);font-size:1.4rem;font-weight:800}
.id-dept-badge{background:rgba(255,255,255,.2);border:1.5px solid rgba(255,255,255,.4);font-family:var(--font-badge);font-size:.82rem;font-weight:700;padding:4px 10px;border-radius:6px}
.id-body{display:flex;padding:20px 20px 22px;gap:20px;min-height:252px;align-items:stretch}
.id-body.no-photo{flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:22px 24px;min-height:252px}
.id-photo-col{display:flex;flex-direction:column;align-items:center;width:155px;flex-shrink:0}
.photo-frame{width:100%;height:175px;background:#d8e2e4;border:3.5px solid var(--card-border);border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.id-avatar-img{width:100%;height:100%;object-fit:cover;object-position:center 20%}
.id-info-col{display:flex;flex-direction:column;flex-grow:1;justify-content:space-between;min-width:0;width:100%;padding:2px 0}
.id-body.no-photo .id-info-col{align-items:center;justify-content:center;gap:6px}
.id-name{font-family:var(--font-badge);font-size:1.75rem;font-weight:900;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.id-thai-name{font-size:.95rem;font-weight:600;color:var(--text-sub);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.id-role-badge{display:inline-block;align-self:flex-start;background:#6c577a;color:#fff;font-family:var(--font-badge);font-size:.78rem;font-weight:700;padding:5px 12px;border-radius:6px;margin-top:8px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.id-body.no-photo .id-role-badge{align-self:center}
.dashed-divider{border-top:2.5px dashed var(--dashed-line);margin:14px 0;width:100%}
.social-icon-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:100%}
.social-icon-cards.is-compact{grid-template-columns:repeat(4,42px);justify-content:center;gap:8px;width:100%}
.social-icon-cards.is-compact .social-card{width:42px;height:42px;aspect-ratio:1/1;font-size:1.15rem;border-radius:10px;border-width:2px;box-shadow:1.5px 2px 0 var(--card-border)}
.social-icon-cards.is-ultra-compact{grid-template-columns:repeat(6,38px);justify-content:center;gap:6px;width:100%}
.social-icon-cards.is-ultra-compact .social-card{width:38px;height:38px;aspect-ratio:1/1;font-size:1rem;border-radius:9px;border-width:2px;box-shadow:1.5px 2px 0 var(--card-border)}
.card-stickers-layer{position:absolute;inset:0;pointer-events:none;z-index:15}
.card-sticker-badge{position:absolute;font-size:1.85rem;line-height:1;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 4px 6px rgba(0,0,0,.28))}
.card-sticker-badge.pos-0{top:-12px;right:-10px;transform:rotate(12deg)}.card-sticker-badge.pos-1{bottom:-12px;left:-10px;transform:rotate(-10deg)}.card-sticker-badge.pos-2{bottom:-12px;right:-10px;transform:rotate(8deg)}.card-sticker-badge.pos-3{top:-12px;left:-10px;transform:rotate(-12deg)}
.id-info-col.has-compact-socials .dashed-divider{margin:9px 0}
.id-body.no-photo .social-icon-cards{max-width:310px}
.social-card{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;border-radius:14px;border:2.5px solid var(--card-border);background:var(--card-bg);color:var(--text-dark);font-size:1.65rem;text-decoration:none;box-shadow:2px 3px 0 var(--card-border);transition:.18s}
.social-card:hover{transform:translate(-2px,-2px);box-shadow:4px 5px 0 var(--card-border);color:#fff}
.card-ig:hover{background:linear-gradient(135deg,#f09433,#dc2743,#bc1888)}.card-tiktok:hover{background:#000}.card-fb:hover{background:#1877f2}.card-line:hover{background:#06c755}.card-x:hover{background:#0f1419}.card-yt:hover{background:#f00}.card-threads:hover{background:#111}.card-github:hover{background:#24292f}.card-mail:hover{background:#ea4335}.card-web:hover{background:#6366f1}
</style>
</head>
<body>
<div class="bg-pattern"></div>
<button id="themeBtn" class="floating-theme-btn" aria-label="Toggle theme"><i class="fa-solid fa-moon"></i></button>
<div class="lanyard-scale-box" id="scaleBox">
<div class="lanyard-wrapper" id="lanyardWrapper">
<div class="lanyard-swing">
  <div class="lanyard-strap"><div class="strap-stitching"></div><div class="strap-stitching"></div><div class="strap-end-crimp"></div></div>
  <main class="badge-holder" id="badgeHolder">
    <div class="card-stickers-layer">${stickersHtml}</div>
    <div class="capsule-connector"><div class="capsule-ring"></div><div class="capsule-body"></div></div>
    <div class="holder-slots"><span class="slot slot-left"></span><span class="slot slot-center"></span><span class="slot slot-right"></span></div>
    <div class="id-card">
      <div class="id-header">
        <div class="id-logo-wrap"><span class="id-mascot-icon"><i class="fa-solid fa-id-badge"></i></span><span class="id-logo-text">${escapeHtml(cfg.headerTitle || 'Profile Card')}</span></div>
        ${cfg.deptBadge ? `<div class="id-dept-badge">${escapeHtml(cfg.deptBadge)}</div>` : ''}
      </div>
      <div class="id-body ${cfg.showPhoto ? '' : 'no-photo'}">
        ${cfg.showPhoto ? `<div class="id-photo-col"><div class="photo-frame">${imgSrc ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(cfg.name)}" class="id-avatar-img">` : `<i class="fa-solid fa-user" style="font-size:3rem;color:#94a3b8"></i>`}</div></div>` : ''}
        <div class="id-info-col ${infoCompactClass}">
          <div><h1 class="id-name">${escapeHtml(cfg.name)}</h1>${cfg.subName ? `<div class="id-thai-name">${escapeHtml(cfg.subName)}</div>` : ''}</div>
          ${cfg.role ? `<div class="id-role-badge">${escapeHtml(cfg.role)}</div>` : ''}
          <div class="dashed-divider"></div>
          <div class="social-icon-cards ${socialModeClass}">${socialsHtml}</div>
        </div>
      </div>
    </div>
  </main>
</div>
</div>
</div>
<script>
const b=document.getElementById('themeBtn');b.onclick=()=>{const t=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',t)};
const lw=document.getElementById('lanyardWrapper');function fit(){const s=Math.min(1,innerWidth/582,innerHeight/440);lw.style.setProperty('--card-scale',Math.max(.38,s))}addEventListener('resize',fit);addEventListener('load',fit);fit();
const h=document.getElementById('badgeHolder');if(matchMedia('(hover:hover)').matches){document.addEventListener('mousemove',e=>{const r=h.getBoundingClientRect();h.style.transform='perspective(1000px) rotateX('+(-((e.clientY-(r.top+r.height/2))/(innerHeight/2))*12)+'deg) rotateY('+(((e.clientX-(r.left+r.width/2))/(innerWidth/2))*12)+'deg)'});document.addEventListener('mouseleave',()=>{h.style.transform='perspective(1000px) rotateX(0) rotateY(0)'})}
</script>
</body>
</html>`;
  }

  // Initialize
  syncInputsFromState();
  requestAnimationFrame(updatePreviewScale);
});
