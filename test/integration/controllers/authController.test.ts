import * as authController from "@controllers/authController";
import { UserRepository } from "@repositories/UserRepository";
import { generateToken } from "@services/authService"; // removed processToken
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import AppError from "@models/errors/AppError";
import { UserType } from "@models/UserType";
import { UserDAO } from "@models/dao/UserDAO";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "@config";

jest.mock("@repositories/UserRepository");
jest.mock("@services/authService", () => {
  const original = jest.requireActual("@services/authService");
  return {
    ...original,
    generateToken: jest.fn().mockReturnValue("token"),
  };
});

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

describe("authService.processToken", () => {
  let processToken: typeof import("@services/authService").processToken;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it("throws UnauthorizedError if user is not found in DB", async () => {
    // Define the mock BEFORE importing the service
    jest.doMock("@repositories/UserRepository", () => {
      return {
        UserRepository: jest.fn().mockImplementation(() => ({
          getUserByUsername: jest.fn().mockRejectedValue(new Error("Not found")),
        })),
      };
    });

    // Import AFTER mocks
    processToken = (await import("@services/authService")).processToken;

    const token = jwt.sign({ username: "ghostUser", type: UserType.Operator }, SECRET_KEY);
    const authHeader = `Bearer ${token}`;

    await expect(processToken(authHeader, [UserType.Admin])).rejects.toThrow(
      "Unauthorized: user ghostUser not found"
    );
  });
  
  it("succeeds silently if no allowedRoles are specified (default [])", async () => {
    jest.doMock("@repositories/UserRepository", () => {
      return {
        UserRepository: jest.fn().mockImplementation(() => ({
          getUserByUsername: jest.fn().mockResolvedValue({
            username: "ghostUser",
            type: UserType.Operator, // shouldn't matter when no allowedRoles
          }),
        })),
      };
    });
  
    processToken = (await import("@services/authService")).processToken;
  
    const token = jwt.sign({ username: "ghostUser" }, SECRET_KEY);
    const authHeader = `Bearer ${token}`;
  
    await expect(processToken(authHeader)).resolves.toBeUndefined();
  });
  
});
