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

  @CreateDateColumn()
  createdAt: Date;

  @Column("float", { nullable: false })
  value: number;

  @Column({ nullable: false, default: false })
  isOutlier: boolean;

  @ManyToOne(() => SensorDAO, (sensor) => sensor.measurements)
  sensor: SensorDAO;
}
