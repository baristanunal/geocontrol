import * as userController from "@controllers/userController";
import { UserRepository } from "@repositories/UserRepository";
import AppError from "@models/errors/AppError";
import { UserType } from "@models/UserType";
import { UserDAO } from "@models/dao/UserDAO";

jest.mock("@repositories/UserRepository");

describe("userController", () => {
  const userRepo = UserRepository as jest.MockedClass<typeof UserRepository>;
  const mockUser: UserDAO = {
    username: "testuser",
    password: "secret",
    type: UserType.Operator
  };


  beforeEach(() => {
    userRepo.prototype.getAllUsers.mockResolvedValue([mockUser]);
    userRepo.prototype.getUserByUsername.mockResolvedValue(mockUser);
    userRepo.prototype.createUser.mockResolvedValue(undefined);
    userRepo.prototype.deleteUser.mockResolvedValue(undefined);
  });

  it("gets all users", async () => {
    const result = await userController.getAllUsers();
    expect(result[0]).toHaveProperty("username");
  });

  it("gets a user", async () => {
    const result = await userController.getUser("user");
    expect(result).toHaveProperty("username");
  });

  it("throws if username missing (getUser)", async () => {
    await expect(userController.getUser(undefined as any)).rejects.toThrow(AppError);
  });

  it("creates a user", async () => {
    await expect(userController.createUser({ username: "user", password: "pass", type: "admin" } as any)).resolves.toBeUndefined();
  });

  it("throws if username missing (createUser)", async () => {
    await expect(userController.createUser({ password: "pass", type: "admin" } as any)).rejects.toThrow(AppError);
  });

  it("throws if password missing (createUser)", async () => {
    await expect(userController.createUser({ username: "user", type: "admin" } as any)).rejects.toThrow(AppError);
  });

  it("throws if type missing (createUser)", async () => {
    await expect(userController.createUser({ username: "user", password: "pass" } as any)).rejects.toThrow(AppError);
  });

  it("deletes a user", async () => {
    await expect(userController.deleteUser("user")).resolves.toBeUndefined();
  });

  it("throws if username missing (deleteUser)", async () => {
    await expect(userController.deleteUser(undefined as any)).rejects.toThrow(AppError);
  });
}); 