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

  it("create network: conflict", async () => {
    await repo.createNetwork("net001", "DuplicateNet", "Original");
    await expect(
      repo.createNetwork("net001", "AnotherNet", "This should fail")
    ).rejects.toThrow(ConflictError);
  });

  it("update network: change code", async () => {
    await repo.createNetwork("net001", "CodeNet", "Original code");

    const existing = await repo.getNetworkByCode("net001");
    await repo.updateNetwork(existing, {
      code: "net002",
      name: "CodeNetUpdated",
      description: "Changed code and updated details",
    });

    const updated = await repo.getNetworkByCode("net002");

    expect(updated).not.toBeNull();
    expect(updated.code).toBe("net002");
    expect(updated.name).toBe("CodeNetUpdated");
    expect(updated.description).toBe("Changed code and updated details");

    const old = await repo.getNetworkByCode("net001");
    expect(old).toBeNull(); // Old code should not exist anymore
  });

  it("update network: only name is updated", async () => {
    await repo.createNetwork("net002", "OldName", "OldDesc");
    const net = await repo.getNetworkByCode("net002");

    await repo.updateNetwork(net, { name: "OnlyNameUpdated" });

    const updated = await repo.getNetworkByCode("net002");
    expect(updated.name).toBe("OnlyNameUpdated");
    expect(updated.description).toBe("OldDesc"); // unchanged
  });

  it("update network: only description is updated", async () => {
    await repo.createNetwork("net010", "OldName", "OldDesc");
    const net = await repo.getNetworkByCode("net010");

    await repo.updateNetwork(net, { description: "OnlyDescUpdated" });

    const updated = await repo.getNetworkByCode("net010");
    expect(updated.name).toBe("OldName"); // unchanged
    expect(updated.description).toBe("OnlyDescUpdated");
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
