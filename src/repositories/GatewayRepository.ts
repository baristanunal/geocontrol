import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class GatewayRepository {
  private repo: Repository<GatewayDAO>;
  private networkRepo: Repository<NetworkDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(GatewayDAO);
    this.networkRepo = AppDataSource.getRepository(NetworkDAO);
  }

  async getAllGateways(networkCode: string): Promise<GatewayDAO[]> {
    const network = await this.networkRepo.findOne({ where: { code: networkCode }});
    if (!network) {
      throw new Error(`Network with code '${networkCode}' not found`);
    }
    return this.repo.find({ where: { network: { code: networkCode } }, relations: ["sensors"] });
  }

  async getGatewayByMacAddress(networkCode: string, macAddress: string): Promise<GatewayDAO> {
    const network = await this.networkRepo.findOne({ where: { code: networkCode }});
    if (!network) {
      throw new Error(`Network with code '${networkCode}' not found`);
    }
    return findOrThrowNotFound(
      await this.repo.find({ where: { macAddress, network: { code: networkCode } }, relations: ["sensors"] }),
      () => true,
      `Gateway with MAC address '${macAddress}' not found in network '${networkCode}'`
    );
  }

  async createGateway(networkCode: string, macAddress: string, name: string, description?: string): Promise<GatewayDAO> {
    const network = await this.networkRepo.findOne({ where: { code: networkCode } });
    if (!network) {
      throw new Error(`Network with code '${networkCode}' not found`);
    }

    throwConflictIfFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Gateway with MAC address '${macAddress}' already exists`
    );

    return this.repo.save({
      macAddress,
      name,
      description,
      network
    });
  }

  async updateGateway(networkCode: string, macAddress: string, name: string, description?: string): Promise<GatewayDAO> {
    const gateway = await this.getGatewayByMacAddress(networkCode, macAddress);
    gateway.name = name;
    gateway.description = description;
    return this.repo.save(gateway);
  }

  async deleteGateway(networkCode: string, macAddress: string): Promise<void> {
    await this.repo.remove(await this.getGatewayByMacAddress(networkCode, macAddress));
  }
} 