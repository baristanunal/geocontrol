import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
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


  @ManyToOne(() => SensorDAO, (sensor) => sensor.measurements, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "sensorMacAddress", referencedColumnName: "macAddress" })
  sensor: SensorDAO;
  /** Foreign key to the owning Sensor (macAddress) */
  @Column()
  sensorMacAddress: string;



}
