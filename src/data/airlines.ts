export interface AirlineInfo {
  name: string;
  logo: string;
}

export const AIRLINES: Record<string, AirlineInfo> = {
  AI: { name: 'Air India', logo: 'https://www.gstatic.com/flights/airline_logos/70px/AI.png' },
  H1: { name: 'Air India', logo: 'https://www.gstatic.com/flights/airline_logos/70px/AI.png' },
  IX: { name: 'Air India Express', logo: 'https://www.gstatic.com/flights/airline_logos/70px/IX.png' },
  "6E": {
    name: "IndiGo",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/6E.png",
  },
  SG: {
    name: "SpiceJet",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/SG.png",
  },
  UK: {
    name: "Vistara",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/UK.png",
  },
  G8: {
    name: "Go First",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/G8.png",
  },
  QP: {
    name: "Akasa Air",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/QP.png",
  },
  I5: {
    name: "Air Asia India",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/I5.png",
  },
  "2T": {
    name: "TruJet",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/2T.png",
  },
  S5: {
    name: "Star Air",
    logo: "https://www.gstatic.com/flights/airline_logos/70px/S5.png",
  },
};
