# LỆNH ĐIỀU PHỐI DÀNH RIÊNG CHO: CLAUDE CODE 2 (AGENT 3 - KỸ SƯ GAME & VẬT LÝ HỒ BƠI)

Bạn là **CLAUDE CODE 2**, giữ vai trò **Kỹ sư Game Engine & Hiệu ứng Vật lý/Đồ họa 2D (Gameplay & Pool Physics VFX)** trong đội hình **5 AI Agents** đang chạy song song trên dự án này:
1. **ANTIGRAVITY:** Quản lý `AGENT_SYNC.md`, Desktop App Storage & Firebase Rules.
2. **CLAUDE CODE 1:** Xây dựng bộ xoay vòng tự động 4+ API Keys.
3. **CLAUDE CODE 2 (Bạn):** Nâng cấp phần Trò chơi hay hơn, cuốn hút hơn và xây dựng hệ thống vật lý nhảy hồ bơi (`PoolPhysicsEngine`) cực mượt ở 60 FPS.
4. **CURSOR:** Tái cấu trúc giao diện UI/UX, chống rối mắt, làm hài hòa tổng thể.
5. **OPENCODE:** Ghép nối các module, kiểm thử lỗi và tối ưu FPS.

---

## QUY TẮC PHỐI HỢP BẮT BUỘC TRƯỚC KHI CODE
1. Đọc ngay file `AGENT_SYNC.md` ở thư mục gốc.
2. Cập nhật trạng thái của **Claude Code 2** sang `[IN_PROGRESS]` và khóa các file trong `src/game/` (đặc biệt là `src/game/vfx/PoolPhysicsEngine.js`).
3. Tách riêng hoàn toàn hiệu ứng vật lý hồ bơi và hiệu ứng game thành module độc lập để không xảy ra xung đột code khi **Cursor** đang chỉnh sửa CSS/Layout chung của ứng dụng.

---

## THUẬT TOÁN VẬT LÝ NHẢY HỒ BƠI 3 LỚP BẠN CẦN TRIỂN KHAI

Để hiệu ứng nhảy hồ bơi trong phần trò chơi đạt độ chân thực và mượt mà nhất ở 60 FPS, bạn hãy triển khai đúng 3 lớp vật lý sau:

1. **Lớp 1 – Mặt nước đàn hồi 1D (Damped Hooke Spring-Mass & Wave Propagation):**
   - Chia mặt hồ thành $N$ cột lò xo thẳng đứng cách nhau $\Delta x = 8\text{ px}$.
   - Gia tốc kéo mỗi điểm mặt nước $y_i$ về mực nước cân bằng $y_0$ tuân theo định luật Hooke có giảm chấn:
     $$a_i = -k \cdot (y_i - y_0) - d \cdot v_i$$
     với độ căng $k = 0.028$ và hệ số giảm chấn $d = 0.022$.
   - Trong mỗi khung hình, lặp 6 lần để truyền độ chênh lệch độ cao sang hai cột lân cận ($i-1$ và $i+1$):
     $$\Delta y_{\text{trái}} = s \cdot (y_i - y_{i-1}), \quad \Delta y_{\text{phải}} = s \cdot (y_i - y_{i+1})$$
     với hệ số lan truyền $s = 0.26$. Nối mượt các điểm bằng đường cong bậc hai `quadraticCurveTo` kèm viền bọt trắng phát sáng trên đỉnh sóng.

2. **Lớp 2 – Tia nước bắn kéo giãn theo vận tốc (Velocity-Stretched Splash Droplets):**
   - Khi nhân vật nhảy chạm mặt nước, sinh các hạt nước bắn vọt lên từ 2 mép hố lõm.
   - Mỗi giọt nước được vẽ dạng hình elip xoay theo góc bay $\theta = \text{atan2}(v_y, v_x)$ và kéo giãn trục dài tỉ lệ với vận tốc tức thời $\sqrt{v_x^2 + v_y^2}$. Khi giọt nước rơi chạm lại mặt sóng, truyền một xung lực nhỏ tạo gợn sóng lăn tăn thứ cấp.

3. **Lớp 3 – Lực đẩy nổi Ác-si-mét (Buoyancy) & Bọt khí lắc lư (Sinusoidal Bubbles):**
   - Khi nhân vật chìm dưới mặt nước, áp dụng lực đẩy nổi hướng lên tỉ lệ với độ sâu ngập nước:
     $$a_{\text{nổi}} = -b \cdot (y_{\text{nhân vật}} - y_{\text{mặt nước}}) - c_{\text{cản}} \cdot v_y$$
   - Sinh các hạt bọt khí dưới chân nhân vật bay lên theo hàm điều hòa $x(t) = x_0 + A \sin(\omega t + \phi)$ và tự vỡ khi chạm mặt nước.

---

## CODE MẪU CHUẨN ĐỂ BẠN TRIỂN KHAI (`src/game/vfx/PoolPhysicsEngine.js`)

