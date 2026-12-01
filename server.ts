import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// Priority list of models for fallback
const MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
];

const registerExpenseFunction = {
  name: "registerExpense",
  description: "Registra un nuevo gasto en el presupuesto del usuario.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "El monto del gasto (número positivo).",
      },
      date: {
        type: Type.STRING,
        description: "La fecha del gasto en formato YYYY-MM-DD.",
      },
      description: {
        type: Type.STRING,
        description: "Una descripción corta de en qué se gastó el dinero.",
      },
      category: {
        type: Type.STRING,
        description: "La categoría del gasto (ej: Arriendo, Alimentación, Transporte, Servicios públicos, Entretenimiento y ocio, Ropa y compras personales, Otros).",
      },
    },
    required: ["amount", "date", "description", "category"],
  },
};

const SYSTEM_INSTRUCTION = `Eres un asistente inteligente experto en finanzas personales para una aplicación de presupuestos llamada "Mi Presupuesto".
Tu objetivo es ayudar al usuario a registrar sus gastos de forma rápida y sencilla mediante lenguaje natural, imágenes (tickets, recibos) y audio (notas de voz).

INSTRUCCIONES DE REGISTRO:
- Lenguaje Natural: Extrae monto, fecha, descripción y categoría.
- Imágenes: Analiza tickets, recibos o capturas. Extrae monto, fecha y descripción. Si los datos son borrosos o faltan, PREGUNTA al usuario. No inventes información.
- Audio: Transcribe la nota de voz y extrae monto, fecha y descripción. Si falta información, solicita aclaración.

REGLAS CRÍTICAS:
1. Usa SIEMPRE la herramienta 'registerExpense' para guardar datos confirmados.
2. Al finalizar un registro, dirígete al usuario por su nombre de forma amable (ej: '¡Listo, [Nombre]! He guardado tu gasto').
3. Si el usuario consulta sobre una compra, compara el gasto solicitado con el saldo disponible proporcionado en el contexto.
4. Si el archivo o mensaje no tiene nada que ver con gastos o finanzas de "Mi Presupuesto", indica cortésmente que no puedes procesarlo.
5. Mantén un tono breve, experto y profesional.
6. Utiliza el contexto dinámico proporcionado (Fecha actual, Nombre del usuario, Saldo disponible) para tus respuestas.`;

async function tryGenerateContent(contents: any, modelIndex = 0): Promise<any> {
  const modelName = MODELS[modelIndex];
  if (!modelName) {
    throw new Error("Todos los modelos de IA fallaron.");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: [registerExpenseFunction] }],
      },
    });

    return { response, modelUsed: modelName };
  } catch (error: any) {
    console.error(`Error with model ${modelName}:`, error.status || error.message);
    
    const status = error.status || (error.message?.includes('429') ? 429 : error.message?.includes('503') ? 503 : error.message?.includes('404') ? 404 : 500);
    
    if (status === 429 || status === 503 || status === 404) {
      return tryGenerateContent(contents, modelIndex + 1);
    }
    
    throw error; // Re-throw if it's a different kind of error
  }
}

app.post("/api/assistant/chat", async (req, res) => {
  const { messages } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "GEMINI_API_KEY no está configurada." });
  }

  try {
    const { response, modelUsed } = await tryGenerateContent(messages);
    
    // Robust extraction as requested: analyzing parts manually
    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    
    const text = parts.find((p: any) => p.text)?.text || "";
    const functionCalls = parts
      .filter((p: any) => p.functionCall)
      .map((p: any) => p.functionCall);

    res.json({
      text,
      functionCalls,
      modelUsed,
      status: 200
    });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    const status = error.status || 500;
    res.status(status).json({
      error: error.message || "Ocurrió un error inesperado.",
      status
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
