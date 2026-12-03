import 'dotenv/config';
import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

const LANGUAGE_MAP: Record<string, string> = {
  vi: 'Vietnamese',
  en: 'English',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Simplified Chinese',
  fr: 'French',
  de: 'German',
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiErrorToVietnamese(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);

  if (raw === 'MISSING_API_KEY') {
    return {
      status: 503,
      message:
        'Chưa cấu hình khóa Gemini API trên máy chủ. Bạn có thể kiểm tra mục Settings > Secrets hoặc dùng nút "Thử mẫu" để xem trước tính năng.',
    };
  }

  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Khóa API không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại khóa trong mục Settings > Secrets.',
    };
  }

  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Hệ thống đang đạt giới hạn lượt xử lý. Vui lòng chờ vài giây rồi thử lại.',
    };
  }

  if (raw.includes('LIMIT_FILE_SIZE')) {
    return {
      status: 413,
      message: 'Dung lượng tệp vượt quá giới hạn cho phép (tối đa 20 MB).',
    };
  }

  return {
    status: 500,
    message: 'Không thể xử lý tệp lúc này. Vui lòng kiểm tra lại tệp đầu vào và thử lại.',
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
});

const app = express();
app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/convert-pdf', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Vui lòng chọn một tệp PDF để chuyển đổi.' });
      return;
    }

    const isPdf =
      file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      res.status(400).json({ error: 'Tệp tải lên không phải định dạng PDF (.pdf).' });
      return;
    }

    const rawTargetLang =
      typeof req.body?.targetLanguage === 'string' ? req.body.targetLanguage.trim() : '';
    const translateTo = rawTargetLang && LANGUAGE_MAP[rawTargetLang] ? LANGUAGE_MAP[rawTargetLang] : null;

    const ai = getGeminiClient();
    const base64Data = file.buffer.toString('base64');

    const instruction = translateTo
      ? `Extract the full document content from this PDF (including any scanned pages, text inside embedded graphics, headings, bullet lists, and tables) in faithful reading order, and translate all extracted text naturally and accurately into ${translateTo}. Keep numbers, proper nouns, formulas, and table structure intact.`
      : `Extract the full document content from this PDF (including any scanned pages, text inside embedded graphics, headings, bullet lists, and tables) in faithful reading order, preserving the original language verbatim. Keep numbers, proper nouns, formulas, and table structure intact.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: base64Data,
              },
            },
            {
              text: `${instruction} Return clean JSON matching the requested schema. Use Vietnamese names for detectedLanguage (e.g., "Tiếng Việt", "Tiếng Anh", "Tiếng Nhật").`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a high-precision document conversion engine that transforms PDF files into clean, editable Word (.docx) structures. Preserve every heading level, paragraph, bullet point, and table row accurately without omitting sections or adding commentary.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Main document title.',
              },
              detectedLanguage: {
                type: Type.STRING,
                description: 'Primary source language name in Vietnamese, e.g. Tiếng Anh, Tiếng Việt.',
              },
              pageCountEstimate: {
                type: Type.INTEGER,
                description: 'Estimated number of pages in the PDF.',
              },
              blocks: {
                type: Type.ARRAY,
                description: 'Ordered document content blocks ready for Word export.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: {
                      type: Type.STRING,
                      description: 'One of: heading1, heading2, heading3, paragraph, bullet, table',
                    },
                    text: {
                      type: Type.STRING,
                      description: 'Text content for non-table blocks.',
                    },
                    rows: {
                      type: Type.ARRAY,
                      description: '2D array of cell strings when type is table. First row is header.',
                      items: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                  },
                  required: ['type'],
                },
              },
            },
            required: ['title', 'detectedLanguage', 'blocks'],
          },
        },
      }),
    );

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'Không nhận được nội dung trích xuất từ tài liệu PDF.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      title: parsed.title || file.originalname.replace(/\.pdf$/i, ''),
      detectedLanguage: parsed.detectedLanguage || 'Không xác định',
      pageCountEstimate: Number(parsed.pageCountEstimate) || 1,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
      targetLanguage: translateTo ? rawTargetLang : null,
    });
  } catch (error) {
    console.error('[convert-pdf] error:', error);
    const mapped = mapGeminiErrorToVietnamese(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/translate-image', upload.single('file'), async (req: Request, res: Response) => {
  try {
    let base64Data = '';
    let mimeType = 'image/png';

    if (req.file) {
      mimeType = req.file.mimetype || 'image/png';
      base64Data = req.file.buffer.toString('base64');
    } else if (typeof req.body?.imageDataUrl === 'string' && req.body.imageDataUrl.startsWith('data:')) {
      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(req.body.imageDataUrl);
      if (!match) {
        res.status(400).json({ error: 'Dữ liệu hình ảnh không hợp lệ.' });
        return;
      }
      mimeType = match[1];
      base64Data = match[2];
    } else {
      res.status(400).json({ error: 'Vui lòng chọn tệp ảnh hoặc dán ảnh chụp màn hình bằng Ctrl+V.' });
      return;
    }

    const targetLangCode =
      typeof req.body?.targetLanguage === 'string' && LANGUAGE_MAP[req.body.targetLanguage]
        ? req.body.targetLanguage
        : 'vi';
    const targetLangEnglish = LANGUAGE_MAP[targetLangCode];

    const ai = getGeminiClient();

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: `Read all visible text inside this image (OCR) in natural reading order, then translate it accurately and naturally into ${targetLangEnglish}. Group logical text blocks (such as titles, UI labels, paragraphs, list items, captions, or callouts) into aligned bilingual segments. If the image contains no readable text, return empty strings and an empty segments array. Return detectedLanguage in Vietnamese (e.g., "Tiếng Anh", "Tiếng Nhật", "Tiếng Trung", "Tiếng Việt").`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are an accurate OCR and translation engine for screenshots, scanned notes, signs, menus, and document images. Preserve technical terms, code snippets, units, and formatting clearly. Never invent text that is not visible in the image.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: {
                type: Type.STRING,
                description: 'Detected source language name in Vietnamese.',
              },
              originalText: {
                type: Type.STRING,
                description: 'Full extracted OCR text in reading order.',
              },
              translatedText: {
                type: Type.STRING,
                description: 'Full natural translation in target language matching the reading order.',
              },
              segments: {
                type: Type.ARRAY,
                description: 'Aligned original and translated text blocks.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    context: {
                      type: Type.STRING,
                      description: 'Short Vietnamese label for block role, e.g. Tiêu đề, Đoạn văn, Ghi chú, Bảng.',
                    },
                    original: { type: Type.STRING },
                    translated: { type: Type.STRING },
                  },
                  required: ['original', 'translated'],
                },
              },
            },
            required: ['detectedLanguage', 'originalText', 'translatedText', 'segments'],
          },
        },
      }),
    );

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'Không nhận được kết quả nhận diện chữ từ hình ảnh.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      detectedLanguage: parsed.detectedLanguage || 'Không xác định',
      targetLanguage: targetLangCode,
      originalText: typeof parsed.originalText === 'string' ? parsed.originalText : '',
      translatedText: typeof parsed.translatedText === 'string' ? parsed.translatedText : '',
      segments: Array.isArray(parsed.segments) ? parsed.segments : [],
    });
  } catch (error) {
    console.error('[translate-image] error:', error);
    const mapped = mapGeminiErrorToVietnamese(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Express error handler for multer errors (e.g. file too large)
app.use((err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
  const mapped = mapGeminiErrorToVietnamese(err);
  res.status(mapped.status).json({ error: mapped.message });
});

async function startServer() {
  if (IS_PRODUCTION) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