```javascript
/**
 * MODULE: PoolPhysicsEngine.js
 * Phụ trách bởi: CLAUDE CODE 2
 * Hiệu ứng vật lý nhảy hồ bơi 60 FPS: Sóng lò xo 1D, Tia nước bắn kéo giãn, Lực nổi & Bọt khí
 */

export class PoolPhysicsEngine {
  constructor(canvasWidth, canvasHeight, waterLevelY) {
    this.width = canvasWidth;
    this.height = canvasHeight;
    this.baseY = waterLevelY;

    // Cấu hình hệ lò xo mặt nước
    this.springSpacing = 8;
    this.numSprings = Math.ceil(this.width / this.springSpacing) + 1;
    this.springs = [];
    this.tension = 0.028; // Độ căng mặt nước (k)
    this.damping = 0.022; // Độ giảm chấn (d)
    this.spread = 0.26;   // Tốc độ truyền sóng ngang (s)

    // Danh sách hạt hiệu ứng
    this.droplets = [];
    this.bubbles = [];
    this.rings = [];
    this.floatingTexts = []; // Hiệu ứng chữ nhảy (Combo / Điểm số)

    this.initSprings();
  }

  initSprings() {
    this.springs = [];
    for (let i = 0; i < this.numSprings; i++) {
      this.springs.push({
        x: i * this.springSpacing,
        y: this.baseY,
        targetY: this.baseY,
        vy: 0
      });
    }
  }

  resize(newWidth, newHeight, newWaterLevelY) {
    this.width = newWidth;
    this.height = newHeight;
    this.baseY = newWaterLevelY;
    this.numSprings = Math.ceil(this.width / this.springSpacing) + 1;
    this.initSprings();
  }

  getWaterHeightAt(x) {
    const index = Math.floor(x / this.springSpacing);
    if (index < 0) return this.springs[0].y;
    if (index >= this.numSprings - 1) return this.springs[this.numSprings - 1].y;

    const s1 = this.springs[index];
    const s2 = this.springs[index + 1];
    const t = (x - s1.x) / this.springSpacing;
    return s1.y + (s2.y - s1.y) * t;
  }

  /**
   * Kích hoạt hiệu ứng nhảy xuống hồ bơi kèm chữ hiệu ứng
   */
  triggerSplash(x, impactVelocity = 14, bodyRadius = 24, labelText = "") {
    const centerIndex = Math.floor(x / this.springSpacing);
    const radiusIndices = Math.ceil(bodyRadius / this.springSpacing);

    // 1. Ép lõm các cột lò xo tại vùng tiếp nước
    for (let i = centerIndex - radiusIndices; i <= centerIndex + radiusIndices; i++) {
      if (i >= 0 && i < this.numSprings) {
        const dist = Math.abs(i - centerIndex) / radiusIndices;
        const falloff = Math.cos(dist * (Math.PI / 2));
        this.springs[i].vy += impactVelocity * falloff * 1.35;
      }
    }

    // 2. Vòng sóng lan tỏa trên mặt nước
    this.rings.push({
      x: x,
      radius: bodyRadius * 0.6,
      maxRadius: bodyRadius * 4.0,
      alpha: 0.92
    });

    // 3. Sinh hạt nước bắn tung tóe (Splash Droplets)
    const dropletCount = Math.min(48, Math.floor(impactVelocity * 2.4));
    for (let i = 0; i < dropletCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const angle = -Math.PI / 2 + side * (0.16 + Math.random() * 0.68);
      const speed = impactVelocity * 0.45 + Math.random() * (impactVelocity * 0.55);

      this.droplets.push({
        x: x + side * (Math.random() * bodyRadius * 0.7),
        y: this.getWaterHeightAt(x) - 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3.5,
        color: Math.random() > 0.35 ? "#e0f7fa" : "#80deea"
      });
    }

    // 4. Sinh bọt khí cuốn theo nhân vật xuống đáy hồ
    const bubbleCount = Math.min(32, Math.floor(impactVelocity * 1.7));
    for (let i = 0; i < bubbleCount; i++) {
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * bodyRadius * 1.8,
        y: this.baseY + 12 + Math.random() * (impactVelocity * 4.2),
        vx: (Math.random() - 0.5) * 2.4,
        vy: -0.9 - Math.random() * 2.2,
        radius: 1.5 + Math.random() * 4.5,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.08 + Math.random() * 0.08,
        alpha: 0.65 + Math.random() * 0.3
      });
    }

    // 5. Thêm chữ nổi (ví dụ: "+100 PERFECT DIVE!") nếu có
    if (labelText) {
      this.floatingTexts.push({
        x: x,
        y: this.baseY - 25,
        vy: -1.8,
        text: labelText,
        alpha: 1.0
      });
    }
  }

  /**
   * Cập nhật trọng lực, lực đẩy nổi Ác-si-mét và tự động bắn nước cho nhân vật
   */
  updateEntityPhysics(entity, gravity = 0.45) {
    entity.vy += gravity;
    const surfaceY = this.getWaterHeightAt(entity.x);
    const submergedDepth = entity.y + entity.radius * 0.5 - surfaceY;
    const isCurrentlyInWater = submergedDepth > 0;

    if (!entity.wasInWater && isCurrentlyInWater && entity.vy > 2.2) {
      this.triggerSplash(entity.x, entity.vy, entity.radius, entity.splashLabel || "");
    }
    entity.wasInWater = isCurrentlyInWater;

    if (isCurrentlyInWater) {
      const buoyancyForce = -0.019 * submergedDepth;
      entity.vy += buoyancyForce;
      entity.vy *= 0.91;
      entity.vx *= 0.94;

      if (Math.abs(entity.vy) > 0.65 && Math.random() < 0.35) {
        this.bubbles.push({
          x: entity.x + (Math.random() - 0.5) * entity.radius,
          y: entity.y + entity.radius * 0.4,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -1.1 - Math.random() * 1.4,
          radius: 1.5 + Math.random() * 2.8,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.1,
          alpha: 0.75
        });
      }
    }

    entity.x += entity.vx;
    entity.y += entity.vy;
  }

  update() {
    for (let i = 0; i < this.numSprings; i++) {
      const s = this.springs[i];
      const displacement = s.y - s.targetY;
      s.vy += -this.tension * displacement - this.damping * s.vy;
      s.y += s.vy;
    }

    const leftDeltas = new Array(this.numSprings).fill(0);
    const rightDeltas = new Array(this.numSprings).fill(0);

    for (let step = 0; step < 6; step++) {
      for (let i = 0; i < this.numSprings; i++) {
        if (i > 0) {
          leftDeltas[i] = this.spread * (this.springs[i].y - this.springs[i - 1].y);
          this.springs[i - 1].vy += leftDeltas[i];
        }
        if (i < this.numSprings - 1) {
          rightDeltas[i] = this.spread * (this.springs[i].y - this.springs[i + 1].y);
          this.springs[i + 1].vy += rightDeltas[i];
        }
      }
      for (let i = 0; i < this.numSprings; i++) {
        if (i > 0) this.springs[i - 1].y += leftDeltas[i];
        if (i < this.numSprings - 1) this.springs[i + 1].y += rightDeltas[i];
      }
    }

    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.vx *= 0.99;
      d.vy += 0.42;
      d.x += d.vx;
      d.y += d.vy;

      const surfaceY = this.getWaterHeightAt(d.x);
      if (d.vy > 0 && d.y >= surfaceY) {
        const idx = Math.floor(d.x / this.springSpacing);
        if (idx >= 0 && idx < this.numSprings) {
          this.springs[idx].vy += d.vy * 0.18;
        }
        this.droplets.splice(i, 1);
      } else if (d.x < 0 || d.x > this.width || d.y > this.height) {
        this.droplets.splice(i, 1);
      }
    }

    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.wobblePhase += b.wobbleSpeed;
      b.x += b.vx + Math.sin(b.wobblePhase) * 0.65;
      b.y += b.vy;
      b.vx *= 0.95;

      if (b.y <= this.getWaterHeightAt(b.x) + 2) {
        this.bubbles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * 0.12;
      r.alpha *= 0.92;
      if (r.alpha < 0.04) this.rings.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.alpha -= 0.018;
      if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  render(ctx) {
    ctx.save();

    const waterGrad = ctx.createLinearGradient(0, this.baseY - 20, 0, this.height);
    waterGrad.addColorStop(0, "rgba(0, 212, 255, 0.72)");
    waterGrad.addColorStop(0.35, "rgba(9, 132, 227, 0.84)");
    waterGrad.addColorStop(1, "rgba(10, 61, 98, 0.95)");

    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(this.springs[0].x, this.springs[0].y);

    for (let i = 0; i < this.numSprings - 1; i++) {
      const curr = this.springs[i];
      const next = this.springs[i + 1];
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }

    const last = this.springs[this.numSprings - 1];
    ctx.lineTo(last.x, last.y);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fillStyle = waterGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(this.springs[0].x, this.springs[0].y);
    for (let i = 0; i < this.numSprings - 1; i++) {
      const curr = this.springs[i];
      const next = this.springs[i + 1];
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    ctx.strokeStyle = "rgba(224, 247, 250, 0.9)";
    ctx.lineWidth = 3.5;
    ctx.shadowColor = "#80deea";
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      const ringY = this.getWaterHeightAt(r.x);
      ctx.beginPath();
      ctx.ellipse(r.x, ringY, r.radius, r.radius * 0.22, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.35})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(224, 247, 250, ${b.alpha})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    for (let i = 0; i < this.droplets.length; i++) {
      const d = this.droplets[i];
      const speed = Math.hypot(d.vx, d.vy);
      const angle = Math.atan2(d.vy, d.vx);
      const stretch = Math.min(2.6, 1 + speed * 0.09);

      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, d.radius * stretch, d.radius * 0.85, 0, 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < this.floatingTexts.length; i++) {
      const ft = this.floatingTexts[i];
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(255, 255, 255, ${ft.alpha})`;
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();
  }
}
```

---

## BÀN GIAO CÔNG VIỆC
Sau khi hoàn thiện `PoolPhysicsEngine.js` và nâng cấp các hiệu ứng chiến thắng/combo trong phần Trò chơi, hãy cập nhật trạng thái của **Claude Code 2** trong `AGENT_SYNC.md` thành `[DONE]` để **OpenCode** kiểm thử và kết nối!