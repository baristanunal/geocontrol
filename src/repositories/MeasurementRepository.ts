import { AppDataSource } from "@database";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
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
    return this.repo.find({ where, order: { createdAt: "ASC" }, relations: ["sensor"] });
  }

  // No business logic, stats, or outlier methods here. All calculations are in the service layer.
}
