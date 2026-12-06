import {
  Minimize2,
  Maximize2,
  Crop,
  FileImage,
  Image as ImageIcon,
  RefreshCw,
  Sparkles,
  Code2,
  Eraser,
  Stamp,
  UserSquare2,
  Wand2,
  Wrench,
} from "lucide-react";

interface ToolIconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = "w-5 h-5" }: ToolIconProps) {
  switch (name) {
    case "Minimize2":
      return <Minimize2 className={className} />;
    case "Maximize2":
      return <Maximize2 className={className} />;
    case "Crop":
      return <Crop className={className} />;
    case "FileImage":
      return <FileImage className={className} />;
    case "Image":
      return <ImageIcon className={className} />;
    case "RefreshCw":
      return <RefreshCw className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Code2":
      return <Code2 className={className} />;
    case "Eraser":
      return <Eraser className={className} />;
    case "Stamp":
      return <Stamp className={className} />;
    case "UserSquare2":
      return <UserSquare2 className={className} />;
    case "Wand2":
      return <Wand2 className={className} />;
    default:
      return <Wrench className={className} />;
  }
}

