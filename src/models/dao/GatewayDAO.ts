import { Entity, PrimaryColumn, Column, ManyToOne, OneToMany } from "typeorm";
import { NetworkDAO } from "./NetworkDAO";
import { SensorDAO } from "./SensorDAO";

/**
 * Gateway entity mapped to the "gateways" table.
 */
@Entity("gateways")
export class GatewayDAO {
  /** MAC address as primary key */
  @PrimaryColumn({ nullable: false })
  macAddress!: string;

  /** Human-readable name */
  @Column({ nullable: false })
  name!: string;

  /** Optional description */
  @Column({ nullable: true })
  description?: string;

  /** Foreign key to the owning Network (networkCode) */
  @Column()
  networkCode!: string;

  /** Many-to-one relation back to its Network */
  @ManyToOne(() => NetworkDAO, (network) => network.gateways)
  network!: NetworkDAO;

  /** One-to-many relation to child Sensor entities */
  @OneToMany(() => SensorDAO, (sensor) => sensor.gateway)
  sensors!: SensorDAO[];
}
