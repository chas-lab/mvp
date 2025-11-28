// src/utils/pdfChat.ts
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

(pdfjsLib as any).GlobalWorkerOptions.workerSrc = pdfjsWorker;

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn("⚠️ VITE_OPENAI_API_KEY no está definida en el .env");
}

// 1) Leer TODO el texto de un PDF (File del input)
export async function extractTextFromPdf(file: File): Promise<string> {
  const blobUrl = URL.createObjectURL(file);

  const loadingTask = (pdfjsLib as any).getDocument(blobUrl);
  const pdf = await loadingTask.promise;

  let fullText = "";

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(" ");
    fullText += `\n\n--- PAGE ${pageNum} ---\n\n${pageText}`;
  }

  URL.revokeObjectURL(blobUrl);
  return fullText;
}

// 2) Preguntarle a la IA sobre ese PDF
export async function askQuestionAboutPdf(
  file: File,
  question: string
): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error("Falta VITE_OPENAI_API_KEY en el .env");
  }

  const pdfText = await extractTextFromPdf(file);

  // Recortamos si es demasiado largo (para no romper tokens)
  const maxChars = 12000;
  const trimmedText =
    pdfText.length > maxChars ? pdfText.slice(0, maxChars) : pdfText;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Sos un asistente que responde SOLO usando la información del PDF. Si algo no está en el PDF, decís claramente que no podés saberlo.",
        },
        {
          role: "user",
          content: `
Este es el contenido del PDF (o parte del mismo):

""" 
${trimmedText}
"""

Pregunta del usuario sobre este PDF: ${question}
          `.trim(),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Error OpenAI:", errorText);
    throw new Error("Error al llamar a OpenAI");
  }

  const data = await response.json();
  const answer = data.choices?.[0]?.message?.content ?? "";

  return answer;
}
