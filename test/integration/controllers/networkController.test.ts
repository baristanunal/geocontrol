import * as networkController from "@controllers/networkController";
import { NetworkService } from "@services/networkService";
import { mapNetworkDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";
import { NetworkDAO } from "@models/dao/NetworkDAO";
jest.mock("@services/networkService");
jest.mock("@services/mapperService");

describe("networkController", () => {
  const networkService = NetworkService as jest.MockedClass<typeof NetworkService>;
  const mockNetwork: NetworkDAO = { code: "net", name: "n", description: "d" };
  (mapNetworkDAOToDTO as jest.Mock).mockReturnValue(mockNetwork);

  beforeEach(() => {
    networkService.prototype.getAllNetworks.mockResolvedValue([mockNetwork]);
    networkService.prototype.getNetworkByCode.mockResolvedValue(mockNetwork);
    networkService.prototype.createNetwork.mockResolvedValue(undefined);
    networkService.prototype.updateNetwork.mockResolvedValue(undefined);
    networkService.prototype.deleteNetwork.mockResolvedValue(undefined);
  });

  it("gets all networks", async () => {
    const result = await networkController.getAllNetworks();
    expect(result[0]).toEqual(mockNetwork);
  });

  it("gets a network", async () => {
    const result = await networkController.getNetwork("net");
    expect(result).toEqual(mockNetwork);
  });

  it("throws if networkCode missing (getNetwork)", async () => {
    await expect(networkController.getNetwork(undefined as any)).rejects.toThrow(AppError);
  });

  it("creates a network", async () => {
    await expect(networkController.createNetwork({ code: "net", name: "n" } as any)).resolves.toBeUndefined();
  });

  it("throws if code missing (createNetwork)", async () => {
    await expect(networkController.createNetwork({ name: "n" } as any)).rejects.toThrow(AppError);
  });

  it("throws if name missing (createNetwork)", async () => {
    await expect(networkController.createNetwork({ code: "net" } as any)).rejects.toThrow(AppError);
  });

  it("updates a network", async () => {
    await expect(networkController.updateNetwork("net", { name: "n" } as any)).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (updateNetwork)", async () => {
    await expect(networkController.updateNetwork(undefined as any, { name: "n" } as any)).rejects.toThrow(AppError);
  });

  it("throws if name missing (updateNetwork)", async () => {
    await expect(networkController.updateNetwork("net", {} as any)).rejects.toThrow(AppError);
  });

  it("deletes a network", async () => {
    await expect(networkController.deleteNetwork("net")).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (deleteNetwork)", async () => {
    await expect(networkController.deleteNetwork(undefined as any)).rejects.toThrow(AppError);
  });
}); 