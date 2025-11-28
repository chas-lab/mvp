// src/components/PdfQaWidget.tsx
import { useState } from "react";
import { askQuestionAboutPdf } from "@/utils/pdfChat";

const PdfQaWidget = () => {
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setAnswer("");
    setError(null);
  };

  const handleAsk = async () => {
    if (!file) {
      setError("Subí primero un PDF.");
      return;
    }
    if (!question.trim()) {
      setError("Escribí una pregunta sobre el PDF.");
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer("");

    try {
      const resp = await askQuestionAboutPdf(file, question);
      setAnswer(resp);
    } catch (err: any) {
      console.error(err);
      setError("Ocurrió un error al consultar a la IA.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl border shadow-sm bg-white flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Preguntale a la IA sobre tu PDF</h2>

      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="text-sm"
      />

      <textarea
        className="border rounded-xl p-2 text-sm w-full"
        rows={3}
        placeholder="Ej: ¿Cuál fue el diagnóstico y tratamiento en esta visita?"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button
        onClick={handleAsk}
        disabled={loading}
        className="px-4 py-2 rounded-xl text-sm font-medium bg-black text-white disabled:opacity-50"
      >
        {loading ? "Leyendo PDF..." : "Preguntar"}
      </button>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {answer && (
        <div className="mt-2 p-3 rounded-xl bg-gray-50 text-sm whitespace-pre-wrap">
          {answer}
        </div>
      )}
    </div>
  );
};

export default PdfQaWidget;
