import { Gateway } from "@dto/Gateway";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { mapGatewayDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";

export async function getAllGateways(networkCode: string): Promise<Gateway[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  const gatewayRepo = new GatewayRepository();
  return (await gatewayRepo.getAllGateways(networkCode)).map(mapGatewayDAOToDTO);
}

export async function getGateway(networkCode: string, macAddress: string): Promise<Gateway> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!macAddress) throw new AppError("Gateway MAC address is required", 400);
  const gatewayRepo = new GatewayRepository();
  return mapGatewayDAOToDTO(await gatewayRepo.getGatewayByMacAddress(networkCode, macAddress));
}

export async function createGateway(networkCode: string, gateway: Gateway): Promise<Gateway> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gateway.macAddress) throw new AppError("Gateway MAC address is required", 400);
  if (!gateway.name) throw new AppError("Gateway name is required", 400);
  const gatewayRepo = new GatewayRepository();
  return mapGatewayDAOToDTO(
    await gatewayRepo.createGateway(
      networkCode,
      gateway.macAddress,
      gateway.name,
      gateway.description
    )
  );
}

export async function updateGateway(networkCode: string, macAddress: string, gateway: Gateway): Promise<Gateway> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!macAddress) throw new AppError("Gateway MAC address is required", 400);
  if (!gateway.name) throw new AppError("Gateway name is required", 400);
  const gatewayRepo = new GatewayRepository();
  return mapGatewayDAOToDTO(
    await gatewayRepo.updateGateway(networkCode, macAddress, gateway.name, gateway.description)
  );
}

export async function deleteGateway(networkCode: string, macAddress: string): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!macAddress) throw new AppError("Gateway MAC address is required", 400);
  const gatewayRepo = new GatewayRepository();
  await gatewayRepo.deleteGateway(networkCode, macAddress);
} 