import * as authController from "@controllers/authController";
import { UserRepository } from "@repositories/UserRepository";
import { generateToken } from "@services/authService";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import AppError from "@models/errors/AppError";
import { UserType } from "@models/UserType";
import { UserDAO } from "@models/dao/UserDAO";

jest.mock("@repositories/UserRepository");
jest.mock("@services/authService");

describe("authController", () => {
  const userRepo = UserRepository as jest.MockedClass<typeof UserRepository>;
  const mockUser: UserDAO = { username: "user", password: "pass", type: UserType.Admin };

  beforeEach(() => {
    userRepo.prototype.getUserByUsername.mockResolvedValue(mockUser);
    (generateToken as jest.Mock).mockReturnValue("token");
  });

  it("returns token for valid credentials", async () => {
    const result = await authController.getToken({ username: "user", password: "pass" });
    expect(result).toHaveProperty("token");
  });

  it("throws if username missing", async () => {
    await expect(authController.getToken({ password: "pass" } as any)).rejects.toThrow(AppError);
  });

  it("throws if password missing", async () => {
    await expect(authController.getToken({ username: "user" } as any)).rejects.toThrow(AppError);
  });

  it("throws if password invalid", async () => {
    userRepo.prototype.getUserByUsername.mockResolvedValueOnce({ ...mockUser, password: "other" });
    await expect(authController.getToken({ username: "user", password: "pass" })).rejects.toThrow(UnauthorizedError);
  });
}); 