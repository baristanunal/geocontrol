# Test Report

Project Tite: Geocontrol  
Test Report Version: 1.0  
Prepared by: Team 37

The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover.

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph

![Dependency Graph](diagrams/GeoControl-DependencyGraph.png)

# Integration Approach

The integration approach adopted for the GeoControl system follows a hybrid strategy, combining both bottom-up and top-down methodologies to ensure robust and incremental validation of components and features.

## Step-by-Step Integration Sequence

### Unit Testing (Bottom-Up)

The testing process began with unit tests on the lowest-level modules, such as:

- **Repositories** (e.g., NetworkRepository) to verify data access logic. The implementation order was Network, Gateway, Sensor, Measurement.
- **Services** (e.g., MeasurementService) for business logic, such as statistical calculations and DTO mapping.

Techniques used include:

- **Black-box (BB)** testing through equivalence partitioning
- **White-box (WB)** statement coverage where applicable

### Integration Testing of Controllers (Bottom-Up)

After unit-level validation, controllers were tested alongside real service and repository layers.  
These integration tests focused on:

- The correct orchestration of backend components
- Request validation
- Consistent error handling

### Route Handler Testing (Top-Down)

The next level tested involved **Express route handlers** (e.g., `userRoutes`, `gatewayRoutes`).  
These were tested using:

- Mocked middleware and controller logic to verify:
  - Correct HTTP method routing
  - Middleware behavior (e.g., authentication/authorization)
  - Input validation

### End-to-End Testing (Top-Down)

E2E tests completed the integration sequence by simulating real-world user flows across all components.  
Each test executed full-stack interactions, from:

- HTTP request to controller
- Service, repository, and database

These tests validate system-level correctness for scenarios like:

- Creating a full device hierarchy (Network → Gateway → Sensor → Measurement)
- Querying statistical data

---

This mixed approach enabled early fault isolation in low-level components and comprehensive system verification through realistic test flows, resulting in high confidence in the reliability and correctness of the GeoControl platform.

## Step-by-Step Sequence

### Step 1: Unit Test of Repositories

- Each repository (UserRepository, NetworkRepository, GatewayRepository, etc.) was tested independently using both in-memory SQLite databases and mock-based tests.
- Tests focused on:
  - Correct data persistence
  - Conflict handling
  - Querying

### Step 2: Unit Test of Services

- Services responsible for core logic such as statistical analysis, DTO mapping, and domain-specific validation were tested using white-box techniques.
- This layer was tested **without** depending on Express routes or HTTP input/output.

### Step 3: Integration Test of Controllers

- After verifying services, the logic was tested via their respective controllers.
- Controllers were tested for HTTP-style behavior:
  - Handling requests/responses
  - Calling the appropriate service layers
  - Catching exceptions

### Step 4: Integration Test of Express Route Handlers

- Routes for users, networks, gateways, sensors, and measurements were tested by invoking real endpoints using mocked middleware and stubbed controller responses.
- Authentication and authorization mechanisms were verified through middleware simulation.

### Step 5: End-to-End (E2E) Testing

- A clean database was seeded using `beforeAllE2e()`, and real supertest calls were made to the application.
- These tests simulated realistic user roles (Admin, Operator, Viewer) and validated entire user flows including:
  - Authentication
  - Entity creation
  - Data queries across the hierarchy (network → gateway → sensor → measurement)

---

This bottom-up integration and testing sequence ensured early fault detection at the component level and robust verification at the system level, achieving high confidence before final delivery.

# Tests

## UserRepository.db.test.ts

|          Test case name          |         Object(s) tested         | Test level | Technique used |
| :------------------------------: | :------------------------------: | :--------: | :------------: |
|           create user            |    UserRepository.createUser     |    unit    |     BB-eqp     |
| find user by username: not found | UserRepository.getUserByUsername |    unit    |     BB-eqp     |
|      create user: conflict       |    UserRepository.createUser     |    unit    |     BB-eqp     |
|           getAllUsers            |    UserRepository.getAllUsers    |    unit    |     BB-eqp     |
|           delete User            |    UserRepository.deleteUser     |    unit    |     BB-eqp     |

## UserRepository.mock.test.ts

|    Test case name     |         Object(s) tested         | Test level | Technique used |
| :-------------------: | :------------------------------: | :--------: | :------------: |
|      create user      |    UserRepository.createUser     |    unit    |     BB-eqp     |
| create user: conflict |    UserRepository.createUser     |    unit    |     BB-eqp     |
| find user by username | UserRepository.getUserByUsername |    unit    |     BB-eqp     |
| find user: not found  | UserRepository.getUserByUsername |    unit    |     BB-eqp     |
|      delete user      |    UserRepository.deleteUser     |    unit    |     BB-eqp     |

