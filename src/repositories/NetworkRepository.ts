import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { Network as NetworkDTO } from "@dto/Network";
import { ConflictError } from "@models/errors/ConflictError";

/**
 * Minimal implementation of throwConflictIfFound
 */
function throwConflictIfFound<T>(
  arr: T[],
  predicate: (item: T) => boolean,
  message: string
) {
  if (arr.some(predicate)) {
    throw new ConflictError(message);
  }
}

export class NetworkRepository {
  private repo: Repository<NetworkDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(NetworkDAO);
  }

  /**
   * Get all networks
   */
  getAllNetworks(): Promise<NetworkDAO[]> {
    return this.repo.find({ relations: ["gateways", "gateways.sensors"] }); // Include gateways if needed
  }

  /**
   * Get a network by its code
   */
  async getNetworkByCode(code: string): Promise<NetworkDAO | null> {
    return this.repo.findOne({
      where: { code },
      relations: ["gateways", "gateways.sensors"],
    });
  }

  /**
   * Create a new network
   */
  async createNetwork(
    code: string,
    name?: string,
    description?: string
  ): Promise<NetworkDAO> {
    // Check for duplicate code
    const existingNetwork = await this.repo.findOne({ where: { code } });
    throwConflictIfFound(
      [existingNetwork],
      (network) => !!network,
      "Network code must be unique."
    );

    return this.repo.save({
      code,
      name,
      description,
    });
  }

  /**
   * Update an existing network
   */
  async updateNetwork(
    existingNetwork: NetworkDAO,
    networkUpdated: NetworkDTO
  ): Promise<void> {
    const oldCode = existingNetwork.code;

    if (networkUpdated.code && networkUpdated.code !== oldCode) {
      // 1. Manually update the primary key
      await this.repo.update({ code: oldCode }, { code: networkUpdated.code });
    }

    // 2. Then update other fields (if needed)
    if (networkUpdated.name || networkUpdated.description) {
      await this.repo.update(
        { code: networkUpdated.code ?? oldCode },
        {
          name: networkUpdated.name,
          description: networkUpdated.description,
        }
      );
    }
  }

  /**
   * Delete a network
   */
  async deleteNetwork(network: NetworkDAO): Promise<void> {
    await this.repo.remove(network);
  }
}
