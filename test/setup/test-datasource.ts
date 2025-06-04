import { CONFIG } from "@config";
import { AppDataSource } from "@database";
import { DataSource } from "typeorm";

// const dbPath = `./tmp/test-${process.pid}.sqlite`;

export const TestDataSource = new DataSource({
  type: "sqlite",
  database: ":memory:",
  // database: dbPath,
  synchronize: true,
  entities: CONFIG.DB_ENTITIES
});

export async function initializeTestDataSource(): Promise<void> {
  if (!TestDataSource.isInitialized) {
    await TestDataSource.initialize();
    Object.assign(AppDataSource, TestDataSource);
  }
}

export async function closeTestDataSource(): Promise<void> {
  if (TestDataSource.isInitialized) {
    // Optional but helpful small delay
    await new Promise((r) => setTimeout(r, 500));
    await TestDataSource.destroy();
  }
}
