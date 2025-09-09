// Address data for multi-step dropdown selection

export interface AddressOption {
  value: string;
  label: string;
}

export interface RegionData {
  [continent: string]: {
    [region: string]: {
      [country: string]: string[];
    };
  };
}

export const addressData: RegionData = {
  "Africa": {
    "North Africa": {
      "Egypt": ["Cairo", "Alexandria", "Giza", "Luxor"],
      "Libya": ["Tripoli", "Benghazi", "Misrata"],
      "Tunisia": ["Tunis", "Sfax", "Sousse"],
      "Algeria": ["Algiers", "Oran", "Constantine"],
      "Morocco": ["Casablanca", "Rabat", "Marrakech", "Fez"]
    },
    "West Africa": {
      "Nigeria": ["Lagos", "Abuja", "Kano", "Ibadan", "Port Harcourt"],
      "Ghana": ["Accra", "Kumasi", "Tamale", "Cape Coast"],
      "Senegal": ["Dakar", "Touba", "Thiès", "Kaolack"],
      "Mali": ["Bamako", "Sikasso", "Mopti", "Koutiala"],
      "Burkina Faso": ["Ouagadougou", "Bobo-Dioulasso", "Koudougou"]
    },
    "East Africa": {
      "Kenya": ["Nairobi", "Mombasa", "Kisumu", "Nakuru"],
      "Tanzania": ["Dar es Salaam", "Dodoma", "Mwanza", "Arusha"],
      "Ethiopia": ["Addis Ababa", "Dire Dawa", "Mekelle", "Gondar"],
      "Uganda": ["Kampala", "Gulu", "Lira", "Mbarara"]
    },
    "South Africa": {
      "South Africa": ["Cape Town", "Johannesburg", "Durban", "Pretoria"],
      "Zimbabwe": ["Harare", "Bulawayo", "Chitungwiza", "Mutare"],
      "Botswana": ["Gaborone", "Francistown", "Molepolole"]
    }
  },
  "Asia": {
    "Southeast Asia": {
      "Indonesia": ["Jakarta", "Surabaya", "Bandung", "Medan"],
      "Philippines": ["Manila", "Quezon City", "Davao", "Cebu"],
      "Thailand": ["Bangkok", "Chiang Mai", "Phuket", "Pattaya"],
      "Malaysia": ["Kuala Lumpur", "George Town", "Ipoh", "Shah Alam"],
      "Singapore": ["Singapore"]
    },
    "South Asia": {
      "India": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"],
      "Pakistan": ["Karachi", "Lahore", "Faisalabad", "Rawalpindi"],
      "Bangladesh": ["Dhaka", "Chittagong", "Sylhet", "Rajshahi"],
      "Sri Lanka": ["Colombo", "Kandy", "Galle", "Jaffna"]
    },
    "East Asia": {
      "China": ["Beijing", "Shanghai", "Guangzhou", "Shenzhen"],
      "Japan": ["Tokyo", "Osaka", "Kyoto", "Yokohama"],
      "South Korea": ["Seoul", "Busan", "Incheon", "Daegu"]
    }
  },
  "Europe": {
    "Western Europe": {
      "United Kingdom": ["London", "Manchester", "Birmingham", "Liverpool"],
      "France": ["Paris", "Lyon", "Marseille", "Toulouse"],
      "Germany": ["Berlin", "Munich", "Hamburg", "Cologne"],
      "Spain": ["Madrid", "Barcelona", "Valencia", "Seville"],
      "Italy": ["Rome", "Milan", "Naples", "Turin"]
    },
    "Northern Europe": {
      "Sweden": ["Stockholm", "Gothenburg", "Malmö", "Uppsala"],
      "Norway": ["Oslo", "Bergen", "Trondheim", "Stavanger"],
      "Finland": ["Helsinki", "Espoo", "Tampere", "Vantaa"],
      "Denmark": ["Copenhagen", "Aarhus", "Odense", "Aalborg"]
    },
    "Eastern Europe": {
      "Russia": ["Moscow", "Saint Petersburg", "Novosibirsk", "Yekaterinburg"],
      "Poland": ["Warsaw", "Krakow", "Łódź", "Wrocław"],
      "Ukraine": ["Kyiv", "Kharkiv", "Odesa", "Dnipro"]
    }
  },
  "North America": {
    "United States": {
      "United States": ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia"]
    },
    "Canada": {
      "Canada": ["Toronto", "Montreal", "Vancouver", "Calgary", "Ottawa", "Edmonton"]
    },
    "Mexico": {
      "Mexico": ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Tijuana"]
    }
  },
  "South America": {
    "Brazil": {
      "Brazil": ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza"]
    },
    "Argentina": {
      "Argentina": ["Buenos Aires", "Córdoba", "Rosario", "Mendoza", "La Plata"]
    },
    "Colombia": {
      "Colombia": ["Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena"]
    }
  },
  "Oceania": {
    "Australia and New Zealand": {
      "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
      "New Zealand": ["Auckland", "Wellington", "Christchurch", "Hamilton"]
    }
  }
};

// Helper functions to get dropdown options
export const getContinents = (): AddressOption[] => {
  return Object.keys(addressData).map(continent => ({
    value: continent,
    label: continent
  }));
};

export const getRegions = (continent: string): AddressOption[] => {
  if (!continent || !addressData[continent]) return [];
  return Object.keys(addressData[continent]).map(region => ({
    value: region,
    label: region
  }));
};

export const getCountries = (continent: string, region: string): AddressOption[] => {
  if (!continent || !region || !addressData[continent]?.[region]) return [];
  return Object.keys(addressData[continent][region]).map(country => ({
    value: country,
    label: country
  }));
};

export const getCities = (continent: string, region: string, country: string): AddressOption[] => {
  if (!continent || !region || !country || !addressData[continent]?.[region]?.[country]) return [];
  return addressData[continent][region][country].map(city => ({
    value: city,
    label: city
  }));
};