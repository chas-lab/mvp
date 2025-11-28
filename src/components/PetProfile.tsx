import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import EditPetForm from "./EditPetForm";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface PetProfileProps {
  id?: string;
  name: string;
  age: string;
  species: "dog" | "cat";
  image?: string;
  weight?: string;
  lastCheckup?: string;
  onPetDeleted?: () => void;
  onPetUpdated?: () => void;
  showActions?: boolean;
}

const PetProfile = ({ 
  id,
  name, 
  age, 
  species, 
  image, 
  weight, 
  lastCheckup,
  onPetDeleted,
  onPetUpdated,
  showActions = false
}: PetProfileProps) => {
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!id) return;
    
    setDeleting(true);
    try {
      const { error } = await supabase
        .from("pets")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Mascota eliminada",
        description: `${name} fue eliminado correctamente`,
      });

      onPetDeleted?.();
    } catch (error: any) {
      console.error("Error deleting pet:", error);
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar la mascota",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };
  return (
    <Card className="p-4 hover:shadow-lg transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-secondary flex-shrink-0 flex items-center justify-center">
          {image ? (
            <img src={image} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl">{species === "dog" ? "🐶" : "🐱"}</span>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg text-foreground">{name}</h3>
            <span className="text-xl">{species === "dog" ? "🐶" : "🐱"}</span>
          </div>
          <p className="text-sm text-muted-foreground">{age}</p>
          {weight && <p className="text-sm text-soft-gray">{weight}</p>}
          {lastCheckup && (
            <p className="text-xs text-muted-foreground mt-1">Último chequeo: {lastCheckup}</p>
          )}
          
          {showActions && id && (
            <div className="flex gap-2 mt-3">
              <EditPetForm 
                pet={{ 
                  id, 
                  name, 
                  species, 
                  age: age || undefined, 
                  weight: weight || undefined,
                  image_url: image || undefined
                }} 
                onPetUpdated={onPetUpdated} 
              />
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="gap-2"
                    disabled={deleting}
                  >
                    <Trash2 className="w-3 h-3" />
                    Eliminar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Eliminar mascota?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción eliminará permanentemente a {name} y todos sus registros médicos. 
                      Esta acción no se puede deshacer.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {deleting ? "Eliminando..." : "Eliminar"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default PetProfile;
