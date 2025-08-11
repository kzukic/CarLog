import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Vehicle } from '@/models/Vehicle';
import AddService from './AddService';
import ServiceGuidelines from './ServiceGuidelines';
import { ServiceEntry } from '@/models/ServiceEntry';
import { SERVICE_TYPES } from '@/models/ServiceType';
import { Service } from '@/models/Service';
import { formatDate } from '../utils/DateFormatter';
import ConfirmModal from './ConfirmModal';

const ServiceHistory: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [showAddService, setShowAddService] = useState(false);
    const [showGuidelines, setShowGuidelines] = useState(false);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [vehicleLoading, setVehicleLoading] = useState(true);

    const [services, setServices] = useState<Service[]>([]);
    const [servicesLoading, setServicesLoading] = useState(true);

    const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
    const [isDeleteServiceModalOpen, setIsDeleteServiceModalOpen] = useState(false);

    const openDeleteServiceModal = (service: Service) => {
        setServiceToDelete(service);
        setIsDeleteServiceModalOpen(true);
    };

    const closeDeleteServiceModal = () => {
        setIsDeleteServiceModalOpen(false);
        setServiceToDelete(null);
    };

    const handleDeleteService = async () => {
        if (!serviceToDelete) return;

        const storedToken = localStorage.getItem("token");

        try {
            await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/services/${serviceToDelete.id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${storedToken}`
                }
            });

            setServices((prev) =>
                prev.filter((s) => s.id !== serviceToDelete.id)
            );

            closeDeleteServiceModal();
            alert("Service deleted successfully");
        } catch (err) {
            console.error(err);
            alert("Failed to delete service");
        }
    };

    useEffect(() => {
        let ignore = false;

        const storedUserStr = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (!storedUserStr || !storedToken) {
            navigate('/');
            return;
        }
        async function fetchData() {
            try {
                setVehicleLoading(true);
                const vehicleRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/vehicles/single/${id}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${storedToken}`
                    }
                });
                if (!vehicleRes.ok) throw new Error("Failed to fetch vehicle");
                const vehicleDataRes = await vehicleRes.json();
                if (!ignore) {
                    const vehicleData = vehicleDataRes[0][0];
                    const mappedVehicle: Vehicle = {
                        id: vehicleData.id,
                        brand: vehicleData.brand,
                        model: vehicleData.model,
                        year: vehicleData.production_year,
                        licensePlate: vehicleData.license_plate,
                        mileage: vehicleData.mileage,
                        lastServiceDate: vehicleData.last_service_date,
                        ownerId: vehicleData.owner_id,
                    };
                    setVehicle(mappedVehicle || null);
                    setVehicleLoading(false);
                }

                setServicesLoading(true);
                const servicesRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/services/${id}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${storedToken}`
                    }
                });
                if (!servicesRes.ok) throw new Error("Failed to fetch services");
                const servicesData = await servicesRes.json();
                if (!ignore) {
                    const mappedServices: Service[] = servicesData.map((s: any) => ({
                        id: s.id,
                        vehicleId: s.vehicle_id,
                        mechanicId: s.mechanic_id || null,
                        serviceType: s.service_type,
                        date: s.date,
                        mileage: s.mileage,
                        notes: s.notes,
                        cost: s.cost,
                        laborCost: s.labor_cost,
                        partsUsed: s.parts_used
                    }))
                    setServices(mappedServices || []);
                    setServicesLoading(false);
                }
            } catch (err: any) {
                if (!ignore) {
                    setVehicleLoading(false);
                    setServicesLoading(false);
                }
            }
        }

        fetchData();

        return () => {
            ignore = true;
        };
    }, [id]);

    return (
        <div className="service-history-container">
            {vehicleLoading ? (
                <h2>Loading vehicle data...</h2>
            ) : vehicle && (
                <div className="vehicle-header">
                    <h2>{vehicle.brand} {vehicle.model} ({vehicle.year})</h2>
                    <p>Current Mileage: {vehicle.mileage} km</p>
                    <p>Last Service: {formatDate(vehicle.lastServiceDate) || 'Never'}</p>
                </div>
            )}
            
            <div className="controls">
                <button onClick={() => setShowAddService(true)}>Add Service</button>
                <button onClick={() => setShowGuidelines(true)}>Service Guidelines</button>
                <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            </div>

            <div className="service-table">
                {servicesLoading ? (
                   <p>Loading service history...</p>
                ) : services.length > 0 ? (
                    <table>
                        <thead>
                            <tr>
                                <th>Service Type</th>
                                <th>Date</th>
                                <th>Mileage</th>
                                <th>Cost</th>
                                <th>Parts Used</th>
                                <th>Notes</th>
                                <th>Control</th>
                            </tr>
                        </thead>
                        <tbody>
                            {services.map((service) => (
                                <tr key={service.id}>
                                    <td>{service.serviceType}</td>
                                    <td>{new Date(service.date).toLocaleDateString()}</td>
                                    <td>{service.mileage}</td>
                                    <td>${(Number(service.cost) + Number(service.laborCost))}</td>
                                    <td>{service.partsUsed || '-'}</td>
                                    <td>{service.notes || '-'}</td>
                                    <td>
                                        <button
                                            className="delete-button"
                                            onClick={() => openDeleteServiceModal(service)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="no-services">No service history recorded yet.</div>
                )}
            </div>

            {showAddService && (
                <AddService 
                    vehicle={vehicle!}
                    onCancel={() => setShowAddService(false)}
                />
            )}

            {showGuidelines && (
                <ServiceGuidelines onClose={() => setShowGuidelines(false)} />
            )}

            <ConfirmModal
                isOpen={isDeleteServiceModalOpen}
                title="Delete Service"
                message={`Are you sure you want to delete service. This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={() => {
                    handleDeleteService();
                    setIsDeleteServiceModalOpen(false);
                }}
                onCancel={() => setIsDeleteServiceModalOpen(false)}
            />
        </div>
    );
};

export default ServiceHistory;
