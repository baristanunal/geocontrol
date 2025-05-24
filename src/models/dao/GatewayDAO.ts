import { Entity, PrimaryColumn, Column } from "typeorm";

/**
 * Gateway entity mapped to the "gateways" table.
 */
@Entity("gateways")
export class GatewayDAO {
  /** MAC address as primary key */
  @PrimaryColumn()
  macAddress!: string;

  /** Human-readable name */
  @Column()
  name!: string;

  /** Optional description */
  @Column({ nullable: true })
  description?: string;

  /** Foreign key to the owning Network (networkCode) */
  @Column()
  networkCode!: string;
}
