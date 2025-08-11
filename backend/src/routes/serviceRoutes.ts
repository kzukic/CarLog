import express from "express";
import { createService, getServicesByVehicleId, deleteService } from "../controllers/serviceController";
import { authorizeRoles } from '../middleware/authMiddleware';
import { authenticateJWT } from '../middleware/authenticateJwt';

const router = express.Router();

router.post("/", authenticateJWT, authorizeRoles("Admin", "Mechanic", "Driver"), createService);
router.get("/:vehicleId", authenticateJWT, authorizeRoles("Admin", "Mechanic", "Driver"), getServicesByVehicleId);
router.delete("/:id", deleteService);

export default router;