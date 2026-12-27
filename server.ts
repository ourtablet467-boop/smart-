import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  // Honest AI status check — never claims AI is connected without a valid configured key
  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      configured: Boolean(client),
      provider: client ? 'gemini' : 'none',
      model: client ? 'gemini-helium' : null,
    });
  });

  // Contextual Shopkeeper AI Roleplay route (strictly server-side)
  app.post('/api/ai/dialogue', async (req, res) => {
    const client = getGeminiClient();
    if (!client) {
      res.status(503).json({
        ok: false,
        source: 'unavailable',
        error: 'Gemini AI is not configured on the server. Use deterministic demo dialogue.',
      });
      return;
    }

    const body = req.body as {
      question?: unknown;
      language?: unknown;
      selectedProductName?: unknown;
      history?: unknown;
    };

    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 400) : '';
    const language = body.language === 'en' ? 'en' : 'bn';
    const selectedProductName =
      typeof body.selectedProductName === 'string'
        ? body.selectedProductName.trim().slice(0, 120)
        : '';

    if (!question) {
      res.status(400).json({ ok: false, source: 'unavailable', error: 'Question is required.' });
      return;
    }

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .filter(
            (item): item is { role: 'user' | 'npc'; text: string } =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as { role?: unknown }).role === 'user' ||
                (item as { role?: unknown }).role === 'npc') &&
              typeof (item as { text?: unknown }).text === 'string',
          )
          .map((item) => `${item.role === 'user' ? 'Customer' : 'Shopkeeper'}: ${item.text.slice(0, 220)}`)
          .join('\n')
      : '';

    const systemInstruction = [
      'You are Rahim Chacha, a warm, practical Bangladeshi neighbourhood grocery shopkeeper (মুদি দোকানদার) in an educational simulation called REALITY QUEST.',
      language === 'bn'
        ? 'Reply naturally in concise, polite Bengali (2 to 3 short sentences max).'
        : 'Reply naturally in concise, polite English (2 to 3 short sentences max).',
      'Fictional demo inventory and prices in BDT:',
      '- Sandal Soap (100g): 55 BDT, Expiry Aug 2027, mild scent for daily use.',
      '- Neem Fresh Soap (100g): 48 BDT, Expiry Oct 2027, lower-price everyday bar.',
      '- Family Pack 3 Bars (300g): 140 BDT, Expiry Aug 2027, saves 25 BDT vs 3 Sandal bars separately.',
      'Always be respectful, honest about fictional demo prices, and encourage checking expiry/weight. Never pretend to be a real business or give medical diagnoses.',
    ].join('\n');

    const promptInput = [
      selectedProductName ? `Selected product on shelf: ${selectedProductName}` : '',
      safeHistory ? `Recent conversation:\n${safeHistory}` : '',
      `Customer asks: ${question}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await client.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          ok: false,
          source: 'unavailable',
          error: 'Empty response from AI model. Continue with deterministic dialogue.',
        });
        return;
      }

      res.json({
        ok: true,
        source: 'gemini_live',
        reply,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gemini request failed';
      console.error('[ai/dialogue]', message);
      res.status(502).json({
        ok: false,
        source: 'unavailable',
        error: 'Live AI request failed. Please use deterministic demo dialogue.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`REALITY QUEST server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
