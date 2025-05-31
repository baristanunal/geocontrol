import request from "supertest";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { generateToken } from "@services/authService";

let app;

describe("Sensor Routes (e2e)", () => {
  let token: string;
  const networkCode = "net-sensor";
  const gatewayMac = "11:22:33:44:55:66";
  const sensorMac = "AA:BB:CC";

  beforeAll(async () => {
    await beforeAllE2e();
    app = require("@app").app;
    token = generateToken(TEST_USERS.operator);

    await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: networkCode, name: "Sensor Network" });

    await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", `Bearer ${token}`)
      .send({ macAddress: gatewayMac, name: "Sensor Gateway" });
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("POST /sensors → create", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: sensorMac,
        name: "Temperature Sensor",
        variable: "temperature",
        unit: "C",
      });

    expect(res.status).toBe(201);
  });

  it("GET all sensors", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("PATCH /sensors/:mac → update", async () => {
    const res = await request(app)
      .patch(
        `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`
      )
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Updated Sensor" });
    
    expect(res.status).toBe(204);
  });

  it("GET sensor", async () => {
    const res = await request(app)
      .get(
        `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Updated Sensor");
  });

  // it("DELETE sensor", async () => {
  //   const res = await request(app)
  //     .delete(
  //       `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`
  //     )
  //     .set("Authorization", `Bearer ${token}`);
  //   console.log("STATUS", res.status);
  //   expect(res.status).toBe(204);
  // });

});
