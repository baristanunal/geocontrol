import request from "supertest";
import { app } from "@app";
import * as authController from "@controllers/authController";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";

jest.mock("@controllers/authController");

describe("Authentication Routes", () => {
  const validUser = { username: "admin", password: "adminpass" };
  const fakeToken = { token: "faketoken" };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return token on valid credentials", async () => {
    (authController.getToken as jest.Mock).mockResolvedValue(fakeToken);

    const res = await request(app).post("/api/v1/auth").send(validUser);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(fakeToken);
    expect(authController.getToken).toHaveBeenCalledWith(validUser);
  });

  it("should return 401 Unauthorized on error from controller", async () => {
    (authController.getToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Invalid credentials");
    });

    const res = await request(app).post("/api/v1/auth").send(validUser);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Invalid credentials/);
  });

  it("should hit the auth route with generic payload", async () => {
    (authController.getToken as jest.Mock).mockResolvedValue({
      token: "dummy",
    });

    const res = await request(app)
      .post("/api/v1/auth")
      .send({ username: "any", password: "any" });

    expect(res.status).toBe(200);
  });
});
