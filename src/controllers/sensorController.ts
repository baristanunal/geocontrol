import { Sensor } from "@dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";
import { mapSensorDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";

export async function getAllSensors(networkCode: string, gatewayMac: string): Promise<Sensor[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  const sensorRepo = new SensorRepository();
  return (await sensorRepo.getAllSensors(networkCode, gatewayMac)).map(mapSensorDAOToDTO);
}

export async function getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<Sensor> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  const sensorRepo = new SensorRepository();
  return mapSensorDAOToDTO(await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac));
}

export async function createSensor(networkCode: string, gatewayMac: string, sensor: Sensor): Promise<Sensor> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensor.macAddress) throw new AppError("Sensor MAC address is required", 400);
  if (!sensor.name) throw new AppError("Sensor name is required", 400);
  if (!sensor.variable) throw new AppError("Sensor variable is required", 400);
  if (!sensor.unit) throw new AppError("Sensor unit is required", 400);
  const sensorRepo = new SensorRepository();
  return mapSensorDAOToDTO(
    await sensorRepo.createSensor(
      networkCode,
      gatewayMac,
      sensor.macAddress,
      sensor.name,
      sensor.variable,
      sensor.unit,
      sensor.description
    )
  );
}

export async function updateSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  sensor: Sensor
): Promise<Sensor> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  if (!sensor.name) throw new AppError("Sensor name is required", 400);
  if (!sensor.variable) throw new AppError("Sensor variable is required", 400);
  if (!sensor.unit) throw new AppError("Sensor unit is required", 400);
  const sensorRepo = new SensorRepository();
  return mapSensorDAOToDTO(
    await sensorRepo.updateSensor(
      networkCode,
      gatewayMac,
      sensorMac,
      sensor.name,
      sensor.variable,
      sensor.unit,
      sensor.description
    )
  );
}

export async function deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gatewayMac) throw new AppError("Gateway MAC address is required", 400);
  if (!sensorMac) throw new AppError("Sensor MAC address is required", 400);
  const sensorRepo = new SensorRepository();
  await sensorRepo.deleteSensor(networkCode, gatewayMac, sensorMac);
} 