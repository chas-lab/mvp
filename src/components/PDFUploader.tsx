import { useState } from "react";
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js`;

interface PDFUploaderProps {
  petId: string;
  onUploadComplete?: () => void;
}

const PDFUploader = ({ petId, onUploadComplete }: PDFUploaderProps) => {
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const readPdfText = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(buffer).promise;

    let finalText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const text = textContent.items.map((item: any) => item.str).join(" ");
      finalText += text + "\n\n";
    }

    return finalText;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
    } else {
      toast({
        title: "Archivo inválido",
        description: "Por favor selecciona un archivo PDF",
        variant: "destructive",
      });
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Obtener usuario actual
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No autenticado");

      // Leer el PDF en texto
      setProcessing(true);
      const extractedText = await readPdfText(selectedFile);

      // Subir archivo a Storage
      const filePath = `${user.id}/${petId}/${Date.now()}_${selectedFile.name}`;
      await supabase.storage
        .from("pet-documents")
        .upload(filePath, selectedFile);

      // Crear registro en pdf_documents con texto extraído
      await supabase
        .from("pdf_documents")
        .insert({
          user_id: user.id,
          pet_id: petId,
          file_name: selectedFile.name,
          file_path: filePath,
          file_size: selectedFile.size,
          extracted_text: extractedText,
        });

      toast({
        title: "Documento procesado",
        description: "Texto extraído correctamente del PDF",
      });

      setSelectedFile(null);
      onUploadComplete?.();
    } catch (error: any) {
      console.error("Error uploading PDF:", error);
      toast({
        title: "Error",
        description: error.message || "Error al procesar el documento",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setProcessing(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* UI igual que antes */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">Subir Historial Veterinario</h3>
            <p className="text-sm text-muted-foreground">PDF con información médica</p>
          </div>
        </div>

        {/* resto del componente queda igual */}
        {selectedFile ? (
          <div className="bg-muted p-3 rounded-lg flex items-center justify-between">
            <span className="text-sm">{selectedFile.name}</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedFile(null)}
            >
              Cambiar
            </Button>
          </div>
        ) : (
          <label className="border-2 border-dashed border-border rounded-lg p-8 cursor-pointer hover:bg-muted/50 transition-colors block">
            <input type="file" accept="application/pdf" onChange={handleFileSelect} className="hidden" />
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground text-center">Haz clic para seleccionar</p>
            </div>
          </label>
        )}

        {selectedFile && (
          <Button onClick={handleUpload} disabled={uploading || processing} className="w-full">
            {uploading || processing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Subir y Procesar
              </>
            )}
          </Button>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <p className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            Extrae el texto del PDF automáticamente
          </p>
          <p className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            El contenido se guarda en el historial
          </p>
        </div>
      </div>
    </Card>
  );
};

export default PDFUploader;
