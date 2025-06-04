import { SensorRepository } from "@repositories/SensorRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { Sensor } from "@dto/Sensor";

const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockUpdate = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      findOne: mockFindOne,
      save: mockSave,
      remove: mockRemove,
      update: mockUpdate,
    }),
  },
}));

describe("SensorRepository: mocked DB", () => {
  const repo = new SensorRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const sensorDTO: Sensor = {
    macAddress: "AA:BB:CC:DD:EE:FF",
    name: "TempSensor",
    variable: "temperature",
    unit: "C",
    description: "Room sensor",
  };

  const mockGateway = new GatewayDAO();
  mockGateway.macAddress = "00:11:22:33:44:55";
  mockGateway.name = "Mock Gateway";
  mockGateway.networkCode = "net-1";
  mockGateway.network = { code: "net-1" } as any;
  mockGateway.sensors = [];

  it("create sensor", async () => {
    mockSave.mockResolvedValue(undefined);

    await repo.createSensor(
      "net-1",
      mockGateway.macAddress,
      sensorDTO.macAddress!,
      sensorDTO.name!,
      sensorDTO.variable!,
      sensorDTO.unit!,
      sensorDTO.description
    );

    expect(mockSave).toHaveBeenCalledWith({
      macAddress: sensorDTO.macAddress,
      name: sensorDTO.name,
      variable: sensorDTO.variable,
      unit: sensorDTO.unit,
      description: sensorDTO.description,
      gateway: {
        macAddress: mockGateway.macAddress,
        network: { code: "net-1" },
      },
    });
  });

  it("get all sensors by gateway", async () => {
    const s1 = new SensorDAO();
    s1.macAddress = "11:11:11:11:11:11";
    const s2 = new SensorDAO();
    s2.macAddress = "22:22:22:22:22:22";

    mockFind.mockResolvedValue([s1, s2]);

    const results = await repo.getAllSensors("net-1", mockGateway.macAddress);
    expect(results).toHaveLength(2);
  });

  it("get sensor by MAC", async () => {
    const dao = new SensorDAO();
    dao.macAddress = sensorDTO.macAddress!;
    dao.gateway = mockGateway;

    mockFindOne.mockResolvedValue(dao);

    const result = await repo.getSensorByMacAddress(
      "net-1",
      mockGateway.macAddress,
      dao.macAddress
    );
    expect(result?.macAddress).toBe(sensorDTO.macAddress);
  });

  it("get sensor by MAC: not found", async () => {
    mockFindOne.mockResolvedValue(null);
    const result = await repo.getSensorByMacAddress(
      "net-1",
      "ghost-mac",
      "ghost-sensor"
    );
    expect(result).toBeNull();
  });

  it("update sensor", async () => {
    const existing = new SensorDAO();
    existing.macAddress = sensorDTO.macAddress!;
    existing.name = "Old Name";
    existing.variable = "humidity";
    existing.unit = "%";
    existing.gateway = mockGateway;

    mockUpdate.mockResolvedValue(undefined);

    await repo.updateSensor(existing, {
      macAddress: sensorDTO.macAddress,
      name: "Updated Name",
      variable: "CO₂",
      unit: "ppm",
      description: "Updated description",
    });

    expect(mockUpdate).toHaveBeenCalledWith(
      { macAddress: existing.macAddress },
      {
        name: "Updated Name",
        variable: "CO₂",
        unit: "ppm",
        description: "Updated description",
      }
    );
  });

  it("delete sensor", async () => {
    const sensor = new SensorDAO();
    sensor.macAddress = "XX:YY:ZZ";
    sensor.gateway = mockGateway;

    mockRemove.mockResolvedValue(undefined);

    await repo.deleteSensor(sensor);
    expect(mockRemove).toHaveBeenCalledWith(sensor);
  });
});
