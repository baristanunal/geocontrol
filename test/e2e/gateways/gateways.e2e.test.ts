import request from "supertest";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { generateToken } from "@services/authService";

let app;

describe("Gateway Routes (e2e)", () => {
  let token: string;

  beforeAll(async () => {
    await beforeAllE2e();
    app = require("@app").app;
    token = generateToken(TEST_USERS.admin);

    // Create test network for gateway
    await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "net-gw", name: "Gateway Test Network" });
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  const mac = "AA:BB:CC:DD:EE:FF";

  it("POST /gateways → create gateway", async () => {
    const res = await request(app)
      .post("/api/v1/networks/net-gw/gateways")
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: mac,
        name: "Gateway 1",
        description: "Main gateway",
      });

    expect(res.status).toBe(201);
  });

  it("GET all gateways", async () => {
    const res = await request(app)
      .get("/api/v1/networks/net-gw/gateways")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("PATCH gateway", async () => {
    const res = await request(app)
      .patch(`/api/v1/networks/net-gw/gateways/${mac}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Updated Gateway" });

    expect(res.status).toBe(204);
  });

  it("GET specific gateway", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/net-gw/gateways/${mac}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Updated Gateway");
  });

  // it("DELETE gateway", async () => {
  //   const res = await request(app)
  //     .delete(`/api/v1/networks/net-gw/gateways/${mac}`)
  //     .set("Authorization", `Bearer ${token}`);

  //   expect(res.status).toBe(204);
  // });
});
