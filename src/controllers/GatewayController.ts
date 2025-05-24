import { Router, RequestHandler } from "express";
import { GatewayService } from "../services/GatewayService";

export class GatewayController {
  public router = Router();
  private service = new GatewayService();

  constructor() {
    this.router.get(
      "/networks/:networkCode/gateways",
      this.getByNetwork
    );
    this.router.get(
      "/gateways/:gatewayMac",
      this.getById
    );
    this.router.post(
      "/networks/:networkCode/gateways",
      this.create
    );
    this.router.put(
      "/gateways/:gatewayMac",
      this.update
    );
    this.router.delete(
      "/gateways/:gatewayMac",
      this.deleteGateway
    );
  }

  // Get all gateways in a network
  private getByNetwork: RequestHandler<{ networkCode: string }> = async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const items = await this.service.getGatewaysByNetwork(networkCode);
      res.json(items);
    } catch (err) {
      next(err);
    }
  };

  // Get a specific gateway by MAC
  private getById: RequestHandler<{ gatewayMac: string }> = async (req, res, next) => {
    try {
      const { gatewayMac } = req.params;
      const item = await this.service.getGatewayById(gatewayMac);
      if (!item) {
        res.status(404).send("Gateway not found");
        return;
      }
      res.json(item);
    } catch (err) {
      next(err);
    }
  };

  // Create a new gateway under a network
  private create: RequestHandler<{ networkCode: string }> = async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const data = req.body as any;
      data.networkCode = networkCode;
      const created = await this.service.createGateway(data);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  };

  // Update an existing gateway
  private update: RequestHandler<{ gatewayMac: string }> = async (req, res, next) => {
    try {
      const { gatewayMac } = req.params;
      const partial = req.body as any;
      const result = await this.service.updateGateway(gatewayMac, partial);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  // Delete a gateway by MAC
  private deleteGateway: RequestHandler<{ gatewayMac: string }> = async (req, res, next) => {
    try {
      const { gatewayMac } = req.params;
      const result = await this.service.deleteGateway(gatewayMac);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };
}
