/**
 * BadgeCard Builder Logic (4 Templates: Classic, Acrylic, Pop-Game, Warm Paper)
 * Uses shared BadgeCardRenderer so Editor Preview and Shared View match 100%.
 */

const STORAGE_KEY = 'badgecard_builder_draft_v1';
const ANALYTICS_KEY = 'badgecard_demo_analytics_v1';
const AVAILABLE_STICKERS = ['✨', '⭐', '💖', '🔥', '🐱', '🐰', '🎮', '🎵', '☕', '🌸', '👑', '🦋'];

const DEFAULT_STATE = {
  template: 'classic', // 'classic' | 'acrylic' | 'pop' | 'paper'
  name: 'YOUR NAME',
  subName: '@username',
  role: 'CREATOR • PROFILE',
  deptBadge: 'ID-2026',
  headerTitle: 'Profile Card',
  showPhoto: true,
  photoData: '',
  photoUrl: '',
  avatarPreset: 'minimal', // 'minimal' | 'female' | 'male'
  holderColor: '#e6502c',
  headerColor: '#76638b',
  cardBgColor: '',
  canvasBgColor: '',
  strapColor: '',
  textColor: '',
  theme: 'light',
  stickers: [],
  socials: [
    { platform: 'ig', url: 'https://instagram.com/username' },
    { platform: 'tiktok', url: 'https://tiktok.com/@username' },
    { platform: 'fb', url: 'https://facebook.com/username' },
    { platform: 'line', url: 'https://line.me/ti/p/example' },
  ],
};

let state = loadDraft();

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
    // Ignore storage quota exceeded
  }
}

