import { NetworkRepository } from "@repositories/NetworkRepository";
import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

export class NetworkService {
  private repo = new NetworkRepository();

  /**
   * Get all networks.
   * @returns All networks.
   */
  async getAllNetworks(): Promise<NetworkDTO[]> {
    return this.repo.getAllNetworks();
  }

  /**
   * Create a new network.
   * @param network - The network to create.
   */
  async createNetwork(network: NetworkDTO): Promise<void> {
    // check if the network already exists
    const existingNetwork = await this.repo.getNetworkByCode(network.code);
    if (existingNetwork) throw new ConflictError(`Network with code '${network.code}' already exists`);
    
    await this.repo.createNetwork(
      network.code,
      network.name,
      network.description
    );
  }

  /**
   * Update a network.
   * @param code - The code of the network to update.
   * @param network - The network to update.
   */
  async updateNetwork(code: string, network: NetworkDTO): Promise<void> {
    // check if the network exists
    const existingNetwork = await this.repo.getNetworkByCode(code);
    if (!existingNetwork) throw new NotFoundError(`Network with code ${code} not found`);

    // Check if the new network code is already in use
    if (network.code && code != network.code){
      const existingNetworkWithNewCode = await this.repo.getNetworkByCode(network.code);
      if (existingNetworkWithNewCode) throw new ConflictError(`Network with code ${network.code} already exists`);
    }
    await this.repo.updateNetwork(existingNetwork, network);
  }

  /**
   * Delete a network.
   * @param code - The code of the network to delete.
   */ 
  async deleteNetwork(networkCode: string): Promise<void> {
    // check if the network exists
    const existingNetwork = await this.repo.getNetworkByCode(networkCode);
    if (!existingNetwork) throw new NotFoundError(`Network with code '${networkCode}' not found`);

    await this.repo.deleteNetwork(existingNetwork);
  }

  /**
   * Get a network by its code.
   * @param code - The code of the network to get.
   * @returns The network.
   */
  async getNetworkByCode(code: string): Promise<NetworkDAO> {
    const network = await this.repo.getNetworkByCode(code);
    if (!network) throw new NotFoundError(`Network with code '${code}' not found`);
    return network;
  }
}
