import { MeasurementRepository } from "@repositories/MeasurementRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

let sensor: SensorDAO;

beforeEach(async () => {
  await TestDataSource.getRepository(MeasurementDAO).clear();
  await TestDataSource.getRepository(SensorDAO).clear();
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();

  const network = await TestDataSource.getRepository(NetworkDAO).save({
    code: "net-1",
    name: "Test Network",
  });

  const gateway = await TestDataSource.getRepository(GatewayDAO).save({
    macAddress: "AA:BB:CC:DD:EE:FF",
    name: "Gateway 1",
    networkCode: network.code,
    network,
  });

  sensor = await TestDataSource.getRepository(SensorDAO).save({
    macAddress: "11:22:33:44:55:66",
    name: "Sensor 1",
    variable: "temperature",
    unit: "c",
    gateway,
  });
});

describe("MeasurementRepository: SQLite in-memory", () => {
  const repo = new MeasurementRepository();

  it("create single measurement", async () => {
    const now = new Date();
    const result = await repo.createMeasurement(sensor, 23.5, now);

    expect(result).toBeDefined();
    expect(result.value).toBe(23.5);
    expect(result.createdAt.toISOString()).toBe(now.toISOString());
    expect(result.sensor.macAddress).toBe(sensor.macAddress);
  });

  it("create multiple measurements with and without createdAt", async () => {
    const now = new Date();
    const earlier = new Date(now.getTime() - 60000);
    const results = await repo.createManyMeasurements(sensor, [
      { value: 22.1, createdAt: earlier.toISOString() },
      { value: 23.7 },
    ]);

    expect(results.length).toBe(2);
    expect(results[0].value).toBe(22.1);
    expect(results[1].value).toBe(23.7);
    expect(results[0].createdAt).toBeInstanceOf(Date);
    expect(results[1].createdAt).toBeInstanceOf(Date);
  });

  it("createManyMeasurements with empty array", async () => {
    const results = await repo.createManyMeasurements(sensor, []);
    expect(results).toEqual([]);
  });

  it("get measurements by sensor (no filter)", async () => {
    await repo.createMeasurement(sensor, 20.0, new Date());

    const results = await repo.getMeasurementsBySensor(sensor);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].sensor.macAddress).toBe(sensor.macAddress);
  });

  it("get measurements with both start and end date", async () => {
    const now = new Date();
    const earlier = new Date(now.getTime() - 100000);
    const later = new Date(now.getTime() + 100000);

    await repo.createMeasurement(sensor, 19.5, now);

    const results = await repo.getMeasurementsBySensor(sensor, earlier, later);
    expect(results.length).toBe(1);
    expect(results[0].value).toBe(19.5);
  });

  it("get measurements with only start date", async () => {
    const now = new Date();
    const earlier = new Date(now.getTime() - 100000);

    await repo.createMeasurement(sensor, 21.5, now);

    const results = await repo.getMeasurementsBySensor(sensor, earlier);
    expect(results.length).toBeGreaterThan(0);
  });

  it("get measurements with only end date", async () => {
    const now = new Date();
    const later = new Date(now.getTime() + 100000);

    await repo.createMeasurement(sensor, 22.5, now);

    const results = await repo.getMeasurementsBySensor(
      sensor,
      undefined,
      later
    );
    expect(results.length).toBeGreaterThan(0);
  });
});
