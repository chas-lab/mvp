import { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface EditPetFormProps {
  pet: {
    id: string;
    name: string;
    species: string;
    age?: string;
    weight?: string;
    image_url?: string;
  };
  onPetUpdated?: () => void;
}

const EditPetForm = ({ pet, onPetUpdated }: EditPetFormProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: pet.name,
    species: pet.species,
    age: pet.age || "",
    weight: pet.weight || "",
    image_url: pet.image_url || "",
  });

  useEffect(() => {
    if (open) {
      setFormData({
        name: pet.name,
        species: pet.species,
        age: pet.age || "",
        weight: pet.weight || "",
        image_url: pet.image_url || "",
      });
    }
  }, [open, pet]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.species) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa el nombre y la especie",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("pets")
        .update({
          name: formData.name,
          species: formData.species,
          age: formData.age || null,
          weight: formData.weight || null,
          image_url: formData.image_url || null,
        })
        .eq("id", pet.id);

      if (error) throw error;

      toast({
        title: "¡Mascota actualizada!",
        description: `${formData.name} fue actualizado correctamente`,
      });

      setOpen(false);
      onPetUpdated?.();
    } catch (error: any) {
      console.error("Error updating pet:", error);
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la mascota",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Pencil className="w-3 h-3" />
          Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Mascota</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nombre *</Label>
            <Input
              id="edit-name"
              placeholder="Ej: Luna, Max, Michi..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-species">Especie *</Label>
            <Select
              value={formData.species}
              onValueChange={(value) => setFormData({ ...formData, species: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una especie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dog">Perro</SelectItem>
                <SelectItem value="cat">Gato</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-age">Edad</Label>
            <Input
              id="edit-age"
              placeholder="Ej: 3 años, 6 meses..."
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-weight">Peso</Label>
            <Input
              id="edit-weight"
              placeholder="Ej: 25 kg, 4.5 kg..."
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-image_url">URL de Imagen (opcional)</Label>
            <Input
              id="edit-image_url"
              type="url"
              placeholder="https://ejemplo.com/foto.jpg"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPetForm;
