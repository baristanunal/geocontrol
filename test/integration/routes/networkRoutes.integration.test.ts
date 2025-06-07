import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { Network } from "@dto/Network";

jest.mock("@services/authService");
jest.mock("@controllers/networkController");

describe("NetworkRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET /networks → all networks", async () => {
    const mockNetworks: Network[] = [{ code: "net-1", name: "Main Network" }];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getAllNetworks as jest.Mock).mockResolvedValue(
      mockNetworks
    );

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockNetworks);
    expect(authService.processToken).toHaveBeenCalled();
    expect(networkController.getAllNetworks).toHaveBeenCalled();
  });

  it("POST /networks → create network", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send({ code: "net-2", name: "Secondary" });

    expect(res.status).toBe(201);
    expect(networkController.createNetwork).toHaveBeenCalled();
  });

  it("GET /networks/:code → get network", async () => {
    const mockNetwork: Network = { code: "net-1", name: "Main Network" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);

    const res = await request(app)
      .get("/api/v1/networks/net-1")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockNetwork);
  });

  it("PATCH /networks/:code → update", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch("/api/v1/networks/net-1")
      .set("Authorization", token)
      .send({ name: "Renamed" });

    expect(res.status).toBe(204);
  });

  it("DELETE /networks/:code → delete", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete("/api/v1/networks/net-1")
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("GET /networks → 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("No token");
    });

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/No token/);
  });

  it("POST /networks → 403 Forbidden", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Insufficient rights");
    });

    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send({ code: "net-x", name: "BlockedNet" });

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Insufficient rights/);
  });

  it("GET /networks → internal error propagates to error handler", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getAllNetworks as jest.Mock).mockRejectedValue(new Error("fail"));
  
    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", token);
  
    expect(res.status).toBe(500);
    expect(res.body.message || res.body.error).toBeDefined();
  });
  
  it("POST /networks → internal error propagates to error handler", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.createNetwork as jest.Mock).mockRejectedValue(new Error("fail"));
  
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send({ code: "net-z", name: "ErrorNet" });
  
    expect(res.status).toBe(500);
    expect(res.body.message || res.body.error).toBeDefined();
  });
  
});
