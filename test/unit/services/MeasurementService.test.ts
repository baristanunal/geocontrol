import { MeasurementService } from "@services/measurementService";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock("@repositories/MeasurementRepository");
jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/NetworkRepository");

const MockMeasurementRepo = MeasurementRepository as jest.MockedClass<typeof MeasurementRepository>;
const MockSensorRepo = SensorRepository as jest.MockedClass<typeof SensorRepository>;
const MockNetworkRepo = NetworkRepository as jest.MockedClass<typeof NetworkRepository>;

describe("MeasurementService", () => {
  let service: MeasurementService;
  let measurementRepo: jest.Mocked<MeasurementRepository>;
  let sensorRepo: jest.Mocked<SensorRepository>;
  let networkRepo: jest.Mocked<NetworkRepository>;

  beforeEach(() => {
    measurementRepo = new MockMeasurementRepo() as jest.Mocked<MeasurementRepository>;
    sensorRepo = new MockSensorRepo() as jest.Mocked<SensorRepository>;
    networkRepo = new MockNetworkRepo() as jest.Mocked<NetworkRepository>;
    service = new MeasurementService();
    // @ts-ignore
    service.measurementRepo = measurementRepo;
    // @ts-ignore
    service.sensorRepo = sensorRepo;
    // @ts-ignore
    service.networkRepo = networkRepo;
  });

  describe("storeMeasurement", () => {
    it("stores a measurement (happy path)", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.createMeasurement.mockResolvedValue({ value: 42, createdAt: new Date(), sensor: { macAddress: "S1" } } as any);
      await expect(service.storeMeasurement("N1", "G1", "S1", 42)).resolves.toBeDefined();
    });
    it("throws NotFoundError if sensor not found", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.storeMeasurement("N1", "G1", "S1", 42)).rejects.toThrow(NotFoundError);
    });
  });

  describe("storeMeasurements", () => {
    it("stores multiple measurements (happy path)", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.createManyMeasurements.mockResolvedValue([{ value: 1, createdAt: new Date() }] as any);
      await expect(service.storeMeasurements("N1", "G1", "S1", [{ value: 1 }])).resolves.toBeDefined();
    });
    it("throws NotFoundError if sensor not found", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.storeMeasurements("N1", "G1", "S1", [{ value: 1 }])).rejects.toThrow(NotFoundError);
    });
  });

  describe("getMeasurementsForSensor", () => {
    it("returns measurements and stats (happy path)", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([{ value: 10, createdAt: new Date() }, { value: 20, createdAt: new Date() }] as any);
      await expect(service.getMeasurementsForSensor("N1", "G1", "S1")).resolves.toHaveProperty("measurements");
    });
    it("throws NotFoundError if sensor not found", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.getMeasurementsForSensor("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("returns empty stats if no measurements", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([]);
      const result = await service.getMeasurementsForSensor("N1", "G1", "S1");
      expect(result.stats.mean).toBeCloseTo(0);
    });
  });

  describe("getStatsForSensor", () => {
    it("returns stats (happy path)", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([{ value: 10, createdAt: new Date() }, { value: 20, createdAt: new Date() }] as any);
      await expect(service.getStatsForSensor("N1", "G1", "S1")).resolves.toHaveProperty("mean");
    });
    it("throws NotFoundError if sensor not found", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.getStatsForSensor("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("returns null stats if no measurements", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([]);
      const result = await service.getStatsForSensor("N1", "G1", "S1");
      expect(result.mean).toBeCloseTo(0);
    });
  });

  describe("getOutliersForSensor", () => {
    it("returns outliers (happy path)", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([{ value: 100, createdAt: new Date() }, { value: 10, createdAt: new Date() }] as any);
      const result = await service.getOutliersForSensor("N1", "G1", "S1");
      expect(result.measurements).toBeInstanceOf(Array);
    });
    it("throws NotFoundError if sensor not found", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue(null);
      await expect(service.getOutliersForSensor("N1", "G1", "S1")).rejects.toThrow(NotFoundError);
    });
    it("returns empty if no measurements", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([]);
      const result = await service.getOutliersForSensor("N1", "G1", "S1");
      expect(result.measurements.length).toBe(0);
    });
  });

  describe("getMeasurementsForNetwork", () => {
    it("returns measurements for all sensors (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([{ macAddress: "S1" }] as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([{ value: 10, createdAt: new Date() }] as any);
      await expect(service.getMeasurementsForNetwork("N1")).resolves.toBeInstanceOf(Array);
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getMeasurementsForNetwork("N1")).rejects.toThrow(NotFoundError);
    });
    it("returns empty if no sensors", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([]);
      const result = await service.getMeasurementsForNetwork("N1");
      expect(result.length).toBe(0);
    });
  });

  describe("getStatsForNetwork", () => {
    it("returns stats for all sensors (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([{ macAddress: "S1" }] as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([{ value: 10, createdAt: new Date() }] as any);
      await expect(service.getStatsForNetwork("N1")).resolves.toBeInstanceOf(Array);
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getStatsForNetwork("N1")).rejects.toThrow(NotFoundError);
    });
    it("returns empty if no sensors", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([]);
      const result = await service.getStatsForNetwork("N1");
      expect(result.length).toBe(0);
    });
  });

  describe("getOutliersForNetwork", () => {
    it("returns outliers for all sensors (happy path)", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([{ macAddress: "S1" }] as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([{ value: 100, createdAt: new Date() }] as any);
      await expect(service.getOutliersForNetwork("N1")).resolves.toBeInstanceOf(Array);
    });
    it("throws NotFoundError if network not found", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getOutliersForNetwork("N1")).rejects.toThrow(NotFoundError);
    });
    it("returns empty if no sensors", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([]);
      const result = await service.getOutliersForNetwork("N1");
      expect(result.length).toBe(0);
    });
  });
}); 