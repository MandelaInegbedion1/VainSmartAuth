import { useState, useEffect } from "react";
import { MapPin, ChevronDown } from "lucide-react";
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

export default function LocationSelector() {
  const { continent, region, country, city, setLocation } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedContinent, setSelectedContinent] = useState(continent);
  const [selectedRegion, setSelectedRegion] = useState(region);
  const [selectedCountry, setSelectedCountry] = useState(country);
  const [selectedCity, setSelectedCity] = useState(city);

  useEffect(() => {
    setSelectedContinent(continent);
    setSelectedRegion(region);
    setSelectedCountry(country);
    setSelectedCity(city);
  }, [continent, region, country, city]);

  const handleApply = () => {
    setLocation({
      continent: selectedContinent,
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="flex items-center gap-2"
          data-testid="button-location-selector"
        >
          <MapPin className="w-4 h-4" />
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
            <Label htmlFor="continent">Continent</Label>
            <Select
              value={selectedContinent}
              onValueChange={(value) => {
                setSelectedContinent(value);
                setSelectedRegion("");
                setSelectedCountry("");
                setSelectedCity("");
              }}
            >
              <SelectTrigger id="continent" data-testid="select-location-continent">
                <SelectValue placeholder="Select continent" />
              </SelectTrigger>
              <SelectContent>
                {getContinents().map((cont) => (
                  <SelectItem key={cont.value} value={cont.value}>
                    {cont.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="region">Region</Label>
            <Select
              value={selectedRegion}
              onValueChange={(value) => {
                setSelectedRegion(value);
                setSelectedCountry("");
                setSelectedCity("");
              }}
              disabled={!selectedContinent}
            >
              <SelectTrigger id="region" data-testid="select-location-region">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {getRegions(selectedContinent).map((reg) => (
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
                {getCountries(selectedContinent, selectedRegion).map((ctry) => (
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
                {getCities(selectedContinent, selectedRegion, selectedCountry).map((cty) => (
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
