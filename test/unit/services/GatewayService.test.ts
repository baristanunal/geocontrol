import { GatewayService } from "@services/gatewayService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");

const MockGatewayRepo = GatewayRepository as jest.MockedClass<typeof GatewayRepository>;
const MockNetworkRepo = NetworkRepository as jest.MockedClass<typeof NetworkRepository>;

describe("GatewayService", () => {
  let service: GatewayService;
  let gatewayRepo: jest.Mocked<GatewayRepository>;
  let networkRepo: jest.Mocked<NetworkRepository>;

  beforeEach(() => {
    gatewayRepo = new MockGatewayRepo() as jest.Mocked<GatewayRepository>;
    networkRepo = new MockNetworkRepo() as jest.Mocked<NetworkRepository>;
    service = new GatewayService();
    // @ts-ignore
    service.repository = gatewayRepo;
    // @ts-ignore
    service.networkRepository = networkRepo;
  });

  describe("createGateway", () => {
    it("creates a gateway (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      gatewayRepo.createGateway.mockResolvedValue(undefined);
      await expect(service.createGateway("N1", { macAddress: "G1", name: "GW" } as any)).resolves.toBeUndefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.createGateway("N1", { macAddress: "G1", name: "GW" } as any)).rejects.toThrow(NotFoundError);
    });
    it("throws ConflictError if gateway exists", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      await expect(service.createGateway("N1", { macAddress: "G1", name: "GW" } as any)).rejects.toThrow(ConflictError);
    });
  });

  describe("getGatewaysByNetwork", () => {
    it("returns gateways (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getAllGatewaysByNetwork.mockResolvedValue([{ macAddress: "G1" }] as any);
      await expect(service.getGatewaysByNetwork("N1")).resolves.toBeInstanceOf(Array);
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getGatewaysByNetwork("N1")).rejects.toThrow(NotFoundError);
    });
  });

  describe("getGatewayByMacAddress", () => {
    it("returns gateway (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      await expect(service.getGatewayByMacAddress("N1", "G1")).resolves.toBeDefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getGatewayByMacAddress("N1", "G1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.getGatewayByMacAddress("N1", "G1")).rejects.toThrow(NotFoundError);
    });
  });

  describe("updateGateway", () => {
    it("updates gateway (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      gatewayRepo.updateGateway.mockResolvedValue(undefined);
      await expect(service.updateGateway("N1", "G1", { name: "New" } as any)).resolves.toBeUndefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.updateGateway("N1", "G1", { name: "New" } as any)).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.updateGateway("N1", "G1", { name: "New" } as any)).rejects.toThrow(NotFoundError);
    });
  });

  describe("deleteGateway", () => {
    it("deletes gateway (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      gatewayRepo.deleteGateway.mockResolvedValue(undefined);
      await expect(service.deleteGateway("N1", "G1")).resolves.toBeUndefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.deleteGateway("N1", "G1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.deleteGateway("N1", "G1")).rejects.toThrow(NotFoundError);
    });
  });
}); 