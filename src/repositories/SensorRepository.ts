import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class SensorRepository {
  private repo: Repository<SensorDAO>;
  private gatewayRepo: Repository<GatewayDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(SensorDAO);
    this.gatewayRepo = AppDataSource.getRepository(GatewayDAO);
  }

  async getAllSensors(networkCode: string, gatewayMac: string): Promise<SensorDAO[]> {
    const gateway = await this.gatewayRepo.findOne({
      where: { macAddress: gatewayMac, network: { code: networkCode } }
    });
    if (!gateway) {
      throw new Error(`Gateway with MAC address '${gatewayMac}' not found in network '${networkCode}'`);
    }
    return this.repo.find({ where: { gateway: { macAddress: gatewayMac } }});
  }

  async getSensorByMacAddress(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDAO> {
    const gateway = await this.gatewayRepo.findOne({
      where: { macAddress: gatewayMac, network: { code: networkCode } }
    });
    if (!gateway) {
      throw new Error(`Gateway with MAC address '${gatewayMac}' not found in network '${networkCode}'`);
    }
    return findOrThrowNotFound(
      await this.repo.find({ where: { macAddress: sensorMac, gateway: { macAddress: gatewayMac }}}),
      () => true,
      `Sensor with MAC address '${sensorMac}' not found in gateway '${gatewayMac}'`
    );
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
    const gateway = await this.gatewayRepo.findOne({
      where: { macAddress: gatewayMac, network: { code: networkCode } }
    });
    if (!gateway) {
      throw new Error(`Gateway with MAC address '${gatewayMac}' not found in network '${networkCode}'`);
    }

    throwConflictIfFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Sensor with MAC address '${macAddress}' already exists`
    );

    return this.repo.save({
      macAddress,
      name,
      variable,
      unit,
      description,
      gateway
    });
  }

  async updateSensor(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    name: string,
    variable: string,
    unit: string,
    description?: string
  ): Promise<SensorDAO> {
    const sensor = await this.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    sensor.name = name;
    sensor.variable = variable;
    sensor.unit = unit;
    sensor.description = description;
    return this.repo.save(sensor);
  }

  async deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    await this.repo.remove(await this.getSensorByMacAddress(networkCode, gatewayMac, sensorMac));
  }

  async getSensorsByNetwork(network: NetworkDAO): Promise<SensorDAO[]> {
    const gateways = await AppDataSource.getRepository(GatewayDAO).find({ where: { network } });
    let sensors: SensorDAO[] = [];
    for (const gateway of gateways) {
      const gatewaySensors = await AppDataSource.getRepository(SensorDAO).find({ where: { gateway } });
      sensors = sensors.concat(gatewaySensors);
    }
    return sensors;
  }
} 