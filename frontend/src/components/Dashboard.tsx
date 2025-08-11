import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle } from '../models/Vehicle';
import AddEditVehicle from './AddEditVehicle';
import { SERVICE_TYPES } from '../models/ServiceType';
import { ServiceEntry } from '../models/ServiceEntry';
import AddService from './AddService';
import { formatDate } from '../utils/DateFormatter';
import ConfirmModal from "../components/ConfirmModal";

const Dashboard: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [showAddVehicle, setShowAddVehicle] = useState(false);
    const [showAddService, setShowAddService] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
    const [loading, setLoading] = useState(false);
    const [totalVehicles, setTotalVehicles] = useState<number | 0>(0);
    const [isModalOpen, setModalOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUserStr = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (!storedUserStr || !storedToken) {
            navigate('/');
            return;
        }

        const storedUser = JSON.parse(storedUserStr);

        const endpoint = storedUser.role === 'Driver' ? `${import.meta.env.VITE_API_BASE_URL}/api/vehicles/my` : `${import.meta.env.VITE_API_BASE_URL}/api/vehicles`;

        setLoading(true);
        fetch(endpoint, {
            headers: {
            Authorization: `Bearer ${storedToken}`,
        },
        }).then((res) => {
            if (!res.ok) throw new Error('Failed to fetch vehicles');
            return res.json();
        }).then((data) => {
            const mappedVehicles: Vehicle[] = data.map((v: any) => ({
                id: v.id,
                brand: v.brand,
                model: v.model,
                year: v.production_year,
                licensePlate: v.license_plate,
                mileage: v.mileage,
                lastServiceDate: v.last_service_date, 
                ownerId: v.owner_id,
            }));
            setVehicles(mappedVehicles);
            setTotalVehicles(data.length);
        }).catch((err) => {
            console.error(err);
        }).finally(() => {
            setLoading(false);
        });
    }, []);

    const handleViewServiceHistory = () => {
        if (selectedVehicle) {
            navigate(`/service-history/${selectedVehicle.id}`);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleDeleteVehicle = async () => {
        if (!selectedVehicle) {
            return;
        }

        const storedToken = localStorage.getItem('token');

        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/vehicles/${selectedVehicle.id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${storedToken}`,
                },
            });

            if (!res.ok) throw new Error("Failed to delete vehicle");

            setVehicles(prev => prev.filter(v => v.id !== selectedVehicle.id));
            setTotalVehicles(totalVehicles - 1);

            setModalOpen(false);
            setSelectedVehicle(null);
            alert("Vehicle deleted successfully");
        } catch (err) {
            console.error(err);
            alert("Failed to delete vehicle");
        }
    };

    return (
        <div className="dashboard-container">
            <h1>Vehicle Dashboard</h1>
            
            <div className="controls">
                <button onClick={() => setShowAddVehicle(true)}>{selectedVehicle ? "Edit Vehicle" : "Add Vehicle"}</button>
                <button 
                    onClick={() => setShowAddService(true)} 
                    disabled={!selectedVehicle}
                >
                    Add Service
                </button>
                <button 
                    onClick={() => setModalOpen(true)} 
                    disabled={!selectedVehicle}
                    className="delete-button"
                >
                    Delete Vehicle
                </button>
                <button 
                    onClick={handleViewServiceHistory} 
                    disabled={!selectedVehicle}
                >
                    View Service History
                </button>
                <button 
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>

            <div className="stats">
                <span>Total Vehicles: <strong>{loading ? "Loading..." : totalVehicles}</strong></span>
                {/* <span>Overdue Services: <strong className="overdue-stat">{overdueServices}</strong></span> */}
            </div>

            {loading ? (
                <div className="loading">Loading vehicles...</div>
            ) : (
                <div className="vehicle-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Brand</th>
                                <th>Model</th>
                                <th>Year</th>
                                <th>Mileage &#40;km&#41;</th>
                                <th>Last Service</th>
                                <th>License Plate</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vehicles.map((vehicle, index) => {
                                const isSelected = vehicle === selectedVehicle;

                                let status = "Not Serviced Yet";
                                if (vehicle.lastServiceDate) {
                                    const lastService = new Date(vehicle.lastServiceDate);
                                    const now = new Date();
                                    const monthsSinceService =
                                        (now.getFullYear() - lastService.getFullYear()) * 12 +
                                        (now.getMonth() - lastService.getMonth());

                                    if (monthsSinceService > 12) {
                                        status = "Overdue";
                                    } else {
                                        status = "Up to Date";
                                    }
                                }
                                return (
                                <tr
                                    key={index}
                                    onClick={() => setSelectedVehicle(isSelected ? null : vehicle)}
                                    style={{
                                    backgroundColor: isSelected ? '#d0e7ff' : 'transparent',
                                    cursor: 'pointer',
                                    }}
                                >
                                    <td>{vehicle.brand}</td>
                                    <td>{vehicle.model}</td>
                                    <td>{vehicle.year}</td>
                                    <td>{vehicle.mileage}</td>
                                    <td>{vehicle.lastServiceDate ? formatDate(vehicle.lastServiceDate) : "Never"}</td>
                                    <td>{vehicle.licensePlate}</td>
                                    <td>{status}</td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {showAddVehicle && (
                <AddEditVehicle
                    onCancel={() => setShowAddVehicle(false)}
                    initialVehicle={selectedVehicle || undefined}
                />
            )}

            {showAddService && selectedVehicle && (
                <AddService 
                    vehicle={selectedVehicle}
                    onCancel={() => setShowAddService(false)}
                />
            )}

            <ConfirmModal
                isOpen={isModalOpen}
                title="Delete Vehicle"
                message="Are you sure you want to delete this vehicle and all its service history? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={() => {
                    handleDeleteVehicle();
                    setModalOpen(false);
                }}
                onCancel={() => setModalOpen(false)}
            />
        </div>
    );
};

export default Dashboard;
