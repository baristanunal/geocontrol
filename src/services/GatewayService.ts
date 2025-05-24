import { UpdateResult, DeleteResult } from "typeorm";
import { GatewayRepository } from "../repositories/GatewayRepository";
import { GatewayDAO } from "../models/dao/GatewayDAO";

/**
 * Service layer for Gateway business logic.
 * Uses GatewayRepository to perform data operations.
 */
export class GatewayService {
  private repository = new GatewayRepository();

  /**
   * Get all gateways.
   */
  async getAllGateways(): Promise<GatewayDAO[]> {
    return this.repository.findAll();
  }

  /**
   * Get all gateways for a given network.
   * @param networkCode - The code of the network.
   */
  async getGatewaysByNetwork(networkCode: string): Promise<GatewayDAO[]> {
    return this.repository.findByNetwork(networkCode);
  }

  /**
   * Get a single gateway by MAC address.
   * @param macAddress - The MAC address of the gateway.
   */
  async getGatewayById(macAddress: string): Promise<GatewayDAO | null> {
    return this.repository.findById(macAddress);
  }

  /**
   * Create a new gateway.
   * @param gatewayData - Data to create the gateway.
   */
  async createGateway(gatewayData: GatewayDAO): Promise<GatewayDAO> {
    return this.repository.save(gatewayData);
  }

  /**
   * Update an existing gateway.
   * @param macAddress - The MAC address of the gateway to update.
   * @param partialData - Partial data for update.
   */
  async updateGateway(
    macAddress: string,
    partialData: Partial<GatewayDAO>
  ): Promise<UpdateResult> {
    return this.repository.update(macAddress, partialData);
  }

  /**
   * Delete a gateway by MAC address.
   * @param macAddress - The MAC address of the gateway to delete.
   */
  async deleteGateway(macAddress: string): Promise<DeleteResult> {
    return this.repository.delete(macAddress);
  }
}
