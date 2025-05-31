import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as sensorController from "@controllers/sensorController";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { Sensor } from "@dto/Sensor";

jest.mock("@services/authService");
jest.mock("@controllers/sensorController");

describe("SensorRoutes integration", () => {
  const token = "Bearer faketoken";
  const basePath = "/api/v1/networks/net-1/gateways/gw-1/sensors";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET all sensors", async () => {
    const mockSensors: Sensor[] = [
      { macAddress: "AA:BB:CC", name: "Sensor 1", variable: "temp", unit: "C" },
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockResolvedValue(
      mockSensors
    );

    const res = await request(app).get(basePath).set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockSensors);
  });

  it("POST create sensor", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(basePath)
      .set("Authorization", token)
      .send({
        macAddress: "AA:BB:CC",
        name: "Sensor",
        variable: "humidity",
        unit: "%",
        description: "Indoor sensor",
      });

    expect(res.status).toBe(201);
    expect(sensorController.createSensor).toHaveBeenCalled();
  });

  it("GET one sensor", async () => {
    const sensor: Sensor = {
      macAddress: "AA:BB:CC",
      name: "Sensor",
      variable: "temp",
      unit: "C",
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockResolvedValue(sensor);

    const res = await request(app)
      .get(`${basePath}/AA:BB:CC`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe("AA:BB:CC");
  });

  it("PATCH update sensor", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`${basePath}/AA:BB:CC`)
      .set("Authorization", token)
      .send({ name: "Updated Sensor" });

    expect(res.status).toBe(204);
  });

  it("DELETE sensor", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete(`${basePath}/AA:BB:CC`)
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("GET sensors: 403 Forbidden", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden");
    });

    const res = await request(app).get(basePath).set("Authorization", token);
    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Forbidden/);
  });
});
