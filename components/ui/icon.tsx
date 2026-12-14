import { icons, HelpCircle } from "lucide-react";

export const Icon = ({
  name,
  color,
  size,
  className,
}: {
  name: keyof typeof icons;
  color?: string;
  size?: number;
  className?: string;
}) => {
  const LucideIcon = icons[name] ?? HelpCircle;
  return <LucideIcon color={color} size={size} className={className} />;
};