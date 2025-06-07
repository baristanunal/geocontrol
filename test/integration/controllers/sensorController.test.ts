import * as sensorController from "@controllers/sensorController";
import { SensorService } from "@services/sensorService";
import { mapSensorDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";
import { SensorDAO } from "@models/dao/SensorDAO";
jest.mock("@services/sensorService");
jest.mock("@services/mapperService");

describe("sensorController", () => {
  const sensorService = SensorService as jest.MockedClass<typeof SensorService>;
  const mockSensor: SensorDAO = { macAddress: "mac", name: "sensor", description: "d", variable: "v", unit: "u", gateway: null, measurements: [], gatewayMacAddress: "gw" };
  (mapSensorDAOToDTO as jest.Mock).mockReturnValue(mockSensor);

  beforeEach(() => {
    sensorService.prototype.getSensorsByGateway.mockResolvedValue([mockSensor]);
    sensorService.prototype.getSensorByMacAddress.mockResolvedValue(mockSensor);
    sensorService.prototype.createSensor.mockResolvedValue(undefined);
    sensorService.prototype.updateSensor.mockResolvedValue(undefined);
    sensorService.prototype.deleteSensor.mockResolvedValue(undefined);
  });

  it("gets all sensors", async () => {
    const result = await sensorController.getAllSensors("net", "gw");
    expect(result[0]).toEqual(mockSensor);
  });

  it("throws if networkCode missing (getAllSensors)", async () => {
    await expect(sensorController.getAllSensors(undefined as any, "gw")).rejects.toThrow(AppError);
  });

  it("throws if gatewayMac missing (getAllSensors)", async () => {
    await expect(sensorController.getAllSensors("net", undefined as any)).rejects.toThrow(AppError);
  });

  it("gets a sensor", async () => {
    const result = await sensorController.getSensor("net", "gw", "mac");
    expect(result).toEqual(mockSensor);
  });

  it("throws if networkCode missing (getSensor)", async () => {
    await expect(sensorController.getSensor(undefined as any, "gw", "mac")).rejects.toThrow(AppError);
  });

  it("throws if gatewayMac missing (getSensor)", async () => {
    await expect(sensorController.getSensor("net", undefined as any, "mac")).rejects.toThrow(AppError);
  });

  it("throws if sensorMac missing (getSensor)", async () => {
    await expect(sensorController.getSensor("net", "gw", undefined as any)).rejects.toThrow(AppError);
  });

  it("creates a sensor", async () => {
    await expect(sensorController.createSensor("net", "gw", { macAddress: "mac", name: "sensor", variable: "v", unit: "u" } as any)).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (createSensor)", async () => {
    await expect(sensorController.createSensor(undefined as any, "gw", { macAddress: "mac", name: "sensor", variable: "v", unit: "u" } as any)).rejects.toThrow(AppError);
  });

  it("throws if gatewayMac missing (createSensor)", async () => {
    await expect(sensorController.createSensor("net", undefined as any, { macAddress: "mac", name: "sensor", variable: "v", unit: "u" } as any)).rejects.toThrow(AppError);
  });

  it("throws if macAddress missing (createSensor)", async () => {
    await expect(sensorController.createSensor("net", "gw", { name: "sensor", variable: "v", unit: "u" } as any)).rejects.toThrow(AppError);
  });

  it("throws if name missing (createSensor)", async () => {
    await expect(sensorController.createSensor("net", "gw", { macAddress: "mac", variable: "v", unit: "u" } as any)).rejects.toThrow(AppError);
  });

  it("throws if variable missing (createSensor)", async () => {
    await expect(sensorController.createSensor("net", "gw", { macAddress: "mac", name: "sensor", unit: "u" } as any)).rejects.toThrow(AppError);
  });

  it("throws if unit missing (createSensor)", async () => {
    await expect(sensorController.createSensor("net", "gw", { macAddress: "mac", name: "sensor", variable: "v" } as any)).rejects.toThrow(AppError);
  });

  it("updates a sensor", async () => {
    await expect(sensorController.updateSensor("net", "gw", "mac", { name: "sensor" } as any)).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (updateSensor)", async () => {
    await expect(sensorController.updateSensor(undefined as any, "gw", "mac", { name: "sensor" } as any)).rejects.toThrow(AppError);
  });

  it("throws if gatewayMac missing (updateSensor)", async () => {
    await expect(sensorController.updateSensor("net", undefined as any, "mac", { name: "sensor" } as any)).rejects.toThrow(AppError);
  });

  it("throws if sensorMac missing (updateSensor)", async () => {
    await expect(sensorController.updateSensor("net", "gw", undefined as any, { name: "sensor" } as any)).rejects.toThrow(AppError);
  });

  it("deletes a sensor", async () => {
    await expect(sensorController.deleteSensor("net", "gw", "mac")).resolves.toBeUndefined();
  });

  it("throws if networkCode missing (deleteSensor)", async () => {
    await expect(sensorController.deleteSensor(undefined as any, "gw", "mac")).rejects.toThrow(AppError);
  });

  it("throws if gatewayMac missing (deleteSensor)", async () => {
    await expect(sensorController.deleteSensor("net", undefined as any, "mac")).rejects.toThrow(AppError);
  });

  it("throws if sensorMac missing (deleteSensor)", async () => {
    await expect(sensorController.deleteSensor("net", "gw", undefined as any)).rejects.toThrow(AppError);
  });
}); 