import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { getAllGateways, getGateway, createGateway, updateGateway, deleteGateway } from "@controllers/gatewayController";
import { registerRoute } from "@utils";
import { Gateway } from "@dto/Gateway";
import { validateRequest } from "@middlewares/validationMiddleware";

const router = Router({ mergeParams: true });


registerRoute(router, "/", {
// Get all gateways of a network (Any authenticated user)
  get: [
    authenticateUser(),
    async (req, res, next) => {
      try {
        const gateways = await getAllGateways(req.params.networkCode);
        res.status(200).json(gateways);
      } catch (error) {
        next(error);
      }
    }
  ],
  // Create a new gateway (Admin & Operator)
  post: [
    authenticateUser([UserType.Admin, UserType.Operator]),
    validateRequest(Gateway),
    async (req, res, next) => {
      try {
        await createGateway(req.params.networkCode, req.body);
        res.status(201).send();
      } catch (error) {
        next(error);
      }
    }
  ]
});


registerRoute(router, "/:gatewayMac", {
  // Get a specific gateway (Any authenticated user)
    get: [
      authenticateUser(),
      async (req, res, next) => {
        try {
          const gateway = await getGateway(req.params.networkCode, req.params.gatewayMac)
          res.status(200).json(gateway);
        } catch (error) {
          next(error);
        }
      }
    ],
    // Update a gateway (Admin & Operator)
    patch: [
      authenticateUser([UserType.Admin, UserType.Operator]), 
      validateRequest(Gateway),
      async (req, res, next) => {
        try {
          await updateGateway(req.params.networkCode, req.params.gatewayMac, req.body);
          res.status(204).send();
        } catch (error) {
          next(error);
        }
      }
    ],

    // Delete a gateway (Admin & Operator)
    delete:[
      authenticateUser([UserType.Admin, UserType.Operator]),
      async (req, res, next) => {
        try {
          await deleteGateway(req.params.networkCode, req.params.gatewayMac);
          res.status(204).send();
        } catch (error) {
          next(error);
        }
      }
    ]
  });


export default router;
