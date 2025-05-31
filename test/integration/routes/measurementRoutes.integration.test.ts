import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/measurementController");

describe("MeasurementRoutes integration", () => {
  const token = "Bearer faketoken";
  const sensorPath = "/api/v1/networks/net-1/gateways/gw-1/sensors/sensor-1";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("POST /measurements → store sensor measurements", async () => {
    const mockMeasurements = [{ value: 23.5 }, { value: 24.1 }];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.storeMeasurements as jest.Mock).mockResolvedValue(
      mockMeasurements
    );

    const res = await request(app)
      .post(`${sensorPath}/measurements`)
      .set("Authorization", token)
      .send(mockMeasurements);

    expect(res.status).toBe(201);
    expect(res.body).toEqual(mockMeasurements);
  });

  it("GET /measurements → retrieve sensor measurements", async () => {
    const mockData = [{ value: 22.2, createdAt: "2025-01-01T00:00:00Z" }];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (
      measurementController.getMeasurementsForSensor as jest.Mock
    ).mockResolvedValue(mockData);

    const res = await request(app)
      .get(`${sensorPath}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockData);
  });

  it("GET /stats → retrieve stats", async () => {
    const mockStats = { mean: 22.5, variance: 1.3 };
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsForSensor as jest.Mock).mockResolvedValue(
      mockStats
    );

    const res = await request(app)
      .get(`${sensorPath}/stats`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockStats);
  });

  it("GET /outliers → retrieve sensor outliers", async () => {
    const mockOutliers = [{ value: 30.2 }];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getOutliersForSensor as jest.Mock).mockResolvedValue(
      mockOutliers
    );

    const res = await request(app)
      .get(`${sensorPath}/outliers`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockOutliers);
  });

  it("GET /networks/:code/measurements → network-level measurements", async () => {
    const mockMeasurements = [{ value: 20.0 }];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (
      measurementController.getMeasurementsForNetwork as jest.Mock
    ).mockResolvedValue(mockMeasurements);

    const res = await request(app)
      .get("/api/v1/networks/net-1/measurements")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockMeasurements);
  });

  it("GET /networks/:code/stats → network-level stats", async () => {
    const mockStats = { mean: 21.2, variance: 0.5 };
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsForNetwork as jest.Mock).mockResolvedValue(
      mockStats
    );

    const res = await request(app)
      .get("/api/v1/networks/net-1/stats")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockStats);
  });

  it("GET /networks/:code/outliers → network-level outliers", async () => {
    const mockOutliers = [{ value: 10.1 }, { value: 35.4 }];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (
      measurementController.getOutliersForNetwork as jest.Mock
    ).mockResolvedValue(mockOutliers);

    const res = await request(app)
      .get("/api/v1/networks/net-1/outliers")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockOutliers);
  });
});
