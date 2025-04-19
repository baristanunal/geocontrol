# Requirements Document - GeoControl

Date:

Version: V1 - description of Geocontrol as described in the swagger

| Version number | Change |
| :------------: | :----: |
|                |        |

# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
    - [Use case 1, UC1](#use-case-1-uc1)
      - [Scenario 1.1](#scenario-11)
      - [Scenario 1.2](#scenario-12)
      - [Scenario 1.x](#scenario-1x)
    - [Use case 2, UC2](#use-case-2-uc2)
    - [Use case x, UCx](#use-case-x-ucx)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model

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

\<Define here Context diagram using UML use case diagram>

\<actors are a subset of stakeholders>

## Interfaces

\<describe here each interface in the context diagram>

|   Actor   | Logical Interface | Physical Interface |
| :-------: | :---------------: | :----------------: |
| Actor x.. |                   |                    |

# Stories and personas

\<A Persona is a realistic impersonation of an actor. Define here a few personas and describe in plain text how a persona interacts with the system>

\<Persona is-an-instance-of actor>

\<stories will be formalized later as scenarios in use cases>

# Functional and non functional requirements

## Functional Requirements

\<In the form DO SOMETHING, or VERB NOUN, describe high level capabilities of the system>

\<they match to high level use cases>

## Functional Requirements

| ID  | Title       | Description                                                                                                                                                                                                                                                                                                                                                                                                     |
| --- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR1 | Log In      | As a user, I should be able to access the login page where I can input my username and password. Upon clicking the "Log In" button, the system should authenticate my credentials and issue an access token that I can use for subsequent API requests. The token should be valid for 30 minutes, after which I must log in again to refresh the token.                                                         |
| FR2 | Add Network | As an Operator, I should be able to add a new network to the system by providing a unique network code, a descriptive name, and a brief description of the network. Once the required information is entered, I should be able to click the "Add Network" button, which will store the new network in the system. This network will be available for further management, including adding gateways and sensors. |

## Non Functional Requirements

\<Describe constraints on functional requirements>

# Non Functional Requirements

| ID   | Type        | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Refers to                              |
| ---- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| NFR1 | Usability   | The login process should take no more than 5 seconds to complete from the moment the user presses the "Log In" button until the system responds with access to the dashboard. Additionally, the overall page load time for the user dashboard should not exceed 10 seconds. User interaction with the system (such as navigating between pages or adding data) should feel responsive and intuitive, with minimal delay between actions and system feedback.                                                                                                                                                                                           | Authentication, User Experience        |
| NFR2 | Scalability | GeoControl is designed with scalability in mind. Initially, the system will support up to 1,000 active users simultaneously without any degradation in performance. As user numbers increase, the system should be capable of scaling horizontally to accommodate up to 10,000 active users, ensuring that the user experience remains unaffected. The database design will support future growth, allowing for the addition of new sensor types and monitoring networks without requiring significant rework. The architecture will allow for an easy transition to handle increased data volume as more devices and sensors are added to the system. | System Growth, Data Management         |
| NFR3 | Reliability | The system should guarantee that at least 99.99% of sensor measurements are successfully stored and retrieved within 30 seconds of being transmitted by the gateway. This will ensure that no more than 6 measurements are lost per year per sensor, maintaining data accuracy and completeness. Additionally, the system should handle a minimum of 1,000 concurrent measurement uploads without performance degradation.                                                                                                                                                                                                                             | Measurement Collection, Data Retention |

# Use case diagram and use cases

## Use case diagram

\<define here UML Use case diagram UCD summarizing all use cases, and their relationships>

\<next describe here each use case in the UCD>

### Use case 1, UC1

| Actors Involved  |                                                                      |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | \<Boolean expression, must evaluate to true before the UC can start> |
|  Post condition  |  \<Boolean expression, must evaluate to true after UC is finished>   |
| Nominal Scenario |         \<Textual description of actions executed by the UC>         |
|     Variants     |                      \<other normal executions>                      |
|    Exceptions    |                        \<exceptions, errors >                        |

##### Scenario 1.1

\<describe here scenarios instances of UC1>

\<a scenario is a sequence of steps that corresponds to a particular execution of one use case>

\<a scenario is a more formal description of a story>

\<only relevant scenarios should be described>

|  Scenario 1.1  |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | \<Boolean expression, must evaluate to true before the scenario can start> |
| Post condition |  \<Boolean expression, must evaluate to true after scenario is finished>   |
|     Step#      |                                Description                                 |
|       1        |                                                                            |
|       2        |                                                                            |
|      ...       |                                                                            |

##### Scenario 1.2

##### Scenario 1.x

test

### Use case 2, UC2

..

### Use case x, UCx

..

# Glossary

\<use UML class diagram to define important terms, or concepts in the domain of the application, and their relationships>

\<concepts must be used consistently all over the document, ex in use cases, requirements etc>

# System Design

\<describe here system design>

\<must be consistent with Context diagram>

# Deployment Diagram

\<describe here deployment diagram >