function darkenHex(hex, percent) {
  const num = parseInt((hex || '#e6502c').replace('#', ''), 16);
  const r = Math.max(0, ((num >> 16) & 255) - Math.round(2.55 * percent));
  const g = Math.max(0, ((num >> 8) & 255) - Math.round(2.55 * percent));
  const b = Math.max(0, (num & 255) - Math.round(2.55 * percent));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

document.addEventListener('DOMContentLoaded', () => {
  const R = window.BadgeCardRenderer;
  const SOCIAL_PLATFORMS = R.SOCIAL_PLATFORMS;

  // Inputs
  const templateSwitcherGrid = document.getElementById('templateSwitcherGrid');
  const avatarPresetRow = document.getElementById('avatarPresetRow');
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
  const inputCardBgColor = document.getElementById('inputCardBgColor');
  const inputCanvasBgColor = document.getElementById('inputCanvasBgColor');
  const inputStrapColor = document.getElementById('inputStrapColor');
  const inputTextColor = document.getElementById('inputTextColor');
  const resetColorsBtn = document.getElementById('resetColorsBtn');
  const holderSwatches = document.getElementById('holderSwatches');
  const headerSwatches = document.getElementById('headerSwatches');
  const socialLinksList = document.getElementById('socialLinksList');
  const addSocialBtn = document.getElementById('addSocialBtn');
  const stickerPickerGrid = document.getElementById('stickerPickerGrid');
  const statViewsCount = document.getElementById('statViewsCount');
  const statClicksCount = document.getElementById('statClicksCount');

  // Preview elements
  const previewStage = document.getElementById('previewStage');
  const previewViewport = document.getElementById('previewViewport');
  const lanyardWrapper = document.getElementById('lanyardWrapper');
  const lanyardSwing = document.getElementById('lanyardSwing');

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

  function buildShareUrl() {
    const sharePayload = {
      template: state.template || 'classic',
      name: state.name,
      subName: state.subName,
      role: state.role,
      deptBadge: state.deptBadge,
      headerTitle: state.headerTitle,
      showPhoto: state.showPhoto,
      photoUrl: state.photoUrl || '',
      avatarPreset: state.avatarPreset || 'female',
      holderColor: state.holderColor,
      headerColor: state.headerColor,
      cardBgColor: state.cardBgColor || '',
      canvasBgColor: state.canvasBgColor || '',
      strapColor: state.strapColor || '',
      textColor: state.textColor || '',
      theme: state.theme,
      stickers: Array.isArray(state.stickers) ? state.stickers.slice(0, 4) : [],
      socials: state.socials.filter((s) => s.url).slice(0, 12),
    };
    const encoded = encodeConfig(sharePayload);
    const base = new URL('view.html', window.location.href).href;
    return `${base}#c=${encoded}`;
  }

  function updateActiveSwatch(container, hex) {
    const lower = (hex || '').toLowerCase();
    container.querySelectorAll('.swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.color.toLowerCase() === lower);
    });
  }

  function updateTemplateButtons() {
    if (!templateSwitcherGrid) return;
    templateSwitcherGrid.querySelectorAll('.tpl-switch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.template === (state.template || 'classic'));
    });
  }

  function updateAvatarPresetButtons() {
    if (!avatarPresetRow) return;
    const hasCustomPhoto = !!(state.photoData || state.photoUrl);
    avatarPresetRow.querySelectorAll('.avatar-preset-btn').forEach((btn) => {
      btn.classList.toggle('active', !hasCustomPhoto && btn.dataset.avatar === state.avatarPreset);
    });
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

  function updatePreviewScale() {
    if (!previewViewport || !lanyardWrapper) return;
    const dims = R.getTemplateDimensions(state.template || 'classic');
    const availW = previewViewport.clientWidth;
    const availH = previewViewport.clientHeight;
    const scaleW = availW / dims.width;
    const scaleH = availH > 0 ? availH / dims.height : 1;
    const scale = Math.min(1, scaleW, scaleH);
    lanyardWrapper.style.setProperty('--card-scale', Math.max(0.38, scale));
  }

  function renderPreview() {
    const tpl = state.template || 'classic';
    const dims = R.getTemplateDimensions(tpl);

    previewStage.setAttribute('data-theme', state.theme);
    previewStage.style.setProperty('--holder-bg', state.holderColor);
    previewStage.style.setProperty('--holder-border', darkenHex(state.holderColor, 48));
    previewStage.style.setProperty('--holder-inner-border', darkenHex(state.holderColor, 30));
    previewStage.style.setProperty('--card-header', state.headerColor);

    // Optional granular custom colors (override light/dark defaults when set)
    const setOpt = (prop, val) => val ? previewStage.style.setProperty(prop, val) : previewStage.style.removeProperty(prop);
    setOpt('--card-bg', state.cardBgColor);
    setOpt('--paper-bg', state.cardBgColor);
    setOpt('--acrylic-bg', state.cardBgColor ? `${state.cardBgColor}cc` : '');
    setOpt('--bg-canvas', state.canvasBgColor);
    setOpt('--strap-color', state.strapColor);
    setOpt('--text-dark', state.textColor);

    const themeIcon = previewThemeBtn.querySelector('i');
    if (state.theme === 'dark') {
      themeIcon.className = 'fa-solid fa-sun';
      themeIcon.style.color = '#f59e0b';
    } else {
      themeIcon.className = 'fa-solid fa-moon';
      themeIcon.style.color = '';
    }

    // Update wrapper template class & swing toggle
    lanyardWrapper.className = `lanyard-wrapper tpl-${tpl}`;
    lanyardSwing.style.animation = dims.hasStrap ? '' : 'none';

    // Render selected template markup
    lanyardSwing.innerHTML = R.renderCardMarkup(state, { shareUrl: buildShareUrl() });
    requestAnimationFrame(updatePreviewScale);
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
    if (inputCardBgColor) inputCardBgColor.value = state.cardBgColor || (state.theme === 'dark' ? '#272834' : '#ffffff');
    if (inputCanvasBgColor) inputCanvasBgColor.value = state.canvasBgColor || (state.theme === 'dark' ? '#181922' : '#f0f1ec');
    if (inputStrapColor) inputStrapColor.value = state.strapColor || '#383042';
    if (inputTextColor) inputTextColor.value = state.textColor || (state.theme === 'dark' ? '#f0f0f5' : '#37333d');
    photoControlsWrap.style.display = state.showPhoto ? 'block' : 'none';
    updateTemplateButtons();
    updateAvatarPresetButtons();
    updateActiveSwatch(holderSwatches, state.holderColor);
    updateActiveSwatch(headerSwatches, state.headerColor);
    renderStickerPicker();
    renderSocialEditor();
    renderPreview();
    renderAnalyticsPreview();
  }

  // Template switcher clicks
  if (templateSwitcherGrid) {
    templateSwitcherGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.tpl-switch-btn');
      if (!btn) return;
      state.template = btn.dataset.template;
      saveDraft();
      updateTemplateButtons();
      renderPreview();
    });
  }

  // Built-in avatar preset clicks
  if (avatarPresetRow) {
    avatarPresetRow.addEventListener('click', (e) => {
      const btn = e.target.closest('.avatar-preset-btn');
      if (!btn) return;
      state.avatarPreset = btn.dataset.avatar;
      state.photoData = '';
      state.photoUrl = '';
      inputPhotoUrl.value = '';
      inputPhotoFile.value = '';
      saveDraft();
      updateAvatarPresetButtons();
      renderPreview();
    });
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

  // Image file upload (preserves PNG/WebP transparency, compresses JPG)
  inputPhotoFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isAlpha = file.type === 'image/png' || file.type === 'image/webp' || /\.png$/i.test(file.name);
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
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        state.photoData = isAlpha
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.84);
        state.photoUrl = '';
        inputPhotoUrl.value = '';
        saveDraft();
        updateAvatarPresetButtons();
        renderPreview();
        showToast(isAlpha ? 'อัปโหลดรูป PNG พื้นหลังใสเรียบร้อย!' : 'อัปโหลดรูปภาพเรียบร้อย!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  inputPhotoUrl.addEventListener('input', () => {
    state.photoUrl = inputPhotoUrl.value.trim();
    if (state.photoUrl) state.photoData = '';
    saveDraft();
    updateAvatarPresetButtons();
    renderPreview();
  });

  clearPhotoBtn.addEventListener('click', () => {
    state.photoData = '';
    state.photoUrl = '';
    inputPhotoUrl.value = '';
    inputPhotoFile.value = '';
    saveDraft();
    updateAvatarPresetButtons();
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

  const bindColor = (el, key) => {
    if (!el) return;
    el.addEventListener('input', () => {
      state[key] = el.value;
      saveDraft();
      renderPreview();
    });
  };
  bindColor(inputCardBgColor, 'cardBgColor');
  bindColor(inputCanvasBgColor, 'canvasBgColor');
  bindColor(inputStrapColor, 'strapColor');
  bindColor(inputTextColor, 'textColor');

  if (resetColorsBtn) {
    resetColorsBtn.addEventListener('click', () => {
      state.holderColor = '#e6502c';
      state.headerColor = '#76638b';
      state.cardBgColor = '';
      state.canvasBgColor = '';
      state.strapColor = '';
      state.textColor = '';
      saveDraft();
      syncInputsFromState();
      showToast('รีเซ็ตสีทั้งหมดกลับเป็นค่าเริ่มต้นแล้ว');
    });
  }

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

  previewThemeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveDraft();
    renderPreview();
  });

  // ResizeObserver + Desktop/Mobile switcher
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => updatePreviewScale()).observe(previewViewport);
  }
  window.addEventListener('resize', updatePreviewScale);

  document.querySelectorAll('.vp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.vp-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      previewViewport.classList.toggle('is-mobile', btn.dataset.vp === 'mobile');
      requestAnimationFrame(updatePreviewScale);
    });
  });

  // 3D Tilt on active card
  if (window.matchMedia('(hover: hover)').matches) {
    previewStage.addEventListener('mousemove', (e) => {
      const holder = document.getElementById('badgeHolder');
      if (!holder) return;
      const rect = holder.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (previewStage.clientWidth / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (previewStage.clientHeight / 2);
      holder.style.transform = `perspective(1000px) rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg)`;
    });
    previewStage.addEventListener('mouseleave', () => {
      const holder = document.getElementById('badgeHolder');
      if (holder) holder.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }

  shareLinkBtn.addEventListener('click', () => {
    const url = buildShareUrl();
    navigator.clipboard.writeText(url).then(() => showToast('คัดลอกลิงก์แชร์การ์ดเรียบร้อยแล้ว!')).catch(() => {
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

  if (exportHtmlBtn) {
    exportHtmlBtn.addEventListener('click', () => {
      saveDraft();
      window.open(buildShareUrl(), '_blank', 'noopener');
      showToast('เปิดหน้าการ์ดเต็มจอพร้อมแชร์แล้ว!');
    });
  }

  syncInputsFromState();
});
