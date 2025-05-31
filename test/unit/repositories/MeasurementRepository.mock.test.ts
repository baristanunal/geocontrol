import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockCreate = jest.fn();
const mockTransaction = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      create: mockCreate,
    }),
    transaction: (callback: any) => mockTransaction(callback),
  },
}));

describe("MeasurementRepository: mocked DB", () => {
  const repo = new MeasurementRepository();

  const sensor = new SensorDAO();
  sensor.macAddress = "11:22:33:44:55:66";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("create single measurement", async () => {
    const dao = new MeasurementDAO();
    dao.value = 22;
    dao.createdAt = new Date();
    dao.sensor = sensor;

    mockCreate.mockReturnValue(dao);
    mockSave.mockResolvedValue(dao);

    const result = await repo.createMeasurement(sensor, 22, dao.createdAt);
    expect(result.value).toBe(22);
    expect(result.sensor).toBe(sensor);
  });

  it("create multiple measurements in transaction", async () => {
    const dao1 = new MeasurementDAO();
    dao1.value = 20;
    dao1.createdAt = new Date();

    const dao2 = new MeasurementDAO();
    dao2.value = 21;
    dao2.createdAt = new Date();

    const mockManager = {
      getRepository: () => ({
        create: jest.fn().mockReturnValueOnce(dao1).mockReturnValueOnce(dao2),
        save: jest.fn().mockResolvedValueOnce(dao1).mockResolvedValueOnce(dao2),
      }),
    };

    mockTransaction.mockImplementation(async (cb) => cb(mockManager));

    const results = await repo.createManyMeasurements(sensor, [
      { value: 20 },
      { value: 21 },
    ]);

    expect(results).toHaveLength(2);
    expect(results[0].value).toBe(20);
    expect(results[1].value).toBe(21);
  });

  it("get measurements by sensor", async () => {
    const dao = new MeasurementDAO();
    dao.sensor = sensor;
    dao.value = 25;
    dao.createdAt = new Date();

    mockFind.mockResolvedValue([dao]);

    const results = await repo.getMeasurementsBySensor(sensor);
    expect(results).toHaveLength(1);
    expect(results[0].sensor).toBe(sensor);
  });
});
