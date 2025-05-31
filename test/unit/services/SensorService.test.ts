import { SensorService } from "@services/sensorService";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");

const MockSensorRepo = SensorRepository as jest.MockedClass<typeof SensorRepository>;
const MockGatewayRepo = GatewayRepository as jest.MockedClass<typeof GatewayRepository>;
const MockNetworkRepo = NetworkRepository as jest.MockedClass<typeof NetworkRepository>;

describe("SensorService", () => {
  let service: SensorService;
  let sensorRepo: jest.Mocked<SensorRepository>;
  let gatewayRepo: jest.Mocked<GatewayRepository>;
  let networkRepo: jest.Mocked<NetworkRepository>;

  beforeEach(() => {
    sensorRepo = new MockSensorRepo() as jest.Mocked<SensorRepository>;
    gatewayRepo = new MockGatewayRepo() as jest.Mocked<GatewayRepository>;
    networkRepo = new MockNetworkRepo() as jest.Mocked<NetworkRepository>;
    service = new SensorService();
    // @ts-ignore
    service.repository = sensorRepo;
    // @ts-ignore
    service.gatewayRepository = gatewayRepo;
    // @ts-ignore
    service.networkRepository = networkRepo;
  });

  describe("createSensor", () => {
    it("creates a sensor (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      sensorRepo.createSensor.mockResolvedValue(undefined);
      await expect(service.createSensor("N1", "G1", { macAddress: "S1", name: "S", variable: "temp", unit: "C" } as any)).resolves.toBeUndefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.createSensor("N1", "G1", { macAddress: "S1", name: "S", variable: "temp", unit: "C" } as any)).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.createSensor("N1", "G1", { macAddress: "S1", name: "S", variable: "temp", unit: "C" } as any)).rejects.toThrow(NotFoundError);
    });
    it("throws ConflictError if sensor exists", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      await expect(service.createSensor("N1", "G1", { macAddress: "S1", name: "S", variable: "temp", unit: "C" } as any)).rejects.toThrow(ConflictError);
    });
  });

  describe("getSensorsByGateway", () => {
    it("returns sensors (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getAllSensors.mockResolvedValue([{ macAddress: "S1" }] as any);
      await expect(service.getSensorsByGateway("N1", "G1")).resolves.toBeInstanceOf(Array);
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getSensorsByGateway("N1", "G1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.getSensorsByGateway("N1", "G1")).rejects.toThrow(NotFoundError);
    });
  });

  describe("getSensorByMacAddress", () => {
    it("returns sensor (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      await expect(service.getSensorByMacAddress("N1", "G1", "S1")).resolves.toBeDefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getSensorByMacAddress("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.getSensorByMacAddress("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if sensor not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.getSensorByMacAddress("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
  });

  describe("updateSensor", () => {
    it("updates sensor (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      sensorRepo.updateSensor.mockResolvedValue(undefined);
      await expect(service.updateSensor("N1", "G1", "S1", { name: "New" } as any)).resolves.toBeUndefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.updateSensor("N1", "G1", "S1", { name: "New" } as any)).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.updateSensor("N1", "G1", "S1", { name: "New" } as any)).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if sensor not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.updateSensor("N1", "G1", "S1", { name: "New" } as any)).rejects.toThrow(NotFoundError);
    });
  });

  describe("deleteSensor", () => {
    it("deletes sensor (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      sensorRepo.deleteSensor.mockResolvedValue(undefined);
      await expect(service.deleteSensor("N1", "G1", "S1")).resolves.toBeUndefined();
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.deleteSensor("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if gateway not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue(null);
      await expect(service.deleteSensor("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("throws NotFoundError if sensor not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      gatewayRepo.getGatewayByMacAddress.mockResolvedValue({ macAddress: "G1" } as any);
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.deleteSensor("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
  });
}); 