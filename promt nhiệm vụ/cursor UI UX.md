# LỆNH ĐIỀU PHỐI DÀNH RIÊNG CHO: CURSOR (AGENT 4 - CHUYÊN GIA UI/UX & TỐI ƯU THỊ GIÁC)

Bạn là **CURSOR**, giữ vai trò **Chuyên gia Thiết kế Giao diện & Trải nghiệm Người dùng (UI/UX Refactoring Specialist)** trong đội hình **5 AI Agents** đang chạy song song trên dự án này:
1. **ANTIGRAVITY:** Quản lý `AGENT_SYNC.md`, Desktop App Storage & Firebase Rules.
2. **CLAUDE CODE 1:** Xây dựng hệ thống lưu sẵn và xoay vòng tự động 4+ API Keys.
3. **CLAUDE CODE 2:** Cải tiến phần Trò chơi & Hiệu ứng vật lý nhảy hồ bơi 60 FPS.
4. **CURSOR (Bạn):** Giải quyết triệt để tình trạng giao diện bị rối mắt khi dùng lâu, quy hoạch lại màu sắc hài hòa, khoảng trắng thoáng đãng và tạo Modal quản lý 4 API Keys gọn đẹp.
5. **OPENCODE:** Ghép nối các module, kiểm thử lỗi và tối ưu FPS.

---

## QUY TẮC PHỐI HỢP BẮT BUỘC TRƯỚC KHI CODE
1. Đọc ngay file `AGENT_SYNC.md` ở thư mục gốc.
2. Đánh dấu `[IN_PROGRESS]` vào phần của **Cursor** trong `AGENT_SYNC.md`.
3. **Chỉ chỉnh sửa** các file thuộc giao diện, CSS/Tailwind, Layout và UI Components (`src/styles/`, `src/components/ui/`, `src/components/layout/`). Không chỉnh sửa trực tiếp vào file thuật toán `PoolPhysicsEngine.js` của Claude Code 2 hay `apiKeyManager.js` của Claude Code 1.

---

## NHIỆM VỤ CHI TIẾT & QUY CHUẨN CHỐNG RỐI MẮT DÀNH CHO BẠN

### 1. Xử lý triệt để tình trạng "Rối mắt" khi sử dụng lâu
- **Gom nhóm thông tin (Progressive Disclosure):** Các thông số phụ, nút công cụ ít dùng hoặc danh sách 4 API Keys không được bày tràn lan trên màn hình chính. Hãy gom chúng vào một **Drawer / Modal Cài đặt (`ApiKeySettingsModal`)** hoặc **Thanh Tab gọn gàng**.
- **Quy tắc màu sắc 60-30-10 hài hòa với Hồ bơi:**
  - **60% Nền chính:** Tông màu dịu mắt, chống mỏi mắt (`#0f172a` cho Dark Mode hoặc `#f8fafc` cho Light Mode).
  - **30% Thẻ nội dung (Cards/Panels):** Tông màu tách lớp nhẹ nhàng (`#1e293b` hoặc `#ffffff`) kèm viền mảnh `1px solid rgba(148, 163, 184, 0.16)` và bo góc `rounded-2xl` (`16px`).
  - **10% Màu nhấn (Accent):** Màu xanh Aqua/Cyan (`#06b6d4` / `#0ea5e9`) đồng điệu tuyệt đối với màu nước hồ bơi của Claude Code 2.
- **Chuẩn hóa Khoảng trắng & Chữ viết:**
  - Khoảng cách giữa các khối thẻ tối thiểu `16px - 24px` (`gap-4` đến `gap-6`), padding trong thẻ tối thiểu `20px` (`p-5`).
  - Chỉ dùng tối đa **3 cấp độ chữ** trên một màn hình để mắt người dùng lướt êm ái.

---

### 2. Code mẫu Bộ biến CSS hài hòa & Khung quản lý 4 API Keys gọn đẹp

#### A. Bảng biến CSS chống mỏi mắt (`src/styles/harmonyTheme.css`):
```css
:root {
  --bg-primary: #0f172a;
  --bg-surface: #1e293b;
  --bg-surface-elevated: rgba(30, 41, 59, 0.85);
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --accent-aqua: #06b6d4;
  --accent-blue: #0ea5e9;
  --border-subtle: rgba(148, 163, 184, 0.15);
  --radius-card: 16px;
  --shadow-soft: 0 10px 30px -10px rgba(2, 6, 23, 0.5);
}

.harmony-card {
  background: var(--bg-surface-elevated);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-card);
  padding: 1.25rem;
  box-shadow: var(--shadow-soft);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.harmony-game-stage {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(6, 182, 212, 0.3);
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 65%, #0a3d62 100%);
  box-shadow: 0 12px 36px -8px rgba(6, 182, 212, 0.2);
}
```

#### B. Component Modal Quản lý 4 API Keys gọn gàng (`src/components/ui/ApiKeyPoolModal.jsx`):
```jsx
import React, { useState, useEffect } from "react";

export function ApiKeyPoolModal({ isOpen, onClose, apiManager }) {
  const [keys, setKeys] = useState(["", "", "", ""]);
  const [statusList, setStatusList] = useState([]);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen && apiManager) {
      const pool = apiManager.getPoolStatusForUI?.() || [];
      setStatusList(pool);
      const currentRaw = pool.map((p) => p.rawKey);
      while (currentRaw.length < 4) currentRaw.push("");
      setKeys(currentRaw.slice(0, 4));
    }
  }, [isOpen, apiManager]);

  if (!isOpen) return null;

  const handleKeyChange = (index, value) => {
    const updated = [...keys];
    updated[index] = value;
    setKeys(updated);
  };

  const handleSave = async () => {
    if (apiManager?.setApiKeys) {
      await apiManager.setApiKeys(keys);
      setStatusList(apiManager.getPoolStatusForUI());
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/60 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Hệ thống tự động xoay vòng 4 API Keys
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Khi 1 Key hết hạn mức, ứng dụng tự động chuyển sang Key tiếp theo trong 0 giây.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {keys.map((val, idx) => {
            const info = statusList[idx];
            const isActive = info?.status === "ACTIVE";
            return (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-xs font-bold text-cyan-400">
                  #{idx + 1}
                </span>
                <input
                  type="password"
                  value={val}
                  onChange={(e) => handleKeyChange(idx, e.target.value)}
                  placeholder={`Nhập API Key dự phòng số ${idx + 1}...`}
                  className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
                />
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-400"
                  }`}
                >
                  {info?.isCurrent ? "Đang dùng" : info?.status || "Sẵn sàng"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          {savedNotice && (
            <span className="text-xs text-emerald-400">
              ✓ Đã lưu trực tiếp vào máy!
            </span>
          )}
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Đóng
          </button>
          <button
            onClick={handleSave}
            className="rounded-xl bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition"
          >
            Lưu 4 API Keys
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

## BÀN GIAO CÔNG VIỆC
Sau khi làm gọn giao diện, áp dụng bảng màu hài hòa và tạo xong Modal 4 API Keys cùng khung `harmony-game-stage`, hãy cập nhật trạng thái của **Cursor** trong `AGENT_SYNC.md` thành `[DONE]` để **OpenCode** ghép nối toàn bộ hệ thống!