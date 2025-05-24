// tests/unit/repositories/gatewayRepository.test.ts

// --- 1. Mock کردن AppDataSource و متدهای repository
const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockSave = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      findOne: mockFindOne,
      save: mockSave,
      update: mockUpdate,
      delete: mockDelete,
    }),
  },
}));

// --- 2. ایمپورت Repository و DAO
import { GatewayRepository } from "@repositories/GatewayRepository";
import { GatewayDAO } from "@models/dao/GatewayDAO";

describe("GatewayRepository (unit)", () => {
  let repo: GatewayRepository;

  beforeAll(() => {
    repo = new GatewayRepository();
  });

  afterEach(() => {
    // پاک کردن کال‌های mockها برای هر تست
    jest.clearAllMocks();
  });

  it("findAll should call repo.find() and return its result", async () => {
    // آماده‌سازی داده‌های mock
    const gw = new GatewayDAO();
    gw.macAddress = "TEST_MAC";
    gw.name = "TestGW";
    gw.description = "desc";
    gw.networkCode = "NET1";
    mockFind.mockResolvedValue([gw]);

    // فراخوانی تابع
    const result = await repo.findAll();

    // assertions
    expect(mockFind).toHaveBeenCalledTimes(1);
    expect(result).toEqual([gw]);
  });

  // می‌توانی اینجا تست‌های اضافی (findById, save, update, delete) را هم اضافه کنی
});
