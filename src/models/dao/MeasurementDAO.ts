import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from "typeorm";
import { SensorDAO } from "./SensorDAO";

@Entity("measurements")
export class MeasurementDAO {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("float", { nullable: false })
  value: number;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => SensorDAO, (sensor) => sensor.measurements ,{
    cascade: false,
    eager: false,
  })
  sensor: SensorDAO;
}
