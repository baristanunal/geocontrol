import { Sensor } from "@dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";
import { mapSensorDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";
import { SensorService } from "@services/sensorService";

export async function getAllSensors(networkCode: string, gatewayMac: string): Promise<Sensor[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  const sensorService = new SensorService();
  return (await sensorService.getSensorsByGateway(networkCode, gatewayMac)).map(mapSensorDAOToDTO);
}

export async function getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<Sensor> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  const sensorService = new SensorService();
  const sensor = await sensorService.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
  return mapSensorDAOToDTO(sensor);
}

export async function createSensor(networkCode: string, gatewayMac: string, sensor: Sensor): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensor.macAddress) throw new AppError("Sensor MAC address is required", 400);
  if (!sensor.name) throw new AppError("Sensor name is required", 400);
  if (!sensor.variable) throw new AppError("Sensor variable is required", 400);
  if (!sensor.unit) throw new AppError("Sensor unit is required", 400);
  const sensorService = new SensorService();
  await sensorService.createSensor(networkCode, gatewayMac, sensor);
}

export async function updateSensor(networkCode: string, gatewayMac: string, sensorMac: string, sensor: Sensor): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  if (!sensor.name) throw new AppError("Sensor name is required", 400);
  if (!sensor.variable) throw new AppError("Sensor variable is required", 400);
  if (!sensor.unit) throw new AppError("Sensor unit is required", 400);
  const sensorService = new SensorService();
  await sensorService.updateSensor(networkCode, gatewayMac, sensorMac, sensor);
}

export async function deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  const sensorService = new SensorService();
  await sensorService.deleteSensor(networkCode, gatewayMac, sensorMac);
} 