import { Network as NetworkDTO } from "@dto/Network";
import { NetworkService } from "@services/networkService";
import { mapNetworkDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const service = new NetworkService();
  return (await service.getAllNetworks()).map(mapNetworkDAOToDTO);
}

export async function getNetwork(networkCode: string): Promise<NetworkDTO> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  const service = new NetworkService();
  return mapNetworkDAOToDTO(await service.getNetworkByCode(networkCode));
}

export async function createNetwork(network: NetworkDTO): Promise<void> {
  if (!network.code) throw new AppError("Network code is required", 400);
  if (!network.name) throw new AppError("Network name is required", 400);
  const service = new NetworkService();
  await service.createNetwork(network);
}

export async function updateNetwork(networkCode: string, network: NetworkDTO): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  if (!network.name) throw new AppError("Network name is required", 400);
  const service = new NetworkService();
  await service.updateNetwork(networkCode, network);
}

export async function deleteNetwork(networkCode: string): Promise<void> {
  if (!networkCode) throw new AppError("Network code is required", 400);
  const service = new NetworkService();
  await service.deleteNetwork(networkCode);
}
