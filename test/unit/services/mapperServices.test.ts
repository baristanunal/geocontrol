import { mapGatewayDAOToDTO } from "@services/mapperService";

describe("mapGatewayDAOToDTO", () => {
  it("should map sensors when dao.sensors is defined", () => {
    const dao = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Gateway description",
      sensors: [
        {
          macAddress: "11:22:33:44:55:66",
          name: "Sensor A",
          description: "Sensor desc",
          type: "temperature",
          location: "Room 1"
        }
      ]
    };

    const result = mapGatewayDAOToDTO(dao as any);
    expect(result.sensors.length).toBe(1);
    expect(result.sensors[0].macAddress).toBe("11:22:33:44:55:66");
  });

  it("should set sensors to [] when dao.sensors is undefined", () => {
    const dao = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Gateway description",
      // no sensors field
    };

    const result = mapGatewayDAOToDTO(dao as any);
    expect(result.sensors).toEqual([]);
  });
});
