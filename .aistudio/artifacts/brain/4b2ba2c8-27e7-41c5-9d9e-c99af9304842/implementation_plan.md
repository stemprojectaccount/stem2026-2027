# `LessonQRCode` Component & Share Popover Integration Plan

This plan defines the design and technical architecture for extracting a dedicated, reusable `LessonQRCode` component that renders a scan-ready QR code for a lesson's shareable deep link (`?lessonId=<id>#lesson-<code>`), exports a styled PNG study card, provides one-click link copying, and integrates into both the `LessonReader` share popover and the top header share popover.

---

## User Review & Confirmed Decisions

> [!IMPORTANT]
> The following decisions were confirmed during Phase 1 alignment:

- **Confirmed Decision 1 (Styled PNG Export Card)**: Clicking **Download PNG (`Tải ảnh QR`)** composites and downloads a high-resolution styled PNG card containing the lesson title, subject/grade metadata, `#lesson-XXXX` tag, and the high-contrast QR code so students can share a self-contained visual card in study chats.
- **Confirmed Decision 2 (Dual Share Popover Mounting)**: The reusable `LessonQRCode` component will be mounted in **both** the `LessonReader` share popover and the top navigation header's share popover (`isSharePopoverOpen`), ensuring a single source of truth for QR generation, link copying, and PNG export across the app.
- **Confirmed Decision 3 (Short Deep Link Format)**: Encodes `?lessonId=<id>#lesson-<code>` for low QR matrix density and instant mobile camera recognition.

---

## 1. Overview & Core Concept

- **What It Does**: Provides a self-contained `LessonQRCode` component that accepts lesson metadata (`lessonId`, `lessonTitle`, `bookName`, `grade`, `shareUrl`, `markerTag`, `isDark`) and renders a scan-ready QR code alongside **Download PNG** and **Copy Link** buttons.
- **Target Audience / Persona**: Students reading lessons on desktop or tablet who want to either scan the screen with their phone camera or download a labeled QR study card to send to classmates.
- **Key Value**: Centralizes QR rendering, URL validation, clipboard copying, and offscreen canvas PNG card compositing into one modular component used across all lesson sharing surfaces.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Scan QR Directly**: Student opens the Share Popover in `LessonReader` (or the main header). `LessonQRCode` validates the deep link and renders the QR matrix on a crisp white quiet-zone pad with `#lesson-XXXX` metadata.
  2. **Copy Shareable Deep Link**: Student clicks **Copy Link (`Sao chép liên kết`)** inside `LessonQRCode`. The deep link is copied to the clipboard with fallback textarea support, and the button transitions to an emerald confirmation state (`Đã sao chép liên kết ✓`) for 2.2 seconds.
  3. **Download Styled PNG Card**: Student clicks **Download PNG (`Tải thẻ QR .png`)**. An offscreen HTML5 `<canvas>` ($640\times 760\text{px}$ at $2\times$ pixel density) renders a clean card header (`EduQuest · Chia sẻ bài học`), the `#lesson-XXXX` badge, wrapped lesson title, book/grade line, the crisp QR code, and scan instructions, then triggers a `.png` file download (`qr-bai-hoc-<id>.png`).
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: High-craft educational card layout with a guaranteed `#FFFFFF` QR quiet zone ($16\text{px}$ padding) and `#0F172A` modules so camera scanners succeed in both Light and Dark Reader modes.
  - *Interactive States*:
    - **Loading State**: Skeleton shimmer box with `Loader2` spinner while the QR matrix generates.
    - **Error / Invalid URL State**: Clear rose alert box with a **Thử lại** (`Retry`) button if the URL is empty or malformed.
    - **Success Feedback**: Immediate visual state transitions (`< 150ms`) on both `Download PNG` and `Copy Link` buttons.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Offscreen Canvas Compositing for Styled PNG Export**
  - *Chosen Approach*: Draw the styled card (background, border, `#lesson` tag pill, wrapped title text, and QR image) onto an HTML5 `<canvas>` using standard 2D context APIs (`ctx.fillText`, `ctx.roundRect`, `ctx.drawImage`).
  - *Why*: Produces a crisp, deterministic PNG in `< 15ms` without DOM-capture glitches, external font CORS issues, or scroll-offset bugs.
  - *Alternatives Considered*: Exporting raw QR `dataUrl` only (lacks context when shared in group chats) or `html2canvas` DOM snapshotting (slower and sensitive to parent backdrop-filter transforms).
- **Decision 2: Reusable Component Contract (`LessonQRCode`)**
  - *Chosen Approach*: Support a `compact` prop (`compact?: boolean`) so the component fits comfortably inside both the spacious `LessonReader` share modal/popover and the compact top-header share dropdown.
  - *Why*: Eliminates duplicate QR state hooks (`qrDataUrl`, `loading`, `error`, `copied`, `downloaded`) across components.

---

## 4. Technical Architecture & Data Strategy

### 4.1 Architecture & Component Diagram

```
┌───────────────────────────────────────────────────────────────────────────┐
│                        Share Surfaces in Application                      │
│  ┌─────────────────────────────────┐  ┌─────────────────────────────────┐ │
│  │   LessonReader Share Popover    │  │   Top Header Share Popover      │ │
│  │   (Standard, Focus & Card Bar)  │  │   (Global Active Lesson Share)  │ │
│  └────────────────┬────────────────┘  └────────────────┬────────────────┘ │
└───────────────────┼────────────────────────────────────┼──────────────────┘
                    │ props: lessonId, lessonTitle,      │
                    │ bookName, grade, shareUrl,         │
                    │ markerTag, isDark, compact         │
                    ▼                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                         <LessonQRCode /> Component                        │
│                                                                           │
│  ┌──────────────────────────────┐  ┌────────────────────────────────────┐ │
│  │ QR Matrix Generator (qrcode) │  │ Styled PNG Card Canvas Exporter    │ │
│  │ • Validates ?lessonId= URL   │  │ • 640×760px 2D Canvas compositor   │ │
│  │ • Renders 180×180px DataURL  │  │ • Draws #lesson tag, wrapped title,│ │
│  │ • Loading & Error Retry UI   │  │   book/grade & high-res QR matrix  │ │
│  └──────────────────────────────┘  └────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │ Interactive Action Controls                                          │ │
│  │ • [Copy Link / Sao chép liên kết]  • [Download PNG / Tải ảnh QR]     │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Interactive Component & State Mapping
- **Props Interface (`LessonQRCodeProps`)**:
  - `lessonId: string`
  - `lessonTitle: string`
  - `bookName?: string`
  - `grade?: string`
  - `shareUrl?: string` (optional override; auto-builds `?lessonId=<id>#lesson-<slug>` if omitted)
  - `markerTag?: string`
  - `isDark?: boolean`
  - `compact?: boolean`
  - `onCopySuccess?: (url: string) => void`
  - `onDownloadSuccess?: () => void`
- **Internal State**:
  - `qrDataUrl: string`, `loading: boolean`, `error: string | null`
  - `copied: boolean`, `downloaded: boolean`
- **Handlers**:
  - `generateQrCode()`: Validates URL and calls `QRCode.toDataURL(...)`.
  - `handleCopyLink()`: Copies `resolvedShareUrl` via `navigator.clipboard.writeText` with `<textarea>` fallback and triggers confirmation state.
  - `handleDownloadPng()`: Renders the styled QR study card onto an offscreen `<canvas>` and triggers download of `qr-bai-hoc-<id>.png`.
