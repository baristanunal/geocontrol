import { UserRepository } from "@repositories/UserRepository";
import { UserType } from "@models/UserType";
import { AppDataSource, initializeDatabase } from "@database";
import { logError, logInfo, logWarn } from "@services/loggingService";

async function waitForDatabaseConnection(
  retries = 10,
  delay = 2000
): Promise<boolean> {
  for (let i = 0; i < retries; i++) {
    try {
      await initializeDatabase();
      logInfo("Database connection established.");
      return true;
    } catch (err) {
      logWarn(
        `Database not ready (${i + 1}/${retries}), retrying in ${delay}ms...`
      );
      await new Promise((res) => setTimeout(res, delay));
    }
  }

  logError("Unable to connect to the database after multiple retries.");
  return false;
}

export async function createRootUser() {
  const dbReady = await waitForDatabaseConnection();

  if (!dbReady) return;

  try {
    const userRepo = new UserRepository();
    
    // Create root user
    const existingRootUser = await userRepo
      .getUserByUsername("root")
      .catch(() => null);

    if (existingRootUser) {
      logWarn("Root user already exists.");
    } else {
      await userRepo.createUser("root", "rootpassword", UserType.Admin);
      logInfo("Root user created successfully.");
    }

    // Create additional admin users
    const adminUsers: string[] = [];

    for (const username of adminUsers) {
      const existingUser = await userRepo
        .getUserByUsername(username)
        .catch(() => null);

      if (existingUser) {
        logWarn(`Admin user ${username} already exists.`);
      } else {
        await userRepo.createUser(username, username, UserType.Admin);
        logInfo(`Admin user ${username} created successfully.`);
      }
    }

  } catch (error) {
    logError("Error creating users:", error);
  } finally {
    try {
      await AppDataSource.destroy();
      logInfo("Database connection closed.");
    } catch (err) {
      logWarn(`Error closing database connection: ${err}`);
    }
  }
}

createRootUser();
