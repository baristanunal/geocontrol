import { MeasurementService } from "@services/measurementService";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { calculateStats } from "@services/measurementService";
import * as MeasurementServiceModule from "@services/measurementService";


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
    it("uses provided createdAt string", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.createMeasurement.mockResolvedValue({ value: 42, createdAt: new Date("2024-01-01T00:00:00.000Z"), sensor: { macAddress: "S1" } } as any);
  
      const createdAt = "2024-01-01T00:00:00.000Z";
      await service.storeMeasurement("N1", "G1", "S1", 42, createdAt);
  
      // Check the third argument of createMeasurement is a Date equal to createdAt
      expect(measurementRepo.createMeasurement).toHaveBeenCalledWith(
        expect.any(Object),
        42,
        new Date(createdAt)
      );
    });
  
    it("uses current date if createdAt not provided", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.createMeasurement.mockResolvedValue({ value: 42, createdAt: new Date(), sensor: { macAddress: "S1" } } as any);
  
      await service.storeMeasurement("N1", "G1", "S1", 42);
  
      const calledDate = (measurementRepo.createMeasurement.mock.calls[0][2] as Date);
      expect(calledDate).toBeInstanceOf(Date);
      // Optionally, check it's close to now (less than 2s old)
      expect(Math.abs(Date.now() - calledDate.getTime())).toBeLessThan(2000);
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
    it("marks outliers correctly when stats are numbers", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      const values = Array(10).fill(10).map((v, i) => ({ value: v, createdAt: new Date(`2024-01-${i+1}T00:00:00Z`) }));
      values.push({ value: 1000, createdAt: new Date("2024-01-20T00:00:00Z") }); // Outlier
    
      measurementRepo.getMeasurementsBySensor.mockResolvedValue(values as any);
    
      const result = await service.getMeasurementsForSensor("N1", "G1", "S1");
      for (let i = 0; i < 10; i++) {
        expect(result.measurements[i].isOutlier).toBe(false);
      }
      expect(result.measurements[10].isOutlier).toBe(true); // The 1000 value is an outlier
    });
      
    it("sets isOutlier to false if stats.mean or stats.variance is null", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 100, createdAt: new Date("2024-01-01T00:00:00Z") }
      ] as any);
  
      // Mock calculateStats to return null mean/variance
      const calculateStatsSpy = jest
        .spyOn(MeasurementServiceModule, "calculateStats")
        .mockReturnValue({
          mean: null,
          variance: null,
          upperThreshold: 0,
          lowerThreshold: 0,
          startDate: null,
          endDate: null
        } as any);
  
      const result = await service.getMeasurementsForSensor("N1", "G1", "S1");
      expect(result.measurements[0].isOutlier).toBe(false);
  
      calculateStatsSpy.mockRestore();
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

    it("calls getMeasurementsBySensor with both start and end as undefined if not provided", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 10, createdAt: new Date() }
      ] as any);

      await service.getStatsForSensor("N1", "G1", "S1");

      // Arguments: sensor, start, end
      expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
        expect.any(Object), // sensor
        undefined,         // start
        undefined          // end
      );
    });

    it("calls getMeasurementsBySensor with start and end as Dates if provided", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 10, createdAt: new Date() }
      ] as any);

      const startDate = "2024-01-01T00:00:00Z";
      const endDate = "2024-01-31T00:00:00Z";
      await service.getStatsForSensor("N1", "G1", "S1", startDate, endDate);

      expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
        expect.any(Object),         // sensor
        new Date(startDate),        // start
        new Date(endDate)           // end
      );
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
    it("calls getMeasurementsBySensor with both start and end as undefined if not provided", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 10, createdAt: new Date() }
      ] as any);
  
      await service.getOutliersForSensor("N1", "G1", "S1");
  
      expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
        expect.any(Object), // sensor
        undefined,         // start
        undefined          // end
      );
    });
  
    it("calls getMeasurementsBySensor with start and end as Dates if provided", async () => {
      sensorRepo.getSensorByMacAddress.mockResolvedValue({ macAddress: "S1" } as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 10, createdAt: new Date() }
      ] as any);
  
      const startDate = "2024-01-01T00:00:00Z";
      const endDate = "2024-01-31T00:00:00Z";
      await service.getOutliersForSensor("N1", "G1", "S1", startDate, endDate);
  
      expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
        expect.any(Object),        // sensor
        new Date(startDate),       // start
        new Date(endDate)          // end
      );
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
    it("calls getMeasurementsBySensor with undefined start/end when dates are not provided", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([
        { macAddress: "S1" }
      ] as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 10, createdAt: new Date() }
      ] as any);
  
      await service.getStatsForNetwork("N1");
  
      expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
        expect.any(Object), // sensor
        undefined,         // start
        undefined          // end
      );
    });
  
    it("calls getMeasurementsBySensor with start/end as Dates when dates are provided", async () => {
      networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
      // @ts-ignore
      jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([
        { macAddress: "S1" }
      ] as any);
      measurementRepo.getMeasurementsBySensor.mockResolvedValue([
        { value: 10, createdAt: new Date() }
      ] as any);
  
      const startDate = "2024-01-01T00:00:00Z";
      const endDate = "2024-01-31T00:00:00Z";
      await service.getStatsForNetwork("N1", startDate, endDate);
  
      expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
        expect.any(Object),
        new Date(startDate),
        new Date(endDate)
      );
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
  it("calls getMeasurementsBySensor with undefined start/end when dates are not provided", async () => {
    networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
    // @ts-ignore
    jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([
      { macAddress: "S1" }
    ] as any);
    measurementRepo.getMeasurementsBySensor.mockResolvedValue([
      { value: 10, createdAt: new Date() }
    ] as any);

    await service.getOutliersForNetwork("N1");

    expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
      expect.any(Object),
      undefined,
      undefined
    );
  });

  it("calls getMeasurementsBySensor with start/end as Dates when dates are provided", async () => {
    networkRepo.getNetworkByCode.mockResolvedValue({ code: "N1" } as any);
    // @ts-ignore
    jest.spyOn(service.sensorService, 'getSensorsByNetwork').mockResolvedValue([
      { macAddress: "S1" }
    ] as any);
    measurementRepo.getMeasurementsBySensor.mockResolvedValue([
      { value: 10, createdAt: new Date() }
    ] as any);

    const startDate = "2024-01-01T00:00:00Z";
    const endDate = "2024-01-31T00:00:00Z";
    await service.getOutliersForNetwork("N1", startDate, endDate);

    expect(measurementRepo.getMeasurementsBySensor).toHaveBeenCalledWith(
      expect.any(Object),
      new Date(startDate),
      new Date(endDate)
    );
  });
}); 

