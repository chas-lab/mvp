import { Card } from "./ui/card";
import { Clock, User } from "lucide-react";

interface ReminderCardProps {
  title: string;
  time: string;
  assignee?: string;
  type?: "urgent" | "normal";
}

const ReminderCard = ({ title, time, assignee, type = "normal" }: ReminderCardProps) => {
  return (
    <Card
      className={`p-4 transition-all duration-300 ${
        type === "urgent"
          ? "bg-primary/10 border-primary hover:shadow-lg"
          : "hover:shadow-md"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-foreground mb-2">{title}</h4>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{time}</span>
          </div>
          {assignee && (
            <div className="flex items-center gap-2 text-sm text-soft-gray mt-2">
              <User className="w-4 h-4" />
              <span>{assignee}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ReminderCard;
