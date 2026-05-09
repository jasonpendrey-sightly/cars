import { Search, GitCompareArrows, DollarSign, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IProps {
  onSelect: (query: string) => void;
}

const SUGGESTIONS = [
  {
    icon: Search,
    label: "Review a car",
    query: "Give me a detailed review of the 2025 Toyota Camry",
  },
  {
    icon: GitCompareArrows,
    label: "Compare two cars",
    query: "Compare the 2025 Honda CR-V vs 2025 Toyota RAV4",
  },
  {
    icon: DollarSign,
    label: "Check pricing",
    query: "What are the prices and trim levels for the 2025 Mazda CX-5?",
  },
  {
    icon: ShieldCheck,
    label: "Reliability check",
    query: "How reliable is the 2025 Hyundai Tucson? Any common issues?",
  },
];

const SuggestedQueries = ({ onSelect }: IProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
      {SUGGESTIONS.map((suggestion) => (
        <Button
          key={suggestion.label}
          variant="outline"
          className="h-auto flex-col items-start gap-1.5 p-4 text-left whitespace-normal"
          onClick={() => onSelect(suggestion.query)}
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            <suggestion.icon className="h-4 w-4 text-muted-foreground" />
            {suggestion.label}
          </div>
          <span className="text-xs text-muted-foreground leading-snug">
            {suggestion.query}
          </span>
        </Button>
      ))}
    </div>
  );
};

export { SuggestedQueries };
