import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Send, Bot, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const AIAssistant = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [pets, setPets] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      loadPets();
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadPets = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error loading pets:", error);
      return;
    }

    setPets(data || []);
    if (data && data.length > 0) {
      setSelectedPetId(data[0].id);
    }
  };

  const handleSendMessage = async () => {
    if (!query.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuery("");
    setLoading(true);

    try {
      // OPCIÓN 1: Usar la función actual (Lovable AI / Edge Function chat-ai)
      const { data, error } = await supabase.functions.invoke("chat-ai", {
        body: {
          message: query,
          petId: selectedPetId || null,
        },
      });

      if (error) throw error;

      const assistantMessage: Message = {
        role: "assistant",
        content: data.response || "Lo siento, no pude procesar tu pregunta.",
      };

      setMessages((prev) => [...prev, assistantMessage]);

      /* 
      OPCIÓN 2: Para usar OpenAI directamente desde el frontend,
      descomenta este código y comenta la OPCIÓN 1 de arriba.

      // Necesitarás instalar: npm install openai
      // Y agregar tu API key en las variables de entorno: VITE_OPENAI_API_KEY
      
      import OpenAI from 'openai';
      
      const openai = new OpenAI({
        apiKey: import.meta.env.VITE_OPENAI_API_KEY,
        dangerouslyAllowBrowser: true // Solo para desarrollo, en producción usa un edge function
      });

      // Obtener datos de la mascota y PDFs de la base de datos
      const { data: petData } = await supabase
        .from("pets")
        .select("*")
        .eq("id", selectedPetId)
        .single();

      const { data: medicalRecords } = await supabase
        .from("medical_records")
        .select("*")
        .eq("pet_id", selectedPetId);

      // 🔹 AHORA SÍ: traemos el texto extraído de los PDFs
      const { data: pdfDocuments } = await supabase
        .from("pdf_documents")
        .select("file_name, extracted_text")
        .eq("pet_id", selectedPetId);

      const medicalText =
        medicalRecords && medicalRecords.length > 0
          ? medicalRecords
              .map(
                (record: any) =>
                  `- ${record.record_date}: ${record.record_type} - ${
                    record.notes || ""
                  }`
              )
              .join("\\n")
          : "No hay registros médicos cargados.";

      const pdfText =
        pdfDocuments && pdfDocuments.length > 0
          ? pdfDocuments
              .map(
                (doc: any) =>
                  `- ${doc.file_name}: ${
                    doc.extracted_text
                      ? doc.extracted_text
                      : "(Sin texto extraído o no legible)"
                  }`
              )
              .join("\\n")
          : "No hay documentos PDF procesados con texto.";

      // Construir el contexto para la IA, incluyendo texto del PDF
      const context = `
        Información de la mascota:
        - Nombre: ${petData?.name}
        - Especie: ${petData?.species}
        - Edad: ${petData?.age}
        - Peso: ${petData?.weight}
        
        Historial médico (registros):
        ${medicalText}
        
        Texto extraído de documentos PDF:
        ${pdfText}
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-4", // O "gpt-3.5-turbo" para una opción más económica
        messages: [
          {
            role: "system",
            content: 
              "Eres un asistente veterinario experto. " +
              "Tienes acceso a la siguiente información sobre la mascota y su historial (incluyendo texto extraído de PDFs):\\n\\n" +
              context +
              "\\n\\nResponde de forma clara, útil y profesional. " +
              "No inventes información que no esté en el historial o en el texto de los documentos."
          },
          ...messages.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          {
            role: "user",
            content: query
          }
        ],
      });

      const assistantMessage: Message = {
        role: "assistant",
        content: completion.choices[0]?.message?.content || "Lo siento, no pude procesar tu pregunta.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
      */
    } catch (error: any) {
      console.error("Error calling AI:", error);
      
      let errorText = "Lo siento, ocurrió un error al procesar tu mensaje. Por favor, intenta de nuevo.";
      
      if (error.message?.includes('No se encontró la mascota')) {
        errorText = "No se pudo encontrar la información de tu mascota. Por favor, verifica que esté registrada correctamente.";
      } else if (error.message?.includes('Unauthorized')) {
        errorText = "Sesión expirada. Por favor, inicia sesión nuevamente.";
      } else if (error.message?.includes('Límite de uso')) {
        errorText = "Se ha alcanzado el límite de uso de la IA. Por favor, intenta más tarde.";
      } else if (error.message?.includes('Créditos agotados')) {
        errorText = "Créditos agotados. Por favor, recarga tu cuenta de Lovable.";
      }
      
      toast.error(errorText);
      
      const errorMessage: Message = {
        role: "assistant",
        content: errorText,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto h-screen flex flex-col">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">Asistente IA</h1>
          </div>
        </header>

        {/* Pet Selector */}
        <div className="px-6 py-4 border-b border-border">
          <label className="text-sm font-medium text-muted-foreground mb-2 block">
            {pets.length > 0 ? 'Mascota seleccionada:' : 'Modo consulta general'}
          </label>
          {pets.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {pets.map((pet) => (
                <button
                  key={pet.id}
                  onClick={() => setSelectedPetId(pet.id)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                    selectedPetId === pet.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground hover:bg-secondary/80"
                  }`}
                >
                  {pet.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Puedes hacer preguntas generales sobre mascotas. Para consultas personalizadas, agrega tu mascota en Historial.
            </p>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Bot className="w-16 h-16 text-primary mb-4" />
              <h2 className="text-xl font-bold text-foreground mb-2">
                ¡Hola! Soy tu asistente PetCloud
              </h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                Puedo ayudarte con información sobre tu mascota, su historial médico,
                vacunas, y responder todas tus preguntas sobre su salud y cuidado.
              </p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                )}
                <Card
                  className={`p-4 max-w-[80%] ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </Card>
                {message.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-foreground" />
                  </div>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <Card className="p-4 bg-card">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
                </div>
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-border px-6 py-4 bg-card">
          <div className="flex items-end gap-2">
            <Input
              placeholder="Pregúntame sobre tu mascota..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              className="flex-1"
            />
            <Button
              size="icon"
              onClick={handleSendMessage}
              disabled={loading || !query.trim()}
              className="rounded-full"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default AIAssistant;

