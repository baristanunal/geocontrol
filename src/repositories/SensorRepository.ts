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
  ): Promise<void> {
    this.repo.save({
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
    if (sensorUpdated.name) existingSensor.name = sensorUpdated.name;
    if (sensorUpdated.variable)
      existingSensor.variable = sensorUpdated.variable;
    if (sensorUpdated.unit) existingSensor.unit = sensorUpdated.unit;
    if (sensorUpdated.description)
      existingSensor.description = sensorUpdated.description;
    if (sensorUpdated.macAddress)
      existingSensor.macAddress = sensorUpdated.macAddress;
    await this.repo.save(existingSensor);
  }

  async deleteSensor(sensor: SensorDAO): Promise<void> {
    await this.repo.remove(sensor);
  }

  // TODO: UPDATE THIS AND CREATE A SERVICE FOR THIS AND USER IT IN THE CONTROLLER
  async getSensorsByNetwork(network: NetworkDAO): Promise<SensorDAO[]> {
    const gateways = await AppDataSource.getRepository(GatewayDAO).find({
      where: { network },
    });
    let sensors: SensorDAO[] = [];
    for (const gateway of gateways) {
      const gatewaySensors = await AppDataSource.getRepository(SensorDAO).find({
        where: { gateway },
      });
      sensors = sensors.concat(gatewaySensors);
    }
    return sensors;
  }
}
