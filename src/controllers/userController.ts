import { User as UserDTO } from "@dto/User";
import { UserRepository } from "@repositories/UserRepository";
import { mapUserDAOToDTO } from "@services/mapperService";
import AppError from "@models/errors/AppError";

export async function getAllUsers(): Promise<UserDTO[]> {
  const userRepo = new UserRepository();
  return (await userRepo.getAllUsers()).map(mapUserDAOToDTO);
}

export async function getUser(username: string): Promise<UserDTO> {
  if (!username) throw new AppError("Username is required", 400);
  const userRepo = new UserRepository();
  return mapUserDAOToDTO(await userRepo.getUserByUsername(username));
}

export async function createUser(userDto: UserDTO): Promise<void> {
  if (!userDto.username) throw new AppError("Username is required", 400);
  if (!userDto.password) throw new AppError("Password is required", 400);
  if (!userDto.type) throw new AppError("User type is required", 400);
  const userRepo = new UserRepository();
  await userRepo.createUser(userDto.username, userDto.password, userDto.type);
}

export async function deleteUser(username: string): Promise<void> {
  if (!username) throw new AppError("Username is required", 400);
  const userRepo = new UserRepository();
  await userRepo.deleteUser(username);
}
