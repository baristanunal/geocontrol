import AppError from "@models/errors/AppError";
import { MeasurementService } from "@services/measurementService";

const measurementService = new MeasurementService();

export async function storeMeasurement(networkCode: string, gatewayMac: string, sensorMac: string, value: number, createdAt?: string): Promise<any> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  if (typeof value !== "number") throw new AppError("Measurement value is required", 400);
  return measurementService.storeMeasurement(networkCode, gatewayMac, sensorMac, value, createdAt);
}

export async function storeMeasurements(networkCode: string, gatewayMac: string, sensorMac: string, measurements: { value: number, createdAt?: string }[]): Promise<any[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  if (!Array.isArray(measurements)) throw new AppError("Measurements must be an array", 400);
  return measurementService.storeMeasurements(networkCode, gatewayMac, sensorMac, measurements);
}

export async function getMeasurementsForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<any> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  return measurementService.getMeasurementsForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate);
}

export async function getStatsForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<any> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  return measurementService.getStatsForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate);
}

export async function getOutliersForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<any> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  return measurementService.getOutliersForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate);
}

export async function getMeasurementsForNetwork(networkCode: string, startDate?: string, endDate?: string): Promise<any[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  return measurementService.getMeasurementsForNetwork(networkCode, startDate, endDate);
}

export async function getStatsForNetwork(networkCode: string, startDate?: string, endDate?: string): Promise<any[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  return measurementService.getStatsForNetwork(networkCode, startDate, endDate);
}

export async function getOutliersForNetwork(networkCode: string, startDate?: string, endDate?: string): Promise<any[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  return measurementService.getOutliersForNetwork(networkCode, startDate, endDate);
}