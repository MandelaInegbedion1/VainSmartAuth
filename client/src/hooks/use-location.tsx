import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface LocationContextType {
  continent: string;
  region: string;
  country: string;
  city: string;
  setLocation: (location: { continent: string; region: string; country: string; city: string }) => void;
  resetLocation: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

const LOCATION_STORAGE_KEY = "vainsmart_user_location";

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocationState] = useState({
    continent: "",
    region: "",
    country: "",
    city: "",
  });

  useEffect(() => {
    const savedLocation = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        setLocationState(parsed);
      } catch (error) {
        console.error("Error parsing saved location:", error);
      }
    }
  }, []);

  const setLocation = (newLocation: { continent: string; region: string; country: string; city: string }) => {
    setLocationState(newLocation);
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(newLocation));
  };

  const resetLocation = () => {
    const emptyLocation = { continent: "", region: "", country: "", city: "" };
    setLocationState(emptyLocation);
    localStorage.removeItem(LOCATION_STORAGE_KEY);
  };

  return (
    <LocationContext.Provider
      value={{
        ...location,
        setLocation,
        resetLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
}
