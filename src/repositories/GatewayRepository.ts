import { Repository, DeleteResult, UpdateResult } from "typeorm";
import { AppDataSource } from "../database/connection";
import { GatewayDAO } from "../models/dao/GatewayDAO";

/**
 * Repository for Gateway entities.
 * Provides CRUD operations on the gateways table.
 */
export class GatewayRepository {
  private repo: Repository<GatewayDAO>;

  constructor() {
    // Initialize the TypeORM repository for GatewayDAO
    this.repo = AppDataSource.getRepository(GatewayDAO);
  }

  /**
   * Retrieve all Gateway records.
   */
  async findAll(): Promise<GatewayDAO[]> {
    return this.repo.find();
  }

  /**
   * Retrieve all Gateways for a specific network.
   * @param networkCode - The code of the network.
   */
  async findByNetwork(networkCode: string): Promise<GatewayDAO[]> {
    return this.repo.find({ where: { networkCode } });
  }

  /**
   * Find a single Gateway by its MAC address.
   * @param macAddress - The MAC address of the gateway.
   */
  async findById(macAddress: string): Promise<GatewayDAO | null> {
    return this.repo.findOne({ where: { macAddress } });
  }

  /**
   * Create a new Gateway or update an existing one.
   * @param gateway - The GatewayDAO instance to save.
   */
  async save(gateway: GatewayDAO): Promise<GatewayDAO> {
    return this.repo.save(gateway);
  }

  /**
   * Partially update a Gateway’s properties.
   * @param macAddress - The MAC address of the gateway to update.
   * @param partial - An object containing the fields to update.
   */
  async update(
    macAddress: string,
    partial: Partial<GatewayDAO>
  ): Promise<UpdateResult> {
    return this.repo.update(macAddress, partial);
  }

  /**
   * Delete a Gateway by its MAC address.
   * @param macAddress - The MAC address of the gateway to delete.
   */
  async delete(macAddress: string): Promise<DeleteResult> {
    return this.repo.delete(macAddress);
  }
}
