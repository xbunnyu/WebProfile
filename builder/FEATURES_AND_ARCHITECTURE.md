# BadgeCard Platform — ใบสรุปฟีเจอร์ & โครงสร้างระบบหลังบ้าน

> แพลตฟอร์มสร้างเว็บโปรไฟล์สไตล์ **บัตรพนักงานสายคล้องคอ 3D (Lanyard ID Badge)** ที่ใช้แทน Linktree / Carrd.co ได้ทันที พร้อมระบบปรับแต่งเรียลไทม์, สติ๊กเกอร์ตกแต่ง, Google Login และโครงสร้างพร้อมรองรับสถิติ Traffic

---

## 1. สรุปฟีเจอร์ที่สร้างเสร็จแล้ว (Feature Checklist)

### หน้าต้อนรับ & เลือกเทมเพลต ([index.html](file:///c:/Users/User/Desktop/WebProfile/builder/index.html))
- **Landing Page สไตล์ Neo-Tactile Editorial:** แนะนำความสามารถของแพลตฟอร์ม พร้อมปุ่ม `Create Your Card` และ `Choose Template`
- **การ์ด 3D ให้ลองเล่นสดในหน้าแรก:** เอียงตามเมาส์ได้จริง พร้อมปุ่มสลับสีกรอบการ์ดแบบเรียลไทม์
- **4 เทมเพลตเริ่มต้นพร้อมใช้:** `Creator Orange`, `Midnight Dark`, `Ocean Clean`, `Name-Only Minimal` — คลิกแล้วโหลดเข้าหน้า Editor ทันที

### หน้าสร้างและปรับแต่งการ์ด ([editor.html](file:///c:/Users/User/Desktop/WebProfile/builder/editor.html))
- **Live Preview เรียลไทม์ + สลับมุมมอง PC / Mobile:** จัดตำแหน่งการ์ดกึ่งกลางจอเป๊ะทั้งแกน X และ Y (`50% / 50%`) พร้อมย่อขนาดบนมือถือให้คงสัดส่วนเท่า PC 100%
- **ปรับแต่งข้อมูลครบชุด:** ชื่อหลัก, ชื่อเล่น/Handle, ป้ายตำแหน่ง, ป้ายมุมขวาบน, ชื่อหัวบัตร, สีกรอบซองบัตร และสีหัวบัตร
- **จัดการรูปโปรไฟล์:** อัปโหลดรูปจากเครื่อง (ย่อขนาดอัตโนมัติบน Client-side `max 420px` JPEG เพื่อประหยัดพื้นที่ Storage), วาง URL รูป หรือปิดรูปเป็นโหมดเน้นชื่อ
- **สติ๊กเกอร์ & ของตกแต่ง (Die-Cut Stickers):** เลือกติดสติ๊กเกอร์/ไอคอนน่ารักได้สูงสุด **4 ชิ้น** รอบมุมการ์ด (เช่น ✨ ⭐ 💖 🔥 🐱 🐰 🎮 🎵 ☕ 🌸 👑 🦋)
- **ระบบลิงก์โซเชียลอัจฉริยะ (1–12 ช่องทาง):**
  - รองรับ 10 แพลตฟอร์ม: Instagram, TikTok, Facebook, LINE, X, YouTube, Threads, GitHub, Email, Website
  - **1–4 ลิงก์:** สี่เหลี่ยม 1:1 ขนาดปกติ 1 แถว
  - **5–8 ลิงก์:** ย่อเป็นสี่เหลี่ยม 1:1 (`42×42px`) ซ้อน 2 แถว **จัดกลุ่มชิดกันไว้ตรงกลาง** เหลือขอบซ้าย–ขวาเท่ากัน ไม่ห่างและไม่ดันกรอบการ์ดยืด
  - **9–12 ลิงก์:** ย่อเป็นสี่เหลี่ยม 1:1 (`38×38px`) 6 คอลัมน์ × 2 แถว จัดกลุ่มตรงกลาง
- **แชร์และส่งออกทันที:**
  - **คัดลอกลิงก์แชร์ (`view.html#c=...`):** เปิดดูการ์ดเต็มจอได้ทันทีโดยไม่ต้องใช้เซิร์ฟเวอร์
  - **Export HTML:** ดาวน์โหลดเป็นไฟล์ `.html` เดี่ยวๆ ครบจบในไฟล์เดียว (ฝังรูปและสติ๊กเกอร์ให้พร้อม)

### ระบบบัญชีผู้ใช้ & สถิติ Traffic ([auth.js](file:///c:/Users/User/Desktop/WebProfile/builder/auth.js), [view.html](file:///c:/Users/User/Desktop/WebProfile/builder/view.html), [supabase-schema.sql](file:///c:/Users/User/Desktop/WebProfile/builder/supabase-schema.sql))
- **Google Login Modal:** พร้อมใช้งานในโหมด Demo ทันที และมีจุดเสียบคีย์ Supabase Google OAuth ไว้เรียบร้อย
- **Mini Traffic Analytics:** นับยอดเข้าชมการ์ด (`page_view`) และยอดคลิกแต่ละปุ่มโซเชียล (`link_click`) แสดงผลในหน้า Editor และพร้อมส่งเข้าตาราง `analytics_events` บน Supabase

---

## 2. สถาปัตยกรรมระบบหลังบ้านแบบประหยัดทรัพยากร (Cost-Optimized Architecture)

ออกแบบให้รันได้ด้วยงบ **0 บาท/เดือน** ในช่วงเริ่มต้น และรองรับผู้ใช้หลายพัน–หมื่นคนได้อย่างเสถียรโดยไม่ต้องดูแลเซิร์ฟเวอร์เอง:

