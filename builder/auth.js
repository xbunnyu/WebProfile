/**
 * BadgeCard Auth Module (Google Sign-In + Supabase OAuth Ready)
 * -------------------------------------------------------------
 * วิธีเปิดใช้งาน Google Login จริงบน Supabase:
 * 1. สร้างโปรเจกต์ฟรีที่ https://supabase.com
 * 2. เปิด Authentication -> Providers -> Google
 * 3. รันไฟล์ supabase-schema.sql ใน SQL Editor
 * 4. ใส่ค่า SUPABASE_URL และ SUPABASE_ANON_KEY ด้านล่าง
 * (ระหว่างที่ยังไม่ใส่ค่า ระบบจะทำงานในโหมด Demo Login เพื่อทดสอบ UI ได้ทันที)
 */

window.BADGECARD_CONFIG = {
  SUPABASE_URL: '',      // เช่น 'https://xxxx.supabase.co'
  SUPABASE_ANON_KEY: '', // Public anon key จาก Supabase
};

(function () {
  const SESSION_KEY = 'badgecard_demo_user_v1';

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function setUser(user) {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    window.dispatchEvent(new CustomEvent('badgecard:authchange', { detail: user }));
  }

  function injectModal() {
    if (document.getElementById('googleAuthModal')) return;
    const modal = document.createElement('div');
    modal.id = 'googleAuthModal';
    modal.className = 'bc-auth-backdrop';
    modal.innerHTML = `
      <div class="bc-auth-modal" role="dialog" aria-modal="true" aria-labelledby="bcAuthTitle">
        <button type="button" class="bc-auth-close" id="bcAuthClose" aria-label="ปิด">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="bc-auth-icon"><i class="fa-solid fa-id-badge"></i></div>
        <h3 id="bcAuthTitle">เข้าสู่ระบบ BadgeCard</h3>
        <p class="bc-auth-desc">บันทึกการ์ดของคุณ จองลิงก์ <code>/username</code> และดูสถิติการคลิกได้ทุกเมื่อ</p>

        <button type="button" class="bc-google-btn" id="bcGoogleRealBtn">
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
          <span>ดำเนินการต่อด้วย Google (Gmail)</span>
        </button>

        <div class="bc-auth-divider"><span>หรือทดสอบโหมด Demo ทันที</span></div>

        <form id="bcDemoLoginForm" class="bc-demo-form">
          <input type="email" id="bcDemoEmail" placeholder="yourname@gmail.com" required>
          <button type="submit" class="bc-demo-submit">เข้าสู่ระบบทดสอบ</button>
        </form>

        <p class="bc-auth-note">
          <i class="fa-solid fa-shield-halved"></i>
          รองรับ Google OAuth ผ่าน Supabase (ตั้งค่าคีย์ใน <code>auth.js</code>)
        </p>
      </div>
    `;
    document.body.appendChild(modal);

    const style = document.createElement('style');
    style.textContent = `
      .bc-auth-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.55);backdrop-filter:blur(6px);z-index:999;display:none;align-items:center;justify-content:center;padding:16px}
      .bc-auth-backdrop.open{display:flex}
      .bc-auth-modal{position:relative;width:100%;max-width:400px;background:#fff;color:#111827;border-radius:22px;padding:28px 24px 22px;box-shadow:0 24px 60px rgba(0,0,0,.28);text-align:center;font-family:'Prompt',sans-serif;animation:bcPop .2s ease}
      @keyframes bcPop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
      .bc-auth-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:50%;border:1px solid #e5e7eb;background:#f9fafb;color:#6b7280;cursor:pointer;display:flex;align-items:center;justify-content:center}
      .bc-auth-close:hover{background:#f3f4f6;color:#111827}
      .bc-auth-icon{width:52px;height:52px;margin:0 auto 12px;border-radius:14px;background:#e6502c;color:#fff;font-size:1.45rem;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(230,80,44,.32)}
      .bc-auth-modal h3{font-size:1.25rem;font-weight:800;margin-bottom:6px}
      .bc-auth-desc{font-size:.83rem;color:#6b7280;line-height:1.5;margin-bottom:18px}
      .bc-auth-desc code{background:#f3f4f6;padding:1px 5px;border-radius:4px;color:#e6502c;font-weight:600}
      .bc-google-btn{width:100%;padding:11px 16px;border-radius:12px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;font-family:inherit;font-size:.9rem;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:.15s}
      .bc-google-btn:hover{background:#f9fafb;border-color:#9ca3af;transform:translateY(-1px)}
      .bc-auth-divider{display:flex;align-items:center;gap:10px;margin:16px 0 12px;color:#9ca3af;font-size:.75rem}
      .bc-auth-divider::before,.bc-auth-divider::after{content:'';flex:1;height:1px;background:#e5e7eb}
      .bc-demo-form{display:flex;gap:6px}
      .bc-demo-form input{flex:1;padding:9px 11px;border-radius:10px;border:1.5px solid #e5e7eb;font-family:inherit;font-size:.84rem}
      .bc-demo-form input:focus{outline:none;border-color:#e6502c}
      .bc-demo-submit{padding:9px 14px;border-radius:10px;border:none;background:#111827;color:#fff;font-family:inherit;font-size:.82rem;font-weight:600;cursor:pointer;white-space:nowrap}
      .bc-demo-submit:hover{background:#1f2937}
      .bc-auth-note{margin-top:14px;font-size:.72rem;color:#9ca3af;display:flex;align-items:center;justify-content:center;gap:6px}
      .bc-user-pill{display:inline-flex;align-items:center;gap:8px;padding:5px 10px 5px 6px;border-radius:999px;background:#f3f4f6;border:1.5px solid #e5e7eb;font-size:.8rem;font-weight:600;color:#111827;cursor:pointer}
      .bc-user-avatar{width:26px;height:26px;border-radius:50%;background:#e6502c;color:#fff;font-size:.75rem;font-weight:800;display:flex;align-items:center;justify-content:center;text-transform:uppercase}
    `;
    document.head.appendChild(style);

    const close = () => modal.classList.remove('open');
    document.getElementById('bcAuthClose').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

    document.getElementById('bcGoogleRealBtn').addEventListener('click', () => {
      const cfg = window.BADGECARD_CONFIG;
      if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
        const redirect = encodeURIComponent(window.location.href);
        window.location.href = `${cfg.SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirect}`;
      } else {
        // Instant demo Google sign-in
        setUser({
          email: 'creator@gmail.com',
          name: 'Creator',
          provider: 'google-demo',
        });
        close();
      }
    });

    document.getElementById('bcDemoLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('bcDemoEmail').value.trim();
      if (!email) return;
      const name = email.split('@')[0];
      setUser({ email, name, provider: 'google-demo' });
      close();
    });
  }

  window.BadgeCardAuth = {
    getUser,
    openModal() {
      injectModal();
      document.getElementById('googleAuthModal').classList.add('open');
    },
    signOut() {
      setUser(null);
    },
    renderAuthSlot(container) {
      if (!container) return;
      const user = getUser();
      if (user) {
        container.innerHTML = `
          <button type="button" class="bc-user-pill" title="คลิกเพื่อออกจากระบบ (${user.email})">
            <span class="bc-user-avatar">${(user.name || 'U')[0]}</span>
            <span>${user.name}</span>
            <i class="fa-solid fa-right-from-bracket" style="font-size:.72rem;color:#6b7280"></i>
          </button>
        `;
        container.querySelector('.bc-user-pill').addEventListener('click', () => {
          if (confirm(`ออกจากระบบ (${user.email}) ใช่ไหมครับ?`)) {
            setUser(null);
          }
        });
      } else {
        container.innerHTML = `
          <button type="button" class="nav-btn btn-secondary bc-login-trigger">
            <i class="fa-brands fa-google" style="color:#ea4335"></i>
            <span>เข้าสู่ระบบ</span>
          </button>
        `;
        container.querySelector('.bc-login-trigger').addEventListener('click', () => {
          window.BadgeCardAuth.openModal();
        });
      }
    },
  };
})();
