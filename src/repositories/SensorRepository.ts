import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Sensor } from "@models/dto/Sensor";

export class SensorRepository {
  private repo: Repository<SensorDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(SensorDAO);
  }

  async getAllSensors(
    networkCode: string,
    gatewayMac: string
  ): Promise<SensorDAO[]> {
    return this.repo.find({ where: { gateway: { macAddress: gatewayMac } } });
  }

  async getSensorByMacAddress(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string
  ): Promise<SensorDAO | null> {
    return this.repo.findOne({
      where: {
        macAddress: sensorMac,
        gateway: { macAddress: gatewayMac, network: { code: networkCode } },
      },
      relations: ["gateway", "gateway.network"],
    });
  }

  async createSensor(
    networkCode: string,
    gatewayMac: string,
    macAddress: string,
    name: string,
    variable: string,
    unit: string,
    description?: string
  ): Promise<SensorDAO> {
    return this.repo.save({
      macAddress,
      name,
      variable,
      unit,
      description,
      gateway: { macAddress: gatewayMac, network: { code: networkCode } },
    });
  }

  async updateSensor(
    existingSensor: SensorDAO,
    sensorUpdated: Sensor
  ): Promise<void> {
    if (sensorUpdated.macAddress && sensorUpdated.macAddress != existingSensor.macAddress){
      // 1. Manually update the primary key
      await this.repo.update({ macAddress: existingSensor.macAddress }, { macAddress: sensorUpdated.macAddress });        
    }

    // 2. Then update other fields (if needed)
    if (sensorUpdated.name || sensorUpdated.description || sensorUpdated.variable || sensorUpdated.unit) {
      await this.repo.update(
        { macAddress: sensorUpdated.macAddress ?? existingSensor.macAddress },
        {
          name: sensorUpdated.name,
          description: sensorUpdated.description,
          variable: sensorUpdated.variable,
          unit: sensorUpdated.unit
        }
      );
    }
  }

  async deleteSensor(sensor: SensorDAO): Promise<void> {
    await this.repo.remove(sensor);
  }
}
