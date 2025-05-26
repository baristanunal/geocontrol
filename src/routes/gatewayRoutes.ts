import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { getAllGateways, getGateway, createGateway, updateGateway, deleteGateway } from "@controllers/gatewayController";

const router = Router({ mergeParams: true });

// Get all gateways of a network (Any authenticated user)
router.get("/", authenticateUser(), async (req, res, next) => {
  try {
    res.json(await getAllGateways(req.params.networkCode));
  } catch (error) {
    next(error);
  }
});

// Create a new gateway (Admin & Operator)
router.post("/", 
  authenticateUser([UserType.Admin, UserType.Operator]), 
  async (req, res, next) => {
  try {
    res.status(201).json(await createGateway(req.params.networkCode, req.body));
  } catch (error) {
    next(error);
  }
});

// Get a specific gateway (Any authenticated user)
router.get("/:gatewayMac", authenticateUser(), async (req, res, next) => {
  try {
    res.json(await getGateway(req.params.networkCode, req.params.gatewayMac));
  } catch (error) {
    next(error);
  }
});

// Update a gateway (Admin & Operator)
router.patch("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    res.json(await updateGateway(req.params.networkCode, req.params.gatewayMac, req.body));
  } catch (error) {
    next(error);
  }
});

// Delete a gateway (Admin & Operator)
router.delete("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await deleteGateway(req.params.networkCode, req.params.gatewayMac);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
