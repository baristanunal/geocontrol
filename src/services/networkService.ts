import { NetworkRepository } from "@repositories/NetworkRepository";
import { Network } from "@dto/Network";

export class NetworkService {
  private repo = new NetworkRepository();

  async getAll(): Promise<Network[]> {
    return this.repo.getAllNetworks();
  }

  async create(network: Network): Promise<void> {
    await this.repo.createNetwork(
      network.code!,
      network.name,
      network.description
    );
  }

  async update(code: string, network: Network): Promise<void> {
    await this.repo.updateNetwork(code, network.name, network.description);
  }

  async delete(code: string): Promise<void> {
    await this.repo.deleteNetwork(code);
  }

  async getByCode(code: string): Promise<Network> {
    return this.repo.getNetworkByCode(code);
  }
}
