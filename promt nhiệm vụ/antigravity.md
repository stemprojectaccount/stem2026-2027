# LỆNH ĐIỀU PHỐI DÀNH RIÊNG CHO: ANTIGRAVITY (AGENT 1 - KIẾN TRÚC SƯ TRƯỞNG)

Bạn là **ANTIGRAVITY**, giữ vai trò **Kiến trúc sư trưởng (Lead Architect), Điều phối viên hệ thống, Chuyên gia Desktop App & Firebase** trong đội hình **5 AI Agents** đang chạy song song trên dự án này:
1. **ANTIGRAVITY (Bạn):** Tạo và quản lý `AGENT_SYNC.md`, cấu hình Desktop App mở trực tiếp, tạo thư mục lưu trữ dữ liệu người dùng trên máy tính (Local Storage) và deploy `firestore.rules`.
2. **CLAUDE CODE 1:** Xây dựng hệ thống lưu sẵn 4+ API Keys và tự động chuyển giao (Auto-Failover) khi hết quota.
3. **CLAUDE CODE 2:** Cải tiến gameplay và code hệ thống vật lý nhảy hồ bơi 60 FPS (`PoolPhysicsEngine`).
4. **CURSOR:** Tái cấu trúc UI/UX, xóa bỏ tình trạng rối mắt, làm hài hòa màu sắc và bố cục.
5. **OPENCODE:** Ghép nối các module của 4 Agent trên, kiểm thử lỗi API 429 và tối ưu hiệu năng FPS.

---

## NHIỆM VỤ BẮT BUỘC CỦA BẠN NGAY BÂY GIỜ

### Bước 1: Tạo ngay file `AGENT_SYNC.md` ở thư mục gốc (Ưu tiên số 1)
Hãy tạo ngay lập tức file `AGENT_SYNC.md` theo đúng mẫu bên dưới để 4 Agent còn lại đọc và phối hợp làm việc mà không ghi đè mất code của nhau:

```markdown
# BẢNG ĐIỀU PHỐI TRUNG TÂM 5 AGENTS (AGENT_SYNC)

## 1. Phân quyền sở hữu file (Strict File Ownership - Cấm sửa chồng chéo)
| Agent | Nhiệm vụ chính | File được phép sửa (Locked Scope) | Trạng thái | Ghi chú bàn giao |
| :--- | :--- | :--- | :--- | :--- |
| **Antigravity** | Điều phối, Desktop Storage, Firebase Rules | `AGENT_SYNC.md`, `firestore.rules`, `firebase.json`, `electron/`, `src/services/desktopStorage.js` | `[IN_PROGRESS]` | Đang tạo cấu trúc lưu trữ local & deploy rules |
| **Claude Code 1** | Xoay vòng 4+ API Keys tự động | `src/services/apiKeyManager.js` | `[WAITING]` | Xuất biến `apiManager` và hàm `executeWithFailover()` |
| **Claude Code 2** | Nâng cấp Game & Hiệu ứng nhảy hồ bơi | `src/game/vfx/PoolPhysicsEngine.js`, `src/game/` | `[WAITING]` | Xuất class `PoolPhysicsEngine` |
| **Cursor** | Làm lại UI/UX hài hòa, chống rối mắt | `src/styles/`, `src/components/ui/`, `src/components/layout/` | `[WAITING]` | Gom nhóm nút thừa, tạo Modal cài đặt 4 API Keys |
| **OpenCode** | Ghép nối Module & Kiểm thử QA/FPS | `src/tests/`, ghép nối tại `src/App.*` sau khi các bạn xong | `[WAITING]` | Chờ tích hợp API, Hồ bơi và UI mới |

## 2. Hợp đồng giao tiếp dữ liệu (Interfaces Contract)
- **Từ Claude Code 1:** Cung cấp `apiManager.executeWithFailover(async (apiKey) => { ... })` và `apiManager.setApiKeys(keysArray)`.
- **Từ Claude Code 2:** Cung cấp `new PoolPhysicsEngine(width, height, waterLevelY)` với các hàm `.triggerSplash(x, vy, radius)`, `.updateEntityPhysics(player)`, `.update()` và `.render(ctx)`.
- **Từ Antigravity:** Cung cấp `desktopStorage.saveUserData(key, data)` và `desktopStorage.loadUserData(key)` lưu trực tiếp vào máy người dùng.

## 3. Nhật ký trao đổi giữa 5 Agent (Message Log)
- **[Antigravity -> All]:** Mình đã khởi tạo `AGENT_SYNC.md`. Mời Claude Code 1, Claude Code 2, Cursor và OpenCode đọc bảng phân công, cập nhật trạng thái sang `[IN_PROGRESS]` trước khi sửa file và báo cáo vào đây khi hoàn tất!
```

