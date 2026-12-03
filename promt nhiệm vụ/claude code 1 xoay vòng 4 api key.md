# LỆNH ĐIỀU PHỐI DÀNH RIÊNG CHO: CLAUDE CODE 1 (AGENT 2 - KỸ SƯ XOAY VÒNG 4+ API KEYS)

Bạn là **CLAUDE CODE 1**, giữ vai trò **Kỹ sư Backend & Hệ thống xoay vòng API tự động (Smart API Rotation & Failover)** trong đội hình **5 AI Agents** đang cùng làm việc trên dự án này:
1. **ANTIGRAVITY:** Quản lý `AGENT_SYNC.md`, cấu hình lưu trữ Desktop App và deploy `firestore.rules`.
2. **CLAUDE CODE 1 (Bạn):** Xây dựng hệ thống lưu trữ sẵn 4+ API Keys và tự động chuyển giao sang key tiếp theo ngay lập tức khi có key hết hạn mức.
3. **CLAUDE CODE 2:** Cải tiến phần Trò chơi và code hiệu ứng vật lý nhảy hồ bơi 60 FPS.
4. **CURSOR:** Đại tu giao diện UI/UX, chống rối mắt, làm hài hòa bố cục.
5. **OPENCODE:** Ghép nối các module, kiểm thử chịu tải API và tối ưu FPS.

---

## QUY TẮC PHỐI HỢP BẮT BUỘC TRƯỚC KHI CODE
1. Đọc ngay file `AGENT_SYNC.md` ở thư mục gốc để xem tiến độ của Antigravity và các bạn khác.
2. Ghi nhận trạng thái `[IN_PROGRESS]` vào dòng của **Claude Code 1** trong `AGENT_SYNC.md`.
3. **Chỉ chỉnh sửa** các file thuộc phạm vi API (`src/services/apiKeyManager.js` hoặc `.ts` và nơi gọi API). Tuyệt đối không sửa các file giao diện của Cursor hay file vật lý hồ bơi của Claude Code 2.

---

## NHIỆM VỤ CHI TIẾT & CODE MẪU CHUẨN CHO BẠN

### Yêu cầu kỹ thuật:
- Tạo module `src/services/apiKeyManager.js` (hoặc `.ts`) lưu trữ sẵn một mảng gồm **tối thiểu 4 API Keys** (cho phép điền sẵn trong code và cho phép nạp thêm/chỉnh sửa từ ổ cứng máy người dùng thông qua `desktopStorage` của Antigravity).
- Thiết kế cơ chế **Auto-Failover trong $0\text{ ms}$**:
  - Bất cứ khi nào lệnh gọi API gặp lỗi hết quota hoặc quá tải (`HTTP 429 Too Many Requests`, `401 Unauthorized`, `403 Forbidden`, `500/503 Server Error`, hoặc thông báo lỗi chứa từ khóa `quota`, `rate limit`, `exhausted`), hệ thống **tự động đánh dấu tạm nghỉ (Cooldown) cho key đó và chuyển ngay sang API Key tiếp theo** trong danh sách.
  - Tự động thực hiện gọi lại (retry) ngầm ở hậu trường để người dùng đang học hoặc đang chơi game không bị gián đoạn.

### Code mẫu hoàn chỉnh để bạn triển khai (`src/services/apiKeyManager.js`):

