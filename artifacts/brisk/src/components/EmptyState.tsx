import { type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ icon: Icon, title, description, action, onAction }: {
  icon: LucideIcon; title: string; description: string; action?: string; onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-[#EAEAEA] rounded-xl shadow-sm">
      <div className="w-14 h-14 rounded-2xl bg-secondary/50 flex items-center justify-center mb-5">
        <Icon className="w-7 h-7 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-sm">{description}</p>
      {action && onAction && <Button onClick={onAction} size="sm">{action}</Button>}
    </div>
  );
}
