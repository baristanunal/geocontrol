import { Gateway } from "@dto/Gateway";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { mapGatewayDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";
import { GatewayService } from "@services/GatewayService";

export async function getAllGateways(networkCode: string): Promise<Gateway[]> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  const gatewayService = new GatewayService();
  return (await gatewayService.getGatewaysByNetwork(networkCode)).map(mapGatewayDAOToDTO);
}

export async function getGateway(networkCode: string, macAddress: string): Promise<Gateway> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!macAddress) throw new AppError("Gateway MAC address is required", 400);
  const gatewayService = new GatewayService();
  // retrieve data from service
  return mapGatewayDAOToDTO(await gatewayService.getGatewayByMacAddress(networkCode, macAddress));
}

export async function createGateway(networkCode: string, gateway: Gateway): Promise<Gateway> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!gateway.macAddress) throw new AppError("Gateway MAC address is required", 400);
  if (!gateway.name) throw new AppError("Gateway name is required", 400);
  const gatewayService = new GatewayService();
  return mapGatewayDAOToDTO(
    await gatewayService.createGateway(
      networkCode,
      gateway
    )
  );
}

export async function updateGateway(networkCode: string, macAddress: string, gateway: Gateway): Promise<Gateway> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!macAddress) throw new AppError("Gateway MAC address is required", 400);
  if (!gateway.name) throw new AppError("Gateway name is required", 400);
  const gatewayService = new GatewayService();
  return mapGatewayDAOToDTO(
    await gatewayService.updateGateway(networkCode, macAddress, gateway)
  );
}

export async function deleteGateway(networkCode: string, macAddress: string): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!macAddress) throw new AppError("Gateway MAC address is required", 400);
  const gatewayService = new GatewayService();
  await gatewayService.deleteGateway(networkCode, macAddress);
} 