import { SensorRepository } from "@repositories/SensorRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

let gateway: GatewayDAO;

beforeEach(async () => {
  await TestDataSource.getRepository(SensorDAO).clear();
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();

  const network = await TestDataSource.getRepository(NetworkDAO).save({
    code: "net-1",
    name: "Test Network",
  });

  gateway = await TestDataSource.getRepository(GatewayDAO).save({
    macAddress: "00:11:22:33:44:55",
    name: "Gateway",
    networkCode: "net-1",
    network,
  });
});

describe("SensorRepository: SQLite in-memory", () => {
  const repo = new SensorRepository();

  it("create and retrieve sensor", async () => {
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "AA:BB:CC:DD:EE:FF",
      "TempSensor",
      "temperature",
      "C",
      "Sensor in room"
    );

    const found = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "AA:BB:CC:DD:EE:FF"
    );

    expect(found).toBeDefined();
    expect(found?.macAddress).toBe("AA:BB:CC:DD:EE:FF");
    expect(found?.gateway.macAddress).toBe(gateway.macAddress);
  });

  it("get all sensors by gateway", async () => {
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "11:11:11:11:11:11",
      "S1",
      "humidity",
      "%"
    );
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "22:22:22:22:22:22",
      "S2",
      "temp",
      "C"
    );

    const sensors = await repo.getAllSensors("net-1", gateway.macAddress);
    expect(sensors.length).toBeGreaterThanOrEqual(2);
    expect(sensors.map((s) => s.macAddress)).toContain("11:11:11:11:11:11");
    expect(sensors.map((s) => s.macAddress)).toContain("22:22:22:22:22:22");
  });

  it("update sensor: only unit is updated", async () => {
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "66:66:66:66:66:66",
      "SensorOne",
      "temperature",
      "C"
    );

    const existing = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "66:66:66:66:66:66"
    );

    await repo.updateSensor(existing!, {
      macAddress: "66:66:66:66:66:66",
      unit: "Kelvin",
    });

    const updated = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "66:66:66:66:66:66"
    );

    expect(updated?.unit).toBe("Kelvin");
    expect(updated?.name).toBe("SensorOne"); // unchanged
  });

  it("update sensor: change macAddress", async () => {
    // Create sensor with original MAC
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "55:55:55:55:55:55",
      "MacChangeSensor",
      "light",
      "lux"
    );

    const existing = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "55:55:55:55:55:55"
    );
    expect(existing).toBeDefined();

    // Update the MAC address
    await repo.updateSensor(existing!, {
      macAddress: "66:66:66:66:66:66",
      name: "Sensor with new MAC",
      variable: "light",
      unit: "lux",
    });

    const updated = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "66:66:66:66:66:66"
    );

    expect(updated).toBeDefined();
    expect(updated?.macAddress).toBe("66:66:66:66:66:66");
    expect(updated?.name).toBe("Sensor with new MAC");

    // Make sure the old MAC is gone
    const old = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "55:55:55:55:55:55"
    );
    expect(old).toBeNull();
  });

  it("update sensor", async () => {
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "33:33:33:33:33:33",
      "OldSensor",
      "co2",
      "ppm"
    );

    const existing = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "33:33:33:33:33:33"
    );
    expect(existing).toBeDefined();

    await repo.updateSensor(existing!, {
      macAddress: "33:33:33:33:33:33",
      name: "Updated Sensor",
      variable: "CO₂",
      unit: "ppm",
      description: "Updated desc",
    });

    const updated = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "33:33:33:33:33:33"
    );
    expect(updated?.name).toBe("Updated Sensor");
    expect(updated?.description).toBe("Updated desc");
  });

  it("delete sensor", async () => {
    await repo.createSensor(
      "net-1",
      gateway.macAddress,
      "44:44:44:44:44:44",
      "ToDelete",
      "noise",
      "dB"
    );

    const toDelete = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "44:44:44:44:44:44"
    );
    expect(toDelete).toBeDefined();
    await repo.deleteSensor(toDelete!);

    const result = await repo.getSensorByMacAddress(
      "net-1",
      gateway.macAddress,
      "44:44:44:44:44:44"
    );
    expect(result).toBeNull();
  });
});
