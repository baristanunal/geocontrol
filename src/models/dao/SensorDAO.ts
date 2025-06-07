import { Entity, PrimaryColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { NetworkDAO } from "./NetworkDAO";

@Entity("sensors")
export class SensorDAO {
  @PrimaryColumn({ nullable: false })
  macAddress: string;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: false })
  variable: string;

  @Column({ nullable: false })
  unit: string;

  @ManyToOne(() => GatewayDAO, (gateway) => gateway.sensors, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "gatewayMacAddress", referencedColumnName: "macAddress" })
  gateway: GatewayDAO;
  /** Foreign key to the owning Gateway (macAddress) */
  @Column()
  gatewayMacAddress: string;

  @OneToMany(() => MeasurementDAO, (measurement) => measurement.sensor, {
    cascade: false,
    eager: false,
    }
  )
  measurements: MeasurementDAO[];
}
