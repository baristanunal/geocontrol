import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO } from "@dto/User";
import { UserDAO } from "@models/dao/UserDAO";
import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { UserType } from "@models/UserType";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { Gateway } from "@models/dto/Gateway";
import { SensorDAO } from "@models/dao/SensorDAO";
import { Sensor } from "@models/dto/Sensor";

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message,
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token,
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password,
  }) as UserDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  return removeNullAttributes({
    code: networkDAO.code,
    name: networkDAO.name,
    description: networkDAO.description,
    gateways: networkDAO.gateways,
  }) as NetworkDTO;
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}

export function mapGatewayDAOToDTO(dao: GatewayDAO): Gateway {
  return {
    macAddress: dao.macAddress,
    name: dao.name,
    description: dao.description,
    sensors: dao.sensors?.map(mapSensorDAOToDTO) || []
  };
}

export function mapSensorDAOToDTO(dao: SensorDAO): Sensor {
  return {
    macAddress: dao.macAddress,
    name: dao.name,
    description: dao.description,
    variable: dao.variable,
    unit: dao.unit
  };
}
