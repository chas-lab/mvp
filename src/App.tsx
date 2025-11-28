import { useState, createContext, useContext, useCallback } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import Home from "./pages/Home";
import MedicalHistory from "./pages/MedicalHistory";
import Veterinaries from "./pages/Veterinaries";
import FamilyManagement from "./pages/FamilyManagement";
import AIAssistant from "./pages/AIAssistant";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { supabase } from "@/integrations/supabase/client";

const queryClient = new QueryClient();

/* ======================= */
/* 💜 CONTEXTO DE IA PETCLOUD */
/* ======================= */

type AskPetAIParams = {
  petId: string;
  petName: string;
  question: string;
};

type AIAssistantContextType = {
  askPetAI: (params: AskPetAIParams) => Promise<string>;
  isLoading: boolean;
};

const AIAssistantContext = createContext<AIAssistantContextType | undefined>(
  undefined
);

export const useAIAssistant = () => {
  const ctx = useContext(AIAssistantContext);
  if (!ctx) {
    throw new Error("useAIAssistant must be used within AIAssistantProvider");
  }
  return ctx;
};

const AIAssistantProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false);

  const fetchMedicalHistory = useCallback(async (petId: string) => {
    const { data, error } = await supabase.rpc("get_medical_history", {
      p_pet_id: petId, // 👈 mismo nombre que el parámetro en la función SQL
    });

    if (error) {
      console.error("Error fetching medical history:", error);
      return "";
    }

    return (data as string) ?? "";
  }, []);

  const askPetAI = useCallback(
    async ({ petId, petName, question }: AskPetAIParams) => {
      setIsLoading(true);
      try {
        // 1) Traer historial médico desde Supabase
        const history = await fetchMedicalHistory(petId);

        // 2) Enviar todo al backend de IA
        const endpoint =
          import.meta.env.VITE_PET_AI_ENDPOINT || "/api/pet-ai";

        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            history,
            petName,
          }),
        });

        if (!response.ok) {
          console.error("Error from AI endpoint:", await response.text());
          return "Hubo un error al consultar a la asistente. Probá de nuevo en unos minutos.";
        }

        const json = await response.json();
        return (json.answer as string) ?? "";
      } catch (err) {
        console.error("Unexpected error calling AI:", err);
        return "Hubo un error inesperado al consultar a la asistente.";
      } finally {
        setIsLoading(false);
      }
    },
    [fetchMedicalHistory]
  );

  return (
    <AIAssistantContext.Provider value={{ askPetAI, isLoading }}>
      {children}
    </AIAssistantContext.Provider>
  );
};

/* ======================= */
/* 🔒 RUTA PROTEGIDA */
/* ======================= */

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

/* ======================= */
/* 🌈 APP PRINCIPAL */
/* ======================= */

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AIAssistantProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/medical"
              element={
                <ProtectedRoute>
                  <MedicalHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ai"
              element={
                <ProtectedRoute>
                  <AIAssistant />
                </ProtectedRoute>
              }
            />
            <Route
              path="/family"
              element={
                <ProtectedRoute>
                  <FamilyManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AIAssistantProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

