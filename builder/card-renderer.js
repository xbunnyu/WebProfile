/**
 * BadgeCard Shared 4-Template Card Renderer
 * Used by both editor.html (Live Preview) and view.html (Shared Card Viewer)
 */

window.BadgeCardRenderer = (function () {
  const SOCIAL_PLATFORMS = {
    ig:      { label: 'INSTAGRAM', short: 'IG',     icon: 'fa-brands fa-instagram',  cls: 'card-ig',      placeholder: 'https://instagram.com/username' },
    tiktok:  { label: 'TIKTOK',    short: 'TT',     icon: 'fa-brands fa-tiktok',     cls: 'card-tiktok',  placeholder: 'https://tiktok.com/@username' },
    fb:      { label: 'FACEBOOK',  short: 'FB',     icon: 'fa-brands fa-facebook-f', cls: 'card-fb',      placeholder: 'https://facebook.com/username' },
    line:    { label: 'LINE',      short: 'LINE',   icon: 'fa-brands fa-line',       cls: 'card-line',    placeholder: 'https://line.me/ti/p/...' },
    x:       { label: 'TWITTER',   short: 'X',      icon: 'fa-brands fa-x-twitter',  cls: 'card-x',       placeholder: 'https://x.com/username' },
    yt:      { label: 'YOUTUBE',   short: 'YT',     icon: 'fa-brands fa-youtube',    cls: 'card-yt',      placeholder: 'https://youtube.com/@channel' },
    threads: { label: 'THREADS',   short: 'TH',     icon: 'fa-brands fa-threads',    cls: 'card-threads', placeholder: 'https://threads.net/@username' },
    github:  { label: 'GITHUB',    short: 'GH',     icon: 'fa-brands fa-github',     cls: 'card-github',  placeholder: 'https://github.com/username' },
    mail:    { label: 'MAIL',      short: 'MAIL',   icon: 'fa-solid fa-envelope',    cls: 'card-mail',    placeholder: 'mailto:you@example.com' },
    web:     { label: 'WEBSITE',   short: 'WEB',    icon: 'fa-solid fa-globe',       cls: 'card-web',     placeholder: 'https://yourwebsite.com' },
  };

  // Built-in Die-Cut Illustrated SVG Avatars (Female / Male / Minimal)
  const AVATAR_SVGS = {
    female: `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
      <path d="M52 108 C52 54 148 54 148 108 L156 155 C156 168 44 168 44 155 Z" fill="#1e3a4c" stroke="#5a261c" stroke-width="5"/>
      <path d="M46 218 C48 175 72 162 100 162 C128 162 152 175 154 218 Z" fill="#234957" stroke="#5a261c" stroke-width="5"/>
      <rect x="88" y="140" width="24" height="28" rx="10" fill="#fbd1b7" stroke="#5a261c" stroke-width="4.5"/>
      <ellipse cx="100" cy="108" rx="40" ry="42" fill="#fbd1b7" stroke="#5a261c" stroke-width="4.5"/>
      <path d="M58 100 C62 66 138 66 142 100 C130 85 112 84 100 84 C88 84 70 85 58 100 Z" fill="#1e3a4c" stroke="#5a261c" stroke-width="4"/>
      <circle cx="83" cy="110" r="14" fill="rgba(255,255,255,0.45)" stroke="#5a261c" stroke-width="3.5"/>
      <circle cx="117" cy="110" r="14" fill="rgba(255,255,255,0.45)" stroke="#5a261c" stroke-width="3.5"/>
      <line x1="97" y1="110" x2="103" y2="110" stroke="#5a261c" stroke-width="3.5"/>
      <circle cx="83" cy="111" r="4" fill="#3a1c15"/>
      <circle cx="117" cy="111" r="4" fill="#3a1c15"/>
      <circle cx="72" cy="124" r="5" fill="#f4978e" opacity="0.55"/>
      <circle cx="128" cy="124" r="5" fill="#f4978e" opacity="0.55"/>
      <ellipse cx="100" cy="130" rx="4" ry="5" fill="#c94f3d" stroke="#5a261c" stroke-width="2.5"/>
      <path d="M68 58 C84 30 128 32 138 62 C122 52 84 52 68 58 Z" fill="#7ec4cf" stroke="#5a261c" stroke-width="4"/>
      <circle cx="124" cy="52" r="3" fill="#5a261c"/>
      <circle cx="132" cy="53" r="2.5" fill="#5a261c"/>
    </svg>`,
    male: `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
      <path d="M44 218 C46 174 72 162 100 162 C128 162 154 174 156 218 Z" fill="#334155" stroke="#1e293b" stroke-width="5"/>
      <path d="M80 164 L100 186 L120 164" fill="none" stroke="#e6502c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="88" y="138" width="24" height="30" rx="10" fill="#f7c8a9" stroke="#1e293b" stroke-width="4.5"/>
      <ellipse cx="100" cy="106" rx="40" ry="42" fill="#f7c8a9" stroke="#1e293b" stroke-width="4.5"/>
      <path d="M56 98 C54 54 146 50 144 98 C134 78 118 76 100 78 C84 74 68 82 56 98 Z" fill="#1e293b" stroke="#1e293b" stroke-width="4"/>
      <path d="M72 60 L82 42 L98 56 L114 40 L124 62" fill="#1e293b"/>
      <circle cx="84" cy="108" r="4.5" fill="#1e293b"/>
      <circle cx="116" cy="108" r="4.5" fill="#1e293b"/>
      <path d="M76 96 Q84 92 92 96" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M108 96 Q116 92 124 96" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M90 126 Q100 135 110 126" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    minimal: `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="84" r="34" fill="#94a3b8"/>
      <path d="M44 196 C44 152 68 134 100 134 C132 134 156 152 156 196 Z" fill="#94a3b8"/>
    </svg>`,
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function extractDisplayHandle(url, fallbackLabel) {
    if (!url) return fallbackLabel;
    if (url.startsWith('mailto:')) return url.replace('mailto:', '');
    try {
      const u = new URL(url);
      const path = u.pathname.replace(/^\/+|\/+$/g, '');
      if (path) {
        const seg = path.split('/')[0];
        return seg.startsWith('@') ? seg : `@${seg}`;
      }
      return u.hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  function getAvatarHtml(cfg, fallbackIcon) {
    const imgSrc = cfg.photoData || cfg.photoUrl || '';
    if (imgSrc) {
      return `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(cfg.name || 'Profile')}" class="id-avatar-img">`;
    }
    const preset = cfg.avatarPreset && AVATAR_SVGS[cfg.avatarPreset] ? cfg.avatarPreset : null;
    if (preset) return AVATAR_SVGS[preset];
    return fallbackIcon || '<div class="photo-placeholder"><i class="fa-solid fa-user"></i></div>';
  }

  function getStickersHtml(cfg) {
    const list = Array.isArray(cfg.stickers) ? cfg.stickers.slice(0, 4) : [];
    if (!list.length) return '';
    return `<div class="card-stickers-layer" aria-hidden="true">${list
      .map((emoji, idx) => `<span class="card-sticker-badge pos-${idx}">${escapeHtml(emoji)}</span>`)
      .join('')}</div>`;
  }

  function getTemplateDimensions(tpl) {
    if (tpl === 'pop') return { width: 372, height: 560, hasStrap: true };
    if (tpl === 'paper') return { width: 362, height: 530, hasStrap: false };
    if (tpl === 'acrylic') return { width: 582, height: 375, hasStrap: false };
    return { width: 582, height: 440, hasStrap: true }; // classic
  }

  function renderCardMarkup(cfg, options = {}) {
    const tpl = cfg.template || 'classic';
    const validSocials = (cfg.socials || []).filter((s) => SOCIAL_PLATFORMS[s.platform]).slice(0, 12);
    const stickersHtml = getStickersHtml(cfg);
    const qrTargetUrl = options.shareUrl || window.location.href;
    const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(qrTargetUrl)}`;

    // ---------------------------------------------------------
    // 1. POP-GAME VERTICAL BADGE (Ref #1)
    // ---------------------------------------------------------
    if (tpl === 'pop') {
      const popSocials = validSocials.slice(0, 6).map((s) => {
        const info = SOCIAL_PLATFORMS[s.platform];
        return `<a href="${escapeHtml(s.url || '#')}" target="_blank" rel="noopener noreferrer" class="pop-social-circle" data-platform="${s.platform}" title="${info.label}"><i class="${info.icon}"></i></a>`;
      }).join('');
      const avatarContent = getAvatarHtml(cfg, AVATAR_SVGS.male);

      return `
        <div class="lanyard-strap" aria-hidden="true">
          <div class="strap-stitching left"></div>
          <div class="strap-stitching right"></div>
          <div class="strap-end-crimp"></div>
        </div>
        <main class="pop-badge" id="badgeHolder">
          ${stickersHtml}
          <div class="capsule-connector" aria-hidden="true">
            <div class="capsule-ring"></div>
            <div class="capsule-body"></div>
          </div>
          <div class="pop-badge-inner">
            <div class="pop-top-bar">
              <span class="pop-slot"></span>
              <div class="pop-brand-corner">${escapeHtml(cfg.headerTitle || 'PROFILE CARD')}<br>${escapeHtml(cfg.deptBadge || 'ID-2026')}</div>
            </div>
            <div class="pop-status-strip">
              <div class="pop-hearts"><i class="fa-solid fa-heart"></i><i class="fa-solid fa-heart"></i><i class="fa-solid fa-heart"></i></div>
              <div class="pop-circles"><span>●</span><span>♥</span><span>×</span></div>
            </div>
            <div class="pop-frame-wrap">
              <div class="pop-photo-box">${avatarContent}</div>
            </div>
            <div class="pop-bottom-band">
              <div class="pop-bottom-top">
                <div class="pop-socials-row">${popSocials || '<span style="font-size:0.72rem;color:#71717a;">เพิ่มลิงก์โซเชียล</span>'}</div>
                <div class="pop-name-plate">
                  <div class="pop-name">${escapeHtml(cfg.name || 'YOUR NAME')}</div>
                  <div class="pop-sub">${escapeHtml(cfg.subName || '@username')}</div>
                </div>
              </div>
              <div class="pop-barcode-footer">
                <span class="pop-role-chip">${escapeHtml(cfg.role || 'CREATOR')}</span>
                <div class="pop-mini-bars">${'<span></span>'.repeat(18)}</div>
              </div>
            </div>
          </div>
        </main>
      `;
    }

    // ---------------------------------------------------------
    // 2. WARM PAPER EDITORIAL VERTICAL CARD (Ref #2)
    // ---------------------------------------------------------
    if (tpl === 'paper') {
      const hasUploaded = !!(cfg.photoData || cfg.photoUrl);
      const avatarContent = getAvatarHtml(cfg, AVATAR_SVGS.female);
      const linkRows = validSocials.slice(0, 5).map((s) => {
        const info = SOCIAL_PLATFORMS[s.platform];
        const handle = extractDisplayHandle(s.url, info.label);
        return `
          <a href="${escapeHtml(s.url || '#')}" target="_blank" rel="noopener noreferrer" class="paper-link-row" data-platform="${s.platform}">
            <span class="paper-link-label">${info.label}</span>
            <span class="paper-link-sep">|</span>
            <span class="paper-link-val">${escapeHtml(handle)}</span>
          </a>`;
      }).join('');

      return `
        <main class="paper-card" id="badgeHolder">
          ${stickersHtml}
          <div class="paper-top-area">
            <div class="paper-vertical-role">${escapeHtml(cfg.role || 'ILLUSTRATOR')}</div>
            ${cfg.showPhoto !== false ? `<div class="paper-avatar-wrap ${hasUploaded ? 'is-photo' : ''}">${avatarContent}</div>` : ''}
          </div>
          <div class="paper-info-area">
            <h1 class="paper-name">${escapeHtml(cfg.name || 'YOUR NAME')}</h1>
            <div class="paper-links-list">
              ${linkRows || '<div class="paper-link-row"><span class="paper-link-label">SOCIAL</span><span class="paper-link-sep">|</span><span class="paper-link-val">@username</span></div>'}
            </div>
          </div>
        </main>
      `;
    }

    // ---------------------------------------------------------
    // 3. CLEAR ACRYLIC Y2K GLASS HORIZONTAL CARD (Ref #3)
    // ---------------------------------------------------------
    if (tpl === 'acrylic') {
      const avatarContent = getAvatarHtml(cfg, AVATAR_SVGS.female);
      const linkRows = validSocials.slice(0, 4).map((s) => {
        const info = SOCIAL_PLATFORMS[s.platform];
        const handle = extractDisplayHandle(s.url, info.label);
        return `
          <a href="${escapeHtml(s.url || '#')}" target="_blank" rel="noopener noreferrer" class="acrylic-link-item" data-platform="${s.platform}">
            <i class="${info.icon}"></i>
            <span>${escapeHtml(handle)}</span>
          </a>`;
      }).join('');

      return `
        <main class="acrylic-card" id="badgeHolder">
          ${stickersHtml}
          <span class="acrylic-sparkle sp-1" aria-hidden="true">✦</span>
          <span class="acrylic-sparkle sp-2" aria-hidden="true">✦</span>
          <span class="acrylic-sparkle sp-3" aria-hidden="true">✦</span>

          <div class="acrylic-photo-col">
            <div class="acrylic-photo-frame">
              ${avatarContent}
              <div class="acrylic-bubbles">
                <span>HELLO</span>
                <span>LOVE</span>
                <span>♡</span>
              </div>
            </div>
          </div>

          <div class="acrylic-info-col">
            <div>
              <div class="acrylic-role">${escapeHtml(cfg.role || 'Creator')}</div>
              <h1 class="acrylic-name">${escapeHtml(cfg.name || 'YOUR NAME')}</h1>
              <div class="acrylic-links">
                ${linkRows || '<div class="acrylic-link-item"><i class="fa-solid fa-link"></i><span>@username</span></div>'}
              </div>
            </div>

            <div>
              <div class="acrylic-divider"><span></span></div>
              <div class="acrylic-bottom-row">
                <div class="acrylic-sig">${escapeHtml(cfg.subName || '@username')}</div>
                <div class="acrylic-qr-box" title="สแกนเปิดนามบัตรนี้">
                  <img src="${qrImgUrl}" alt="Profile QR Code" loading="lazy">
                </div>
              </div>
            </div>
          </div>
        </main>
      `;
    }

    // ---------------------------------------------------------
    // 4. CLASSIC LANYARD HORIZONTAL BADGE (Default)
    // ---------------------------------------------------------
    const isUltra = validSocials.length > 8;
    const isCompact = validSocials.length > 4 && !isUltra;
    const socialModeClass = isUltra ? 'is-ultra-compact' : (isCompact ? 'is-compact' : '');
    const infoCompactClass = validSocials.length > 4 ? 'has-compact-socials' : '';
    const avatarContent = getAvatarHtml(cfg, '<div class="photo-placeholder"><i class="fa-solid fa-user"></i></div>');

    const socialsHtml = validSocials.map((s) => {
      const info = SOCIAL_PLATFORMS[s.platform];
      return `<a href="${escapeHtml(s.url || '#')}" target="_blank" rel="noopener noreferrer" class="social-card ${info.cls}" data-platform="${s.platform}" title="${info.label}" aria-label="${info.label}"><i class="${info.icon}"></i></a>`;
    }).join('');

    return `
      <div class="lanyard-strap" aria-hidden="true">
        <div class="strap-stitching left"></div>
        <div class="strap-stitching right"></div>
        <div class="strap-end-crimp"></div>
      </div>

      <main class="badge-holder" id="badgeHolder">
        ${stickersHtml}
        <div class="capsule-connector" aria-hidden="true">
          <div class="capsule-ring"></div>
          <div class="capsule-body"></div>
        </div>

        <div class="holder-slots">
          <span class="slot slot-left"></span>
          <span class="slot slot-center"></span>
          <span class="slot slot-right"></span>
        </div>

        <div class="id-card">
          <div class="id-header">
            <div class="id-logo-wrap">
              <span class="id-mascot-icon"><i class="fa-solid fa-id-badge"></i></span>
              <span class="id-logo-text">${escapeHtml(cfg.headerTitle || 'Profile Card')}</span>
            </div>
            ${cfg.deptBadge ? `<div class="id-dept-badge">${escapeHtml(cfg.deptBadge)}</div>` : ''}
          </div>

          <div class="id-body ${cfg.showPhoto === false ? 'no-photo' : ''}">
            <div class="id-photo-col">
              <div class="photo-frame">${avatarContent}</div>
              <button type="button" class="photo-copy-btn" id="copyProfileBtn" title="คัดลอกลิงก์โปรไฟล์">
                <i class="fa-regular fa-copy"></i>
              </button>
            </div>

            <div class="id-info-col ${infoCompactClass}">
              <div class="id-name-box">
                <h1 class="id-name">${escapeHtml(cfg.name || 'YOUR NAME')}</h1>
                ${cfg.subName ? `<div class="id-thai-name">${escapeHtml(cfg.subName)}</div>` : ''}
              </div>
              ${cfg.role ? `<div class="id-role-badge">${escapeHtml(cfg.role)}</div>` : ''}
              <div class="dashed-divider"></div>
              <div class="social-icon-cards ${socialModeClass}">${socialsHtml}</div>
            </div>
          </div>
        </div>
      </main>
    `;
  }

  return {
    SOCIAL_PLATFORMS,
    AVATAR_SVGS,
    escapeHtml,
    getTemplateDimensions,
    renderCardMarkup,
  };
})();
