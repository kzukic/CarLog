import { Request, Response } from "express";
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const { DB_HOST, DB_USER, DB_PASS, DB_DATABASE } = process.env;

if (!DB_HOST || !DB_USER || !DB_PASS || !DB_DATABASE) {
  throw new Error('Missing required database environment variables');
}

const pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    database: DB_DATABASE
});

export const createService = async (req: Request, res: Response) => {
    try {
        const { vehicleId, mechanicId, serviceType, date, mileage, notes, cost, laborCost, partsUsed } = req.body;

        if (!vehicleId || !serviceType || !date || !mileage) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        await pool.query(`INSERT INTO services 
            (vehicle_id, mechanic_id, service_type, date, mileage, notes, cost, labor_cost, parts_used) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [vehicleId, mechanicId, serviceType, date, mileage, notes, cost, laborCost, partsUsed]);

        res.status(201).json({ message: 'Service added successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getServicesByVehicleId = async (req: Request, res: Response) => {
    try {
        const vehicleId = req.params.vehicleId;

        const [rows] = await pool.query(`
            SELECT * FROM services 
            WHERE vehicle_id = ? 
            ORDER BY date DESC
        `, [vehicleId]);

        return res.json(rows);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export async function deleteService(req: Request, res: Response) {
    try {
        const { id } = req.params;

        const [service] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);
        if (!Array.isArray(service) || service.length === 0) {
            return res.status(404).json({ message: "Service not found" });
        }

        await pool.query("DELETE FROM services WHERE id = ?", [id]);

        return res.status(200).json({ message: "Service deleted successfully" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}
