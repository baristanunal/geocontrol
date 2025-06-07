import { SensorRepository } from "@repositories/SensorRepository";
import { Sensor } from "@dto/Sensor";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorDAO } from "@models/dao/SensorDAO";
import { throwConflictIfFound } from "@utils";
import { ConflictError } from "@models/errors/ConflictError";
import { NetworkDAO } from "@models/dao/NetworkDAO";

export class SensorService {
  private repository = new SensorRepository();
  private gatewayRepository = new GatewayRepository();
  private networkRepository = new NetworkRepository();
  /**
   * Get all sensors for a given gateway.
   * @param networkCode - The code of the network.
   * @param gatewayMac - The MAC address of the gateway.
   */
  async getSensorsByGateway(networkCode: string, gatewayMac: string): Promise<SensorDAO[]> {
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const gateway = await this.gatewayRepository.getGatewayByMacAddress(networkCode, gatewayMac);
    if (!gateway) {
      throw new NotFoundError("Gateway with MAC address '${gatewayMac}' not found");
    }
    return this.repository.getAllSensors(networkCode, gatewayMac);
  }

  /**
   * Get a sensor by its MAC address.
   * @param networkCode - The code of the network.
   * @param gatewayMac - The MAC address of the gateway.
   * @param sensorMac - The MAC address of the sensor.
   */
  async getSensorByMacAddress(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDAO | null> {
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const gateway = await this.gatewayRepository.getGatewayByMacAddress(networkCode, gatewayMac);
    if (!gateway) {
      throw new NotFoundError("Gateway with MAC address '${gatewayMac}' not found");
    }
    const sensor = await this.repository.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) {
      throw new NotFoundError("Sensor with MAC address '${sensorMac}' not found");
    }
    return sensor;
  }

  /**
   * Create a new sensor.
   * @param networkCode - The code of the network.
   * @param gatewayMac - The MAC address of the gateway.
   * @param sensor - The sensor to create.
   */
  async createSensor(networkCode: string, gatewayMac: string, sensor: Sensor): Promise<void> {
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const gateway = await this.gatewayRepository.getGatewayByMacAddress(networkCode, gatewayMac);
    if (!gateway) {
      throw new NotFoundError("Gateway with MAC address '${gatewayMac}' not found");
    }
    // check if the sensor already exists
    const existingSensor = await this.repository.getSensorByMacAddress(networkCode, gatewayMac, sensor.macAddress);
    if (existingSensor) {
      throw new ConflictError("Sensor with MAC address '${sensor.macAddress}' already exists");
    }
    await this.repository.createSensor(
      networkCode,
      gatewayMac,
      sensor.macAddress,
      sensor.name,
      sensor.variable,
      sensor.unit,
      sensor.description
    );
  }

  /**
   * Update an existing sensor.
   * @param networkCode - The code of the network.
   * @param gatewayMac - The MAC address of the gateway.
   * @param sensorMac - The MAC address of the sensor.
   * @param sensor - The sensor to update.
   */
  async updateSensor(networkCode: string, gatewayMac: string, sensorMac: string, sensor: Sensor): Promise<void> {
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const gateway = await this.gatewayRepository.getGatewayByMacAddress(networkCode, gatewayMac);
    if (!gateway) {
      throw new NotFoundError("Gateway with MAC address '${gatewayMac}' not found");
    }
    const existingSensor = await this.repository.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!existingSensor) {
      throw new NotFoundError("Sensor with MAC address '${sensorMac}' not found");
    }
    // check if the sensor with the new MAC address already exists
    if (sensor.macAddress && sensor.macAddress !== sensorMac) {
      const sensorWithNewMac = await this.repository.getSensorByMacAddress(networkCode, gatewayMac, sensor.macAddress);
      if (sensorWithNewMac) {
        throw new ConflictError("Sensor with MAC address '${sensor.macAddress}' already exists");
      }
    }
    this.repository.updateSensor(existingSensor, sensor);
  }

  /**
   * Delete a sensor.
   * @param networkCode - The code of the network.
   * @param gatewayMac - The MAC address of the gateway.
   * @param sensorMac - The MAC address of the sensor.
   */
  async deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const gateway = await this.gatewayRepository.getGatewayByMacAddress(networkCode, gatewayMac);
    if (!gateway) {
      throw new NotFoundError("Gateway with MAC address '${gatewayMac}' not found");
    }
    const sensor = await this.repository.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    if (!sensor) {
      throw new NotFoundError("Sensor with MAC address '${sensorMac}' not found");
    }
    this.repository.deleteSensor(sensor);
  }

  /**
   * Get all sensors for a given network.
   * @param network - The network entity.
   */
  async getSensorsByNetwork(network: NetworkDAO): Promise<SensorDAO[]> {
    const gateways = await this.gatewayRepository.getAllGatewaysByNetwork(network.code);
    let sensors: SensorDAO[] = [];
    for (const gateway of gateways) {
      const gatewaySensors = await this.repository.getAllSensors(network.code, gateway.macAddress);
      sensors = sensors.concat(gatewaySensors);
    }
    return sensors;
  }
}