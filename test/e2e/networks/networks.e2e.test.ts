import request from "supertest";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { generateToken } from "@services/authService";

let app;

describe("Network Routes (e2e)", () => {
  let token: string;

  beforeAll(async () => {
    await beforeAllE2e();
    app = require("@app").app;
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  const newNetwork = {
    code: "e2e-net",
    name: "E2E Network",
    description: "Created in test",
  };

  it("POST /networks → create", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .send(newNetwork);

    expect(res.status).toBe(201);
  });

  it("GET /networks → list", async () => {
    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.some((n: any) => n.code === "e2e-net")).toBe(true);
  });

  it("PATCH /networks/:code → update", async () => {
    const res = await request(app)
      .patch("/api/v1/networks/e2e-net")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Updated E2E Net" });

    expect(res.status).toBe(204);
  });

  it("GET /networks/:code → fetch one", async () => {
    const res = await request(app)
      .get("/api/v1/networks/e2e-net")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Updated E2E Net");
  });

  it("DELETE /networks/:code → delete", async () => {
    const res = await request(app)
      .delete("/api/v1/networks/e2e-net")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });
});
