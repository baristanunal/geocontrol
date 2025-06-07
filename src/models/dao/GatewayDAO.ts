import { Entity, Column, ManyToOne, OneToMany, PrimaryGeneratedColumn, JoinColumn, PrimaryColumn } from "typeorm";
import { NetworkDAO } from "./NetworkDAO";
import { SensorDAO } from "./SensorDAO";

/**
 * Gateway entity mapped to the "gateways" table.
 */
@Entity("gateways")
export class GatewayDAO {
  /** MAC address as primary key */
  @PrimaryColumn({ nullable: false})
  macAddress!: string;

  /** Human-readable name */
  @Column({ nullable: false })
  name!: string;

  /** Optional description */
  @Column({ nullable: true })
  description?: string;


  @ManyToOne(() => NetworkDAO, (network) => network.gateways, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "networkCode", referencedColumnName: "code" })
  network: NetworkDAO;
  /** Foreign key to the owning Network (networkCode) */
  @Column()
  networkCode: string;

  @OneToMany(() => SensorDAO, (sensor) => sensor.gateway, {
    cascade: true,
    eager: false,
  })
  sensors: SensorDAO[];
} 
