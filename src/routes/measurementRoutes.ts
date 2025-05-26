import { CONFIG } from "@config";
import AppError from "@models/errors/AppError";
import { Router } from "express";
import * as measurementController from "@controllers/measurementController";
import { validateGetMeasurementByNetworkRequest, validateMeasurementRequest } from "@middlewares/validationMiddleware";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  validateMeasurementRequest,
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const measurements = req.body;
      if (!Array.isArray(measurements)) {
        res.status(400).json({ message: "Request body must be an array of measurements" });
        return;
      }
      // Use atomic controller function
      const results = await measurementController.storeMeasurements(networkCode, gatewayMac, sensorMac, measurements);
      res.status(201).json(results);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser(),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      res.json(await measurementController.getMeasurementsForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
  authenticateUser(),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
      const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
      res.json(await measurementController.getStatsForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
  authenticateUser(),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
      const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
      res.json(await measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  authenticateUser(),
  validateGetMeasurementByNetworkRequest,
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      res.json(await measurementController.getMeasurementsForNetwork(networkCode, startDate, endDate));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  authenticateUser(),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      res.json(await measurementController.getStatsForNetwork(networkCode, startDate, endDate));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  authenticateUser(),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
      const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
      res.json(await measurementController.getOutliersForNetwork(networkCode, startDate, endDate));
    } catch (error) {
      next(error);
    }
  }
);

export default router;
