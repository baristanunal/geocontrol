import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("NetworkRepository: SQLite in-memory", () => {
  const repo = new NetworkRepository();

  it("create network", async () => {
    const created = await repo.createNetwork(
      "net001",
      "TestNet",
      "A test network"
    );
    expect(created).toMatchObject({
      code: "net001",
      name: "TestNet",
      description: "A test network",
    });

    const found = await repo.getNetworkByCode("net001");
    expect(found.code).toBe("net001");
  });

  it("get network: not found", async () => {
    await expect(repo.getNetworkByCode("ghost")).resolves.toBeNull();
  });

  it("update network", async () => {
    await repo.createNetwork("net001", "Name1", "Desc1");
    const net = await repo.getNetworkByCode("net001");
    await repo.updateNetwork(net, { name: "Name2", description: "Desc2" });

    const updated = await repo.getNetworkByCode("net001");
    expect(updated.name).toBe("Name2");
    expect(updated.description).toBe("Desc2");
  });

  it("delete network", async () => {
    await repo.createNetwork("net001", "DeleteMe", "To be removed");
    const net = await repo.getNetworkByCode("net001");
    await repo.deleteNetwork(net);

    await expect(repo.getNetworkByCode("net001")).resolves.toBeNull();
  });
});
