import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { Gateway } from "@dto/Gateway";

jest.mock("@services/authService");
jest.mock("@controllers/gatewayController");

describe("GatewayRoutes integration", () => {
  const token = "Bearer faketoken";
  const basePath = "/api/v1/networks/net-1/gateways";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET all gateways", async () => {
    const mockGateways: Gateway[] = [
      { macAddress: "00:11:22:33:44:55", name: "Main Gateway" },
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockResolvedValue(
      mockGateways
    );

    const res = await request(app).get(basePath).set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockGateways);
  });

  it("POST create gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(basePath)
      .set("Authorization", token)
      .send({ macAddress: "00:11:11:11:11:11", name: "New Gateway" });

    expect(res.status).toBe(201);
    expect(gatewayController.createGateway).toHaveBeenCalledWith(
      "net-1",
      expect.anything()
    );
  });

  it("GET one gateway", async () => {
    const mockGateway: Gateway = {
      macAddress: "00:11:22:33:44:55",
      name: "Main",
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGateway as jest.Mock).mockResolvedValue(mockGateway);

    const res = await request(app)
      .get(`${basePath}/00:11:22:33:44:55`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockGateway);
  });

  it("PATCH update gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`${basePath}/00:11:22:33:44:55`)
      .set("Authorization", token)
      .send({ name: "Updated Name" });

    expect(res.status).toBe(204);
  });

  it("DELETE gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete(`${basePath}/00:11:22:33:44:55`)
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("GET all gateways → 403", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden");
    });

    const res = await request(app).get(basePath).set("Authorization", token);
    expect(res.status).toBe(403);
  });
});