## NetworkRepository.db.test.ts / mock.test.ts

|      Test case name      |          Object(s) tested          | Test level | Technique used |
| :----------------------: | :--------------------------------: | :--------: | :------------: |
|      create network      |  NetworkRepository.createNetwork   |    unit    |     BB-eqp     |
| create network: conflict |  NetworkRepository.createNetwork   |    unit    |     BB-eqp     |
|      getAllNetworks      |     NetworkRepository.findAll      |    unit    |     BB-eqp     |
|     getNetworkByCode     | NetworkRepository.getNetworkByCode |    unit    |     BB-eqp     |
|      deleteNetwork       |  NetworkRepository.deleteNetwork   |    unit    |     BB-eqp     |

## GatewayRepository.db.test.ts / mock.test.ts

|     Test case name      |             Object(s) tested              | Test level | Technique used |
| :---------------------: | :---------------------------------------: | :--------: | :------------: |
|     create gateway      |      GatewayRepository.createGateway      |    unit    |     BB-eqp     |
| getGatewayByMacAddress  | GatewayRepository.getGatewayByMacAddress  |    unit    |     BB-eqp     |
| getAllGatewaysByNetwork | GatewayRepository.getAllGatewaysByNetwork |    unit    |     BB-eqp     |
|     update gateway      |      GatewayRepository.updateGateway      |    unit    |     BB-eqp     |
|     delete gateway      |      GatewayRepository.deleteGateway      |    unit    |     BB-eqp     |

## SensorRepository.db.test.ts / mock.test.ts

|    Test case name     |            Object(s) tested            | Test level | Technique used |
| :-------------------: | :------------------------------------: | :--------: | :------------: |
|     create sensor     |     SensorRepository.createSensor      |    unit    |     BB-eqp     |
| getSensorByMacAddress | SensorRepository.getSensorByMacAddress |    unit    |     BB-eqp     |
|     getAllSensors     |     SensorRepository.getAllSensors     |    unit    |     BB-eqp     |
|     update sensor     |     SensorRepository.updateSensor      |    unit    |     BB-eqp     |
|     delete sensor     |     SensorRepository.deleteSensor      |    unit    |     BB-eqp     |

## MeasurementRepository.db.test.ts / mock.test.ts

|       Test case name        |               Object(s) tested                | Test level | Technique used |
| :-------------------------: | :-------------------------------------------: | :--------: | :------------: |
|  store single measurement   |    MeasurementRepository.createMeasurement    |    unit    |     BB-eqp     |
| store multiple measurements | MeasurementRepository.createManyMeasurements  |    unit    |     BB-eqp     |
| get measurements by sensor  | MeasurementRepository.getMeasurementsBySensor |    unit    |     BB-eqp     |

## NetworkService.test.ts / GatewayService.test.ts / SensorService.test.ts / MeasurementService.test.ts

|    Test case name    |          Object(s) tested           | Test level | Technique used |
| :------------------: | :---------------------------------: | :--------: | :------------: |
| calculate statistics |         MeasurementService          |    unit    |  WB-statement  |
|   detect outliers    |         MeasurementService          |    unit    |  WB-statement  |
|  map entity to DTO   | SensorService, GatewayService, etc. |    unit    |  WB-statement  |

## userRoutes.integration.test.ts

|       Test case name        | Object(s) tested  | Test level  | Technique used |
| :-------------------------: | :---------------: | :---------: | :------------: |
|        get all users        | GET /api/v1/users | integration |     BB-eqp     |
| get all users: unauthorized |  auth middleware  | integration |     BB-eqp     |
|  get all users: forbidden   |  auth middleware  | integration |     BB-eqp     |

## networkRoutes.integration.test.ts

|    Test case name     |    Object(s) tested     | Test level  | Technique used |
| :-------------------: | :---------------------: | :---------: | :------------: |
|    create network     |     POST /networks      | integration |     BB-eqp     |
| retrieve network list |      GET /networks      | integration |     BB-eqp     |
|    update network     | PATCH /networks/\:code  | integration |     BB-eqp     |
|    delete network     | DELETE /networks/\:code | integration |     BB-eqp     |

## gatewayRoutes.integration.test.ts

