import { ArrowLeft, MapPin, Phone, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import BottomNav from "@/components/BottomNav";

const Veterinaries = () => {
  const navigate = useNavigate();

  const veterinaries = [
    {
      name: "Clínica Veterinaria Pet Care",
      address: "Av. Santa Fe 1234, Palermo",
      phone: "+54 11 1234-5678",
      rating: 4.8,
      services: ["Urgencias", "Vacunación", "Cirugía"],
    },
    {
      name: "Hospital Veterinario Central",
      address: "Av. Córdoba 2345, Recoleta",
      phone: "+54 11 2345-6789",
      rating: 4.9,
      services: ["24hs", "Especialistas", "Laboratorio"],
    },
    {
      name: "Veterinaria San Telmo",
      address: "Defensa 567, San Telmo",
      phone: "+54 11 3456-7890",
      rating: 4.6,
      services: ["Estética", "Vacunación", "Consultas"],
    },
  ];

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
            <h1 className="text-xl font-bold text-foreground">Veterinarias Cercanas</h1>
          </div>
        </header>

        {/* Search */}
        <section className="px-6 py-4">
          <Input placeholder="Buscar por servicio o ubicación..." />
        </section>

        <section className="px-6 pb-4">
  <div className="w-full h-64 rounded-2xl overflow-hidden shadow-md">
    <iframe
      title="Mapa de veterinarias en CABA"
      src="PEGÁ_ACÁ_TU_URL_DE_GOOGLE_MAPS"
      className="w-full h-full border-0"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  </div>
</section>



        {/* Veterinaries List */}
        <section className="px-6 pb-6">
          <h2 className="text-lg font-bold text-foreground mb-4">Clínicas y Especialistas</h2>
          <div className="space-y-4">
            {veterinaries.map((vet, index) => (
              <Card key={index} className="p-4 hover:shadow-lg transition-all duration-300">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-foreground">{vet.name}</h3>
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
                    <a href={`tel:${vet.phone}`} className="hover:text-primary transition-colors">
                      {vet.phone}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {vet.services.map((service, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-secondary text-foreground text-xs rounded-full"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>

      <BottomNav />
    </div>
  );
};

export default Veterinaries;
