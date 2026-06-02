import type { ComponentType } from "react";
import { Brain, FileOutput, LogIn, MessageSquareText, Plug, Sparkles } from "lucide-react";

type IconComponent = ComponentType<{ className?: string }>;

export const nodeIconMap: Record<string, IconComponent> = {
  input: LogIn as IconComponent,
  prompt: MessageSquareText as IconComponent,
  llm: Sparkles as IconComponent,
  condition: Brain as IconComponent,
  http: Plug as IconComponent,
  output: FileOutput as IconComponent
};