```mermaid
flowchart TD
    User["ผู้ใช้ / ผู้เข้าชมโปรไฟล์"] --> Edge["Vercel / Cloudflare Pages (Static + Edge CDN ฟรี)"]
    Edge --> Landing["Landing Page (index.html)"]
    Edge --> Editor["Card Editor (editor.html)"]
    Edge --> Profile["Public Profile (/:username)"]

    Editor -->|"Google OAuth (Gmail)"| Auth["Supabase Auth (ฟรี 50,000 MAU)"]
    Editor -->|"บีบอัดรูป WebP/JPEG ฝั่ง Client (<80KB)"| Storage["Supabase Storage / Cloudflare R2 (ฟรี)"]
    Editor -->|"บันทึก config เป็น JSONB"| DB["Supabase PostgreSQL + RLS (ฟรี 500MB)"]

    Profile -->|"อ่านจาก Edge Cache (ISR / Cache-Control)"| DB
    Profile -->|"Async Beacon (ไม่บล็อกหน้าเว็บ)"| Analytics["ตาราง analytics_events"]
```

### หลักการ Optimize ให้ประหยัดทรัพยากรที่สุด
1. **เก็บการตั้งค่าการ์ดเป็น `JSONB` ก้อนเดียวต่อ 1 ผู้ใช้:** ลดการ Join หลายตาราง อ่านจบใน 1 Query (~1–2 KB ต่อโปรไฟล์ ทำให้ฐานข้อมูลฟรี 500MB เก็บโปรไฟล์ได้เกิน **100,000 บัญชี**)
2. **ย่อขนาดและบีบอัดรูปฝั่งเบราว์เซอร์ (Client-Side Compression):** ปรับขนาดรูปไม่เกิน `420×420px` ก่อนอัปโหลด ช่วยลด Bandwidth และพื้นที่ Storage ได้มากกว่า **90%**
3. **ใช้ Edge Caching สำหรับหน้าโปรไฟล์สาธารณะ (`/:username`):** ตั้ง `Cache-Control: s-maxage=60, stale-while-revalidate=300` ให้ CDN ตอบกลับแทนฐานข้อมูล ทำให้รองรับทราฟฟิกไวรัลพร้อมกันได้หลักหมื่นวิวโดย DB ไม่ล่ม
4. **Row Level Security (RLS) บน Supabase:** บังคับสิทธิ์ระดับฐานข้อมูลให้เจ้าของบัญชีแก้ได้เฉพาะการ์ดและดูสถิติของตัวเองเท่านั้น โดยไม่ต้องเขียน Backend API Server แยก
5. **แยกตาราง `analytics_events` + Index `(profile_id, created_at desc)`:** บันทึกยอดวิว/ยอดคลิกแบบเบา (fire-and-forget) ไม่ทำให้หน้าการ์ดเปิดช้า และสรุปสถิติรายวัน/รายสัปดาห์ได้รวดเร็ว

---

## 3. โครงสร้างไฟล์ในโฟลเดอร์ `builder/`

| ไฟล์ | หน้าที่ |
| --- | --- |
| [index.html](file:///c:/Users/User/Desktop/WebProfile/builder/index.html) + [landing.css](file:///c:/Users/User/Desktop/WebProfile/builder/landing.css) | หน้า Landing Page ต้อนรับ, การ์ด 3D ทดลองเปลี่ยนสี, และแกลเลอรีเลือกเทมเพลต |
| [editor.html](file:///c:/Users/User/Desktop/WebProfile/builder/editor.html) + [builder.css](file:///c:/Users/User/Desktop/WebProfile/builder/builder.css) + [builder.js](file:///c:/Users/User/Desktop/WebProfile/builder/builder.js) | หน้าสร้าง/แก้ไขการ์ด, เลือกสติ๊กเกอร์, วางลิงก์โซเชียล, และ Export HTML |
| [view.html](file:///c:/Users/User/Desktop/WebProfile/builder/view.html) | หน้าแสดงผลการ์ดแบบเต็มจอจากลิงก์แชร์ พร้อมตัวนับ Traffic |
| [auth.js](file:///c:/Users/User/Desktop/WebProfile/builder/auth.js) | โมดูล Google Login (โหมด Demo + จุดเชื่อมต่อ Supabase OAuth) |
| [supabase-schema.sql](file:///c:/Users/User/Desktop/WebProfile/builder/supabase-schema.sql) | สคริปต์สร้างตาราง `profiles`, `analytics_events` และ RLS Policies บน Supabase |

---

## 4. ขั้นตอนเปิดใช้งานระบบหลังบ้านจริง (3 ขั้นตอน)

1. **สร้างฐานข้อมูลฟรีที่ [Supabase](https://supabase.com):** นำไฟล์ [supabase-schema.sql](file:///c:/Users/User/Desktop/WebProfile/builder/supabase-schema.sql) ไปรันใน SQL Editor และเปิด Google Provider ในเมนู Authentication
2. **ใส่คีย์เชื่อมต่อ:** นำ `SUPABASE_URL` และ `SUPABASE_ANON_KEY` มาใส่ใน [auth.js](file:///c:/Users/User/Desktop/WebProfile/builder/auth.js)
3. **ผูกโฮสต์ & โดเมน:** เชื่อม Repo นี้เข้ากับ **Vercel** หรือ **Cloudflare Pages** (ฟรี) เพื่อทำ Clean URL แบบ `domain.com/username` ได้ทันที
