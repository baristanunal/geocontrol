import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockUpdate = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      remove: mockRemove,
      findOne: mockFind,
      update: mockUpdate,
    }),
  },
}));

describe("NetworkRepository: mocked database", () => {
  const repo = new NetworkRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("create network", async () => {
    mockFind.mockResolvedValue(undefined);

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

  it("get network by code", async () => {
    const found = new NetworkDAO();
    found.code = "net001";
    found.name = "Test";
    found.description = "Desc";

    mockFind.mockResolvedValue(found);

    const result = await repo.getNetworkByCode("net001");
    expect(result).toBe(found);
    expect(result.name).toBe("Test");
  });

  it("get network by code: not found", async () => {
    mockFind.mockResolvedValue(null);

    const result = await repo.getNetworkByCode("ghost");
    expect(result).toBeNull();
  });

  it("delete network", async () => {
    const net = new NetworkDAO();
    net.code = "net001";
    net.name = "ToDelete";
    net.description = "Gone";

    mockRemove.mockResolvedValue(undefined);
    await repo.deleteNetwork(net);
    expect(mockRemove).toHaveBeenCalledWith(net);
  });
});
