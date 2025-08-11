export interface Service {
    id?: number;
    vehicle_id: number;
    mechanic_id?: number | null;
    service_type: string;
    date: string;
    mileage: number;
    notes?: string;
    cost?: number;
    labor_cost?: number;
    parts_used?: string;
}