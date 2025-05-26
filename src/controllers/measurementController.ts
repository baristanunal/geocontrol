import AppError from "@models/errors/AppError";
import { SensorRepository } from "@repositories/SensorRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { MeasurementToJSON } from "@dto/Measurement";
import { MeasurementsToJSON } from "@dto/Measurements";
import { StatsToJSON } from "@dto/Stats";

export async function storeMeasurement(networkCode: string, gatewayMac: string, sensorMac: string, value: number, createdAt?: string): Promise<any> {
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  // Validate sensor exists
  const sensor = await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
  // Store measurement (no isOutlier field)
  const dateObj = createdAt ? new Date(createdAt) : new Date();
  const measurement = await measurementRepo.createMeasurement(sensor, value, dateObj);
  return MeasurementToJSON(measurement);
}

// TODO: Validate start date <= end date in the middleware before calling this function
export async function getMeasurementsForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<any> {
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  const sensor = await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
  const start = startDate ? new Date(startDate) : undefined;
  const end = endDate ? new Date(endDate) : undefined;
  const stats = await measurementRepo.getStatsBySensor(sensor, start, end);
  const measurements = await measurementRepo.getMeasurementsBySensor(sensor, start, end);
  const measurementsWithOutlier = measurements.map(m => ({
    createdAt: m.createdAt,
    value: m.value,
    isOutlier: stats ? (m.value > stats.upperThreshold || m.value < stats.lowerThreshold) : false
  }));
  return {
    sensorMacAddress: sensor.macAddress,
    stats,
    measurements: measurementsWithOutlier
  };
}

function serializeStats(stats: any, startDateStr?: string, endDateStr?: string) {
  console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
  console.log("stats", stats);
  console.log("startDateStr", startDateStr);
  console.log("endDateStr", endDateStr);
  return {
    startDate: startDateStr ?? null,
    endDate: endDateStr ?? null,
    mean: stats?.mean ?? null,
    variance: stats?.variance ?? null,
    upperThreshold: stats?.upperThreshold ?? null,
    lowerThreshold: stats?.lowerThreshold ?? null,
  };
}

export async function getStatsForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<any> {
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  const sensor = await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
  const start = startDate ? new Date(startDate) : undefined;
  const end = endDate ? new Date(endDate) : undefined;
  const stats = await measurementRepo.getStatsBySensor(sensor, start, end);
  return serializeStats(stats, startDate, endDate);
}

export async function getOutliersForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string): Promise<any> {
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  const sensor = await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
  const start = startDate ? new Date(startDate) : undefined;
  const end = endDate ? new Date(endDate) : undefined;
  const stats = await measurementRepo.getStatsBySensor(sensor, start, end);
  const outliers = await measurementRepo.getOutliersBySensor(sensor, start, end);
  const outlierMeasurements = outliers.map(({ measurement }) => ({
    createdAt: measurement.createdAt,
    value: measurement.value,
    isOutlier: true
  }));
  return {
    sensorMac: sensor.macAddress,
    stats: serializeStats(stats, startDate, endDate),
    measurements: outlierMeasurements
  };
}

export async function getMeasurementsForNetwork(networkCode: string, startDate?: string, endDate?: string): Promise<any[]> {
  const networkRepo = new NetworkRepository();
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  const network = await networkRepo.getNetworkByCode(networkCode);
  const start = startDate ? new Date(startDate) : undefined;
  const end = endDate ? new Date(endDate) : undefined;
  const sensors = await sensorRepo.getSensorsByNetwork(network);
  let results: any[] = [];
  for (const sensor of sensors) {
    const stats = await measurementRepo.getStatsBySensor(sensor, start, end);
    const measurements = await measurementRepo.getMeasurementsBySensor(sensor, start, end);
    const measurementsWithOutlier = measurements.map(m => ({
      createdAt: m.createdAt,
      value: m.value,
      isOutlier: stats ? (m.value > stats.upperThreshold || m.value < stats.lowerThreshold) : false
    }));
    results.push({
      sensorMacAddress: sensor.macAddress,
      stats,
      measurements: measurementsWithOutlier
    });
  }
  return results;
}

export async function getStatsForNetwork(networkCode: string, startDate?: string, endDate?: string): Promise<any[]> {
  const networkRepo = new NetworkRepository();
  const measurementRepo = new MeasurementRepository();
  const network = await networkRepo.getNetworkByCode(networkCode);
  const start = startDate ? new Date(startDate) : undefined;
  const end = endDate ? new Date(endDate) : undefined;
  const statsObj = await measurementRepo.getStatsByNetwork(network, start, end);
  const result = Object.entries(statsObj).map(([sensorMacAddress, stats]) => ({ sensorMacAddress, stats }));
  return result.map(MeasurementsToJSON);
}

export async function getOutliersForNetwork(networkCode: string, startDate?: string, endDate?: string): Promise<any[]> {
  const networkRepo = new NetworkRepository();
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  const network = await networkRepo.getNetworkByCode(networkCode);
  const start = startDate ? new Date(startDate) : undefined;
  const end = endDate ? new Date(endDate) : undefined;
  const sensors = await sensorRepo.getSensorsByNetwork(network);
  let results: any[] = [];
  for (const sensor of sensors) {
    const stats = await measurementRepo.getStatsBySensor(sensor, start, end);
    const outliers = await measurementRepo.getOutliersBySensor(sensor, start, end);
    const outlierMeasurements = outliers.map(({ measurement }) => ({
      createdAt: measurement.createdAt,
      value: measurement.value,
      isOutlier: true
    }));
    results.push({
      sensorMac: sensor.macAddress,
      stats: serializeStats(stats, startDate, endDate),
      measurements: outlierMeasurements
    });
  }
  return results;
}

export async function storeMeasurements(networkCode: string, gatewayMac: string, sensorMac: string, measurements: { value: number, createdAt?: string }[]): Promise<any[]> {
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();
  const sensor = await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);

  const created = await measurementRepo.createManyMeasurements(sensor, measurements);
  return created.map(MeasurementToJSON);
}