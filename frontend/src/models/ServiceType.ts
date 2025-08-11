export interface ServiceType {
    displayName: string;
    monthsInterval: number;
    milesInterval: number;
    guideline: string;
  }
  
  export const SERVICE_TYPES: ServiceType[] = [
    {
      displayName: "Small Service",
      monthsInterval: 6,
      milesInterval: 5000,
      guideline: "Every 6 months or 5,000 miles:\n- Oil change\n- Oil filter replacement\n- Basic inspection"
    },
    {
      displayName: "Full Service",
      monthsInterval: 12,
      milesInterval: 10000,
      guideline: "Every 12 months or 10,000 miles:\n- Full oil service\n- Air filter replacement\n- Fluid checks\n- Brake inspection"
    },
    {
      displayName: "Tire Rotation",
      monthsInterval: 6,
      milesInterval: 6000,
      guideline: "Every 6 months or 6,000 miles:\n- Rotate tires\n- Check tire pressure\n- Wheel balancing"
    },
    {
      displayName: "Brake Service",
      monthsInterval: 12,
      milesInterval: 15000,
      guideline: "Every 12 months or 15,000 miles:\n- Brake pad inspection\n- Rotor check\n- Brake fluid change"
    },
    {
      displayName: "Timing Belt Replacement",
      monthsInterval: 60,
      milesInterval: 60000,
      guideline: "Every 5 years or 60,000 miles:\n- Replace timing belt\n- Inspect water pump"
    },
    {
      displayName: "Battery Check",
      monthsInterval: 12,
      milesInterval: 0,
      guideline: "Every 12 months:\n- Battery voltage test\n- Terminal cleaning\n- Charging system check"
    }
  ];
