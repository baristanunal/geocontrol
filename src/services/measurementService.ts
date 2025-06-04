import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { MeasurementToJSON, Measurement } from "@models/dto/Measurement";
import { MeasurementsToJSON } from "@models/dto/Measurements";
import { SensorService } from "@services/sensorService";

function calculateStats(measurements: Measurement[], startDate?: string, endDate?: string) {

    const formatDate = (dateStr?: string) =>
        dateStr ? new Date(dateStr) : null;

  if (!measurements.length) {
    return {
      startDate: formatDate(startDate) ?? null,
      endDate: formatDate(endDate) ?? null,
      mean: 0,
      variance: 0,
      upperThreshold: 0,
      lowerThreshold: 0,
    };
  }
  const values = measurements.map(m => m.value);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const upperThreshold = mean + 2 * stdDev;
  const lowerThreshold = mean - 2 * stdDev;
  // if startDate or endDate is not given, use the earliest and latest measurement date
  const startDateObj = startDate ? new Date(startDate) : new Date(Math.min(...measurements.map(m => new Date(m.createdAt).getTime())));
  const endDateObj = endDate ? new Date(endDate) : new Date(Math.max(...measurements.map(m => new Date(m.createdAt).getTime())));


  return {
    startDate: startDateObj ?? null,
    endDate: endDateObj ?? null,
    mean,
    variance,
    upperThreshold,
    lowerThreshold,
  };
}

export class MeasurementService {
  private measurementRepo = new MeasurementRepository();
  private sensorRepo = new SensorRepository();
  private networkRepo = new NetworkRepository();
  private sensorService = new SensorService();

  async storeMeasurement(networkCode: string, gatewayMac: string, sensorMac: string, value: number, createdAt?: string) {
    const sensor = await this.sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) throw new NotFoundError("Sensor not found");
    const dateObj = createdAt ? new Date(createdAt) : new Date();
    const measurement = await this.measurementRepo.createMeasurement(sensor, value, dateObj);
    return MeasurementToJSON(measurement);
  }

  async storeMeasurements(networkCode: string, gatewayMac: string, sensorMac: string, measurements: { value: number, createdAt?: string }[]) {
    const sensor = await this.sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) throw new NotFoundError("Sensor not found");
    const created = await this.measurementRepo.createManyMeasurements(sensor, measurements);
    return created.map(MeasurementToJSON);
  }

  async getMeasurementsForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string) {
    const sensor = await this.sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) throw new NotFoundError("Sensor not found");
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    const measurements = await this.measurementRepo.getMeasurementsBySensor(sensor, start, end);
    const stats = calculateStats(measurements, startDate, endDate);
    const measurementsWithOutlier = measurements.map(m => ({
      createdAt: m.createdAt,
      value: m.value,
      isOutlier: stats.mean !== null && stats.variance !== null ? (m.value > stats.upperThreshold || m.value < stats.lowerThreshold) : false
    }));
    return {
      sensorMacAddress: sensor.macAddress,
      stats,
      measurements: measurementsWithOutlier
    };
  }

  async getStatsForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string) {
    const sensor = await this.sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) throw new NotFoundError("Sensor not found");
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    const measurements = await this.measurementRepo.getMeasurementsBySensor(sensor, start, end);
    return calculateStats(measurements, startDate, endDate);
  }

  async getOutliersForSensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate?: string, endDate?: string) {
    const sensor = await this.sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) throw new NotFoundError("Sensor not found");
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    const measurements = await this.measurementRepo.getMeasurementsBySensor(sensor, start, end);
    const stats = calculateStats(measurements, startDate, endDate);
    const outlierMeasurements = measurements.filter(m => stats.mean !== null && stats.variance !== null && (m.value > stats.upperThreshold || m.value < stats.lowerThreshold)).map(m => ({
      createdAt: m.createdAt,
      value: m.value,
      isOutlier: true
    }));
    return {
      sensorMacAddress: sensor.macAddress,
      stats,
      measurements: outlierMeasurements
    };
  }

  async getMeasurementsForNetwork(networkCode: string, startDate?: string, endDate?: string) {
    const network = await this.networkRepo.getNetworkByCode(networkCode);
    if (!network) throw new NotFoundError("Network not found");
    const sensors = await this.sensorService.getSensorsByNetwork(network);
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    let results: any[] = [];
    for (const sensor of sensors) {
      const measurements = await this.measurementRepo.getMeasurementsBySensor(sensor, start, end);
      const stats = calculateStats(measurements, startDate, endDate);
      const measurementsWithOutlier = measurements.map(m => ({
        createdAt: m.createdAt.toISOString(),
        value: m.value,
        isOutlier: stats.mean !== null && stats.variance !== null ? (m.value > stats.upperThreshold || m.value < stats.lowerThreshold) : false
      }));
      results.push({
        sensorMacAddress: sensor.macAddress,
        stats,
        measurements: measurementsWithOutlier
      });
    }
    return results;
  }

  async getStatsForNetwork(networkCode: string, startDate?: string, endDate?: string) {
    const network = await this.networkRepo.getNetworkByCode(networkCode);
    if (!network) throw new NotFoundError("Network not found");
    const sensors = await this.sensorService.getSensorsByNetwork(network);
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    let results: any[] = [];
    for (const sensor of sensors) {
      const measurements = await this.measurementRepo.getMeasurementsBySensor(sensor, start, end);
      const stats = calculateStats(measurements, startDate, endDate);
      results.push({ sensorMacAddress: sensor.macAddress, stats });
    }
    return results.map(MeasurementsToJSON);
  }

  async getOutliersForNetwork(networkCode: string, startDate?: string, endDate?: string) {
    const network = await this.networkRepo.getNetworkByCode(networkCode);
    if (!network) throw new NotFoundError("Network not found");
    const sensors = await this.sensorService.getSensorsByNetwork(network);
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    let results: any[] = [];
    for (const sensor of sensors) {
      const measurements = await this.measurementRepo.getMeasurementsBySensor(sensor, start, end);
      const stats = calculateStats(measurements, startDate, endDate);
      const outlierMeasurements = measurements.filter(m => stats.mean !== null && stats.variance !== null && (m.value > stats.upperThreshold || m.value < stats.lowerThreshold)).map(m => ({
        createdAt: m.createdAt.toISOString(),
        value: m.value,
        isOutlier: true
      }));
      results.push({
        sensorMacAddress: sensor.macAddress,
        stats,
        measurements: outlierMeasurements
      });
    }
    return results;
  }
} 