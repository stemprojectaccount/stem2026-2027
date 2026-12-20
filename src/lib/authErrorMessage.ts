// Turns Firebase / sign-in error codes into plain Vietnamese for students.
// Raw messages such as "Firebase: Error (auth/...)" are never shown.
export function authErrorMessage(code: string): string {
  switch (code) {
    case "auth/popup-blocked": {
      // the way to allow popups differs per device, so only give the one that applies
      const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
      if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && typeof document !== "undefined" && "ontouchend" in document)) {
        return "Safari đã chặn cửa sổ đăng nhập. Mở Cài đặt → Ứng dụng → Safari (iOS cũ: Cài đặt → Safari), tắt \"Chặn cửa sổ bật lên\", rồi quay lại bấm đăng nhập.";
      }
      if (/Android/i.test(ua)) {
        return "Trình duyệt đã chặn cửa sổ đăng nhập. Trong Chrome: bấm ⋮ → Cài đặt → Cài đặt trang web → Cửa sổ bật lên và liên kết chuyển hướng → bật cho phép, rồi bấm đăng nhập lại.";
      }
      return "Trình duyệt đã chặn cửa sổ đăng nhập. Bấm biểu tượng chặn cửa sổ ở cuối thanh địa chỉ, chọn \"Luôn cho phép\", rồi bấm đăng nhập lại.";
    }
    case "smartstudy/in-app-browser":
      return "Bạn đang mở Smile trong Messenger, Zalo, Facebook hoặc ứng dụng Google. Google không cho đăng nhập trong trình duyệt nhúng: bấm ⋮ hoặc ··· rồi chọn \"Mở bằng trình duyệt\" (Chrome/Safari) để đăng nhập, hoặc tiếp tục học ở chế độ Khách.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Bạn đã đóng cửa sổ Google trước khi xong. Bấm đăng nhập để thử lại.";
    case "auth/network-request-failed":
      return "Mất kết nối mạng. Kiểm tra Wi‑Fi hoặc 4G rồi thử lại.";
    case "auth/operation-not-supported-in-this-environment":
      return "Trình duyệt này không mở được cửa sổ đăng nhập. Hãy mở Smile bằng Chrome, Edge hoặc Safari rồi đăng nhập lại.";
    case "auth/unauthorized-domain":
      return "Phiên bản app này chưa được cấp phép đăng nhập Google. Bạn vẫn học được ở chế độ Khách.";
    case "auth/user-disabled":
      return "Tài khoản này đã bị khoá. Hãy liên hệ thầy cô hoặc người quản lý app.";
    case "smartstudy/google-not-configured":
      return "Đăng nhập Google trong app chưa được cài đặt xong. Bạn vẫn học được ở chế độ Khách.";
    case "smartstudy/desktop-login-timeout":
      return "Chưa thấy bạn đăng nhập trong trình duyệt. Bấm đăng nhập để thử lại.";
    default:
      return "Chưa đăng nhập được. Hãy thử lại sau ít phút, hoặc vào học ở chế độ Khách.";
  }
}

/** Errors that mean "the user backed out", which need no red error box. */
export function isUserCancelled(code: string, message = ""): boolean {
  return (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request" ||
    /cancel/i.test(message)
  );
}