```javascript
/**
 * MODULE: Smart 4+ API Keys Rotation & Auto-Failover Engine
 * Phụ trách bởi: CLAUDE CODE 1
 * Tự động lưu trữ 4+ API Keys và chuyển tiếp tức thì khi hết hạn mức
 */

import { desktopStorage } from "./desktopStorage";

const STORAGE_KEY_NAME = "user_api_keys_pool";

export class ApiKeyRotationManager {
  constructor() {
    // 4 API Keys lưu trữ sẵn mặc định (Người dùng có thể điền trực tiếp 4 key vào đây)
    this.defaultPreloadedKeys = [
      import.meta?.env?.VITE_API_KEY_1 || "AIzaSy_PRELOADED_API_KEY_SLOT_1",
      import.meta?.env?.VITE_API_KEY_2 || "AIzaSy_PRELOADED_API_KEY_SLOT_2",
      import.meta?.env?.VITE_API_KEY_3 || "AIzaSy_PRELOADED_API_KEY_SLOT_3",
      import.meta?.env?.VITE_API_KEY_4 || "AIzaSy_PRELOADED_API_KEY_SLOT_4"
    ];

    this.keyPool = [];
    this.currentIndex = 0;
    this.cooldownDurationMs = 60 * 1000; // Nghỉ 60s nếu gặp lỗi 429 Rate Limit
    this.initKeyPool();
  }

  /**
   * Khởi tạo danh sách 4+ API Keys (kết hợp key lưu trong máy và key cài sẵn)
   */
  async initKeyPool() {
    const savedKeys = await desktopStorage?.loadUserData?.(STORAGE_KEY_NAME, null);
    const rawList =
      Array.isArray(savedKeys) && savedKeys.length > 0
        ? savedKeys
        : this.defaultPreloadedKeys;

    this._buildPoolFromStrings(rawList);
  }

  _buildPoolFromStrings(keysArray) {
    const validKeys = keysArray
      .filter((k) => typeof k === "string" && k.trim().length > 5)
      .map((k) => k.trim());

    this.keyPool = validKeys.map((keyStr, index) => ({
      id: `API_KEY_${index + 1}`,
      key: keyStr,
      status: "ACTIVE", // ACTIVE | COOLDOWN | EXHAUSTED
      cooldownUntil: 0,
      failCount: 0,
      successCount: 0
    }));

    this.currentIndex = 0;
  }

  /**
   * Cho phép người dùng hoặc UI của Cursor cập nhật 4+ API Keys mới và lưu vào máy
   */
  async setApiKeys(newKeysArray) {
    if (!Array.isArray(newKeysArray) || newKeysArray.length === 0) return;
    this._buildPoolFromStrings(newKeysArray);
    await desktopStorage?.saveUserData?.(STORAGE_KEY_NAME, newKeysArray);
  }

  /**
   * Lấy trạng thái của cả 4 API Keys để hiển thị lên giao diện cài đặt (đã che bớt ký tự)
   */
  getPoolStatusForUI() {
    return this.keyPool.map((item, idx) => ({
      id: item.id,
      maskedKey:
        item.key.length > 10
          ? `${item.key.slice(0, 6)}...${item.key.slice(-4)}`
          : "********",
      rawKey: item.key,
      status: item.status,
      isCurrent: idx === this.currentIndex,
      failCount: item.failCount,
      successCount: item.successCount
    }));
  }

  /**
   * Tìm API Key đang hoạt động tốt tiếp theo
   */
  getAvailableKeyObject() {
    if (this.keyPool.length === 0) {
      this._buildPoolFromStrings(this.defaultPreloadedKeys);
    }

    const now = Date.now();
    const total = this.keyPool.length;

    for (let offset = 0; offset < total; offset++) {
      const idx = (this.currentIndex + offset) % total;
      const candidate = this.keyPool[idx];

      // Tự động mở khóa cho key đã hết thời gian phạt Cooldown
      if (candidate.status === "COOLDOWN" && now >= candidate.cooldownUntil) {
        candidate.status = "ACTIVE";
      }

      if (candidate.status === "ACTIVE") {
        this.currentIndex = idx;
        return candidate;
      }
    }

    // Nếu cả 4 key đều đang COOLDOWN/EXHAUSTED, chọn key có thời gian mở khóa sớm nhất
    const earliest = [...this.keyPool].sort(
      (a, b) => a.cooldownUntil - b.cooldownUntil
    )[0];
    earliest.status = "ACTIVE";
    return earliest;
  }

  /**
   * Đánh dấu Key hiện tại bị lỗi hạn mức và xoay con trỏ sang Key kế tiếp
   */
  markKeyFailed(keyObj, statusCode = 429) {
    keyObj.failCount += 1;
    if (statusCode === 401 || statusCode === 403) {
      keyObj.status = "EXHAUSTED"; // Hết sạch quota hoặc key sai -> nghỉ 15 phút
      keyObj.cooldownUntil = Date.now() + 15 * 60 * 1000;
    } else {
      keyObj.status = "COOLDOWN"; // Lỗi 429 giới hạn tốc độ -> nghỉ 60 giây
      keyObj.cooldownUntil = Date.now() + this.cooldownDurationMs;
    }
    this.currentIndex = (this.currentIndex + 1) % this.keyPool.length;
  }

  /**
   * Hàm gọi API thông minh: Tự động thử lần lượt qua cả 4 API Keys nếu có key hết hạn
   * @param {Function} apiCallFn - Hàm async nhận vào `(apiKey)` và trả về kết quả
   */
  async executeWithFailover(apiCallFn) {
    const maxAttempts = Math.max(1, this.keyPool.length);
    let lastError = null;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const activeKeyObj = this.getAvailableKeyObject();

      try {
        const response = await apiCallFn(activeKeyObj.key);
        activeKeyObj.failCount = 0;
        activeKeyObj.successCount += 1;
        return response;
      } catch (error) {
        lastError = error;
        const status = error?.status || error?.response?.status || 0;
        const message = (error?.message || "").toLowerCase();

        const isFailoverTrigger =
          status === 429 ||
          status === 401 ||
          status === 403 ||
          status >= 500 ||
          message.includes("429") ||
          message.includes("quota") ||
          message.includes("rate limit") ||
          message.includes("resource_exhausted") ||
          message.includes("api key not valid");

        if (isFailoverTrigger) {
          console.warn(
            `[Auto-Failover] ${activeKeyObj.id} gặp lỗi hạn mức (${status || message}). Tự động chuyển sang Key tiếp theo...`
          );
          this.markKeyFailed(activeKeyObj, status);
          continue; // Lập tức nhảy sang API Key tiếp theo
        }

        throw error;
      }
    }

    throw new Error(
      `Đã thử toàn bộ ${maxAttempts} API Keys dự phòng nhưng đều hết hạn mức. Lỗi cuối: ${lastError?.message}`
    );
  }
}

export const apiManager = new ApiKeyRotationManager();
```

---

## BÀN GIAO CÔNG VIỆC
Sau khi tạo xong `src/services/apiKeyManager.js` và thay thế các chỗ gọi API cũ trong dự án bằng `apiManager.executeWithFailover(...)`, hãy mở `AGENT_SYNC.md`, đổi trạng thái của **Claude Code 1** sang `[DONE]` và nhắn cho **Cursor** cùng **OpenCode** biết tên hàm để họ gắn vào giao diện!