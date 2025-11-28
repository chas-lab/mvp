import { Card } from "./ui/card";
import { Calendar, Stethoscope } from "lucide-react";

interface MedicalRecordProps {
  type: string;
  date: string;
  notes?: string;
}

const MedicalRecord = ({ type, date, notes }: MedicalRecordProps) => {
  return (
    <Card className="p-4 hover:shadow-md transition-all duration-300">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Stethoscope className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-foreground mb-1">{type}</h4>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Calendar className="w-4 h-4" />
            <span>{date}</span>
          </div>
          {notes && <p className="text-sm text-soft-gray">{notes}</p>}
        </div>
      </div>
    </Card>
  );
};

export default MedicalRecord;
