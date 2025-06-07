import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController";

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

  it("POST /measurements → returns 400 for non-array body", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const invalidBody = { value: 23.5 };
    const res = await request(app)
      .post(`${sensorPath}/measurements`)
      .set("Authorization", token)
      .send(invalidBody);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(
      "Request body must be an array of measurements"
    );
  });

  it("POST /measurements → handles controller error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.storeMeasurements as jest.Mock).mockRejectedValue(
      new Error("Something went wrong")
    );

    const res = await request(app)
      .post(`${sensorPath}/measurements`)
      .set("Authorization", token)
      .send([{ value: 25 }]);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Something went wrong");
  });

  it("GET /measurements → retrieve sensor measurements", async () => {
    const mockData = [{ value: 22.2 }];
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

  it("GET /measurements → handles controller error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (
      measurementController.getMeasurementsForSensor as jest.Mock
    ).mockRejectedValue(new Error("Sensor error"));

    const res = await request(app)
      .get(`${sensorPath}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Sensor error");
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

  it("GET /stats → handles controller error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsForSensor as jest.Mock).mockRejectedValue(
      new Error("Stats error")
    );

    const res = await request(app)
      .get(`${sensorPath}/stats`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Stats error");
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

  it("GET /outliers → handles controller error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getOutliersForSensor as jest.Mock).mockRejectedValue(
      new Error("Outlier error")
    );

    const res = await request(app)
      .get(`${sensorPath}/outliers`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Outlier error");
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

  it("GET /networks/:code/measurements → handles error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (
      measurementController.getMeasurementsForNetwork as jest.Mock
    ).mockRejectedValue(new Error("Network error"));

    const res = await request(app)
      .get("/api/v1/networks/net-1/measurements")
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Network error");
  });

  it("POST /measurements → returns 400 for missing body", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(`${sensorPath}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(
      "Request body must be an array of measurements"
    );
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

  it("GET /networks/:code/stats → handles error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsForNetwork as jest.Mock).mockRejectedValue(
      new Error("Stats error")
    );

    const res = await request(app)
      .get("/api/v1/networks/net-1/stats")
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Stats error");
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

  it("GET /networks/:code/outliers → handles error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (
      measurementController.getOutliersForNetwork as jest.Mock
    ).mockRejectedValue(new Error("Outlier error"));

    const res = await request(app)
      .get("/api/v1/networks/net-1/outliers")
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Outlier error");
  });
});