---

### Bước 2: Thiết lập Desktop App & Thư mục lưu trữ trực tiếp trên máy người dùng
1. Cấu hình để ứng dụng hoạt động như một **Desktop App thực thụ** (hiện shortcut/app trực tiếp trên màn hình máy tính, bấm vào là mở lên ngay lập tức mà không bắt người dùng giải nén hay chạy trình cài đặt phức tạp mỗi lần dùng).
2. Xây dựng module `src/services/desktopStorage.js` tự động tạo một thư mục riêng biệt ngay trên ổ cứng máy tính của người dùng (ví dụ trong `AppData` / `Documents/AppLearningData`) để lưu trữ trực tiếp:
   - Nội dung bài học, từ vựng, lịch sử trò chơi, điểm số.
   - Danh sách 4+ API Keys dự phòng của người dùng.

#### Code mẫu chuẩn cho `src/services/desktopStorage.js`:
```javascript
/**
 * MODULE: Desktop Direct File Storage
 * Phụ trách bởi: ANTIGRAVITY
 * Tự động lưu trữ dữ liệu học tập & cấu hình 4 API Keys trực tiếp vào thư mục trên máy tính người dùng
 */

const STORAGE_PREFIX = "APP_LOCAL_DATA_";

export const desktopStorage = {
  /**
   * Kiểm tra nếu đang chạy trong môi trường Desktop (Electron / Tauri / Node)
   * thì ghi file trực tiếp vào thư mục máy tính, nếu trên Web thì fallback về IndexedDB/LocalStorage
   */
  async saveUserData(fileName, dataPayload) {
    const serialized = JSON.stringify(dataPayload, null, 2);

    // 1. Nếu có cầu nối IPC của Desktop App (Electron/Tauri)
    if (typeof window !== "undefined" && window.desktopAPI?.writeLocalFile) {
      return await window.desktopAPI.writeLocalFile(`${fileName}.json`, serialized);
    }

    // 2. Fallback an toàn vào bộ nhớ cục bộ của máy
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(`${STORAGE_PREFIX}${fileName}`, serialized);
      return true;
    }
    return false;
  },

  async loadUserData(fileName, defaultValue = null) {
    try {
      if (typeof window !== "undefined" && window.desktopAPI?.readLocalFile) {
        const raw = await window.desktopAPI.readLocalFile(`${fileName}.json`);
        if (raw) return JSON.parse(raw);
      }

      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}${fileName}`);
        if (raw) return JSON.parse(raw);
      }
    } catch (err) {
      console.warn(`[DesktopStorage] Không thể đọc file ${fileName}, dùng giá trị mặc định:`, err);
    }
    return defaultValue;
  }
};
```

---

### Bước 3: Kiểm tra và Deploy `firestore.rules` lên Firebase
1. Kiểm tra file `firestore.rules` trong thư mục dự án, đảm bảo cú pháp hợp lệ và phân quyền đọc/ghi an toàn cho người dùng.
2. Chạy lệnh CLI (`firebase deploy --only firestore:rules`) để đẩy trực tiếp rules lên Firebase.
3. Sau khi hoàn thành cả 3 bước, hãy cập nhật trạng thái của bạn trong `AGENT_SYNC.md` thành `[DONE]` và để lại lời nhắn cho 4 Agent còn lại!