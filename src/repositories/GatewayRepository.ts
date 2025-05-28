import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { Gateway } from "@models/dto/Gateway";

export class GatewayRepository {
  private repo: Repository<GatewayDAO>;

  constructor() {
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
  async getAllGatewaysByNetwork(networkCode: string): Promise<GatewayDAO[]> {
    return this.repo.find({ where: { networkCode }, relations: ["sensors"] });
  }


  /**
   * Find a single Gateway by its MAC address.
   * @param macAddress - The MAC address of the gateway.
   */
  async getGatewayByMacAddress(networkCode: string, macAddress: string): Promise<GatewayDAO | null> {
    return this.repo.findOne({ where: { macAddress, network: { code: networkCode } }, relations: ["sensors"] });
  }


  async createGateway(networkCode: string, gateway: Gateway): Promise<GatewayDAO> {
    return this.repo.save({
      macAddress: gateway.macAddress,
      name: gateway.name,
      description: gateway.description,
      network: { code: networkCode }
    });
  }

  async updateGateway(networkCode: string, macAddress: string, gatewayUpdated: Gateway): Promise<GatewayDAO> {
    const gateway = await this.getGatewayByMacAddress(networkCode, macAddress);
    if (gatewayUpdated.name) gateway.name = gatewayUpdated.name;
    if (gatewayUpdated.description) gateway.description = gatewayUpdated.description;
    if (gatewayUpdated.macAddress) gateway.macAddress = gatewayUpdated.macAddress;
    return this.repo.save(gateway);
  }


  async deleteGateway(networkCode: string, macAddress: string): Promise<void> {
    await this.repo.remove(await this.getGatewayByMacAddress(networkCode, macAddress));
  }
}