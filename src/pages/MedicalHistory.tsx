import { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import BottomNav from "@/components/BottomNav";
import MedicalRecord from "@/components/MedicalRecord";
import PetProfile from "@/components/PetProfile";
import PDFUploader from "@/components/PDFUploader";
import ManualRecordForm from "@/components/ManualRecordForm";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import petLuna from "@/assets/pet-luna.jpg";

const MedicalHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // email único @petcloud para cada usuario
  const vetInboxEmail = user?.email
    ? `${user.email.split("@")[0]}.vet@petcloud.app`
    : "miusuario.vet@petcloud.app";

  const [pets, setPets] = useState<any[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadPets();
    }
  }, [user]);

  useEffect(() => {
    if (selectedPetId) {
      loadMedicalRecords();
    }
  }, [selectedPetId]);

  const loadPets = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error loading pets:", error);
      setLoading(false);
      return;
    }

    setPets(data || []);
    if (data && data.length > 0) {
      setSelectedPetId(data[0].id);
    }
    setLoading(false);
  };

  const loadMedicalRecords = async () => {
    if (!user || !selectedPetId) return;

    const { data, error } = await supabase
      .from("medical_records")
      .select("*")
      .eq("user_id", user.id)
      .eq("pet_id", selectedPetId)
      .order("record_date", { ascending: false });

    if (error) {
      console.error("Error loading medical records:", error);
      return;
    }

    setMedicalRecords(data || []);
  };

  const selectedPet = pets.find((p) => p.id === selectedPetId);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">
              Historial Médico
            </h1>
          </div>
        </header>

        {loading ? (
          <div className="px-6 py-12 text-center text-muted-foreground">
            Cargando...
          </div>
        ) : pets.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No hay mascotas registradas
            </p>
            <Button onClick={() => navigate("/")}>Agregar Mascota</Button>
          </div>
        ) : (
          <>
            {/* Pet Selector */}
            {pets.length > 1 && (
              <section className="px-6 pt-6">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Mascota:
                </label>
                <select
                  value={selectedPetId || ""}
                  onChange={(e) => setSelectedPetId(e.target.value)}
                  className="w-full p-2 rounded-lg border border-input bg-background"
                >
                  {pets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.name} - {pet.species === "dog" ? "Perro" : "Gato"}
                    </option>
                  ))}
                </select>
              </section>
            )}

            {/* Pet Profile */}
            {selectedPet && (
              <section className="px-6 py-6">
                <PetProfile
                  name={selectedPet.name}
                  age={selectedPet.age || "N/A"}
                  species={selectedPet.species}
                  image={selectedPet.image_url || petLuna}
                  weight={selectedPet.weight}
                />
              </section>
            )}

            {/* Manual Record Form */}
            {selectedPetId && (
              <section className="px-6 pb-6">
                <ManualRecordForm
                  petId={selectedPetId}
                  onSuccess={loadMedicalRecords}
                />
              </section>
            )}

            {/* PDF Uploader */}
            {selectedPetId && (
              <section className="px-6 pb-6">
                <PDFUploader
                  petId={selectedPetId}
                  onUploadComplete={loadMedicalRecords}
                />
              </section>
            )}

            {/* NUEVA CARD: Enviar por email */}
            {selectedPetId && (
              <section className="px-6 pb-6">
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 text-primary"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                      </span>
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">
                        Enviar por email
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Tu veterinario puede enviar el historial clínico en PDF
                        directamente a este correo y lo cargamos
                        automáticamente en tu cuenta PetCloud.
                      </p>

                      <div className="mt-3 flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
                          {vetInboxEmail}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            navigator.clipboard.writeText(vetInboxEmail)
                          }
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Copiar
                        </button>
                      </div>

                      <p className="mt-2 text-xs text-soft-gray">
                        Compartí este correo con tu veterinario para que envíe
                        estudios, recetas o informes directamente a tu cuenta
                        PetCloud.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>
            )}

            {/* Medical Records */}
            {selectedPetId && (
              <section className="px-6 pb-6">
                <h2 className="text-lg font-bold text-foreground mb-4">
                  Historial de Eventos
                </h2>
                {medicalRecords.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No hay registros médicos aún. Agrega uno manualmente, sube
                    un documento o pedí a tu veterinario que lo envíe por
                    email.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {medicalRecords.map((record) => (
                      <MedicalRecord
                        key={record.id}
                        type={record.record_type}
                        date={new Date(
                          record.record_date
                        ).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                        notes={record.notes}
                      />
                    ))}
                  </div>
                )}

                <Button variant="outline" className="w-full mt-6">
                  Generar Reporte
                </Button>
              </section>
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default MedicalHistory;
