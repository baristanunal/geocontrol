import { NetworkService } from "@services/networkService";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { Network as NetworkDTO } from "@dto/Network";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock("@repositories/NetworkRepository");
const MockRepo = NetworkRepository as jest.MockedClass<typeof NetworkRepository>;

describe("NetworkService business logic", () => {
  let service: NetworkService;
  let repo: jest.Mocked<NetworkRepository>;

  beforeEach(() => {
    repo = new MockRepo() as jest.Mocked<NetworkRepository>;
    service = new NetworkService();
    // @ts-ignore
    service.repo = repo;
  });

  describe("createNetwork", () => {
    it("throws ConflictError if creating a duplicate network", async () => {
      repo.getNetworkByCode.mockResolvedValue({ code: "net001" } as any);
      await expect(service.createNetwork({ code: "net001", name: "Dup" } as NetworkDTO)).rejects.toThrow(ConflictError);
    });
    it("creates a network if not duplicate", async () => {
      repo.getNetworkByCode.mockResolvedValue(null);
      repo.createNetwork.mockResolvedValue({ code: "net002", name: "New" } as any);
      await expect(service.createNetwork({ code: "net002", name: "New" } as NetworkDTO)).resolves.toBeUndefined();
    });
  });

  describe("getNetworkByCode", () => {
    it("throws NotFoundError if getting non-existent network", async () => {
      repo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.getNetworkByCode("ghost")).rejects.toThrow(NotFoundError);
    });
    it("gets a network if it exists", async () => {
      repo.getNetworkByCode.mockResolvedValue({ code: "net003", name: "Exists" } as any);
      await expect(service.getNetworkByCode("net003")).resolves.toEqual({ code: "net003", name: "Exists" });
    });
  });

  describe("updateNetwork", () => {
    it("throws NotFoundError if updating non-existent network", async () => {
      repo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.updateNetwork("ghost", { name: "Update" } as NetworkDTO)).rejects.toThrow(NotFoundError);
    });
    it("updates a network if it exists", async () => {
      repo.getNetworkByCode.mockResolvedValue({ code: "net004", name: "Old" } as any);
      repo.updateNetwork.mockResolvedValue(undefined);
      await expect(service.updateNetwork("net004", { name: "New" } as NetworkDTO)).resolves.toBeUndefined();
    });
  });

  describe("deleteNetwork", () => {
    it("throws NotFoundError if deleting non-existent network", async () => {
      repo.getNetworkByCode.mockResolvedValue(null);
      await expect(service.deleteNetwork("ghost")).rejects.toThrow(NotFoundError);
    });
    it("deletes a network if it exists", async () => {
      repo.getNetworkByCode.mockResolvedValue({ code: "net005", name: "Del" } as any);
      repo.deleteNetwork.mockResolvedValue(undefined);
      await expect(service.deleteNetwork("net005")).resolves.toBeUndefined();
    });
  });
}); 