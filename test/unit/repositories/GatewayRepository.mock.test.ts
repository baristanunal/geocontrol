import { GatewayRepository } from "@repositories/GatewayRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { Gateway } from "@dto/Gateway";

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

describe("GatewayRepository: mocked DB", () => {
  const repo = new GatewayRepository();

  const gateway: Gateway = {
    macAddress: "00:11:22:33:44:55",
    name: "Mock Gateway",
    description: "A test gateway",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("create gateway", async () => {
    mockSave.mockResolvedValue(undefined);

    await repo.createGateway("network-1", gateway);

    expect(mockSave).toHaveBeenCalledWith({
      macAddress: gateway.macAddress,
      name: gateway.name,
      description: gateway.description,
      network: { code: "network-1" },
    });
  });

  it("get gateway by MAC", async () => {
    const dao = new GatewayDAO();
    dao.macAddress = gateway.macAddress;
    dao.name = gateway.name;
    dao.description = gateway.description;
    dao.networkCode = "network-1";

    mockFindOne.mockResolvedValue(dao);

    const result = await repo.getGatewayByMacAddress(
      "network-1",
      gateway.macAddress
    );
    expect(result).toBe(dao);
  });

  it("get gateway by MAC: not found", async () => {
    mockFindOne.mockResolvedValue(null);
    const result = await repo.getGatewayByMacAddress("network-1", "ghost");
    expect(result).toBeNull();
  });

  it("get all gateways by network", async () => {
    const dao = new GatewayDAO();
    dao.macAddress = gateway.macAddress;
    dao.name = gateway.name;
    dao.description = gateway.description;
    dao.networkCode = "network-1";

    mockFind.mockResolvedValue([dao]);

    const result = await repo.getAllGatewaysByNetwork("network-1");
    expect(result.length).toBe(1);
    expect(result[0]).toBe(dao);
  });

  it("update gateway", async () => {
    const dao = new GatewayDAO();
    dao.macAddress = gateway.macAddress;
    dao.name = "Old Name";
    dao.description = "Old Desc";
    dao.networkCode = "network-1";

    mockUpdate.mockResolvedValue(undefined);

    await repo.updateGateway(dao, {
      macAddress: gateway.macAddress,
      name: "Updated",
      description: "Updated Desc",
    });

    expect(mockUpdate).toHaveBeenCalledWith(
      { macAddress: gateway.macAddress },
      {
        name: "Updated",
        description: "Updated Desc",
      }
    );
  });

  it("delete gateway", async () => {
    const dao = new GatewayDAO();
    dao.macAddress = gateway.macAddress;

    mockRemove.mockResolvedValue(undefined);
    await repo.deleteGateway(dao);

    expect(mockRemove).toHaveBeenCalledWith(dao);
  });
});
