import { GatewayRepository } from "@repositories/GatewayRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { NetworkDAO } from "@dao/NetworkDAO";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();

  const net = new NetworkDAO();
  net.code = "network-1";
  net.name = "Test Network";
  net.description = "Network for testing";
  await TestDataSource.getRepository(NetworkDAO).save(net);
});

describe("GatewayRepository: SQLite in-memory", () => {
  const repo = new GatewayRepository();

  const gateway = {
    macAddress: "00:11:22:33:44:55",
    name: "Test Gateway",
    description: "Testing gateway",
    networkCode: "network-1",
    network: {
      code: "network-1",
      name: "Test Network",
      description: "Network for testing",
    },
  };

  it("create and fetch gateway by MAC", async () => {
    await repo.createGateway("network-1", gateway);
    const found = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );
    expect(found).toBeDefined();
    expect(found?.macAddress).toBe(gateway.macAddress);
    expect(found?.networkCode).toBe("network-1");
  });

  it("get gateway by MAC: not found", async () => {
    const found = await repo.getGatewayByMacAddress("network-1", "ghost");
    expect(found).toBeNull();
  });

  it("findAll should return all gateways", async () => {
    await repo.createGateway("network-1", gateway);
    const result = await repo.findAll();

    expect(result.length).toBeGreaterThan(0);
    expect(result[0].macAddress).toBe(gateway.macAddress);
  });

  it("update gateway: no changes", async () => {
    await repo.createGateway("network-1", gateway);
    const existing = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );

    // Pass empty update object
    await repo.updateGateway(existing!, {});

    const unchanged = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );

    // Expect original values to remain
    expect(unchanged?.name).toBe(gateway.name);
    expect(unchanged?.description).toBe(gateway.description);
  });

  it("get all gateways by network", async () => {
    await repo.createGateway("network-1", gateway);
    const gateways = await repo.getAllGatewaysByNetwork("network-1");
    expect(gateways.length).toBe(1);
    expect(gateways[0].macAddress).toBe(gateway.macAddress);
  });

  it("update gateway", async () => {
    await repo.createGateway("network-1", gateway);
    const existing = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );

    await repo.updateGateway(existing!, {
      macAddress: gateway.macAddress,
      name: "Updated Name",
      description: "Updated Description",
    });

    const updated = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );
    expect(updated?.name).toBe("Updated Name");
    expect(updated?.description).toBe("Updated Description");
  });

  it("update gateway: change macAddress", async () => {
    await repo.createGateway("network-1", gateway);
    const original = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );

    const updatedMac = "11:22:33:44:55:66";
    await repo.updateGateway(original!, {
      macAddress: updatedMac,
      name: "Mac Updated",
    });

    const result = await repo.getGatewayByMacAddress("network-1", updatedMac);
    expect(result).toBeDefined();
    expect(result?.name).toBe("Mac Updated");
  });

  it("delete gateway", async () => {
    await repo.createGateway("network-1", gateway);
    const toDelete = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );

    await repo.deleteGateway(toDelete!);

    const deleted = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );
    expect(deleted).toBeNull();
  });
});
