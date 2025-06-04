import { UpdateResult, DeleteResult } from "typeorm";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { Gateway } from "@dto/Gateway";
/**
 * Service layer for Gateway business logic.
 * Uses GatewayRepository to perform data operations.
 */
export class GatewayService {
  private repository = new GatewayRepository();
  private networkRepository = new NetworkRepository();


  /**
   * Get all gateways for a given network.
   * @param networkCode - The code of the network.
   */
  async getGatewaysByNetwork(networkCode: string): Promise<GatewayDAO[]> {
    // Check if the network exists
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const gateways = await this.repository.getAllGatewaysByNetwork(networkCode);
    return gateways;
  }

  /**
   * Get a single gateway by MAC address.
   * @param macAddress - The MAC address of the gateway.
   */
  async getGatewayByMacAddress(networkCode: string, macAddress: string): Promise<GatewayDAO | null> {
    // check if the network exists
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    // check if the gateway exists
    const gateway = await this.repository.getGatewayByMacAddress(networkCode, macAddress);
    if (!gateway) {
      throw new NotFoundError("Gateway with MAC address '${macAddress}' not found");
    }
    return gateway;
  }

  /**
   * Create a new gateway.
   * @param networkCode - The code of the network.
   * @param gatewayData - Data to create the gateway.
   */
  async createGateway(networkCode: string, gatewayData: Gateway): Promise<void> {
    // check if the network exists
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${gatewayData.network.code}' not found");
    }
    // check if the gateway already exists
    const existingGateway = await this.repository.getGatewayByMacAddress(networkCode, gatewayData.macAddress);
    if (existingGateway) {
      throw new ConflictError("Gateway with MAC address '${gatewayData.macAddress}' already exists");
    }
    this.repository.createGateway(networkCode, gatewayData);
  }

  /**
   * Update an existing gateway.
   * @param macAddress - The MAC address of the gateway to update.
   * @param partialData - Partial data for update.
   */
  async updateGateway(networkCode: string, macAddress: string, gateway: Gateway): Promise<void> {
    // check if the network exists
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    // check if the gateway exists
    const existingGateway = await this.repository.getGatewayByMacAddress(networkCode, macAddress);
    if (!existingGateway) {
      throw new NotFoundError("Gateway with MAC address '${macAddress}' not found");
    }

    // Check if the new MAC address is already in use
    if (gateway.macAddress && gateway.macAddress !== existingGateway.macAddress) {
      const existingGatewayWithNewMac = await this.repository.getGatewayByMacAddress(networkCode, gateway.macAddress);
      if (existingGatewayWithNewMac) {
        throw new ConflictError(`Gateway with MAC address '${gateway.macAddress}' already exists`);
      }
    }
    // Update the gateway
    this.repository.updateGateway(existingGateway, gateway);
  }

  /**
   * Delete a gateway by MAC address.
   * @param macAddress - The MAC address of the gateway to delete.
   */
  async deleteGateway(networkCode: string, macAddress: string): Promise<void> {
    // check if the gateway exists
    const network = await this.networkRepository.getNetworkByCode(networkCode);
    if (!network) {
      throw new NotFoundError("Network with code '${networkCode}' not found");
    }
    const existingGateway = await this.repository.getGatewayByMacAddress(networkCode, macAddress);
    if (!existingGateway) {
      throw new NotFoundError("Gateway with MAC address '${macAddress}' not found");
    }
    this.repository.deleteGateway(existingGateway);
  }
}
