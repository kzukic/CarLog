import type { Request, Response } from 'express';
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

export async function addVehicle(req: Request, res: Response) {
    try {
        const { brand, model, productionYear, licensePlate, mileage, lastServiceDate } = req.body;
        const ownerId = (req as any).user.id;

        if (!brand || !model || !productionYear || !licensePlate || mileage == null) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        await pool.query(
            `INSERT INTO vehicles (brand, model, production_year, license_plate, mileage, last_service_date, owner_id)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [brand, model, productionYear, licensePlate, mileage, lastServiceDate || null, ownerId]
        );

        res.status(201).json({ message: 'Vehicle added successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
}

export async function updateVehicle(req: Request, res: Response) {
    try {
        const { brand, model, productionYear, licensePlate, mileage, lastServiceDate } = req.body;
        const { id } = req.params;

        const [result] = await pool.query(
            `UPDATE vehicles
             SET brand = ?, model = ?, production_year = ?, license_plate = ?, mileage = ?, last_service_date = ?
             WHERE id = ?`,
            [brand, model, productionYear, licensePlate, mileage, lastServiceDate || null, id]
        );

        if ((result as any).affectedRows === 0) {
            return res.status(404).json({ message: 'Vehicle not found or not authorized' });
        }

        res.json({ message: 'Vehicle updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
}

export async function getMyVehicles(req: Request, res: Response) {
  try {
    const userId = (req as any).user.id;

    const [rows] = await pool.query(
      "SELECT * FROM vehicles WHERE owner_id = ?",
      [userId]
    );

    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

export async function getAllVehicles(req: Request, res: Response) {
  try {
    const [rows] = await pool.query("SELECT * FROM vehicles");

    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

export async function getSingleVehicle(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const row = await pool.query("SELECT * FROM vehicles WHERE id = ?", [id]);

    return res.json(row);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

export async function deleteVehicle(req: Request, res: Response) {
    try {
        const { id } = req.params;

        await pool.query("DELETE FROM services WHERE vehicle_id = ?", [id]);

        await pool.query("DELETE FROM vehicles WHERE id = ?", [id]);

        return res.json({ message: "Vehicle and related services deleted successfully" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}
