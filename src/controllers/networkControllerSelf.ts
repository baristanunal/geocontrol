import { Network } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";

export async function getAllNetworks(): Promise<Network[]> {
  const networkRepo = new NetworkRepository();
  return (await networkRepo.getAllNetworks()).map(mapNetworkDAOToDTO);
}

export async function getNetwork(code: string): Promise<Network> {
  if (!code) throw new AppError("Network code is required", 400);
  const networkRepo = new NetworkRepository();
  return mapNetworkDAOToDTO(await networkRepo.getNetworkByCode(code));
}

export async function createNetwork(network: Network): Promise<Network> {
  if (!network.code) throw new AppError("Network code is required", 400);
  if (!network.name) throw new AppError("Network name is required", 400);
  const networkRepo = new NetworkRepository();
  return mapNetworkDAOToDTO(
    await networkRepo.createNetwork(
      network.code,
      network.name,
      network.description
    )
  );
}

export async function updateNetwork(code: string, network: Network): Promise<Network> {
  if (!code) throw new AppError("Network code is required", 400);
  if (!network.name) throw new AppError("Network name is required", 400);
  const networkRepo = new NetworkRepository();
  return mapNetworkDAOToDTO(
    await networkRepo.updateNetwork(code, network.code, network.name, network.description)
  );
}

export async function deleteNetwork(code: string): Promise<void> {
  if (!code) throw new AppError("Network code is required", 400);
  const networkRepo = new NetworkRepository();
  await networkRepo.deleteNetwork(code);
} 