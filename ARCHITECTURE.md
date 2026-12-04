# SMART HEALTHCARE — Architecture Technique

> **Plateforme intelligente d'Hôpital Connecté et Suivi de Santé à Domicile**  
> Projet d'Ingénierie 3ème année (GINF) — Service Oriented Computing (2026–2027)

---

## 1. Vue d'ensemble du système

La plateforme **Smart Healthcare** est une architecture orientée services (SOA) composée de **4 microservices métier indépendants** utilisant chacun un protocole de communication distinct (**SOAP**, **REST**, **GraphQL**, **gRPC**), un **service d'orchestration** de processus métier, une **API Gateway** centralisée (Spring Cloud Gateway), un **frontend unifié** (React + TypeScript + Vite + Tailwind CSS), et une infrastructure **Docker Compose** avec bases de données PostgreSQL isolées et Redis.

> **Avertissement académique** : Ce projet est une simulation pédagogique. Les règles de remboursement CNAM, les seuils d'alerte médicale et les interventions d'urgence sont entièrement synthétiques et simulés.

---

## 2. Diagramme d'architecture globale

```mermaid
flowchart TB
    User["Utilisateur (Admin / Médecin / Patient)"] -->|"HTTPS / HTTP :3000"| Frontend["Frontend React + Vite + Tailwind"]
    Frontend -->|"REST / GraphQL / WebSocket :8080"| Gateway["API Gateway (Spring Cloud Gateway :8080)"]

    Gateway -->|"/soap/**"| SOAP["soap-medical-service\n(Java 21 + Spring-WS :8081)"]
    Gateway -->|"/api/patients/**\n/api/appointments/**\n/api/prescriptions/**\n/api/doctors/**\n/api/departments/**\n/api/auth/**"| REST["rest-patient-service\n(Java 21 + Spring Boot :8082)"]
    Gateway -->|"/graphql"| GraphQL["graphql-medical-service\n(Python 3.12 + FastAPI + Strawberry :8083)"]
    Gateway -->|"/api/workflows/**"| Orchestrator["healthcare-orchestrator\n(Python 3.12 + FastAPI :8085)"]
    Gateway -->|"/ws/** & /api/telemetry/**"| TelemetryBridge["Bridge WebSocket / REST\n(via Orchestrator / gRPC :8084)"]

    IoT["Simulateur IoT\n(Python gRPC Client)"] -->|"gRPC Streaming :50051"| gRPC["grpc-telemetry-service\n(Python 3.12 + grpcio :50051)"]
    gRPC -->|"Alerte Critique (HTTP Webhook)"| Orchestrator

    Orchestrator -->|"1. SOAP XML"| SOAP
    Orchestrator -->|"2. REST JSON"| REST
    Orchestrator -->|"3. GraphQL"| GraphQL
    Orchestrator -->|"4. gRPC / REST"| gRPC

    SOAP --> DB_SOAP[("PostgreSQL\nsoap_db")]
    REST --> DB_REST[("PostgreSQL\nrest_db")]
    GraphQL --> DB_GQL[("PostgreSQL\ngraphql_db")]
    gRPC --> REDIS[("Redis\nTélémétrie & Alertes")]
    Orchestrator --> DB_ORCH[("PostgreSQL\norchestrator_db")]
```

---

## 3. Description des services et ports

| Service | Technologie | Protocole | Port interne / exposé | Base de données |
| :--- | :--- | :--- | :--- | :--- |
| **frontend** | React 18, TypeScript, Vite, Tailwind, Recharts | HTTP | `3000` (Nginx) | — |
| **api-gateway** | Java 21, Spring Cloud Gateway, JWT | HTTP / WS | `8080` | — |
| **soap-medical-service** | Java 21, Spring Boot, Spring-WS, XSD/WSDL | SOAP 1.1 (XML) | `8081` | `postgres-soap` (`soap_db`) |
| **rest-patient-service** | Java 21, Spring Boot, Spring Data JPA, OpenAPI | REST (JSON) | `8082` | `postgres-rest` (`rest_db`) |
| **graphql-medical-service** | Python 3.12, FastAPI, Strawberry GraphQL | GraphQL | `8083` | `postgres-graphql` (`graphql_db`) |
| **grpc-telemetry-service** | Python 3.12, grpcio, Protobuf + HTTP Bridge | gRPC (`50051`) / HTTP (`8084`) | `50051`, `8084` | `redis` |
| **healthcare-orchestrator** | Python 3.12, FastAPI, httpx, grpcio | REST + Multi-protocoles | `8085` | `postgres-orchestrator` (`orchestrator_db`) |

---

## 4. Orchestration : Gestion Automatisée des Urgences Médicales à Domicile

```mermaid
sequenceDiagram
    autonumber
    participant IoT as Simulateur IoT
    participant gRPC as grpc-telemetry-service
    participant Orch as healthcare-orchestrator
    participant SOAP as soap-medical-service
    participant REST as rest-patient-service
    participant GQL as graphql-medical-service
    participant GW as API Gateway (WS)
    participant Doc as Dashboard Médecin

    IoT->>gRPC: StreamVitalSigns (FC=145 bpm, SpO2=86%)
    gRPC->>gRPC: Détection anomalie (seuils critiques)
    gRPC->>Orch: POST /api/workflows/emergency (Idempotency-Key)
    Orch->>Orch: État = RECEIVED -> VERIFYING_PATIENT
    Orch->>SOAP: consulterHistorique & verifierDroitsCNAM
    SOAP-->>Orch: Dossier certifié + Couverture CNAM simulée
    Orch->>Orch: État = DISPATCHING_RESPONSE
    Orch->>REST: GET /api/patients/{id} + POST /api/appointments (Urgence)
    REST-->>Orch: Contact urgence + Médecin assigné
    Orch->>Orch: État = CONSOLIDATING_DATA
    Orch->>GQL: Mutation updatePatientRiskLevel & Création Alerte
    GQL-->>Orch: Données consolidées
    Orch->>Orch: État = COMPLETED
    Orch->>GW: Broadcast WebSocket /ws/alerts
    GW-->>Doc: Notification temps réel + Timeline urgence
```

---

## 5. Architecture Docker

```mermaid
flowchart LR
    subgraph Docker Network: smart-healthcare-net
        GW[api-gateway:8080]
        FE[frontend:3000]
        SOAP[soap-medical-service:8081]
        REST[rest-patient-service:8082]
        GQL[graphql-medical-service:8083]
        GRPC[grpc-telemetry-service:50051/8084]
        ORCH[healthcare-orchestrator:8085]
        IOT[iot-simulator]
        PG_SOAP[(postgres-soap)]
        PG_REST[(postgres-rest)]
        PG_GQL[(postgres-graphql)]
        PG_ORCH[(postgres-orchestrator)]
        REDIS[(redis)]
    end
```

---

## 6. Sécurité & Authentification (JWT)

- L'authentification est gérée par `rest-patient-service` (`/api/auth/login`, `/api/auth/register`) qui émet des tokens **JWT** signés (HMAC-SHA256) contenant `sub` (email), `role` (`ADMIN`, `DOCTOR`, `PATIENT`), `userId` et `exp`.
- L'**API Gateway** valide le JWT sur toutes les routes protégées et propage les en-têtes `X-User-Id`, `X-User-Email` et `X-User-Role` aux services en aval.
- Les routes publiques sont limitées à `/api/auth/**`, `/actuator/health`, `/swagger-ui/**`, `/v3/api-docs/**`, `/soap/*.wsdl` et `/graphql` (en mode développement/GraphiQL).
