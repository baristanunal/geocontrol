import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  createNetwork,
  deleteNetwork,
  getAllNetworks,
  getNetwork,
  updateNetwork,
} from "@controllers/networkController";
import { Network, NetworkFromJSON } from "@dto/Network";
import { registerRoute } from "@utils";
import { validateRequest } from "@middlewares/validationMiddleware";

const router = Router();



registerRoute(router, "/", {
  // Get all networks (Any authenticated user)
  get: [
    authenticateUser(),
    async (req, res, next) => {
      try {
        const networks = await getAllNetworks();
        res.status(200).json(networks);
      } catch (error) {
        next(error);
      }
    }  ],
  // Create a new network (Admin & Operator)
  post: [
    authenticateUser([UserType.Admin, UserType.Operator]),
    validateRequest(Network),
    async (req, res, next) => {
      try {
        const network = NetworkFromJSON(req.body);
        await createNetwork(network);
        res.status(201).send();
      } catch (error) {
        next(error);
      }
    }
  ]
});


registerRoute(router, "/:networkCode", {
  // Get a specific network (Any authenticated user)
  get: [
    authenticateUser(),
    async (req, res, next) => {
      try {
        const network = await getNetwork(req.params.networkCode);
        res.status(200).json(network);
      } catch (error) {
        next(error);
      }
    }  
  ],
  // Update a network (Admin & Operator)
  patch: [
    authenticateUser([UserType.Admin, UserType.Operator]),
    validateRequest(Network),
    async (req, res, next) => {
      try {
        const network = NetworkFromJSON(req.body);
        await updateNetwork(req.params.networkCode, network);
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    }  
  ],
  // Delete a network (Admin & Operator)
  delete: [
    authenticateUser([UserType.Admin, UserType.Operator]),
    async (req, res, next) => {
      try {
        await deleteNetwork(req.params.networkCode);
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    }
  ]
});


export default router;
