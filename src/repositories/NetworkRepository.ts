import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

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
  async getNetworkByCode(code: string): Promise<NetworkDAO> {
    return findOrThrowNotFound(
      await this.repo.find({ where: { code }, relations: ["gateways", "gateways.sensors"] }),
      () => true,
      `Network with code '${code}' not found`
    );
  }

  /**
   * Create a new network
   */
  async createNetwork(
    code: string,
    name?: string,
    description?: string
  ): Promise<NetworkDAO> {
    throwConflictIfFound(
      await this.repo.find({ where: { code } }),
      () => true,
      `Network with code '${code}' already exists`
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
    code: string,
    name?: string,
    description?: string
  ): Promise<void> {
    const network = await this.getNetworkByCode(code);
    network.name = name;
    network.description = description;
    await this.repo.save(network);
  }

  /**
   * Delete a network
   */
  async deleteNetwork(code: string): Promise<void> {
    const network = await this.getNetworkByCode(code);
    await this.repo.remove(network);
  }
}