|     Test case name      |    Object(s) tested    | Test level  | Technique used |
| :---------------------: | :--------------------: | :---------: | :------------: |
|     create gateway      |     POST /gateways     | integration |     BB-eqp     |
| get gateways of network |     GET /gateways      | integration |     BB-eqp     |
|   get single gateway    |  GET /gateways/\:mac   | integration |     BB-eqp     |
|     update gateway      | PATCH /gateways/\:mac  | integration |     BB-eqp     |
|     delete gateway      | DELETE /gateways/\:mac | integration |     BB-eqp     |

## sensorRoutes.integration.test.ts

|  Test case name   |   Object(s) tested    | Test level  | Technique used |
| :---------------: | :-------------------: | :---------: | :------------: |
|   create sensor   |     POST /sensors     | integration |     BB-eqp     |
|  get all sensors  |     GET /sensors      | integration |     BB-eqp     |
| get single sensor |  GET /sensors/\:mac   | integration |     BB-eqp     |
|   update sensor   | PATCH /sensors/\:mac  | integration |     BB-eqp     |
|   delete sensor   | DELETE /sensors/\:mac | integration |     BB-eqp     |

## measurementRoutes.integration.test.ts

|        Test case name         |      Object(s) tested      | Test level  | Technique used |
| :---------------------------: | :------------------------: | :---------: | :------------: |
|      store measurements       |     POST /measurements     | integration |     BB-eqp     |
| retrieve sensor measurements  |     GET /measurements      | integration |     BB-eqp     |
|  retrieve stats and outliers  |   GET /stats, /outliers    | integration |     BB-eqp     |
| retrieve network measurements | GET /network/... endpoints | integration |     BB-eqp     |

## users.e2e.test.ts

| Test case name | Object(s) tested  | Test level | Technique used |
| :------------: | :---------------: | :--------: | :------------: |
| get all users  | GET /api/v1/users |    E2E     |     BB-eqp     |

## networks.e2e.test.ts

|   Test case name   |    Object(s) tested     | Test level | Technique used |
| :----------------: | :---------------------: | :--------: | :------------: |
|   create network   |     POST /networks      |    E2E     |     BB-eqp     |
|  get all networks  |      GET /networks      |    E2E     |     BB-eqp     |
|   update network   | PATCH /networks/\:code  |    E2E     |     BB-eqp     |
| get single network |  GET /networks/\:code   |    E2E     |     BB-eqp     |
|   delete network   | DELETE /networks/\:code |    E2E     |     BB-eqp     |

## gateways.e2e.test.ts

|   Test case name   |    Object(s) tested    | Test level | Technique used |
| :----------------: | :--------------------: | :--------: | :------------: |
|   create gateway   |     POST /gateways     |    E2E     |     BB-eqp     |
|  get all gateways  |     GET /gateways      |    E2E     |     BB-eqp     |
|   update gateway   | PATCH /gateways/\:mac  |    E2E     |     BB-eqp     |
| get single gateway |  GET /gateways/\:mac   |    E2E     |     BB-eqp     |
|   delete gateway   | DELETE /gateways/\:mac |    E2E     |     BB-eqp     |

## sensors.e2e.test.ts

|  Test case name   |   Object(s) tested    | Test level | Technique used |
| :---------------: | :-------------------: | :--------: | :------------: |
|   create sensor   |     POST /sensors     |    E2E     |     BB-eqp     |
|  get all sensors  |     GET /sensors      |    E2E     |     BB-eqp     |
|   update sensor   | PATCH /sensors/\:mac  |    E2E     |     BB-eqp     |
| get single sensor |  GET /sensors/\:mac   |    E2E     |     BB-eqp     |
|   delete sensor   | DELETE /sensors/\:mac |    E2E     |     BB-eqp     |

## measurements.e2e.test.ts

|      Test case name      |         Object(s) tested          | Test level | Technique used |
| :----------------------: | :-------------------------------: | :--------: | :------------: |
|    store measurements    |        POST /measurements         |    E2E     |     BB-eqp     |
| get sensor measurements  |         GET /measurements         |    E2E     |     BB-eqp     |
|  get sensor statistics   |            GET /stats             |    E2E     |     BB-eqp     |
|   get sensor outliers    |           GET /outliers           |    E2E     |     BB-eqp     |
| get network measurements | GET /networks/\:code/measurements |    E2E     |     BB-eqp     |
|  get network statistics  |    GET /networks/\:code/stats     |    E2E     |     BB-eqp     |
|   get network outliers   |   GET /networks/\:code/outliers   |    E2E     |     BB-eqp     |

