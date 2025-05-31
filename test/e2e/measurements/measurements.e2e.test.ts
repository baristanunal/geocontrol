import request from "supertest";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { generateToken } from "@services/authService";

let app;

describe("Measurement Routes (e2e)", () => {
  let token: string;
  const networkCode = "net-measure";
  const gatewayMac = "GW-MEASURE";
  const sensorMac = "SENSOR-1";

  beforeAll(async () => {
    await beforeAllE2e();
    app = require("@app").app;
    token = generateToken(TEST_USERS.operator);

    await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: networkCode, name: "Measure Network" });

    await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", `Bearer ${token}`)
      .send({ macAddress: gatewayMac, name: "Measure Gateway" });

    await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: sensorMac,
        name: "Measure Sensor",
        variable: "temp",
        unit: "C",
      });
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("POST measurements", async () => {
    const res = await request(app)
      .post(
        `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`
      )
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 22.3, createdAt: "2025-01-01T00:00:00Z" },
        { value: 23.1 },
      ]);

    expect(res.status).toBe(201);
    expect(res.body.length).toBe(2);
  });

  it("GET sensor measurements", async () => {
    const res = await request(app)
      .get(
        `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("measurements");
    expect(Array.isArray(res.body.measurements)).toBe(true);
    expect(res.body.measurements.length).toBeGreaterThan(0);
  });

  it("GET stats", async () => {
    const res = await request(app)
      .get(
        `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/stats`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("mean");
    expect(res.body).toHaveProperty("variance");
  });

  it("GET outliers", async () => {
    const res = await request(app)
      .get(
        `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/outliers`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("measurements");
    expect(Array.isArray(res.body.measurements)).toBe(true);
  });

  it("GET network measurements", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/measurements`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  it("GET network stats", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/stats`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  it("GET network outliers", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/outliers`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
  });
});
