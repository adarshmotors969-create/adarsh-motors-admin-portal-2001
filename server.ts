import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Server-side Gemini API fallback for Smart Vehicle Spec Auto-Fill
  app.post('/api/vehicle-specs', async (req, res) => {
    try {
      const brand = String(req.body?.brand || '').trim();
      const model = String(req.body?.model || '').trim();

      if (!brand && !model) {
        res.status(400).json({ error: 'Please provide a vehicle brand or model name.' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server. Using local master dictionary.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const queryName = `${brand} ${model}`.trim();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Return accurate real-world factory technical specifications for the vehicle "${queryName}" sold in India or globally. Classify category strictly as one of: "Superbike", "Supercar", or "Budget Bike" (use "Superbike" for >=400cc/premium motorcycles & cruisers, "Supercar" for luxury/sports/exotic cars & SUVs, and "Budget Bike" for commuter bikes and scooters under 350cc).`,
        config: {
          systemInstruction:
            'You are an automotive specification database assistant for an Indian multi-brand superbike, commuter bike, and luxury car dealership. Always return realistic, concise technical figures.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              brand: { type: Type.STRING, description: 'Canonical brand name, e.g., Kawasaki' },
              model: { type: Type.STRING, description: 'Canonical model name, e.g., Ninja Z900' },
              displacement_cc: { type: Type.STRING, description: 'Engine displacement, e.g., 948 cc or Dual Motor EV' },
              max_power: { type: Type.STRING, description: 'Peak power output, e.g., 125 hp' },
              mileage: { type: Type.STRING, description: 'Real-world mileage, e.g., 17 km/l or 140 km/charge' },
              fuel_type: { type: Type.STRING, description: 'One of Petrol, Diesel, Electric, Hybrid' },
              engine_type: { type: Type.STRING, description: 'Engine architecture, e.g., 948 cc Inline-4 DOHC' },
              acceleration: { type: Type.STRING, description: '0-100 km/h sprint time, e.g., 3.4s' },
              category: {
                type: Type.STRING,
                description: 'Must be exactly Superbike, Supercar, or Budget Bike',
              },
              tagline: { type: Type.STRING, description: 'Short 6-10 word showroom tagline' },
            },
            required: [
              'brand',
              'model',
              'displacement_cc',
              'max_power',
              'mileage',
              'fuel_type',
              'engine_type',
              'acceleration',
              'category',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);

      const rawCat = String(parsed.category || '').toLowerCase();
      let category: 'Superbike' | 'Supercar' | 'Budget Bike' = 'Superbike';
      if (rawCat.includes('car') || rawCat.includes('suv')) {
        category = 'Supercar';
      } else if (rawCat.includes('budget') || rawCat.includes('commuter') || rawCat.includes('scooter')) {
        category = 'Budget Bike';
      }

      res.json({
        ok: true,
        source: 'gemini_ai',
        specs: {
          brand: String(parsed.brand || brand).trim(),
          model: String(parsed.model || model).trim(),
          displacement_cc: String(parsed.displacement_cc || '998 cc').trim(),
          max_power: String(parsed.max_power || '150 hp').trim(),
          mileage: String(parsed.mileage || '18 km/l').trim(),
          fuel_type: String(parsed.fuel_type || 'Petrol').trim(),
          engine_type: String(parsed.engine_type || 'Liquid-Cooled 4-Stroke').trim(),
          acceleration: String(parsed.acceleration || '3.4s').trim(),
          category,
          tagline: String(parsed.tagline || '').trim(),
        },
      });
    } catch (err: any) {
      console.error('Gemini /api/vehicle-specs error:', err?.message || err);
      res.status(500).json({
        error: err?.message || 'Failed to fetch AI vehicle specifications.',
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
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Adarsh Motors server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
