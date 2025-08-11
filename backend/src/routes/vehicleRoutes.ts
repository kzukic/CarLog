import { Router } from 'express';
import { addVehicle, updateVehicle, getMyVehicles, getAllVehicles, getSingleVehicle, deleteVehicle } from '../controllers/vehicleController';
import { authorizeRoles } from '../middleware/authMiddleware';
import { authenticateJWT } from '../middleware/authenticateJwt';

const router = Router();

router.post('/', authenticateJWT, authorizeRoles("Admin", "Mechanic", "Driver"), addVehicle);
router.put('/:id', authenticateJWT, authorizeRoles("Admin", "Mechanic", "Driver"), updateVehicle);
router.get("/my", authenticateJWT, authorizeRoles("Driver"),  getMyVehicles);
router.get("/", authenticateJWT, authorizeRoles("Admin", "Mechanic"), getAllVehicles);
router.get("/single/:id", authenticateJWT, authorizeRoles("Admin", "Mechanic", "Driver"), getSingleVehicle);
router.delete("/:id", authenticateJWT, authorizeRoles("Admin", "Mechanic", "Driver"), deleteVehicle);

export default router;