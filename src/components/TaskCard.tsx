import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Clock, User, Trash2 } from "lucide-react";
import { Button } from "./ui/button";

interface TaskCardProps {
  title: string;
  assignee: string;
  time: string;
  completed?: boolean;
  onToggle?: () => void;
  onDelete?: () => void;
}

const TaskCard = ({ title, assignee, time, completed = false, onToggle, onDelete }: TaskCardProps) => {
  return (
    <Card className="p-4 hover:shadow-md transition-all duration-300">
      <div className="flex items-start gap-3">
        <Checkbox
          checked={completed}
          onCheckedChange={onToggle}
          className="mt-1"
        />
        <div className="flex-1">
          <h4 className={`font-semibold mb-2 ${completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
            {title}
          </h4>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span>{assignee}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{time}</span>
            </div>
          </div>
        </div>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
    </Card>
  );
};

export default TaskCard;
