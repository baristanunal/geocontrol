import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { getAllSensors, getSensor, createSensor, updateSensor, deleteSensor } from "@controllers/sensorController";

const router = Router({ mergeParams: true });

// Get all sensors of a gateway (Any authenticated user)
router.get("/", authenticateUser(), async (req, res, next) => {
  try {
    const sensors = await getAllSensors(req.params.networkCode, req.params.gatewayMac)
    res.status(200).json(sensors);
  } catch (error) {
    next(error);
  }
});

// Create a new sensor (Admin & Operator)
router.post("/", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await createSensor(req.params.networkCode, req.params.gatewayMac, req.body);
    res.status(201).send();
  } catch (error) {
    next(error);
  }
});

// Get a specific sensor (Any authenticated user)
router.get("/:sensorMac", authenticateUser(), async (req, res, next) => {
  try {
    const sensor = await getSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac)
    res.status(200).json(sensor);
  } catch (error) {
    next(error);
  }
});

// Update a sensor (Admin & Operator)
router.patch("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await updateSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac, req.body)
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Delete a sensor (Admin & Operator)
router.delete("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await deleteSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
