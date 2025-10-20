// Import React hooks for state management
import { useState, useEffect } from "react";
// Import UI components from shadcn/ui library
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// Import icon for dropdown indicator
import { ChevronDown } from "lucide-react";

// Interface: Country data structure with flag emoji and domain extension
interface CountryOption {
  code: string; // Country code (e.g., "NG")
  name: string; // Full country name (e.g., "Nigeria")
  flag: string; // Unicode flag emoji (e.g., "🇳🇬")
  domain: string; // Domain extension (e.g., ".ng")
}

// Constant: List of supported countries with their flags and domain extensions
const COUNTRIES: CountryOption[] = [
  { code: "NG", name: "Nigeria", flag: "🇳🇬", domain: ".ng" },
  { code: "GH", name: "Ghana", flag: "🇬🇭", domain: ".gh" },
  { code: "KE", name: "Kenya", flag: "🇰🇪", domain: ".ke" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", domain: ".za" },
  { code: "EG", name: "Egypt", flag: "🇪🇬", domain: ".eg" },
  { code: "TZ", name: "Tanzania", flag: "🇹🇿", domain: ".tz" },
  { code: "UG", name: "Uganda", flag: "🇺🇬", domain: ".ug" },
  { code: "ET", name: "Ethiopia", flag: "🇪🇹", domain: ".et" },
  { code: "MA", name: "Morocco", flag: "🇲🇦", domain: ".ma" },
  { code: "CI", name: "Ivory Coast", flag: "🇨🇮", domain: ".ci" },
  { code: "SN", name: "Senegal", flag: "🇸🇳", domain: ".sn" },
  { code: "CM", name: "Cameroon", flag: "🇨🇲", domain: ".cm" },
  { code: "ZW", name: "Zimbabwe", flag: "🇿🇼", domain: ".zw" },
  { code: "RW", name: "Rwanda", flag: "🇷🇼", domain: ".rw" },
  { code: "BJ", name: "Benin", flag: "🇧🇯", domain: ".bj" },
  { code: "TG", name: "Togo", flag: "🇹🇬", domain: ".tg" },
];

// Component: Country selector with flag display and domain extension
export default function CountrySelector() {
  // State: Currently selected country (default to Nigeria)
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(COUNTRIES[0]);

  // useEffect Hook: Load saved country preference from localStorage on mount
  useEffect(() => {
    const savedCountryCode = localStorage.getItem("selectedCountry");
    if (savedCountryCode) {
      const country = COUNTRIES.find((c) => c.code === savedCountryCode);
      if (country) {
        setSelectedCountry(country);
      }
    }
  }, []);

  // Event Handler: Update selected country and save to localStorage
  const handleCountryChange = (countryCode: string) => {
    const country = COUNTRIES.find((c) => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      // Save selection to localStorage for persistence across sessions
      localStorage.setItem("selectedCountry", countryCode);
      // Optionally trigger a page reload to update product listings by country
      // window.location.reload();
    }
  };

  return (
    <div className="flex items-center gap-1" data-testid="country-selector">
      {/* Country Flag and Domain Extension Display */}
      <div className="flex items-center gap-1 text-sm font-medium text-gray-700">
        <span className="text-lg">{selectedCountry.flag}</span>
        <span className="hidden sm:inline">VainSmart{selectedCountry.domain}</span>
        <span className="sm:hidden">{selectedCountry.domain}</span>
      </div>

      {/* Country Dropdown Selector */}
      <Select value={selectedCountry.code} onValueChange={handleCountryChange}>
        <SelectTrigger 
          className="w-auto border-0 shadow-none focus:ring-0 p-0 h-auto gap-0"
          data-testid="select-country-trigger"
        >
          <ChevronDown className="h-4 w-4 text-gray-500" />
        </SelectTrigger>
        <SelectContent data-testid="select-country-content">
          {COUNTRIES.map((country) => (
            <SelectItem 
              key={country.code} 
              value={country.code}
              data-testid={`select-country-${country.code.toLowerCase()}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{country.flag}</span>
                <div className="flex flex-col">
                  <span className="font-medium">{country.name}</span>
                  <span className="text-xs text-gray-500">VainSmart{country.domain}</span>
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
