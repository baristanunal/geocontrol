import * as gatewayController from "@controllers/gatewayController";
import { GatewayService } from "@services/gatewayService";
import { mapGatewayDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";
import { GatewayDAO } from "@models/dao/GatewayDAO";
jest.mock("@services/gatewayService");
jest.mock("@services/mapperService");

describe("gatewayController", () => {
  const gatewayService = GatewayService as jest.MockedClass<typeof GatewayService>;
  const mockGateway: GatewayDAO = { macAddress: "mac", name: "gw", networkCode: "net", network: null, sensors: [] };
  (mapGatewayDAOToDTO as jest.Mock).mockReturnValue(mockGateway);

  beforeEach(() => {
    gatewayService.prototype.getGatewaysByNetwork.mockResolvedValue([mockGateway]);
    gatewayService.prototype.getGatewayByMacAddress.mockResolvedValue(mockGateway);
    gatewayService.prototype.createGateway.mockResolvedValue(undefined);
    gatewayService.prototype.updateGateway.mockResolvedValue(undefined);
    gatewayService.prototype.deleteGateway.mockResolvedValue(undefined);
  });

  it("gets all gateways", async () => {
    const result = await gatewayController.getAllGateways("net");
    expect(result[0]).toEqual(mockGateway);
  });

  it("throws if networkCode missing (getAllGateways)", async () => {
    await expect(gatewayController.getAllGateways(undefined as any)).rejects.toThrow(AppError);
  });

  it("gets a gateway", async () => {
    const result = await gatewayController.getGateway("net", "mac");
    expect(result).toEqual(mockGateway);
  });

  it("throws if networkCode missing (getGateway)", async () => {
    await expect(gatewayController.getGateway(undefined as any, "mac")).rejects.toThrow(AppError);
  });

  it("throws if macAddress missing (getGateway)", async () => {
    await expect(gatewayController.getGateway("net", undefined as any)).rejects.toThrow(AppError);
  });

  it("creates a gateway", async () => {
    await expect(gatewayController.createGateway("net", { macAddress: "mac", name: "gw" } as any)).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (createGateway)", async () => {
    await expect(gatewayController.createGateway(undefined as any, { macAddress: "mac", name: "gw" } as any)).rejects.toThrow(AppError);
  });

  it("throws if macAddress missing (createGateway)", async () => {
    await expect(gatewayController.createGateway("net", { name: "gw" } as any)).rejects.toThrow(AppError);
  });

  it("throws if name missing (createGateway)", async () => {
    await expect(gatewayController.createGateway("net", { macAddress: "mac" } as any)).rejects.toThrow(AppError);
  });

  it("updates a gateway", async () => {
    await expect(gatewayController.updateGateway("net", "mac", { name: "gw" } as any)).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (updateGateway)", async () => {
    await expect(gatewayController.updateGateway(undefined as any, "mac", { name: "gw" } as any)).rejects.toThrow(AppError);
  });

  it("throws if macAddress missing (updateGateway)", async () => {
    await expect(gatewayController.updateGateway("net", undefined as any, { name: "gw" } as any)).rejects.toThrow(AppError);
  });

  it("deletes a gateway", async () => {
    await expect(gatewayController.deleteGateway("net", "mac")).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (deleteGateway)", async () => {
    await expect(gatewayController.deleteGateway(undefined as any, "mac")).rejects.toThrow(AppError);
  });

  it("throws if macAddress missing (deleteGateway)", async () => {
    await expect(gatewayController.deleteGateway("net", undefined as any)).rejects.toThrow(AppError);
  });
}); 