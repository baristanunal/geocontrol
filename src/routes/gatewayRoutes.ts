import AppError from "@models/errors/AppError";
import { Router, Request, Response, NextFunction } from "express";
import { GatewayService } from "../services/GatewayService";

const router = Router({ mergeParams: true });
const service = new GatewayService();

/**
 * Get all gateways in a network (Any authenticated user)
 */
router.get<{ networkCode: string }>(
  "",
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const items = await service.getGatewaysByNetwork(networkCode);
      res.json(items);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Create a new gateway under a network (Admin & Operator)
 */
router.post<{ networkCode: string }>(
  "",
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const data = req.body as any;
      data.networkCode = networkCode;
      const created = await service.createGateway(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Get a specific gateway by MAC (Any authenticated user)
 */
router.get<{ networkCode: string; gatewayMac: string }>(
  "/:gatewayMac",
  async (req, res, next) => {
    try {
      const { gatewayMac } = req.params;
      const item = await service.getGatewayById(gatewayMac);
      if (!item) {
        // send 404 and then exit handler without returning a value
        res.status(404).send("Gateway not found");
        return;
      }
      res.json(item);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Update a gateway (Admin & Operator)
 */
router.patch<{ networkCode: string; gatewayMac: string }>(
  "/:gatewayMac",
  async (req, res, next) => {
    try {
      const { gatewayMac } = req.params;
      const partial = req.body as any;
      const result = await service.updateGateway(gatewayMac, partial);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Delete a gateway (Admin & Operator)
 */
router.delete<{ networkCode: string; gatewayMac: string }>(
  "/:gatewayMac",
  async (req, res, next) => {
    try {
      const { gatewayMac } = req.params;
      const result = await service.deleteGateway(gatewayMac);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
