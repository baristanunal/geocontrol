import { AppDataSource } from "@database";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Repository } from "typeorm";
import { Between, MoreThanOrEqual, LessThanOrEqual } from "typeorm";


export class MeasurementRepository {
  private repo: Repository<MeasurementDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(MeasurementDAO);
  }

  async createMeasurement(sensor: SensorDAO, value: number, createdAt: Date): Promise<MeasurementDAO> {
    const measurement = this.repo.create({ value, createdAt, sensor });
    return this.repo.save(measurement);
  }

  async createManyMeasurements(sensor: SensorDAO, measurements: { value: number, createdAt?: string }[]): Promise<MeasurementDAO[]> {
    return await AppDataSource.transaction(async (manager) => {
      const repo = manager.getRepository(MeasurementDAO);
      const results: MeasurementDAO[] = [];
      for (const m of measurements) {
        const dateObj = m.createdAt ? new Date(m.createdAt) : new Date();
        const measurement = repo.create({ value: m.value, createdAt: dateObj, sensor });
        results.push(await repo.save(measurement));
      }
      return results;
    });
  }

  async getMeasurementsBySensor(sensor: SensorDAO, startDate?: Date, endDate?: Date): Promise<MeasurementDAO[]> {
    const where: any = { sensor };
    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
    } else if (startDate) {
      where.createdAt = MoreThanOrEqual(startDate);
    } else if (endDate) {
      where.createdAt = LessThanOrEqual(endDate);
    }
    console.log("startDate", startDate, "endDate", endDate);
    console.log("where", where);
    console.log("sensor", sensor);
    return this.repo.find({ where, order: { createdAt: "ASC" }, relations: ["sensor"] });
  }

  async getStatsBySensor(sensor: SensorDAO, startDate?: Date, endDate?: Date) {
    const measurements = await this.getMeasurementsBySensor(sensor, startDate, endDate);
    if (measurements.length === 0) return null;
    const values = measurements.map(m => m.value);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const upperThreshold = mean + 2 * stdDev;
    const lowerThreshold = mean - 2 * stdDev;
    return { mean, variance, upperThreshold, lowerThreshold, startDate, endDate };
  }

  async getOutliersBySensor(sensor: SensorDAO, startDate?: Date, endDate?: Date): Promise<{measurement: MeasurementDAO, isOutlier: boolean}[]> {
    const measurements = await this.getMeasurementsBySensor(sensor, startDate, endDate);
    if (measurements.length === 0) return [];
    const values = measurements.map(m => m.value);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const upper = mean + 2 * stdDev;
    const lower = mean - 2 * stdDev;
    return measurements.map(m => ({
      measurement: m,
      isOutlier: m.value > upper || m.value < lower
    })).filter(mo => mo.isOutlier);
  }

  async getMeasurementsByNetwork(network: NetworkDAO, startDate?: Date, endDate?: Date): Promise<MeasurementDAO[]> {
    // Get all gateways in the network
    console.log("network", network);
    console.log("!!!!! startDate", startDate, "endDate", endDate);
    const gateways = await AppDataSource.getRepository("GatewayDAO").find({ where: { network }, relations: ["network"] });
    let allMeasurements: MeasurementDAO[] = [];
    for (const gateway of gateways) {
      console.log("gateway", gateway);
      // Get all sensors for this gateway
      const sensors = await AppDataSource.getRepository("SensorDAO").find({ where: { gateway }, relations: ["gateway"] });
      console.log("sensors", sensors);
      for (const sensor of sensors) {
        const ms = await this.getMeasurementsBySensor(sensor as SensorDAO, startDate, endDate);
        console.log("ms", ms);
        allMeasurements = allMeasurements.concat(ms);
      }
    }
    return allMeasurements;
  }

  async getStatsByNetwork(network: NetworkDAO, startDate?: Date, endDate?: Date) {
    // Get all gateways in the network
    const gateways = await AppDataSource.getRepository("GatewayDAO").find({ where: { network }, relations: ["network"] });
    const statsObj: Record<string, any> = {};
    for (const gateway of gateways) {
      // Get all sensors for this gateway
      const sensors = await AppDataSource.getRepository("SensorDAO").find({ where: { gateway }, relations: ["gateway"] });
      for (const sensor of sensors) {
        const stats = await this.getStatsBySensor(sensor as SensorDAO, startDate, endDate);
        if (stats) statsObj[(sensor as SensorDAO).macAddress] = stats;
      }
    }
    return statsObj;
  }

  async getOutliersByNetwork(network: NetworkDAO, startDate?: Date, endDate?: Date): Promise<{sensor: SensorDAO, measurement: MeasurementDAO, isOutlier: boolean}[]> {
    // Get all gateways in the network
    const gateways = await AppDataSource.getRepository("GatewayDAO").find({ where: { network }, relations: ["network"] });
    let outliers: {sensor: SensorDAO, measurement: MeasurementDAO, isOutlier: boolean}[] = [];
    for (const gateway of gateways) {
      // Get all sensors for this gateway
      const sensors = await AppDataSource.getRepository("SensorDAO").find({ where: { gateway }, relations: ["gateway"] });
      for (const sensor of sensors) {
        const sensorOutliers = await this.getOutliersBySensor(sensor as SensorDAO, startDate, endDate);
        outliers = outliers.concat(sensorOutliers.map(o => ({ sensor: sensor as SensorDAO, ...o })));
      }
    }
    return outliers;
  }
}
