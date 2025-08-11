export interface Service {
    id: number;
    vehicleId: number;
    mechanicId: number | null;
    serviceType: string;
    date: string;
    mileage: number;
    notes: string;
    cost: number;
    laborCost: number;
    partsUsed: string;
}