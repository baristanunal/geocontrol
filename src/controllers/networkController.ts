import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const networkRepo = new NetworkRepository();
  const networks = await networkRepo.getAllNetworks();
  return networks.map(mapNetworkDAOToDTO);
}

export async function getNetworkByCode(
  networkCode: string
): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  const network = await networkRepo.getNetworkByCode(networkCode);
  return mapNetworkDAOToDTO(network);
}

export async function createNetwork(networkDto: NetworkDTO): Promise<void> {
  const networkRepo = new NetworkRepository();
  await networkRepo.createNetwork(
    networkDto.code,
    networkDto.name,
    networkDto.description
  );
}

export async function updateNetwork(
  networkCode: string,
  networkDto: NetworkDTO
): Promise<void> {
  const networkRepo = new NetworkRepository();
  await networkRepo.updateNetwork(
    networkCode,
    networkDto.name,
    networkDto.description
  );
}

export async function deleteNetwork(networkCode: string): Promise<void> {
  const networkRepo = new NetworkRepository();
  await networkRepo.deleteNetwork(networkCode);
}
