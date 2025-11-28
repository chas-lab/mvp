import { useState, useEffect } from "react";
import { Plus, MapPin, Phone, Star, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import BottomNav from "@/components/BottomNav";
import ReminderCard from "@/components/ReminderCard";
import PetProfile from "@/components/PetProfile";
import AddPetForm from "@/components/AddPetForm";
import petCloudLogo from "@/assets/petcloud-logo-new.png";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import CabaVetsMap from "@/components/CabaVetsMap";

// ⭐️ IMPORT DEL WIDGET DE IA
import PdfQaWidget from "@/components/PdfQaWidget";

const Home = () => {
  const { user } = useAuth();
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ⭐ Nuevo: buscador
  const [searchQuery, setSearchQuery] = useState("");

  // ⭐ Lista de veterinarias (la misma del UI actual)
  const vets = [
    {
      name: "Clínica Veterinaria Pet Care",
      rating: 4.8,
      address: "Av. Santa Fe 1234, Palermo",
      phone: "+54 11 1234-5678",
      tags: ["Urgencias", "Vacunación", "Cirugía"],
    },
    {
      name: "Hospital Veterinario Central",
      rating: 4.9,
      address: "Av. Córdoba 2345, Recoleta",
      phone: "+54 11 2345-6789",
      tags: ["24hs", "Especialistas", "Laboratorio"],
    },
    {
      name: "Veterinaria San Telmo",
      rating: 4.6,
      address: "Defensa 567, San Telmo",
      phone: "+54 11 3456-7890",
      tags: ["Estética", "Vacunación", "Consultas"],
    },
  ];

  // ⭐ Filtrado según el buscador
  const filteredVets = vets.filter((v) =>
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.tags.some((tag) =>
      tag.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  useEffect(() => {
    if (user) {
      loadPets();
    }
  }, [user]);

  const loadPets = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading pets:", error);
      setLoading(false);
      return;
    }

    setPets(data || []);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 pt-8 pb-6">
          <div className="flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center shadow-sm mb-2">
              <img
                src={petCloudLogo}
                alt="PetCloud"
                className="w-14 h-14 rounded-full object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold text-foreground text-center">
              PetCloud
            </h1>
          </div>
        </header>

        {/* Reminders Section */}
        <section className="px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Recordatorios</h2>
          </div>
          <div className="space-y-3">
            <ReminderCard
              title="Limpieza Dental"
              time="Hoy 10:00"
              type="urgent"
            />
            <ReminderCard title="Vacunación" time="5 de Mayo a las 11:00" />
            <ReminderCard title="Paseo" time="17:00" assignee="Lucas" />
          </div>
        </section>

        {/* Pets Section */}
        <section className="px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Mis Mascotas</h2>
          </div>

          <div className="mb-4">
            <AddPetForm onPetAdded={loadPets} />
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Cargando mascotas...
            </div>
          ) : pets.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="text-muted-foreground">
                No tienes mascotas registradas. ¡Agrega tu primera mascota!
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {pets.map((pet) => (
                <PetProfile
                  key={pet.id}
                  id={pet.id}
                  name={pet.name}
                  age={pet.age || "Edad no especificada"}
                  species={pet.species}
                  image={pet.image_url}
                  weight={pet.weight || "Peso no especificado"}
                  lastCheckup={
                    pet.updated_at
                      ? new Date(pet.updated_at).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      : "Sin registro"
                  }
                  showActions={true}
                  onPetDeleted={loadPets}
                  onPetUpdated={loadPets}
                />
              ))}
            </div>
          )}
        </section>

        {/* Veterinaries Section */}
        <section className="px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">
              Veterinarias cercanas
            </h2>
          </div>

          {/* Mapa funcional */}
          <CabaVetsMap />

          {/* ⭐ Buscador de veterinarias */}
          <div className="mt-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar veterinaria..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2 rounded-lg border border-input bg-background"
              />
            </div>
          </div>

          {/* Lista filtrada */}
          <div className="space-y-4">
            {filteredVets.map((vet, index) => (
              <Card
                key={index}
                className="p-4 hover:shadow-lg transition-all duration-300"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-foreground">
                      {vet.name}
                    </h3>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 fill-primary text-primary" />
                      <span className="font-medium">{vet.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{vet.address}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <a
                      href={`tel:${vet.phone}`}
                      className="hover:text-primary transition-colors"
                    >
                      {vet.phone}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {vet.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-secondary text-foreground text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* ⭐⭐⭐ WIDGET DE IA SOBRE PDF ⭐⭐⭐ */}
        <section className="px-6 py-6">
          <PdfQaWidget />
        </section>

        {/* Floating Action Button */}
        <Button
          size="lg"
          className="fixed bottom-24 right-6 rounded-full w-14 h-14 shadow-lg"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Home;