describe("calculateStats - startDate/endDate branches", () => {
  const measurements = [
    { value: 10, createdAt: new Date("2024-01-10T00:00:00.000Z") },
    { value: 20, createdAt: new Date("2024-01-20T00:00:00.000Z") },
  ];

  it("uses measurement dates if startDate/endDate are not provided", () => {
    const result = calculateStats(measurements);
    expect(result.startDate).toEqual(new Date("2024-01-10T00:00:00.000Z"));
    expect(result.endDate).toEqual(new Date("2024-01-20T00:00:00.000Z"));
  });

  it("uses provided startDate", () => {
    const result = calculateStats(measurements, "2024-01-01T00:00:00.000Z");
    expect(result.startDate).toEqual(new Date("2024-01-01T00:00:00.000Z"));
    expect(result.endDate).toEqual(new Date("2024-01-20T00:00:00.000Z")); // Still uses max measurement date for endDate
  });

  it("uses provided endDate", () => {
    const result = calculateStats(measurements, undefined, "2024-02-01T00:00:00.000Z");
    expect(result.startDate).toEqual(new Date("2024-01-10T00:00:00.000Z"));
    expect(result.endDate).toEqual(new Date("2024-02-01T00:00:00.000Z"));
  });

  it("uses provided startDate and endDate", () => {
    const result = calculateStats(
      measurements,
      "2024-01-05T00:00:00.000Z",
      "2024-02-01T00:00:00.000Z"
    );
    expect(result.startDate).toEqual(new Date("2024-01-05T00:00:00.000Z"));
    expect(result.endDate).toEqual(new Date("2024-02-01T00:00:00.000Z"));
  });

  it("calculates mean/variance/thresholds correctly", () => {
    const result = calculateStats(measurements);
    expect(result.mean).toBe(15);
    expect(result.variance).toBe(25); // (10-15)^2 + (20-15)^2 / 2 = 25
    expect(result.upperThreshold).toBeCloseTo(15 + 2 * 5); // 25
    expect(result.lowerThreshold).toBeCloseTo(15 - 2 * 5); // 5
  });
  // 1. No measurements, no startDate/endDate (should call formatDate with undefined)
  it("empty measurements, no dates", () => {
    const result = calculateStats([]);
    expect(result.startDate).toBeNull();
    expect(result.endDate).toBeNull();
  });

  // 2. No measurements, with startDate/endDate (should call formatDate with a value)
  it("empty measurements, with dates", () => {
    const sd = "2024-01-01T00:00:00.000Z";
    const ed = "2024-01-02T00:00:00.000Z";
    const result = calculateStats([], sd, ed);
    expect(result.startDate).toEqual(new Date(sd));
    expect(result.endDate).toEqual(new Date(ed));
  });

  // 3. Non-empty measurements, no startDate/endDate (should use min/max measurement date)
  it("non-empty measurements, no dates", () => {
    const measurements = [
      { value: 10, createdAt: new Date("2024-01-10T00:00:00.000Z") },
      { value: 20, createdAt: new Date("2024-01-20T00:00:00.000Z") },
    ];
    const result = calculateStats(measurements);
    expect(result.startDate).toEqual(new Date("2024-01-10T00:00:00.000Z"));
    expect(result.endDate).toEqual(new Date("2024-01-20T00:00:00.000Z"));
  });

  // 4. Non-empty measurements, with startDate/endDate (should use provided)
  it("non-empty measurements, with dates", () => {
    const measurements = [
      { value: 10, createdAt: new Date("2024-01-10T00:00:00.000Z") },
      { value: 20, createdAt: new Date("2024-01-20T00:00:00.000Z") },
    ];
    const sd = "2023-12-31T00:00:00.000Z";
    const ed = "2024-12-31T00:00:00.000Z";
    const result = calculateStats(measurements, sd, ed);
    expect(result.startDate).toEqual(new Date(sd));
    expect(result.endDate).toEqual(new Date(ed));
  });  
});
