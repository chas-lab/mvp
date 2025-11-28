import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PlusCircle, X } from "lucide-react";

interface ManualRecordFormProps {
  petId: string;
  onSuccess?: () => void;
}

const ManualRecordForm = ({ petId, onSuccess }: ManualRecordFormProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    recordType: "",
    recordDate: new Date().toISOString().split('T')[0],
    notes: "",
  });

  const recordTypes = [
    "Vacunación",
    "Chequeo General",
    "Desparasitación",
    "Limpieza Dental",
    "Cirugía",
    "Consulta",
    "Tratamiento",
    "Análisis",
    "Otro"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.recordType) {
      toast.error("Selecciona un tipo de registro");
      return;
    }

    if (!formData.notes.trim()) {
      toast.error("Agrega información sobre el registro");
      return;
    }

    if (formData.notes.length > 2000) {
      toast.error("La información es demasiado larga (máximo 2000 caracteres)");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("No autenticado");
        return;
      }

      const { error } = await supabase
        .from('medical_records')
        .insert({
          user_id: user.id,
          pet_id: petId,
          record_type: formData.recordType,
          record_date: formData.recordDate,
          notes: formData.notes || null,
        });

      if (error) throw error;

      toast.success("Registro médico agregado exitosamente");
      setFormData({
        recordType: "",
        recordDate: new Date().toISOString().split('T')[0],
        notes: "",
      });
      setIsOpen(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Error adding record:", error);
      toast.error("Error al agregar el registro: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        className="w-full"
      >
        <PlusCircle className="w-4 h-4 mr-2" />
        Agregar Registro Manual
      </Button>
    );
  }

  return (
    <Card className="p-4 border-2 border-primary/20">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">Nuevo Registro Médico</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="recordType">Tipo de Registro *</Label>
          <Select
            value={formData.recordType}
            onValueChange={(value) => setFormData({ ...formData, recordType: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un tipo" />
            </SelectTrigger>
            <SelectContent>
              {recordTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="recordDate">Fecha *</Label>
          <Input
            id="recordDate"
            type="date"
            value={formData.recordDate}
            onChange={(e) => setFormData({ ...formData, recordDate: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Información Médica *</Label>
          <Textarea
            id="notes"
            placeholder="Escribe aquí toda la información: síntomas, diagnóstico, tratamiento, medicamentos, dosis, recomendaciones del veterinario, observaciones, etc."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={8}
            className="resize-y min-h-[150px]"
            required
          />
          <p className="text-xs text-muted-foreground">
            {formData.notes.length} / 2000 caracteres
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={loading}
            className="flex-1"
          >
            {loading ? "Guardando..." : "Guardar Registro"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default ManualRecordForm;
