import * as measurementController from "@controllers/measurementController";
import { MeasurementService } from "@services/measurementService";
import AppError from "@models/errors/AppError";

jest.mock("@services/measurementService");

describe("measurementController", () => {
  const measurementService = MeasurementService as jest.MockedClass<typeof MeasurementService>;
  const mockMeasurement = { createdAt: new Date(), value: 1, isOutlier: false };
  const mockStats = {
    startDate: new Date(),
    endDate: new Date(),
    mean: 1,
    variance: 0,
    upperThreshold: 2,
    lowerThreshold: 0,
    sensorMacAddress: "S1"
  };
  const mockSensorResult = {
    sensorMacAddress: "S1",
    stats: mockStats,
    measurements: [mockMeasurement]
  };
  const mockOutlierResult = {
    sensorMacAddress: "S1",
    stats: mockStats,
    measurements: [mockMeasurement]
  };

  beforeEach(() => {
    measurementService.prototype.storeMeasurement.mockResolvedValue(mockMeasurement);
    measurementService.prototype.storeMeasurements.mockResolvedValue([mockMeasurement]);
    measurementService.prototype.getMeasurementsForSensor.mockResolvedValue(mockSensorResult);
    measurementService.prototype.getStatsForSensor.mockResolvedValue(mockStats);
    measurementService.prototype.getOutliersForSensor.mockResolvedValue(mockOutlierResult);
    measurementService.prototype.getMeasurementsForNetwork.mockResolvedValue([mockSensorResult]);
    measurementService.prototype.getStatsForNetwork.mockResolvedValue([mockStats]);
    measurementService.prototype.getOutliersForNetwork.mockResolvedValue([mockOutlierResult]);
  });

  it("storeMeasurement happy path", async () => {
    await expect(measurementController.storeMeasurement("n", "g", "s", 1)).resolves.toBeDefined();
  });
  it("throws if networkCode missing", async () => {
    await expect(measurementController.storeMeasurement(undefined as any, "g", "s", 1)).rejects.toThrow(AppError);
  });
  it("throws if gatewayMac missing", async () => {
    await expect(measurementController.storeMeasurement("n", undefined as any, "s", 1)).rejects.toThrow(AppError);
  });
  it("throws if sensorMac missing", async () => {
    await expect(measurementController.storeMeasurement("n", "g", undefined as any, 1)).rejects.toThrow(AppError);
  });
  it("throws if value not a number", async () => {
    await expect(measurementController.storeMeasurement("n", "g", "s", undefined as any)).rejects.toThrow(AppError);
  });

  it("storeMeasurements happy path", async () => {
    await expect(measurementController.storeMeasurements("n", "g", "s", [{ value: 1 }])).resolves.toBeDefined();
  });
  it("throws if measurements not array", async () => {
    await expect(measurementController.storeMeasurements("n", "g", "s", undefined as any)).rejects.toThrow(AppError);
  });

  it("getMeasurementsForSensor happy path", async () => {
    await expect(measurementController.getMeasurementsForSensor("n", "g", "s")).resolves.toBeDefined();
  });
  it("throws if networkCode missing (getMeasurementsForSensor)", async () => {
    await expect(measurementController.getMeasurementsForSensor(undefined as any, "g", "s")).rejects.toThrow(AppError);
  });

  it("getStatsForSensor happy path", async () => {
    await expect(measurementController.getStatsForSensor("n", "g", "s")).resolves.toBeDefined();
  });
  it("getOutliersForSensor happy path", async () => {
    await expect(measurementController.getOutliersForSensor("n", "g", "s")).resolves.toBeDefined();
  });
  it("getMeasurementsForNetwork happy path", async () => {
    await expect(measurementController.getMeasurementsForNetwork("n")).resolves.toBeDefined();
  });
  it("throws if networkCode missing (getMeasurementsForNetwork)", async () => {
    await expect(measurementController.getMeasurementsForNetwork(undefined as any)).rejects.toThrow(AppError);
  });
  it("getStatsForNetwork happy path", async () => {
    await expect(measurementController.getStatsForNetwork("n")).resolves.toBeDefined();
  });
  it("throws if networkCode missing (getStatsForNetwork)", async () => {
    await expect(measurementController.getStatsForNetwork(undefined as any)).rejects.toThrow(AppError);
  });
  it("getOutliersForNetwork happy path", async () => {
    await expect(measurementController.getOutliersForNetwork("n")).resolves.toBeDefined();
  });
  it("throws if networkCode missing (getOutliersForNetwork)", async () => {
    await expect(measurementController.getOutliersForNetwork(undefined as any)).rejects.toThrow(AppError);
  });
});
