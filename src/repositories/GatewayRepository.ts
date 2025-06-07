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

  async updateGateway(existingGateway: GatewayDAO, gatewayUpdated: Gateway): Promise<void> {
    if (gatewayUpdated.macAddress && gatewayUpdated.macAddress != existingGateway.macAddress){
      // 1. Manually update the primary key
      await this.repo.update({ macAddress: existingGateway.macAddress }, { macAddress: gatewayUpdated.macAddress });        
    }

    // 2. Then update other fields (if needed)
    if (gatewayUpdated.name || gatewayUpdated.description) {
      await this.repo.update(
        { macAddress: gatewayUpdated.macAddress ?? existingGateway.macAddress },
        {
          name: gatewayUpdated.name,
          description: gatewayUpdated.description
        }
      );
    }  
  }


  async deleteGateway(gateway: GatewayDAO): Promise<void> {
    await this.repo.remove(gateway);
  }
}