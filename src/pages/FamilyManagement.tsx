import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import BottomNav from "@/components/BottomNav";
import TaskCard from "@/components/TaskCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const FamilyManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [pets, setPets] = useState<any[]>([]);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmoji, setNewMemberEmoji] = useState("👤");
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("");
  const [newTaskPet, setNewTaskPet] = useState("");

  useEffect(() => {
    if (user) {
      loadMembers();
      loadTasks();
      loadPets();
    }
  }, [user]);

  const loadMembers = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("family_members")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error loading members:", error);
      toast.error("Error al cargar miembros de la familia");
      return;
    }

    setMembers(data || []);
  };

  const loadTasks = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("tasks")
      .select(`
        *,
        assignee:family_members(id, name),
        pet:pets(id, name)
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading tasks:", error);
      toast.error("Error al cargar tareas");
      return;
    }

    setTasks(data || []);
  };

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
  };

  const addMember = async () => {
    if (!user || !newMemberName.trim()) return;

    const { error } = await supabase.from("family_members").insert({
      user_id: user.id,
      name: newMemberName.trim(),
      avatar_emoji: newMemberEmoji,
    });

    if (error) {
      console.error("Error adding member:", error);
      toast.error("Error al agregar miembro");
      return;
    }

    toast.success("Miembro agregado exitosamente");
    setNewMemberName("");
    setNewMemberEmoji("👤");
    setIsAddMemberOpen(false);
    loadMembers();
  };

  const deleteMember = async (memberId: string) => {
    const { error } = await supabase
      .from("family_members")
      .delete()
      .eq("id", memberId);

    if (error) {
      console.error("Error deleting member:", error);
      toast.error("Error al eliminar miembro");
      return;
    }

    toast.success("Miembro eliminado");
    loadMembers();
    loadTasks(); // Reload tasks to reflect changes
  };

  const addTask = async () => {
    if (!user || !newTaskTitle.trim() || !newTaskAssignee) return;

    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      title: newTaskTitle.trim(),
      assignee_id: newTaskAssignee,
      pet_id: newTaskPet || null,
      task_time: newTaskTime || null,
      completed: false,
    });

    if (error) {
      console.error("Error adding task:", error);
      toast.error("Error al agregar tarea");
      return;
    }

    toast.success("Tarea agregada exitosamente");
    setNewTaskTitle("");
    setNewTaskAssignee("");
    setNewTaskTime("");
    setNewTaskPet("");
    setIsAddTaskOpen(false);
    loadTasks();
  };

  const toggleTask = async (taskId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from("tasks")
      .update({ completed: !currentStatus })
      .eq("id", taskId);

    if (error) {
      console.error("Error toggling task:", error);
      toast.error("Error al actualizar tarea");
      return;
    }

    loadTasks();
  };

  const deleteTask = async (taskId: string) => {
    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId);

    if (error) {
      console.error("Error deleting task:", error);
      toast.error("Error al eliminar tarea");
      return;
    }

    toast.success("Tarea eliminada");
    loadTasks();
  };

  const emojis = ["👤", "👨", "👩", "👦", "👧", "👴", "👵", "🧑", "👶"];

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
            <h1 className="text-xl font-bold text-foreground">Gestión Familiar</h1>
          </div>
        </header>

        {/* Family Members Section */}
        <section className="px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">Miembros</h2>
            <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Agregar
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Agregar Miembro</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="memberName">Nombre</Label>
                    <Input
                      id="memberName"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="Nombre del miembro"
                    />
                  </div>
                  <div>
                    <Label>Avatar</Label>
                    <div className="flex gap-2 flex-wrap mt-2">
                      {emojis.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => setNewMemberEmoji(emoji)}
                          className={`w-12 h-12 text-2xl rounded-full transition-all ${
                            newMemberEmoji === emoji
                              ? "bg-primary scale-110"
                              : "bg-secondary hover:bg-secondary/80"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button onClick={addMember} className="w-full">
                    Agregar Miembro
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {members.map((member) => (
              <Card key={member.id} className="flex-shrink-0 p-4 text-center relative group">
                <button
                  onClick={() => deleteMember(member.id)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
                <div className="text-4xl mb-2">{member.avatar_emoji || "👤"}</div>
                <p className="text-sm font-medium text-foreground">{member.name}</p>
              </Card>
            ))}
            {members.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay miembros. Haz clic en "Agregar" para añadir uno.
              </p>
            )}
          </div>
        </section>

        {/* Tasks Section */}
        <section className="px-6 pb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">Tareas de Hoy</h2>
            <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Nueva Tarea
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nueva Tarea</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="taskTitle">Título</Label>
                    <Input
                      id="taskTitle"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Ej: Pasear al perro"
                    />
                  </div>
                  <div>
                    <Label htmlFor="taskAssignee">Asignar a</Label>
                    <Select value={newTaskAssignee} onValueChange={setNewTaskAssignee}>
                      <SelectTrigger id="taskAssignee">
                        <SelectValue placeholder="Seleccionar miembro" />
                      </SelectTrigger>
                      <SelectContent>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.avatar_emoji} {member.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="taskPet">Mascota (opcional)</Label>
                    <Select value={newTaskPet} onValueChange={setNewTaskPet}>
                      <SelectTrigger id="taskPet">
                        <SelectValue placeholder="Seleccionar mascota" />
                      </SelectTrigger>
                      <SelectContent>
                        {pets.map((pet) => (
                          <SelectItem key={pet.id} value={pet.id}>
                            {pet.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="taskTime">Hora (opcional)</Label>
                    <Input
                      id="taskTime"
                      type="time"
                      value={newTaskTime}
                      onChange={(e) => setNewTaskTime(e.target.value)}
                    />
                  </div>
                  <Button onClick={addTask} className="w-full">
                    Crear Tarea
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                title={task.title}
                assignee={(task.assignee as any)?.name || "Sin asignar"}
                time={task.task_time || "Sin hora"}
                completed={task.completed || false}
                onToggle={() => toggleTask(task.id, task.completed || false)}
                onDelete={() => deleteTask(task.id)}
              />
            ))}
            {tasks.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay tareas. Haz clic en "Nueva Tarea" para crear una.
              </p>
            )}
          </div>
        </section>
      </div>

      <BottomNav />
    </div>
  );
};

export default FamilyManagement;
