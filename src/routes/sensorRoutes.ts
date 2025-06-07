import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { getAllSensors, getSensor, createSensor, updateSensor, deleteSensor } from "@controllers/sensorController";
import { Sensor } from "@dto/Sensor";
import {validateRequest} from "@middlewares/validationMiddleware";
import { registerRoute } from "@utils";

const router = Router({ mergeParams: true });



registerRoute(router, "/", {
  // Get all sensors of a gateway (Any authenticated user)
  get: [
    authenticateUser(),
    async (req, res, next) => {
      try {
        const sensors = await getAllSensors(req.params.networkCode, req.params.gatewayMac)
        res.status(200).json(sensors);
      } catch (error) {
        next(error);
      }
    }
  ],
  // Create a new sensor (Admin & Operator)
  post: [
    authenticateUser([UserType.Admin, UserType.Operator]),
    validateRequest(Sensor), 
    async (req, res, next) => {
      try {
        await createSensor(req.params.networkCode, req.params.gatewayMac, req.body);
        res.status(201).send();
      } catch (error) {
        next(error);
      }
    }
  ]
});
  
registerRoute(router, "/", {
  get: [
    // Get a specific sensor (Any authenticated user)
    router.get("/:sensorMac", authenticateUser(), async (req, res, next) => {
      try {
        const sensor = await getSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac)
        res.status(200).json(sensor);
      } catch (error) {
        next(error);
      }
    })
  ],
  patch: [
    // Update a sensor (Admin & Operator)
    router.patch("/:sensorMac", 
      authenticateUser([UserType.Admin, UserType.Operator]),
      validateRequest(Sensor), 
      async (req, res, next) => {
      try {
        await updateSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac, req.body)
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    }),
  ],
  delete: [
  // Delete a sensor (Admin & Operator)
  router.delete("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
    try {
      await deleteSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  })]
});

export default router;
