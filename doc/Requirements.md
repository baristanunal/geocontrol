# Requirements Document - GeoControl

Date: 19/04/2025

Version: V1 - description of Geocontrol as described in the swagger

| Version number |            Change            |
| :------------: | :--------------------------: |
|      1.0       | No Changes - Initial Version |

# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal Description](#informal-description)
- [Business Model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and Interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and Personas](#stories-and-personas)
- [Functional and Non Functional Requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Table of Rights](#table-of-rights)
- [Use Case Diagram and Use Cases](#use-case-diagram-and-use-cases)
  - [Use Case Diagram](#use-case-diagram)
  - [Use Case 1: Log in (FR1.1)](#use-case-1-log-in-fr11)
  - [Use Case 2: Log out (FR1.2)](#use-case-2-log-out-fr12)
  - [Use Case 3: View Statistics (FR7.5)](#use-case-3-view-statistics-fr75)
  - [Use Case 4: View Outliers (FR7.4)](#use-case-4-view-outliers-fr74)
  - [Use Case 5: View Measurement (FR6.3)](#use-case-5-view-measurement-fr63)
  - [Use Case 6: Add Measurement (FR6.1)](#use-case-6-add-measurement-fr61)
  - [Use Case 7: View All Networks (FR3.4)](#use-case-7-view-all-networks-fr34)
  - [Use Case 8: Delete User (FR2.3)](#use-case-8-delete-user-fr23)
  - [Use Case 9: Create a New Network (FR3.1)](#use-case-9-create-a-new-network-fr31)
  - [Use Case 10: Delete Network (FR3.3)](#use-case-10-delete-network-fr33)
  - [Use Case 11: Add Gateway (FR4.1)](#use-case-11-add-gateway-fr41)
  - [Use Case 12: View Gateways (FR4.4)](#use-case-12-view-gateways-fr44)
  - [Use Case 13: Update Gateway (FR4.2)](#use-case-13-update-gateway-fr42)
  - [Use Case 14: Delete Gateway (FR4.3)](#use-case-14-delete-gateway-fr43)
  - [Use Case 15: Add Sensor (FR5.1)](#use-case-15-add-sensor-fr51)
  - [Use Case 16: View Sensors (FR5.4)](#use-case-16-view-sensors-fr54)
  - [Use Case 17: Update Sensor (FR5.2)](#use-case-17-update-sensor-fr52)
  - [Use Case 18: Delete Sensor (FR5.3)](#use-case-18-delete-sensor-fr53)
  - [Use Case 19: Add User (FR2.1)](#use-case-19-add-user-fr21)
  - [Use Case 20: View Users (FR2.4)](#use-case-20-view-users-fr24)
  - [Use Case 21: Delete User (FR2.3)](#use-case-21-delete-user-fr23)
- [Glossary](#glossary)
- [Class Diagram](#class-diagram)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a modular and scalable software system developed for the real-time monitoring of physical and environmental variables in diverse application domains. Initially commissioned by the Union of Mountain Communities of the Piedmont region, the system was conceived to address the critical need for continuous hydrogeological monitoring in mountainous areas that are prone to landslides, floods, and soil erosion. However, due to its adaptable architecture and flexible configuration capabilities, GeoControl has since evolved into a general-purpose monitoring platform adopted by a variety of public institutions, private enterprises, and smart infrastructure projects.

The system enables the structured management of a hierarchical network of field devices organized across three main layers: **networks**, **gateways**, and **sensors**. A network represents a logical group—such as a geographic zone, infrastructure cluster, or building—where data collection is deployed. Gateways serve as the digital bridge between physical sensors and the cloud, converting and transmitting sensor data to the central server. Sensors, the lowest layer, are responsible for capturing key environmental measurements such as temperature, humidity, inclination, air quality, or CO₂ concentration. These devices collect data every 10 minutes and communicate exclusively through their linked gateway.

One of GeoControl’s distinguishing features is its robust **data synchronization and integrity model**. Measurements received from sensors are timestamped using the sensor’s local timezone, but are stored and processed in UTC format to standardize cross-device comparisons. This facilitates global deployments and accurate time-series analysis, regardless of local time settings. The system guarantees high reliability, with a commitment to ensure that **no more than six sensor readings per year are lost per device**, thus making it suitable for critical infrastructure scenarios.

From a software architecture perspective, GeoControl supports **role-based access control** through a secure, token-based authentication system. Users are categorized into three roles: **Admin**, **Operator**, and **Viewer**. Admins manage users, define network configurations, and oversee the entire system. Operators perform on-site tasks such as registering or updating gateways and sensors. Viewers are typically external consultants or analysts who need access to historical or real-time data but cannot modify system configurations. Each role has strictly enforced access boundaries to preserve data integrity and security.

GeoControl also integrates a built-in statistical analysis engine capable of computing key indicators such as **mean**, **variance**, and **threshold-based anomaly detection**. Outliers are automatically flagged when values exceed or fall below configurable thresholds (based on 2σ from the mean), enabling early warning mechanisms and decision-making support. These features are especially valuable in contexts such as structural health monitoring, precision agriculture, industrial safety, and smart city infrastructure.

The user interface is designed to support both expert users and non-technical stakeholders. Admins and operators can perform complex configuration tasks through intuitive web forms, while viewers benefit from real-time dashboards and graph-based data visualizations. The backend supports RESTful APIs to enable integration with third-party platforms, automated pipelines, or custom analytics tools.

In summary, GeoControl is a powerful, extensible, and secure platform designed to meet the needs of dynamic monitoring environments. It ensures data accuracy, real-time responsiveness, and role-specific usability—making it suitable for both high-risk environmental monitoring and routine facility management.

# Business Model

| **Who? (Customer Segment)**           | **Why? (Value Proposition)**                                            | **Money Flow? (Revenue Stream)**                                      |
| ------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Industrial & Utility Operators**    | Real‑time, unified monitoring of distributed assets with anomaly alerts | Tiered subscription (per network/gateway)                             |
| **Environmental & Research Bodies**   | High‑precision, long‑term data for scientific & heritage site studies   | Research‑license fees & grant‑funded integrations                     |
| **Smart Buildings & Home Automation** | Integrated control of HVAC/lighting based on environmental feedback     | Integration/licensing fees + monthly SaaS subscription                |
| **Agriculture & Precision Farming**   | Soil and microclimate insights to optimize irrigation and yields        | Usage‑based billing per sensor measurement + setup services           |
| **System Integrators / IoT Partners** | Turnkey platform with open APIs for rapid deployment                    | White‑label licensing & professional services (integration, training) |

# Stakeholders

| Stakeholder name              | Description                                                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Union of Mountain Communities | The original commissioner of GeoControl, responsible for overseeing hydrogeological monitoring in the Piedmont region. |
| System Administrator          | Person with the Admin role in GeoControl who manages user access and full system configurations.                       |
| Operator                      | A user role that handles network, gateway, and sensor configurations, as well as measurement input.                    |
| Viewer                        | A user with read-only access to system data for monitoring and analysis purposes.                                      |
| External Customers            | Other municipalities, private companies, or institutions using GeoControl for environmental monitoring.                |
| Software Developers           | The technical team responsible for developing, maintaining, and updating the GeoControl system.                        |

# Context Diagram and interfaces

## Context Diagram

![Context Diagram](diagrams/GeoControl-ContextDiagram.png)

## Interfaces

Below are the primary interfaces used by actors to interact with the GeoControl system. Each actor accesses the system through a role-based logical interface, which is implemented via physical means such as a web browser or a REST client.

|  Actor   |                                  Logical Interface                                  |                        Physical Interface                        |
| :------: | :---------------------------------------------------------------------------------: | :--------------------------------------------------------------: |
|  Viewer  |          Read-only access to networks, gateways, sensors, and measurements          |    Web application (desktop/tablet), REST API (GET requests)     |
| Operator |           Read/write access for topology management and measurement input           | Web application (desktop/tablet), REST API (GET/POST/PUT/DELETE) |
|  Admin   | Full system access including user management, network setup, and data configuration |       Web application (desktop), REST API (all operations)       |
| Gateway  |            Data push endpoint for transmitting sensor data to GeoControl            |           Embedded system using HTTP(S) or MQTT client           |
|  Sensor  |    Serial communication with gateway device for sending timestamped measurements    |                    Serial physical connection                    |

# Stories and Personas

### Personas

#### 1. Viewer – Civil Protection Officer

**Name:** Paolo  
**Role:** Analyst at a regional emergency monitoring center  
**Responsibilities:**

- Observes real-time sensor data across hydrogeological zones
- Generates and shares early warning reports for landslide and flood risks
- Reviews trends and flags anomalies using statistical summaries

**Needs:**

- An easy-to-read interface with trend visualizations and outlier detection
- Confidence in the accuracy and time alignment of measurements

---

#### 2. Operator – Field Technician

**Name:** Marco  
**Role:** Hardware installer and technician for a sensor deployment company  
**Responsibilities:**

- Configures and physically installs sensors and gateways on-site
- Verifies sensor activity and accuracy of incoming data
- Submits installation metadata (e.g., sensor MAC, location) via web interface

**Needs:**

- A fast, mobile-friendly UI for adding new devices
- Quick validation and feedback from the system after device registration

---

#### 3. Admin – Municipal Infrastructure Manager

**Name:** Elena  
**Role:** Technical coordinator for environmental systems in the Piedmont region  
**Responsibilities:**

- Creates and manages monitoring networks for different municipalities
- Manages access roles for operators and external consultants
- Oversees system data flow and availability

**Needs:**

- Full control over users, networks, and security policies
- Clear audit of changes and system uptime reliability

---

### Stories

#### Story 1 – Regional Flood Monitoring

**Characters**

- **Elena** (Admin): Coordinates setup of monitoring zones across the river delta
- **Marco** (Operator): Installs new water-level sensors near bridges
- **Paolo** (Viewer): Reviews alerts and prepares intervention reports

**Context**  
After recurring seasonal floods, the regional government launches a new network called _PoValleyFloodNet_. Elena, as Admin, creates the network in GeoControl and registers Marco as an Operator.

**Flow**  
Marco installs sensors near the river, entering their MAC addresses and locations via the web UI. Data starts streaming in, and thresholds are configured. When water levels rise beyond safe limits, Paolo logs in as Viewer, checks graphs and anomaly alerts, and issues a real-time status report to civil protection units. The trio operates within their roles—installation, configuration, and observation—with no overlap in permissions.

---

#### Story 2 – Industrial Environment Compliance

**Characters**

- **Tomas** (Admin): Facility manager of an industrial complex
- **Nina** (Operator): On-site technician ensuring environmental compliance
- **Olga** (Viewer): External auditor from a safety regulation agency

**Context**  
Tomas manages the sensor infrastructure across multiple factory zones. To maintain a safe workplace, he uses GeoControl to track environmental parameters like temperature and humidity.

**Flow**  
He adds Nina as an Operator who configures sensors in each wing and updates devices as needed. Olga, an external safety consultant, accesses the data with read-only privileges to verify compliance levels. Each user interacts with the system based on their expertise and responsibility, ensuring both transparency and safety.

---

#### Story 3 – Smart City Insights

**Characters**

- **Lucia** (Admin): City official leading digital transformation
- **Arif** (Operator): Technician managing smart infrastructure
- **Danilo** (Viewer): University researcher analyzing city heat maps

**Context**  
Lucia is deploying smart technology in various urban districts as part of the city’s climate adaptation initiative.

**Flow**  
She creates a district-level network and assigns Arif to install air quality and light sensors across neighborhoods. The data feeds into dashboards accessible by Danilo, a researcher analyzing thermal patterns in densely populated zones. With precise role controls, Lucia secures sensitive areas while enabling valuable academic insights from the open data.

# Functional and non functional requirements

## Functional Requirements

|  ID   | Title                            | Description                                                                                             |
| :---: | :------------------------------- | :------------------------------------------------------------------------------------------------------ |
|  FR1  | Authorization and Authentication | The system shall allow users to log in with their credentials and log out securely.                     |
| FR1.1 | Log in                           | The user logs in using a username and password provided by an administrator to access their account.    |
| FR1.2 | Log out                          | The user securely logs out from the system, terminating the session and revoking the token.             |
|  FR2  | User Management                  | The system shall allow administrators to manage user accounts.                                          |
| FR2.1 | Add user                         | The administrator adds a new user by entering a username, password, and role (viewer, operator, admin). |
| FR2.2 | Update user                      | The administrator modifies an existing user’s role or credentials.                                      |
| FR2.3 | Delete user                      | The administrator deletes a user from the system.                                                       |
| FR2.4 | View users                       | The administrator views the list of all registered users.                                               |
|  FR3  | Network Management               | The system shall allow authorized users to manage networks.                                             |
| FR3.1 | Add network                      | The operator or admin adds a new network by specifying its code, name, and description.                 |
| FR3.2 | Update network                   | The operator or admin modifies the name or description of an existing network.                          |
| FR3.3 | Delete network                   | The operator or admin deletes an existing network from the system.                                      |
| FR3.4 | View networks                    | Any user views a list of available networks and their details.                                          |
|  FR4  | Gateway Management               | The system shall allow authorized users to manage gateways.                                             |
| FR4.1 | Add gateway                      | The operator or admin adds a new gateway, assigning it to a network and providing a unique code.        |
| FR4.2 | Update gateway                   | The operator or admin modifies gateway properties such as name or location.                             |
| FR4.3 | Delete gateway                   | The operator or admin deletes an existing gateway from the system.                                      |
| FR4.4 | View gateways                    | Any user views the list and properties of existing gateways.                                            |
|  FR5  | Sensor Management                | The system shall allow authorized users to manage sensors.                                              |
| FR5.1 | Add sensor                       | The operator or admin adds a new sensor, linking it to a gateway and providing a unique code.           |
| FR5.2 | Update sensor                    | The operator or admin modifies properties of a sensor (e.g., name, type, thresholds).                   |
| FR5.3 | Delete sensor                    | The operator or admin deletes a sensor from the system.                                                 |
| FR5.4 | View sensors                     | Any user views the list and details of available sensors.                                               |
|  FR6  | Measurement Handling             | The system shall handle the collection, storage, and display of sensor measurements.                    |
| FR6.1 | Insert measurement               | The system accepts and stores a numeric value with timestamp from a sensor.                             |
| FR6.2 | Store measurement                | The measurement is stored in the database with the timestamp converted to UTC.                          |
| FR6.3 | Display measurement              | The system allows users to view stored measurements (in UTC or local time).                             |
|  FR7  | Statistical Analysis             | The system shall compute and display statistical information for measurements.                          |
| FR7.1 | Calculate mean                   | The system calculates the average value of measurements within a user-defined time span.                |
| FR7.2 | Calculate variance               | The system computes the variance of measurements over a given time range.                               |
| FR7.3 | Calculate thresholds             | The system computes upper and lower thresholds using the formula μ ± 2σ.                                |
| FR7.4 | Detect outliers                  | The system identifies and flags measurements exceeding the defined thresholds.                          |
| FR7.5 | Display statistics               | The system displays calculated statistics and outlier information to the user.                          |

## Non Functional Requirements

| ID   | Type             | Description                                                                                                                                                                                                                                                                                                                                                                                          | Refers to                           |
| ---- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| NFR1 | Usability        | The login process should take no more than 5 seconds to complete from the moment the user presses the "Log In" button until the system responds with access to the dashboard. Additionally, the overall page load time for the user dashboard should not exceed 10 seconds. User interaction with the system (such as navigating between pages or adding data) should feel responsive and intuitive. | Authentication, User Experience     |
| NFR2 | Scalability      | The system will initially support up to 1,000 active users concurrently, with the ability to scale to accommodate 10,000 users without affecting performance. This includes user management, network handling, and sensor data flow. The system architecture will support horizontal scaling and efficient database queries to ensure responsive performance even with increased data volume.        | User Management, Network Management |
| NFR3 | Reliability      | Sensor data must be received and stored with 99.99% accuracy. Each sensor reading should be logged within 30 seconds of receipt from the gateway. The system must support at least 1,000 concurrent measurement uploads and maintain operational integrity even in the event of a partial system failure.                                                                                            | Sensor Management, Data Integrity   |
| NFR4 | Security         | All user data and credentials must be encrypted using industry-standard algorithms (e.g., AES-256 for data at rest, TLS 1.3 for data in transit). Role-based access control (RBAC) must be enforced across the platform to ensure that only authorized users can access or modify sensitive data. Login attempts should be logged and limited to prevent brute-force attacks.                        | Authentication, User Management     |
| NFR5 | Maintainability  | The codebase should follow modular design principles, allowing individual components (e.g., network module, sensor module) to be updated independently. The system should be maintainable with minimal effort, allowing updates or patches to be deployed without system downtime. All services should include comprehensive logging and monitoring for easier debugging.                            | All System Modules                  |
| NFR6 | Availability     | The system should be available 99.9% of the time annually, allowing for minimal planned maintenance windows. Automatic failover mechanisms should be in place to ensure continuous operation in the event of server failure. Gateway and sensor data must queue temporarily if the network is unavailable, then sync automatically when connectivity is restored.                                    | Gateway Management, System Uptime   |
| NFR7 | Performance      | Standard CRUD operations (Create, Read, Update, Delete) for users, networks, gateways, and sensors must execute within 2 seconds under normal load conditions (≤1,000 concurrent users). Under high load, response times should not exceed 5 seconds.                                                                                                                                                | CRUD Operations for All Entities    |
| NFR8 | Interoperability | The system should support integration with third-party APIs and external monitoring systems via RESTful endpoints. Sensor and gateway data formats should adhere to open standards (e.g., JSON, MQTT) to facilitate easy integration.                                                                                                                                                                | External Systems, Data Sharing      |

# Table of Rights

| Functionality                                           | Viewer | Operator | Admin |
| ------------------------------------------------------- | :----: | :------: | :---: |
| Log in and receive access token                         |   ✅   |    ✅    |  ✅   |
| Add users                                               |   ❌   |    ❌    |  ✅   |
| Update users                                            |   ❌   |    ❌    |  ✅   |
| Delete users                                            |   ❌   |    ❌    |  ✅   |
| View users                                              |   ❌   |    ❌    |  ✅   |
| Add networks                                            |   ❌   |    ✅    |  ✅   |
| Update networks                                         |   ❌   |    ✅    |  ✅   |
| Delete networks                                         |   ❌   |    ✅    |  ✅   |
| View networks                                           |   ✅   |    ✅    |  ✅   |
| Add gateways                                            |   ❌   |    ✅    |  ✅   |
| Update gateways                                         |   ❌   |    ✅    |  ✅   |
| Delete gateways                                         |   ❌   |    ✅    |  ✅   |
| View gateways                                           |   ✅   |    ✅    |  ✅   |
| Add sensors                                             |   ❌   |    ✅    |  ✅   |
| Update sensors                                          |   ❌   |    ✅    |  ✅   |
| Delete sensors                                          |   ❌   |    ✅    |  ✅   |
| View sensors                                            |   ✅   |    ✅    |  ✅   |
| Insert measurements                                     |   ❌   |    ✅    |  ✅   |
| View measurements                                       |   ✅   |    ✅    |  ✅   |
| Perform statistical analysis (mean, variance, outliers) |   ✅   |    ✅    |  ✅   |

# Use case diagram and use cases

## Use case diagram

![Use Case Diagram](diagrams/GeoControl-UseCaseDiagram.png)

## Use case 1: Log in (FR1.1)

| **Actors Involved**  |       Administrator, Operator, Viewer        |
| :------------------: | :------------------------------------------: |
|   **Precondition**   | The user has an account and is not logged in |
|  **Post condition**  |   The user is logged in with a valid token   |
| **Nominal Scenario** |                 Scenario 1.1                 |
|     **Variants**     |                     None                     |
|    **Exceptions**    |         Scenarios 1.2, 1.3, 1.4, 1.5         |

### Scenario 1.1: Login

|    **Scenario**    |                    Login                     |
| :----------------: | :------------------------------------------: |
|  **Precondition**  | The user has an account and is not logged in |
| **Post condition** |   The user is logged in with a valid token   |
|     **Step#**      |               **Description**                |
|         1          |    System: asks for username and password    |
|         2          |     User: provides username and password     |
|         3          |     System: checks inputs are non‐empty      |
|         4          |      System: looks up user by username       |
|         5          |      System: verifies password — match       |
|         6          |           System: issues JWT token           |

### Scenario 1.2: Invalid input data (empty fields)

|    **Scenario**    |                Invalid input data (empty fields)                 |
| :----------------: | :--------------------------------------------------------------: |
|  **Precondition**  |                            As in 1.1                             |
| **Post condition** |                    The user is not logged in                     |
|     **Step#**      |                         **Description**                          |
|         1          |              System: asks for username and password              |
|         2          |             User: submits empty username or password             |
|         3          |                  System: detects empty field(s)                  |
|         4          |                 System: logs validation failure                  |
|         5          | System: returns `400 Bad Request` with “Fields cannot be empty.” |
|         6          |                User: may correct inputs and retry                |

### Scenario 1.3: Wrong username or password

|    **Scenario**    |                   Wrong username or password                   |
| :----------------: | :------------------------------------------------------------: |
|  **Precondition**  |                           As in 1.1                            |
| **Post condition** |                   The user is not logged in                    |
|     **Step#**      |                        **Description**                         |
|         1          |                  System: asks for credentials                  |
|         2          |                   User: provides credentials                   |
|         3          |                     System: looks up user                      |
|         4          |               System: detects password mismatch                |
|         5          |              System: logs authentication failure               |
|         6          | System: returns `401 Unauthorized` with “Invalid credentials.” |
|         7          |          User: may retry or choose “Forgot password.”          |

### Scenario 1.4: User not found

|    **Scenario**    |                     User not found                     |
| :----------------: | :----------------------------------------------------: |
|  **Precondition**  |           The user does not have an account            |
| **Post condition** |               The user is not logged in                |
|     **Step#**      |                    **Description**                     |
|         1          |              System: asks for credentials              |
|         2          |               User: provides credentials               |
|         3          |              System: no user record found              |
|         4          |             System: logs “user not found”              |
|         5          | System: returns `404 Not Found` with “User not found.” |
|         6          |            User: may register a new account            |

### Scenario 1.5: Internal server error

|    **Scenario**    |                 Internal server error                  |
| :----------------: | :----------------------------------------------------: |
|  **Precondition**  |                       As in 1.1                        |
| **Post condition** |               The user is not logged in                |
|     **Step#**      |                    **Description**                     |
|         1          |              System: asks for credentials              |
|         2          |               User: provides credentials               |
|         3          | System: encounters unexpected exception (e.g. DB down) |
|         4          |               System: logs error details               |
|         5          |      System: returns `500 Internal Server Error`       |
|         6          |        User: may retry later or contact support        |

---

## Use case 2: Log out (FR1.2)

| **Actors Involved**  |  Administrator, Operator, Viewer  |
| :------------------: | :-------------------------------: |
|   **Precondition**   |       The user is logged in       |
|  **Post condition**  | The user’s session is invalidated |
| **Nominal Scenario** |           Scenario 2.1            |
|     **Variants**     |               None                |
|    **Exceptions**    |           Scenario 2.2            |

### Scenario 2.1: Successful logout

|    **Scenario**    |             Log out              |
| :----------------: | :------------------------------: |
|  **Precondition**  |      The user is logged in       |
| **Post condition** | The user’s session is terminated |
|     **Step#**      |         **Description**          |
|         1          |      User: clicks “Log out”      |
|         2          |    System: invalidates token     |
|         3          |     System: returns `200 OK`     |

### Scenario 2.2: Internal server error

|    **Scenario**    |            Internal server error            |
| :----------------: | :-----------------------------------------: |
|  **Precondition**  |            The user is logged in            |
| **Post condition** |          Session may remain valid           |
|     **Step#**      |               **Description**               |
|         1          |           User: clicks “Log out”            |
|         2          |    System: attempts to invalidate token     |
|         3          |             System: logs error              |
|         4          | System: returns `500 Internal Server Error` |
|         5          |          User: may retry or ignore          |

---

## Use case 3: View Statistics (FR7.5)

| **Actors Involved**  |     Viewer, Operator, Analyst      |
| :------------------: | :--------------------------------: |
|   **Precondition**   |       User is authenticated        |
|  **Post condition**  | Statistics data is returned (JSON) |
| **Nominal Scenario** |            Scenario 3.1            |
|     **Variants**     |                None                |
|    **Exceptions**    |         Scenarios 3.2, 3.3         |

### Scenario 3.1: Statistics Retrieved

|    **Scenario**    |               Retrieve Statistics                |
| :----------------: | :----------------------------------------------: |
|  **Precondition**  |                 Valid JWT token                  |
| **Post condition** |              200 OK with JSON stats              |
|     **Step#**      |                 **Description**                  |
|         1          | Actor: calls `GET /networks/{networkCode}/stats` |
|         2          |             System: validates token              |
|         3          |           System: computes aggregates            |
|         4          |               System: returns data               |

### Scenario 3.2: Unauthorized

|    **Scenario**    |             Unauthorized              |
| :----------------: | :-----------------------------------: |
|  **Precondition**  |       Missing or invalid token        |
| **Post condition** |           401 Unauthorized            |
|     **Step#**      |            **Description**            |
|         1          |  Actor: calls endpoint without token  |
|         2          |  System: attempts to validate token   |
|         3          | System: detects invalid/missing token |
|         4          |   System: logs unauthorized access    |
|         5          |  System: returns `401 Unauthorized`   |
|         6          | Actor: may re-authenticate and retry  |

### Scenario 3.3: Internal server error

|    **Scenario**    |                  Internal server error                  |
| :----------------: | :-----------------------------------------------------: |
|  **Precondition**  |                     Valid JWT token                     |
| **Post condition** |                500 Internal Server Error                |
|     **Step#**      |                     **Description**                     |
|         1          |                  Actor: calls endpoint                  |
|         2          |                 System: validates token                 |
|         3          | System: encounters unexpected exception (DB/logic fail) |
|         4          |               System: logs error details                |
|         5          |       System: returns `500 Internal Server Error`       |
|         6          |                 Actor: may retry later                  |

---

## Use case 4: View Outliers (FR7.4)

| **Actors Involved**  |   Viewer, Operator, Analyst   |
| :------------------: | :---------------------------: |
|   **Precondition**   |     User is authenticated     |
|  **Post condition**  | Outliers list returned (JSON) |
| **Nominal Scenario** |         Scenario 4.1          |
|     **Variants**     |             None              |
|    **Exceptions**    |      Scenarios 4.2, 4.3       |

### Scenario 4.1: Outliers Retrieved

|    **Scenario**    |                  Retrieve Outliers                  |
| :----------------: | :-------------------------------------------------: |
|  **Precondition**  |                   Valid JWT token                   |
| **Post condition** |              200 OK with JSON outliers              |
|     **Step#**      |                   **Description**                   |
|         1          | Actor: calls `GET /networks/{networkCode}/outliers` |
|         2          |               System: validates token               |
|         3          |           System: runs anomaly detection            |
|         4          |                System: returns data                 |

### Scenario 4.2: Unauthorized

|    **Scenario**    |            Unauthorized             |
| :----------------: | :---------------------------------: |
|  **Precondition**  |      Missing or invalid token       |
| **Post condition** |          401 Unauthorized           |
|     **Step#**      |           **Description**           |
|         1          | Actor: calls endpoint without token |
|         2          |   System: token validation fails    |
|         3          |      System: logs unauthorized      |
|         4          | System: returns `401 Unauthorized`  |
|         5          |     Actor: may re-authenticate      |

### Scenario 4.3: Internal server error

|    **Scenario**    |               Internal server error               |
| :----------------: | :-----------------------------------------------: |
|  **Precondition**  |                  Valid JWT token                  |
| **Post condition** |             500 Internal Server Error             |
|     **Step#**      |                  **Description**                  |
|         1          |               Actor: calls endpoint               |
|         2          |              System: validates token              |
|         3          | System: anomaly detection throws unexpected error |
|         4          |                System: logs error                 |
|         5          |    System: returns `500 Internal Server Error`    |
|         6          |              Actor: may retry later               |

---

## Use case 5: View Measurement (FR6.3)

| **Actors Involved**  |          Viewer, Operator          |
| :------------------: | :--------------------------------: |
|   **Precondition**   |       User is authenticated        |
|  **Post condition**  | Measurement record returned (JSON) |
| **Nominal Scenario** |            Scenario 5.1            |
|     **Variants**     |                None                |
|    **Exceptions**    |         Scenarios 5.2, 5.3         |

### Scenario 5.1: Measurement Retrieved

|    **Scenario**    |                  Retrieve Measurement                   |
| :----------------: | :-----------------------------------------------------: |
|  **Precondition**  |                     Valid JWT token                     |
| **Post condition** |              200 OK with JSON measurement               |
|     **Step#**      |                     **Description**                     |
|         1          | Actor: calls `GET /networks/{networkCode}/measurements` |
|         2          |                 System: validates token                 |
|         3          |              System: queries measurements               |
|         4          |                  System: returns data                   |

### Scenario 5.2: Unauthorized

|    **Scenario**    |            Unauthorized             |
| :----------------: | :---------------------------------: |
|  **Precondition**  |      Missing or invalid token       |
| **Post condition** |          401 Unauthorized           |
|     **Step#**      |           **Description**           |
|         1          | Actor: calls endpoint without token |
|         2          |      System: validation fails       |
|         3          |      System: logs unauthorized      |
|         4          | System: returns `401 Unauthorized`  |
|         5          |     Actor: may re-authenticate      |

### Scenario 5.3: Internal server error

|    **Scenario**    |            Internal server error            |
| :----------------: | :-----------------------------------------: |
|  **Precondition**  |               Valid JWT token               |
| **Post condition** |          500 Internal Server Error          |
|     **Step#**      |               **Description**               |
|         1          |            Actor: calls endpoint            |
|         2          |           System: validates token           |
|         3          |        System: database query fails         |
|         4          |             System: logs error              |
|         5          | System: returns `500 Internal Server Error` |
|         6          |           Actor: may retry later            |

---

## Use case 6: Add Measurement (FR6.1)

| **Actors Involved**  |    Operator, Gateway Device     |
| :------------------: | :-----------------------------: |
|   **Precondition**   | Device registered & valid token |
|  **Post condition**  |       Measurement stored        |
| **Nominal Scenario** |          Scenario 6.1           |
|     **Variants**     |      Scenario 6.2 (batch)       |
|    **Exceptions**    |       Scenarios 6.3, 6.4        |

### Scenario 6.1: Measurement Created

|    **Scenario**    |             Submit Measurement             |
| :----------------: | :----------------------------------------: |
|  **Precondition**  |      Valid token & registered device       |
| **Post condition** |                201 Created                 |
|     **Step#**      |              **Description**               |
|         1          |       Sensor: sends data to Gateway        |
|         2          |       Gateway: POST `/measurements`        |
|         3          |      System: validates token & schema      |
|         4          | System: stores data, returns `201 Created` |

### Scenario 6.2: Batch upload

|    **Scenario**    |                Batch Measurement Upload                 |
| :----------------: | :-----------------------------------------------------: |
|  **Precondition**  |                       Same as 6.1                       |
| **Post condition** |                    207 Multi-Status                     |
|     **Step#**      |                     **Description**                     |
|         1          |        Gateway: sends JSON array of measurements        |
|         2          |         System: iterates items, validates each          |
|         3          |              System: logs partial failures              |
|         4          | System: returns `207 Multi-Status` with per-item status |
|         5          |             Gateway: may retry failed items             |

### Scenario 6.3: Unauthorized

|    **Scenario**    |            Unauthorized            |
| :----------------: | :--------------------------------: |
|  **Precondition**  |      Missing or invalid token      |
| **Post condition** |          401 Unauthorized          |
|     **Step#**      |          **Description**           |
|         1          |       Gateway: sends request       |
|         2          |      System: validation fails      |
|         3          |     System: logs unauthorized      |
|         4          | System: returns `401 Unauthorized` |

### Scenario 6.4: Invalid payload

|    **Scenario**    |            Invalid payload            |
| :----------------: | :-----------------------------------: |
|  **Precondition**  |              Valid token              |
| **Post condition** |            400 Bad Request            |
|     **Step#**      |            **Description**            |
|         1          |     Gateway: sends malformed JSON     |
|         2          |    System: schema validation fails    |
|         3          |     System: logs validation error     |
|         4          |   System: returns `400 Bad Request`   |
|         5          | Gateway: corrects payload and retries |

---

## Use case 7: View All Networks (FR3.4)

| **Actors Involved**  |  Admin, Operator, Analyst, Viewer   |
| :------------------: | :---------------------------------: |
|   **Precondition**   |        User is authenticated        |
|  **Post condition**  | A JSON list of networks is returned |
| **Nominal Scenario** |            Scenario 7.1             |
|     **Variants**     |                None                 |
|    **Exceptions**    |         Scenarios 7.2, 7.3          |

### Scenario 7.1: Networks Retrieved

|    **Scenario**    |         View All Networks          |
| :----------------: | :--------------------------------: |
|  **Precondition**  |          Valid JWT token           |
| **Post condition** | 200 OK with JSON array of networks |
|     **Step#**      |          **Description**           |
|         1          |    Actor: calls `GET /networks`    |
|         2          |      System: validates token       |
|         3          |      System: queries database      |
|         4          |  System: returns list of networks  |

### Scenario 7.2: Unauthorized

|    **Scenario**    |             Unauthorized              |
| :----------------: | :-----------------------------------: |
|  **Precondition**  |       Missing or invalid token        |
| **Post condition** |           401 Unauthorized            |
|     **Step#**      |            **Description**            |
|         1          |         Actor: calls endpoint         |
|         2          |   System: attempts token validation   |
|         3          | System: detects invalid/missing token |
|         4          |   System: logs unauthorized access    |
|         5          |  System: returns `401 Unauthorized`   |
|         6          | Actor: may re-authenticate and retry  |

### Scenario 7.3: Internal server error

|    **Scenario**    |            Internal server error            |
| :----------------: | :-----------------------------------------: |
|  **Precondition**  |               Valid JWT token               |
| **Post condition** |          500 Internal Server Error          |
|     **Step#**      |               **Description**               |
|         1          |            Actor: calls endpoint            |
|         2          |           System: validates token           |
|         3          |  System: encounters DB or service failure   |
|         4          |         System: logs error details          |
|         5          | System: returns `500 Internal Server Error` |
|         6          |           Actor: may retry later            |

---

## Use case 8: Delete User (FR2.3)

| **Actors Involved**  |                      Admin                      |
| :------------------: | :---------------------------------------------: |
|   **Precondition**   | Admin is authenticated and user list is visible |
|  **Post condition**  |    Selected user is removed from the system     |
| **Nominal Scenario** |                  Scenario 8.1                   |
|     **Variants**     |                      None                       |
|    **Exceptions**    |                Scenarios 8.2–8.4                |

### Scenario 8.1: User Deleted

|    **Scenario**    |                       Delete a User                        |
| :----------------: | :--------------------------------------------------------: |
|  **Precondition**  |               Valid JWT and the user exists                |
| **Post condition** |                       204 No Content                       |
|     **Step#**      |                      **Description**                       |
|         1          |        Actor: clicks "Delete" next to selected user        |
|         2          |            System: verifies token and user role            |
|         3          | System: checks that user is not deleting their own account |
|         4          |             System: deletes user from database             |
|         5          |               System: returns 204 No Content               |

### Scenario 8.2: Attempt to delete self

| **Step#** | **Description**                                         |
| :-------: | :------------------------------------------------------ |
|     1     | System: detects matching ID of logged-in admin and user |
|     2     | System: returns `403 Forbidden`                         |

### Scenario 8.3: User not found

| **Step#** | **Description**                 |
| :-------: | :------------------------------ |
|     1     | System: user lookup fails       |
|     2     | System: returns `404 Not Found` |

### Scenario 8.4: Unauthorized access

| **Step#** | **Description**                        |
| :-------: | :------------------------------------- |
|     1     | Actor: accesses endpoint without token |
|     2     | System: returns `401 Unauthorized`     |

---

## Use case 9: Create a New Network (FR3.1)

| **Actors Involved**  |               Admin, Operator               |
| :------------------: | :-----------------------------------------: |
|   **Precondition**   | User is authenticated and has a valid token |
|  **Post condition**  |          A new network is created           |
| **Nominal Scenario** |                Scenario 9.1                 |
|     **Variants**     |                    None                     |
|    **Exceptions**    |              Scenarios 9.2–9.6              |

### Scenario 9.1: Network Created

|    **Scenario**    |                   Create Network                   |
| :----------------: | :------------------------------------------------: |
|  **Precondition**  |          Valid JWT & Admin/Operator role           |
| **Post condition** |                    201 Created                     |
|     **Step#**      |                  **Description**                   |
|         1          | Actor: calls `POST /networks` with network payload |
|         2          |            System: validates JWT token             |
|         3          |     System: checks user role → Admin/Operator      |
|         4          |       System: checks networkCode uniqueness        |
|         5          |          System: validates payload schema          |
|         6          |           System: inserts network record           |
|         7          |           System: returns `201 Created`            |

### Scenario 9.2: Invalid input data

| **Step#** | **Description**                                      |
| :-------: | :--------------------------------------------------- |
|     1     | Actor: submits payload with missing/invalid fields   |
|     2     | System: validates JWT & role                         |
|     3     | System: schema validation fails                      |
|     4     | System: logs validation error                        |
|     5     | System: returns `400 Bad Request` with error details |
|     6     | Actor: corrects data and retries                     |

### Scenario 9.3: Unauthorized

| **Step#** | **Description**                       |
| :-------: | :------------------------------------ |
|     1     | Actor: calls endpoint without token   |
|     2     | System: attempts token validation     |
|     3     | System: detects missing/invalid token |
|     4     | System: logs unauthorized access      |
|     5     | System: returns `401 Unauthorized`    |
|     6     | Actor: may re‑authenticate and retry  |

### Scenario 9.4: Insufficient rights

| **Step#** | **Description**                          |
| :-------: | :--------------------------------------- |
|     1     | Actor: calls endpoint with valid token   |
|     2     | System: validates JWT                    |
|     3     | System: checks role → not Admin/Operator |
|     4     | System: logs forbidden action            |
|     5     | System: returns `403 Forbidden`          |
|     6     | Actor: may request proper privileges     |

### Scenario 9.5: Network code already in use

| **Step#** | **Description**                                     |
| :-------: | :-------------------------------------------------- |
|     1     | Actor: submits payload with duplicate `networkCode` |
|     2     | System: validates JWT & role                        |
|     3     | System: checks code uniqueness → conflict           |
|     4     | System: logs conflict                               |
|     5     | System: returns `409 Conflict` with message         |
|     6     | Actor: chooses a different code and retries         |

### Scenario 9.6: Internal server error

| **Step#** | **Description**                                      |
| :-------: | :--------------------------------------------------- |
|     1     | Actor: calls endpoint                                |
|     2     | System: validates JWT                                |
|     3     | System: encounters unexpected exception (DB/service) |
|     4     | System: logs error details                           |
|     5     | System: returns `500 Internal Server Error`          |
|     6     | Actor: may retry later or contact support            |

---

## Use case 10: Delete Network (FR3.3)

| **Actors Involved**  |               Admin, Operator               |
| :------------------: | :-----------------------------------------: |
|   **Precondition**   | User is authenticated and has a valid token |
|  **Post condition**  |      The specified network is removed       |
| **Nominal Scenario** |                Scenario 10.1                |
|     **Variants**     |                    None                     |
|    **Exceptions**    |             Scenarios 10.2–10.5             |

### Scenario 10.1: Network Deleted

|    **Scenario**    |                Delete Network                 |
| :----------------: | :-------------------------------------------: |
|  **Precondition**  |        Valid JWT & Admin/Operator role        |
| **Post condition** |                204 No Content                 |
|     **Step#**      |                **Description**                |
|         1          | Actor: calls `DELETE /networks/{networkCode}` |
|         2          |          System: validates JWT token          |
|         3          |           System: checks user role            |
|         4          |        System: verifies network exists        |
|         5          |        System: deletes network record         |
|         6          |       System: returns `204 No Content`        |

### Scenario 10.2: Unauthorized

| **Step#** | **Description**                     |
| :-------: | :---------------------------------- |
|     1     | Actor: calls endpoint without token |
|     2     | System: token validation fails      |
|     3     | System: logs unauthorized attempt   |
|     4     | System: returns `401 Unauthorized`  |
|     5     | Actor: may re‑authenticate          |
|     6     | Actor: may retry                    |

### Scenario 10.3: Insufficient rights

| **Step#** | **Description**                          |
| :-------: | :--------------------------------------- |
|     1     | Actor: calls endpoint with valid token   |
|     2     | System: validates JWT                    |
|     3     | System: checks role → not Admin/Operator |
|     4     | System: logs forbidden deletion          |
|     5     | System: returns `403 Forbidden`          |
|     6     | Actor: may request elevated privileges   |

### Scenario 10.4: Network not found

| **Step#** | **Description**                                       |
| :-------: | :---------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `networkCode` |
|     2     | System: validates JWT                                 |
|     3     | System: lookup fails                                  |
|     4     | System: logs “network not found”                      |
|     5     | System: returns `404 Not Found`                       |
|     6     | Actor: may verify the code or list available networks |

### Scenario 10.5: Internal server error

| **Step#** | **Description**                                       |
| :-------: | :---------------------------------------------------- |
|     1     | Actor: calls endpoint                                 |
|     2     | System: validates JWT                                 |
|     3     | System: encounters unexpected exception during delete |
|     4     | System: logs error details                            |
|     5     | System: returns `500 Internal Server Error`           |
|     6     | Actor: may retry later or contact support             |

---

## Use case 11: Add Gateway (FR4.1)

| **Actors Involved**  |                 Admin, Operator                 |
| :------------------: | :---------------------------------------------: |
|   **Precondition**   | User is authenticated and parent network exists |
|  **Post condition**  |           A new gateway is registered           |
| **Nominal Scenario** |                  Scenario 11.1                  |
|     **Variants**     |                      None                       |
|    **Exceptions**    |               Scenarios 11.2–11.6               |

### Scenario 11.1: Gateway Created

|    **Scenario**    |                    Create Gateway                    |
| :----------------: | :--------------------------------------------------: |
|  **Precondition**  |             Valid JWT & existing network             |
| **Post condition** |                     201 Created                      |
|     **Step#**      |                   **Description**                    |
|         1          | Actor: calls `POST /networks/{networkCode}/gateways` |
|         2          |             System: validates JWT token              |
|         3          |               System: checks user role               |
|         4          |            System: checks MAC uniqueness             |
|         5          |              System: validates payload               |
|         6          |            System: inserts gateway record            |
|         7          |            System: returns `201 Created`             |

### Scenario 11.2: Invalid input data

| **Step#** | **Description**                                    |
| :-------: | :------------------------------------------------- |
|     1     | Actor: submits payload with missing/invalid fields |
|     2     | System: validates JWT & role                       |
|     3     | System: schema validation fails                    |
|     4     | System: logs validation error                      |
|     5     | System: returns `400 Bad Request`                  |
|     6     | Actor: corrects data and retries                   |

### Scenario 11.3: Unauthorized

| **Step#** | **Description**                     |
| :-------: | :---------------------------------- |
|     1     | Actor: calls endpoint without token |
|     2     | System: token validation fails      |
|     3     | System: logs unauthorized access    |
|     4     | System: returns `401 Unauthorized`  |
|     5     | Actor: may re‑authenticate          |

### Scenario 11.4: Insufficient rights

| **Step#** | **Description**                                                |
| :-------: | :------------------------------------------------------------- |
|     1     | Actor: calls endpoint with valid token but non‑privileged role |
|     2     | System: validates JWT                                          |
|     3     | System: checks role → not Admin/Operator                       |
|     4     | System: logs forbidden action                                  |
|     5     | System: returns `403 Forbidden`                                |
|     6     | Actor: may request proper privileges                           |

### Scenario 11.5: Network not found

| **Step#** | **Description**                                       |
| :-------: | :---------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `networkCode` |
|     2     | System: validates JWT                                 |
|     3     | System: lookup fails                                  |
|     4     | System: logs “network not found”                      |
|     5     | System: returns `404 Not Found`                       |
|     6     | Actor: may verify network code                        |

### Scenario 11.6: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT                       |
|     3     | System: encounters DB insert error          |
|     4     | System: logs error                          |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later                      |

---

## Use case 12: View Gateways (FR4.4)

| **Actors Involved**  |        Admin, Operator, Analyst, Viewer         |
| :------------------: | :---------------------------------------------: |
|   **Precondition**   | User is authenticated and parent network exists |
|  **Post condition**  |         A list of gateways is returned          |
| **Nominal Scenario** |                  Scenario 12.1                  |
|     **Variants**     |                      None                       |
|    **Exceptions**    |               Scenarios 12.2–12.3               |

### Scenario 12.1: Gateways Retrieved

|    **Scenario**    |                    View Gateways                    |
| :----------------: | :-------------------------------------------------: |
|  **Precondition**  |            Valid JWT & existing network             |
| **Post condition** |         200 OK with JSON array of gateways          |
|     **Step#**      |                   **Description**                   |
|         1          | Actor: calls `GET /networks/{networkCode}/gateways` |
|         2          |               System: validates token               |
|         3          |                 System: queries DB                  |
|         4          |                System: returns data                 |

### Scenario 12.2: Unauthorized

| **Step#** | **Description**                     |
| :-------: | :---------------------------------- |
|     1     | Actor: calls endpoint without token |
|     2     | System: token validation fails      |
|     3     | System: logs unauthorized access    |
|     4     | System: returns `401 Unauthorized`  |
|     5     | Actor: may re‑authenticate          |

### Scenario 12.3: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates token                     |
|     3     | System: DB query fails                      |
|     4     | System: logs error                          |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later                      |

---

## Use case 13: Update Gateway (FR4.2)

| **Actors Involved**  |             Admin, Operator              |
| :------------------: | :--------------------------------------: |
|   **Precondition**   | User is authenticated and gateway exists |
|  **Post condition**  |      Gateway attributes are updated      |
| **Nominal Scenario** |              Scenario 13.1               |
|     **Variants**     |                   None                   |
|    **Exceptions**    |           Scenarios 13.2–13.5            |

### Scenario 13.1: Gateway Updated

|    **Scenario**    |                          Update Gateway                          |
| :----------------: | :--------------------------------------------------------------: |
|  **Precondition**  |                   Valid JWT & existing gateway                   |
| **Post condition** |                   200 OK with updated resource                   |
|     **Step#**      |                         **Description**                          |
|         1          | Actor: calls `PUT /networks/{networkCode}/gateways/{gatewayMac}` |
|         2          |                   System: validates JWT token                    |
|         3          |                     System: checks user role                     |
|         4          |                 System: verifies gateway exists                  |
|         5          |                    System: validates payload                     |
|         6          |              System: applies update, returns 200 OK              |

### Scenario 13.2: Unauthorized

| **Step#** | **Description**                          |
| :-------: | :--------------------------------------- |
|     1     | Actor: calls endpoint without token      |
|     2     | System: token validation fails           |
|     3     | System: logs unauthorized update attempt |
|     4     | System: returns `401 Unauthorized`       |
|     5     | Actor: may re‑authenticate               |
|     6     | Actor: may retry after login             |

### Scenario 13.3: Insufficient rights

| **Step#** | **Description**                                                |
| :-------: | :------------------------------------------------------------- |
|     1     | Actor: calls endpoint with valid token but non‑privileged role |
|     2     | System: validates JWT token                                    |
|     3     | System: checks role → not Admin/Operator                       |
|     4     | System: logs forbidden action                                  |
|     5     | System: returns `403 Forbidden`                                |
|     6     | Actor: may request proper privileges                           |

### Scenario 13.4: Gateway not found

| **Step#** | **Description**                                      |
| :-------: | :--------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `gatewayMac` |
|     2     | System: validates JWT token                          |
|     3     | System: lookup fails                                 |
|     4     | System: logs “gateway not found”                     |
|     5     | System: returns `404 Not Found`                      |
|     6     | Actor: may verify MAC and retry                      |

### Scenario 13.5: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT token                 |
|     3     | System: encounters DB/service failure       |
|     4     | System: logs error details                  |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later or contact support   |

---

## Use case 14: Delete Gateway (FR4.3)

| **Actors Involved**  |             Admin, Operator              |
| :------------------: | :--------------------------------------: |
|   **Precondition**   | User is authenticated and gateway exists |
|  **Post condition**  |            Gateway is removed            |
| **Nominal Scenario** |              Scenario 14.1               |
|     **Variants**     |                   None                   |
|    **Exceptions**    |           Scenarios 14.2–14.5            |

### Scenario 14.1: Gateway Deleted

|    **Scenario**    |                           Delete Gateway                            |
| :----------------: | :-----------------------------------------------------------------: |
|  **Precondition**  |                    Valid JWT & existing gateway                     |
| **Post condition** |                           204 No Content                            |
|     **Step#**      |                           **Description**                           |
|         1          | Actor: calls `DELETE /networks/{networkCode}/gateways/{gatewayMac}` |
|         2          |                     System: validates JWT token                     |
|         3          |                      System: checks user role                       |
|         4          |                   System: verifies gateway exists                   |
|         5          |                       System: deletes gateway                       |
|         6          |                   System: returns 204 No Content                    |

### Scenario 14.2: Unauthorized

| **Step#** | **Description**                            |
| :-------: | :----------------------------------------- |
|     1     | Actor: calls endpoint without token        |
|     2     | System: token validation fails             |
|     3     | System: logs unauthorized deletion attempt |
|     4     | System: returns `401 Unauthorized`         |
|     5     | Actor: may re‑authenticate                 |
|     6     | Actor: may retry                           |

### Scenario 14.3: Insufficient rights

| **Step#** | **Description**                                                |
| :-------: | :------------------------------------------------------------- |
|     1     | Actor: calls endpoint with valid token but non‑privileged role |
|     2     | System: validates JWT token                                    |
|     3     | System: checks role → not Admin/Operator                       |
|     4     | System: logs forbidden action                                  |
|     5     | System: returns `403 Forbidden`                                |
|     6     | Actor: may request proper privileges                           |

### Scenario 14.4: Gateway not found

| **Step#** | **Description**                                      |
| :-------: | :--------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `gatewayMac` |
|     2     | System: validates JWT token                          |
|     3     | System: lookup fails                                 |
|     4     | System: logs “gateway not found”                     |
|     5     | System: returns `404 Not Found`                      |
|     6     | Actor: may verify MAC and retry                      |

### Scenario 14.5: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT token                 |
|     3     | System: DB delete or service failure        |
|     4     | System: logs error details                  |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later or contact support   |

---

## Use case 15: Add Sensor (FR5.1)

| **Actors Involved**  |             Admin, Operator              |
| :------------------: | :--------------------------------------: |
|   **Precondition**   | User is authenticated and gateway exists |
|  **Post condition**  |        A new sensor is registered        |
| **Nominal Scenario** |              Scenario 15.1               |
|     **Variants**     |                   None                   |
|    **Exceptions**    |           Scenarios 15.2–15.6            |

### Scenario 15.1: Sensor Created

|    **Scenario**    |                               Create Sensor                               |
| :----------------: | :-----------------------------------------------------------------------: |
|  **Precondition**  |                       Valid JWT & existing gateway                        |
| **Post condition** |                                201 Created                                |
|     **Step#**      |                              **Description**                              |
|         1          | Actor: calls `POST /networks/{networkCode}/gateways/{gatewayMac}/sensors` |
|         2          |                        System: validates JWT token                        |
|         3          |                         System: checks user role                          |
|         4          |                    System: checks sensorMac uniqueness                    |
|         5          |                         System: validates payload                         |
|         6          |                       System: inserts sensor record                       |
|         7          |                        System: returns 201 Created                        |

### Scenario 15.2: Invalid input data

| **Step#** | **Description**                                    |
| :-------: | :------------------------------------------------- |
|     1     | Actor: submits payload with missing/invalid fields |
|     2     | System: validates JWT & role                       |
|     3     | System: schema validation fails                    |
|     4     | System: logs validation error                      |
|     5     | System: returns `400 Bad Request`                  |
|     6     | Actor: corrects data and retries                   |

### Scenario 15.3: Unauthorized

| **Step#** | **Description**                     |
| :-------: | :---------------------------------- |
|     1     | Actor: calls endpoint without token |
|     2     | System: token validation fails      |
|     3     | System: logs unauthorized access    |
|     4     | System: returns `401 Unauthorized`  |
|     5     | Actor: may re‑authenticate          |
|     6     | Actor: may retry                    |

### Scenario 15.4: Insufficient rights

| **Step#** | **Description**                                                |
| :-------: | :------------------------------------------------------------- |
|     1     | Actor: calls endpoint with valid token but non‑privileged role |
|     2     | System: validates JWT token                                    |
|     3     | System: checks role → not Operator/Admin                       |
|     4     | System: logs forbidden action                                  |
|     5     | System: returns `403 Forbidden`                                |
|     6     | Actor: may request proper privileges                           |

### Scenario 15.5: Gateway not found

| **Step#** | **Description**                                      |
| :-------: | :--------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `gatewayMac` |
|     2     | System: validates JWT token                          |
|     3     | System: lookup fails                                 |
|     4     | System: logs “gateway not found”                     |
|     5     | System: returns `404 Not Found`                      |
|     6     | Actor: may verify MAC and retry                      |

### Scenario 15.6: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT token                 |
|     3     | System: DB insert or service failure        |
|     4     | System: logs error details                  |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later or contact support   |

---

## Use case 16: View Sensors (FR5.4)

| **Actors Involved**  |        Admin, Operator, Analyst, Viewer         |
| :------------------: | :---------------------------------------------: |
|   **Precondition**   | User is authenticated and parent gateway exists |
|  **Post condition**  |       A JSON list of sensors is returned        |
| **Nominal Scenario** |                  Scenario 16.1                  |
|     **Variants**     |                      None                       |
|    **Exceptions**    |              Scenarios 16.2, 16.3               |

### Scenario 16.1: Sensors Retrieved

|    **Scenario**    |                               View Sensors                               |
| :----------------: | :----------------------------------------------------------------------: |
|  **Precondition**  |                       Valid JWT & existing gateway                       |
| **Post condition** |                    200 OK with JSON array of sensors                     |
|     **Step#**      |                             **Description**                              |
|         1          | Actor: calls `GET /networks/{networkCode}/gateways/{gatewayMac}/sensors` |
|         2          |                       System: validates JWT token                        |
|         3          |                     System: verifies gateway exists                      |
|         4          |                      System: queries DB for sensors                      |
|         5          |                         System: formats response                         |
|         6          |                         System: returns `200 OK`                         |

### Scenario 16.2: Unauthorized

| **Step#** | **Description**                     |
| :-------: | :---------------------------------- |
|     1     | Actor: calls endpoint without token |
|     2     | System: token validation fails      |
|     3     | System: logs unauthorized access    |
|     4     | System: returns `401 Unauthorized`  |
|     5     | Actor: may re‑authenticate          |
|     6     | Actor: may retry                    |

### Scenario 16.3: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT token                 |
|     3     | System: encounters DB/service failure       |
|     4     | System: logs error details                  |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later                      |

---

## Use case 17: Update Sensor (FR5.2)

| **Actors Involved**  |             Admin, Operator             |
| :------------------: | :-------------------------------------: |
|   **Precondition**   | User is authenticated and sensor exists |
|  **Post condition**  |      Sensor attributes are updated      |
| **Nominal Scenario** |              Scenario 17.1              |
|     **Variants**     |                  None                   |
|    **Exceptions**    |           Scenarios 17.2–17.5           |

### Scenario 17.1: Sensor Updated

|    **Scenario**    |                                    Update Sensor                                     |
| :----------------: | :----------------------------------------------------------------------------------: |
|  **Precondition**  |                             Valid JWT & existing sensor                              |
| **Post condition** |                              200 OK with updated sensor                              |
|     **Step#**      |                                   **Description**                                    |
|         1          | Actor: calls `PUT /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}` |
|         2          |                             System: validates JWT token                              |
|         3          |                            System: verifies sensor exists                            |
|         4          |                              System: validates payload                               |
|         5          |                                System: applies update                                |
|         6          |                               System: returns `200 OK`                               |

### Scenario 17.2: Unauthorized

| **Step#** | **Description**                          |
| :-------: | :--------------------------------------- |
|     1     | Actor: calls endpoint without token      |
|     2     | System: token validation fails           |
|     3     | System: logs unauthorized update attempt |
|     4     | System: returns `401 Unauthorized`       |
|     5     | Actor: may re‑authenticate               |
|     6     | Actor: may retry                         |

### Scenario 17.3: Insufficient rights

| **Step#** | **Description**                                                |
| :-------: | :------------------------------------------------------------- |
|     1     | Actor: calls endpoint with valid token but non‑privileged role |
|     2     | System: validates token                                        |
|     3     | System: checks role → insufficient                             |
|     4     | System: logs forbidden action                                  |
|     5     | System: returns `403 Forbidden`                                |
|     6     | Actor: may request proper privileges                           |

### Scenario 17.4: Sensor not found

| **Step#** | **Description**                                     |
| :-------: | :-------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `sensorMac` |
|     2     | System: validates JWT token                         |
|     3     | System: lookup fails                                |
|     4     | System: logs “sensor not found”                     |
|     5     | System: returns `404 Not Found`                     |
|     6     | Actor: may verify sensor ID and retry               |

### Scenario 17.5: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT token                 |
|     3     | System: encounters DB/service failure       |
|     4     | System: logs error details                  |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later                      |

---

## Use case 18: Delete Sensor (FR5.3)

| **Actors Involved**  |             Admin, Operator             |
| :------------------: | :-------------------------------------: |
|   **Precondition**   | User is authenticated and sensor exists |
|  **Post condition**  |            Sensor is removed            |
| **Nominal Scenario** |              Scenario 18.1              |
|     **Variants**     |                  None                   |
|    **Exceptions**    |           Scenarios 18.2–18.5           |

### Scenario 18.1: Sensor Deleted

|    **Scenario**    |                                      Delete Sensor                                      |
| :----------------: | :-------------------------------------------------------------------------------------: |
|  **Precondition**  |                               Valid JWT & existing sensor                               |
| **Post condition** |                                     204 No Content                                      |
|     **Step#**      |                                     **Description**                                     |
|         1          | Actor: calls `DELETE /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}` |
|         2          |                               System: validates JWT token                               |
|         3          |                             System: verifies sensor exists                              |
|         4          |                                 System: deletes sensor                                  |
|         5          |                            System: returns `204 No Content`                             |

### Scenario 18.2: Unauthorized

| **Step#** | **Description**                            |
| :-------: | :----------------------------------------- |
|     1     | Actor: calls endpoint without token        |
|     2     | System: token validation fails             |
|     3     | System: logs unauthorized deletion attempt |
|     4     | System: returns `401 Unauthorized`         |
|     5     | Actor: may re‑authenticate                 |
|     6     | Actor: may retry                           |

### Scenario 18.3: Insufficient rights

| **Step#** | **Description**                                                |
| :-------: | :------------------------------------------------------------- |
|     1     | Actor: calls endpoint with valid token but non‑privileged role |
|     2     | System: validates token                                        |
|     3     | System: checks role → insufficient                             |
|     4     | System: logs forbidden action                                  |
|     5     | System: returns `403 Forbidden`                                |
|     6     | Actor: may request proper privileges                           |

### Scenario 18.4: Sensor not found

| **Step#** | **Description**                                     |
| :-------: | :-------------------------------------------------- |
|     1     | Actor: calls endpoint with non‑existent `sensorMac` |
|     2     | System: validates JWT token                         |
|     3     | System: lookup fails                                |
|     4     | System: logs “sensor not found”                     |
|     5     | System: returns `404 Not Found`                     |
|     6     | Actor: may verify sensor ID and retry               |

### Scenario 18.5: Internal server error

| **Step#** | **Description**                             |
| :-------: | :------------------------------------------ |
|     1     | Actor: calls endpoint                       |
|     2     | System: validates JWT token                 |
|     3     | System: DB delete or service failure        |
|     4     | System: logs error details                  |
|     5     | System: returns `500 Internal Server Error` |
|     6     | Actor: may retry later                      |

## Use case 19: Add User (FR2.1)

| **Actors Involved**  |                            Admin                            |
| :------------------: | :---------------------------------------------------------: |
|   **Precondition**   | Admin is authenticated and has access to user management UI |
|  **Post condition**  |           A new user is registered in the system            |
| **Nominal Scenario** |                        Scenario 19.1                        |
|     **Variants**     |                            None                             |
|    **Exceptions**    |                     Scenarios 19.2–19.5                     |

### Scenario 19.1: User Created

|    **Scenario**    |                 Create a New User                  |
| :----------------: | :------------------------------------------------: |
|  **Precondition**  |        Valid JWT & admin role authenticated        |
| **Post condition** |                    201 Created                     |
|     **Step#**      |                  **Description**                   |
|         1          |          Actor: opens user creation form           |
|         2          |    Actor: fills in username, password, and role    |
|         3          |            Actor: clicks “Create User”             |
|         4          |           System: validates JWT and role           |
|         5          |         System: checks username uniqueness         |
|         6          |      System: validates user role and payload       |
|         7          |          System: creates user in database          |
|         8          | System: returns 201 Created and shows confirmation |

### Scenario 19.2: Invalid user input

| **Step#** | **Description**                                 |
| :-------: | :---------------------------------------------- |
|     1     | Actor: submits form with missing/invalid fields |
|     2     | System: performs payload schema validation      |
|     3     | System: validation fails                        |
|     4     | System: returns `400 Bad Request`               |
|     5     | Actor: corrects the form and resubmits          |

### Scenario 19.3: Unauthorized

| **Step#** | **Description**                     |
| :-------: | :---------------------------------- |
|     1     | Actor: calls endpoint without token |
|     2     | System: fails token validation      |
|     3     | System: logs access attempt         |
|     4     | System: returns `401 Unauthorized`  |

### Scenario 19.4: Insufficient rights

| **Step#** | **Description**                                   |
| :-------: | :------------------------------------------------ |
|     1     | Actor: sends request with Viewer or Operator role |
|     2     | System: verifies role                             |
|     3     | System: logs unauthorized attempt                 |
|     4     | System: returns `403 Forbidden`                   |

### Scenario 19.5: Username already exists

| **Step#** | **Description**                              |
| :-------: | :------------------------------------------- |
|     1     | System: detects existing user with same name |
|     2     | System: returns `409 Conflict`               |

---

## Use case 20: View Users (FR2.4)

| **Actors Involved**  |               Admin               |
| :------------------: | :-------------------------------: |
|   **Precondition**   |      Admin is authenticated       |
|  **Post condition**  | Admin sees a list of system users |
| **Nominal Scenario** |           Scenario 20.1           |
|     **Variants**     |               None                |
|    **Exceptions**    |        Scenarios 20.2–20.3        |

### Scenario 20.1: View All Users

|    **Scenario**    |          Retrieve All Users           |
| :----------------: | :-----------------------------------: |
|  **Precondition**  |    Valid JWT token and admin role     |
| **Post condition** |   200 OK and user list is displayed   |
|     **Step#**      |            **Description**            |
|         1          |      Actor: clicks “View Users”       |
|         2          |      System: verifies JWT token       |
|         3          |         System: verifies role         |
|         4          |    System: retrieves list of users    |
|         5          | System: returns 200 OK with user data |

### Scenario 20.2: Unauthorized access

| **Step#** | **Description**                        |
| :-------: | :------------------------------------- |
|     1     | Actor: accesses endpoint without token |
|     2     | System: returns `401 Unauthorized`     |

### Scenario 20.3: Forbidden access

| **Step#** | **Description**                                    |
| :-------: | :------------------------------------------------- |
|     1     | Actor: calls endpoint with insufficient privileges |
|     2     | System: returns `403 Forbidden`                    |

---

# Glossary

| Term                           | Definition                                                                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Network**                    | A logical grouping of gateways and their associated sensors. Represents a monitored region, building, or infrastructure unit. Identified by a unique code.      |
| **Gateway**                    | A physical device with a MAC address that connects sensors to the GeoControl system. Receives sensor data and transmits it to the central server.               |
| **Sensor**                     | A physical device connected to a gateway that measures environmental parameters (e.g., temperature, humidity) every 10 minutes and sends data with a timestamp. |
| **MAC Address**                | A unique identifier assigned to a gateway or sensor used for addressing and tracking in the system (e.g., 71:B1:CE:01:C6:A9).                                   |
| **Measurement**                | A data point generated by a sensor, consisting of a numeric value and a timestamp. Measurements are sent in local time and stored in UTC.                       |
| **Timestamp**                  | A date and time value (in ISO 8601 format) indicating when a measurement was taken. Converted from local time to UTC for storage and analysis.                  |
| **UTC**                        | Coordinated Universal Time. Used as the standardized format for all stored timestamps in the system to enable consistent analysis and comparison.               |
| **User Role**                  | Defines the level of access a user has in the system. Roles include Admin, Operator, and Viewer.                                                                |
| **Admin**                      | A user with full permissions to manage users, networks, gateways, and sensors. Can also configure system settings and access all data.                          |
| **Operator**                   | A user who can add, update, and delete networks, gateways, and sensors, as well as insert measurement data. Cannot manage users.                                |
| **Viewer**                     | A user with read-only access to networks, gateways, sensors, and measurement data. Cannot make any modifications.                                               |
| **Token-based Authentication** | A security mechanism where users authenticate with credentials and receive a token that must be included in future requests for authorization.                  |
| **REST API**                   | A web-based interface for interacting with the GeoControl system programmatically, following standard HTTP methods (GET, POST, PUT, DELETE).                    |
| **Statistical Analysis**       | The computation of metrics such as mean, variance, thresholds, and outlier detection on historical measurement data.                                            |
| **Outlier**                    | A measurement that lies outside the upper or lower threshold based on the statistical model (typically μ ± 2σ), indicating a possible anomaly.                  |
| **Threshold**                  | A calculated upper or lower limit (μ ± 2σ) used to detect outliers in sensor data.                                                                              |
| **Mean (μ)**                   | The average value of a set of measurements.                                                                                                                     |
| **Variance (σ²)**              | A statistical value indicating how much the measurements vary from the mean.                                                                                    |
| **Anomaly**                    | Any measurement flagged as an outlier due to exceeding a defined threshold.                                                                                     |
| **Hierarchy**                  | The structural relationship among networks, gateways, and sensors, representing how devices are logically grouped and organized.                                |
| **Topology Management**        | The process of creating, modifying, and deleting networks, gateways, and sensors to reflect physical configurations.                                            |
| **System Dashboard**           | The main graphical interface where users view sensor data, system status, and perform role-based actions.                                                       |
| **Failover Mechanism**         | A system feature that ensures continuous operation by switching to a backup system or mode in case of failure.                                                  |

# Class Diagram

![Class Diagram](diagrams/GeoControl-ClassDiagram.jpeg)

# System Design

![System Design Diagram](diagrams/GeoControl-SystemDesignDiagram.png)

# Deployment Diagram

![Deployment Diagram](diagrams/GeoControl-DeploymentDiagram.png)