# Coverage

## Coverage of FR

|                   Functional Requirement or scenario                    | Test(s)                                                                |
| :---------------------------------------------------------------------: | :--------------------------------------------------------------------- |
|                           FR1: Authentication                           | All integration and E2E tests using protected routes                   |
|                        FR1.1: Authenticate user                         | Implicitly tested in every route with `authenticateUser()` middleware  |
|                            FR2: Manage users                            | `UserRepository`, `userRoutes.integration.test.ts`, `user.e2e.test.ts` |
|                        FR2.1: Retrieve all users                        | Unit, Integration, E2E (`GET /api/v1/users`)                           |
|                        FR2.2: Create a new user                         | Unit, Integration, E2E (`POST /api/v1/users`)                          |
|                     FR2.3: Retrieve a specific user                     | Unit, Integration (`GET /api/v1/users/:username`)                      |
|                      FR2.4: Delete a specific user                      | Unit, Integration, E2E (`DELETE /api/v1/users/:username`)              |
|                          FR3: Manage networks                           | `NetworkRepository`, Integration, `network.e2e.test.ts`                |
|                      FR3.1: Retrieve all networks                       | Unit, Integration, E2E (`GET /api/v1/networks`)                        |
|                       FR3.2: Create a new network                       | Unit, Integration, E2E (`POST /api/v1/networks`)                       |
|                   FR3.3: Retrieve a specific network                    | Unit, Integration, E2E (`GET /api/v1/networks/:networkCode`)           |
|                         FR3.4: Update a network                         | Unit, Integration, E2E (`PATCH /api/v1/networks/:networkCode`)         |
|                    FR3.5: Delete a specific network                     | Unit, Integration, E2E (`DELETE /api/v1/networks/:networkCode`)        |
|                          FR4: Manage gateways                           | `GatewayRepository`, Integration, `gateway.e2e.test.ts`                |
|                FR4.1: Retrieve all gateways of a network                | Unit, Integration, E2E (`GET /networks/:code/gateways`)                |
|                FR4.2: Create a new gateway for a network                | Unit, Integration, E2E (`POST /networks/:code/gateways`)               |
|                   FR4.3: Retrieve a specific gateway                    | Unit, Integration, E2E (`GET /gateways/:mac`)                          |
|                         FR4.4: Update a gateway                         | Unit, Integration, E2E (`PATCH /gateways/:mac`)                        |
|                    FR4.5: Delete a specific gateway                     | Unit, Integration, E2E (`DELETE /gateways/:mac`)                       |
|                           FR5: Manage sensors                           | `SensorRepository`, Integration, `sensor.e2e.test.ts`                  |
|                FR5.1: Retrieve all sensors of a gateway                 | Unit, Integration, E2E (`GET /gateways/:mac/sensors`)                  |
|                FR5.2: Create a new sensor for a gateway                 | Unit, Integration, E2E (`POST /gateways/:mac/sensors`)                 |
|                    FR5.3: Retrieve a specific sensor                    | Unit, Integration, E2E (`GET /sensors/:mac`)                           |
|                         FR5.4: Update a sensor                          | Unit, Integration, E2E (`PATCH /sensors/:mac`)                         |
|                     FR5.5: Delete a specific sensor                     | Unit, Integration, E2E (`DELETE /sensors/:mac`)                        |
|                        FR6: Manage measurements                         | `MeasurementRepository`, Integration, `measurement.e2e.test.ts`        |
| FR6.1: Retrieve measurements for a set of sensors of a specific network | E2E (`GET /networks/:code/measurements`)                               |
|  FR6.2: Retrieve statistics for a set of sensors of a specific network  | E2E (`GET /networks/:code/stats`)                                      |
|   FR6.3: Retrieve outliers for a set of sensors of a specific network   | E2E (`GET /networks/:code/outliers`)                                   |
|             FR6.4: Store measurements for a specific sensor             | E2E (`POST /sensors/:mac/measurements`)                                |
|           FR6.5: Retrieve measurements for a specific sensor            | E2E (`GET /sensors/:mac/measurements`)                                 |
|            FR6.6: Retrieve statistics for a specific sensor             | E2E (`GET /sensors/:mac/stats`)                                        |
|             FR6.7: Retrieve outliers for a specific sensor              | E2E (`GET /sensors/:mac/outliers`)                                     |

## Coverage white box

Current coverage is 91%. In the next iteration, it will be improved to 100% ideally.

![Coverage White Box](diagrams/GeoControl-Coverage.png)
