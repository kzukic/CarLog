import { ServiceType } from "./ServiceType";

export class ServiceEntry {
  id?: string;
  
  constructor(
    public serviceType: ServiceType,
    public date: string,
    public mileage: number,
    public notes: string,
    public cost: number,
    public laborCost: number,
    public partsUsed: string,
    id?: string
  ) {
    this.id = id || Math.random().toString(36).substring(2, 9);
  }

  isOverdue(currentMileage: number) {
    const dueDate = new Date(this.date)
    dueDate.setMonth(dueDate.getMonth() + this.serviceType.monthsInterval)
    return new Date() > dueDate || 
      (this.serviceType.milesInterval > 0 && 
       currentMileage - this.mileage >= this.serviceType.milesInterval)
  }

  isNearlyDue(currentMileage: number) {
    return !this.isOverdue(currentMileage) && 
      this.serviceType.milesInterval - (currentMileage - this.mileage) <= 500
  }

  getDueStatus(currentMileage: number) {
    return this.isOverdue(currentMileage) ? "OVERDUE" :
           this.isNearlyDue(currentMileage) ? "DUE SOON" : "OK"
  }
}