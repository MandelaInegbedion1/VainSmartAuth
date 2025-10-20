import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useLocation } from "@/hooks/use-location";
import { getContinents, getRegions, getCountries, getCities } from "@/data/address-data";

// Country to flag emoji mapping
const COUNTRY_FLAGS: Record<string, string> = {
  // Africa
  "Nigeria": "🇳🇬",
  "Ghana": "🇬🇭",
  "Kenya": "🇰🇪",
  "South Africa": "🇿🇦",
  "Egypt": "🇪🇬",
  "Tanzania": "🇹🇿",
  "Uganda": "🇺🇬",
  "Ethiopia": "🇪🇹",
  "Morocco": "🇲🇦",
  "Algeria": "🇩🇿",
  "Tunisia": "🇹🇳",
  "Libya": "🇱🇾",
  "Sudan": "🇸🇩",
  "Senegal": "🇸🇳",
  "Mali": "🇲🇱",
  "Burkina Faso": "🇧🇫",
  "Ivory Coast": "🇨🇮",
  "Guinea": "🇬🇳",
  "Benin": "🇧🇯",
  "Togo": "🇹🇬",
  "Sierra Leone": "🇸🇱",
  "Liberia": "🇱🇷",
  "Niger": "🇳🇪",
  "Mauritania": "🇲🇷",
  "Gambia": "🇬🇲",
  "Rwanda": "🇷🇼",
  "Burundi": "🇧🇮",
  "Somalia": "🇸🇴",
  "Cameroon": "🇨🇲",
  "Zimbabwe": "🇿🇼",
  "Zambia": "🇿🇲",
  "Malawi": "🇲🇼",
  "Mozambique": "🇲🇿",
  "Angola": "🇦🇴",
  "Namibia": "🇳🇦",
  "Botswana": "🇧🇼",
  "Democratic Republic of Congo": "🇨🇩",
  "Republic of Congo": "🇨🇬",
  "Central African Republic": "🇨🇫",
  "Chad": "🇹🇩",
  "Gabon": "🇬🇦",
  "Equatorial Guinea": "🇬🇶",
  "Madagascar": "🇲🇬",
  "Mauritius": "🇲🇺",
  "Seychelles": "🇸🇨",
  "Comoros": "🇰🇲",
  "Cape Verde": "🇨🇻",
  "São Tomé and Príncipe": "🇸🇹",
  "Djibouti": "🇩🇯",
  "Eritrea": "🇪🇷",
  "South Sudan": "🇸🇸",
  "Guinea-Bissau": "🇬🇼",
  "Lesotho": "🇱🇸",
  "Eswatini": "🇸🇿",
};

export default function LocationSelector() {
  const { continent, region, country, city, setLocation } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(region);
  const [selectedCountry, setSelectedCountry] = useState(country);
  const [selectedCity, setSelectedCity] = useState(city);
  // Default to Africa continent
  const defaultContinent = continent || "Africa";

  useEffect(() => {
    setSelectedRegion(region);
    setSelectedCountry(country);
    setSelectedCity(city);
  }, [region, country, city]);

  const handleApply = () => {
    setLocation({
      continent: defaultContinent,
      region: selectedRegion,
      country: selectedCountry,
      city: selectedCity,
    });
    setIsOpen(false);
  };

  const getLocationLabel = () => {
    if (city) return city;
    if (country) return country;
    if (region) return region;
    if (continent) return continent;
    return "Select Location";
  };

  const getCountryFlag = () => {
    if (country && COUNTRY_FLAGS[country]) {
      return COUNTRY_FLAGS[country];
    }
    return "🌍"; // Default globe emoji when no country selected
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="flex items-center gap-2"
          data-testid="button-location-selector"
        >
          <span className="text-lg">{getCountryFlag()}</span>
          <span className="hidden md:inline">{getLocationLabel()}</span>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent data-testid="dialog-location-selector">
        <DialogHeader>
          <DialogTitle>Select Your Location</DialogTitle>
          <DialogDescription>
            Choose your location to see products available in your area
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="region">Region</Label>
            <Select
              value={selectedRegion}
              onValueChange={(value) => {
                setSelectedRegion(value);
                setSelectedCountry("");
                setSelectedCity("");
              }}
            >
              <SelectTrigger id="region" data-testid="select-location-region">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {getRegions(defaultContinent).map((reg) => (
                  <SelectItem key={reg.value} value={reg.value}>
                    {reg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Select
              value={selectedCountry}
              onValueChange={(value) => {
                setSelectedCountry(value);
                setSelectedCity("");
              }}
              disabled={!selectedRegion}
            >
              <SelectTrigger id="country" data-testid="select-location-country">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {getCountries(defaultContinent, selectedRegion).map((ctry) => (
                  <SelectItem key={ctry.value} value={ctry.value}>
                    {ctry.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Select
              value={selectedCity}
              onValueChange={setSelectedCity}
              disabled={!selectedCountry}
            >
              <SelectTrigger id="city" data-testid="select-location-city">
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent>
                {getCities(defaultContinent, selectedRegion, selectedCountry).map((cty) => (
                  <SelectItem key={cty.value} value={cty.value}>
                    {cty.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            onClick={() => setIsOpen(false)}
            className="bg-red-600 hover:bg-red-700 text-white"
            data-testid="button-cancel-location"
          >
            Cancel
          </Button>
          <Button
            onClick={handleApply}
            className="bg-blue-500 hover:bg-blue-600 text-white"
            data-testid="button-apply-location"
          >
            Apply
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
