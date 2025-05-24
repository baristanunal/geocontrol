import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      remove: mockRemove,
    }),
  },
}));

describe("NetworkRepository: mocked database", () => {
  const repo = new NetworkRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("create network", async () => {
    mockFind.mockResolvedValue([]);

    const net = new NetworkDAO();
    net.code = "net001";
    net.name = "Test Network";
    net.description = "Desc";

    mockSave.mockResolvedValue(net);

    const result = await repo.createNetwork("net001", "Test Network", "Desc");

    expect(result).toBeInstanceOf(NetworkDAO);
    expect(result.code).toBe("net001");
    expect(result.name).toBe("Test Network");
    expect(result.description).toBe("Desc");

    expect(mockSave).toHaveBeenCalledWith({
      code: "net001",
      name: "Test Network",
      description: "Desc",
    });
  });

  it("create network: conflict", async () => {
    const existing = new NetworkDAO();
    existing.code = "net001";
    existing.name = "Dup";
    existing.description = "Dup";

    mockFind.mockResolvedValue([existing]);

    await expect(repo.createNetwork("net001", "Dup", "Dup")).rejects.toThrow(
      ConflictError
    );
  });

  it("get network by code", async () => {
    const found = new NetworkDAO();
    found.code = "net001";
    found.name = "Test";
    found.description = "Desc";

    mockFind.mockResolvedValue([found]);

    const result = await repo.getNetworkByCode("net001");
    expect(result).toBe(found);
    expect(result.name).toBe("Test");
  });

  it("get network by code: not found", async () => {
    mockFind.mockResolvedValue([]);

    await expect(repo.getNetworkByCode("ghost")).rejects.toThrow(NotFoundError);
  });

  it("delete network", async () => {
    const net = new NetworkDAO();
    net.code = "net001";
    net.name = "ToDelete";
    net.description = "Gone";

    mockFind.mockResolvedValue([net]);
    mockRemove.mockResolvedValue(undefined);

    await repo.deleteNetwork("net001");

    expect(mockRemove).toHaveBeenCalledWith(net);
  });
});
