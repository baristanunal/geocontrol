import { CONFIG } from "@config";
import AppError from "@models/errors/AppError";
import { Router } from "express";
import * as measurementController from "@controllers/measurementController";
import {
  validateGetMeasurementByNetworkRequest,
  validateMeasurementRequest,
} from "@middlewares/validationMiddleware";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { registerRoute } from "@utils";

const router = Router();

registerRoute(
  router,
  "/api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements",
  {
    get: [
      // Retrieve measurements for a specific sensor
      authenticateUser(),
      async (req, res, next) => {
        try {
          const { networkCode, gatewayMac, sensorMac } = req.params;
          const startDate = req.query.startDate as string | undefined;
          const endDate = req.query.endDate as string | undefined;
          res.json(
            await measurementController.getMeasurementsForSensor(
              networkCode,
              gatewayMac,
              sensorMac,
              startDate,
              endDate
            )
          );
        } catch (error) {
          next(error);
        }
      },
    ],
    // Store a measurement for a sensor (Admin & Operator)
    post: [
      authenticateUser([UserType.Admin, UserType.Operator]),
      // validateRequest(Measurement),
      validateMeasurementRequest,
      async (req, res, next) => {
        try {
          const { networkCode, gatewayMac, sensorMac } = req.params;
          const measurements = req.body;
          if (!Array.isArray(measurements)) {
            res
              .status(400)
              .json({
                message: "Request body must be an array of measurements",
              });
            return;
          }
          // Use atomic controller function
          const results = await measurementController.storeMeasurements(
            networkCode,
            gatewayMac,
            sensorMac,
            measurements
          );
          res.status(201).json(results);
        } catch (error) {
          next(error);
        }
      },
    ],
  }
);

registerRoute(router, CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats", {
  // Retrieve statistics for a specific sensor
  get: [
    authenticateUser(),
    async (req, res, next) => {
      try {
        const { networkCode, gatewayMac, sensorMac } = req.params;
        const startDate =
          typeof req.query.startDate === "string"
            ? req.query.startDate
            : undefined;
        const endDate =
          typeof req.query.endDate === "string" ? req.query.endDate : undefined;
        res.json(
          await measurementController.getStatsForSensor(
            networkCode,
            gatewayMac,
            sensorMac,
            startDate,
            endDate
          )
        );
      } catch (error) {
        next(error);
      }
    },
  ],
});

registerRoute(router, CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers", {
  get: [
    // Retrieve only outliers for a specific sensor
    authenticateUser(),
    async (req, res, next) => {
      try {
        const { networkCode, gatewayMac, sensorMac } = req.params;
        const startDate =
          typeof req.query.startDate === "string"
            ? req.query.startDate
            : undefined;
        const endDate =
          typeof req.query.endDate === "string" ? req.query.endDate : undefined;
        res.json(
          await measurementController.getOutliersForSensor(
            networkCode,
            gatewayMac,
            sensorMac,
            startDate,
            endDate
          )
        );
      } catch (error) {
        next(error);
      }
    },
  ],
});

registerRoute(
  router,
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  {
    // Retrieve measurements for a set of sensors of a specific network
    get: [
      authenticateUser(),
      validateGetMeasurementByNetworkRequest,
      async (req, res, next) => {
        try {
          const { networkCode } = req.params;
          const startDate = req.query.startDate as string | undefined;
          const endDate = req.query.endDate as string | undefined;
          res.json(
            await measurementController.getMeasurementsForNetwork(
              networkCode,
              startDate,
              endDate
            )
          );
        } catch (error) {
          next(error);
        }
      },
    ],
  }
);

registerRoute(router, CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats", {
  get: [
    // Retrieve statistics for a set of sensors of a specific network
    authenticateUser(),
    async (req, res, next) => {
      try {
        const { networkCode } = req.params;
        const startDate = req.query.startDate as string | undefined;
        const endDate = req.query.endDate as string | undefined;
        res.json(
          await measurementController.getStatsForNetwork(
            networkCode,
            startDate,
            endDate
          )
        );
      } catch (error) {
        next(error);
      }
    },
  ],
});

registerRoute(router, CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers", {
  get: [
    // Retrieve only outliers for a set of sensors of a specific network
    authenticateUser(),
    async (req, res, next) => {
      try {
        const { networkCode } = req.params;
        const startDate =
          typeof req.query.startDate === "string"
            ? req.query.startDate
            : undefined;
        const endDate =
          typeof req.query.endDate === "string" ? req.query.endDate : undefined;
        res.json(
          await measurementController.getOutliersForNetwork(
            networkCode,
            startDate,
            endDate
          )
        );
      } catch (error) {
        next(error);
      }
    },
  ],
});

export default router;
