# SMART HEALTHCARE — Plateforme Intelligente d'Hôpital Connecté et Suivi de Santé à Domicile

> **Projet d'Ingénierie 3ème année (GINF) — Service Oriented Computing (2026–2027)**  
> Architecture orientée services (SOA) intégrant **4 protocoles distincts** (**SOAP**, **REST**, **GraphQL**, **gRPC**), un **orchestrateur de processus métier**, une **API Gateway** et un **frontend unifié React**.

---

## 1. Avertissement Académique

Cette plateforme est une **simulation pédagogique**. Les calculs de remboursement CNAM, les seuils d'alerte médicale et la gestion automatisée des urgences sont entièrement **synthétiques et simulés** et ne remplacent en aucun cas un système médical réel ni les services d'urgence.

---

## 2. Architecture & Stack Technique

Voir [ARCHITECTURE.md](./ARCHITECTURE.md) pour les diagrammes Mermaid complets (architecture globale, séquence d'orchestration d'urgence, réseau Docker).

| Service | Protocole | Technologie | Port | Base de données |
| :--- | :--- | :--- | :--- | :--- |
| **frontend** | HTTP | React 18, TypeScript, Vite, Tailwind CSS, Recharts | `3000` | — |
| **api-gateway** | HTTP / WS | Java 21, Spring Cloud Gateway, JWT | `8080` | — |
| **soap-medical-service** | SOAP 1.1 (XML/WSDL) | Java 21, Spring Boot, Spring-WS, JAXB | `8081` | PostgreSQL (`soap_db`) |
| **rest-patient-service** | REST (JSON/OpenAPI) | Java 21, Spring Boot, Spring Data JPA | `8082` | PostgreSQL (`rest_db`) |
| **graphql-medical-service** | GraphQL (SDL) | Python 3.12, FastAPI, Strawberry GraphQL | `8083` | PostgreSQL (`graphql_db`) |
| **grpc-telemetry-service** | gRPC (Protobuf) + WS Bridge | Python 3.12, grpcio, FastAPI | `50051` / `8084` | Redis |
| **healthcare-orchestrator** | REST + Multi-Protocoles | Python 3.12, FastAPI, httpx | `8085` | PostgreSQL (`orchestrator_db`) |

---

## 3. Déploiement avec Docker Compose

1. Copier le fichier d'environnement :
   ```bash
   cp .env.example .env
   ```
2. Lancer toute la plateforme :
   ```bash
   docker compose up --build
   ```
3. Accéder aux interfaces :
   - **Frontend React** : http://localhost:3000
   - **API Gateway** : http://localhost:8080
   - **WSDL SOAP** : http://localhost:8080/soap/medical.wsdl (ou `http://localhost:8081/soap/medical.wsdl`)
   - **Swagger UI (REST)** : http://localhost:8082/swagger-ui.html
   - **GraphiQL (GraphQL)** : http://localhost:8083/graphql
   - **Orchestrateur (OpenAPI)** : http://localhost:8085/docs

---

## 4. Comptes de Démonstration (JWT)

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **Administrateur** | `admin@smarthealth.tn` | `Admin123!` |
| **Médecin** | `doctor@smarthealth.tn` | `Doctor123!` |
| **Patient** | `patient@smarthealth.tn` | `Patient123!` |

---

## 5. Exemples de Requêtes par Protocole

### SOAP (`POST http://localhost:8080/soap`)
```xml
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:med="http://smarthealthcare.com/soap/medical">
   <soapenv:Header/>
   <soapenv:Body>
      <med:verifierDroitsCNAMRequest>
         <med:identifiantPatient>PAT-1001</med:identifiantPatient>
         <med:codeVignette>CNAM-TN-2026-001</med:codeVignette>
         <med:codeActe>ACT-URG-99</med:codeActe>
         <med:datePrestation>2026-12-04</med:datePrestation>
      </med:verifierDroitsCNAMRequest>
   </soapenv:Body>
</soapenv:Envelope>
```

### REST (`GET http://localhost:8080/api/patients`)
```bash
curl -H "Authorization: Bearer <JWT_TOKEN>" http://localhost:8080/api/patients
```

### GraphQL (`POST http://localhost:8080/graphql`)
```graphql
query {
  medicalDashboard(patientId: "1") {
    patient { id fullName riskLevel }
    vitalSigns { heartRate oxygenSaturation }
    recentAlerts { severity message }
    currentTreatment
  }
}
```

### gRPC (`grpc-telemetry-service/proto/telemetry.proto`)
Le simulateur IoT (`iot_simulator.py`) envoie en continu des flux `StreamVitalSigns` vers `grpc-telemetry-service:50051`. En cas d'anomalie (ex: FC > 120 bpm ou SpO2 < 92%), une alerte critique est générée et déclenche automatiquement le workflow d'urgence sur `healthcare-orchestrator`.

### Orchestration d'Urgence (`POST http://localhost:8080/api/workflows/emergency`)
```bash
curl -X POST http://localhost:8080/api/workflows/emergency \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"alertId":"ALT-001","patientId":"PAT-1001","severity":"CRITICAL","message":"Tachycardie 148 bpm"}'
```

---

## 6. Tests Automatisés

- **SOAP** : `cd soap-medical-service && mvn test`
- **REST** : `cd rest-patient-service && mvn test`
- **API Gateway** : `cd api-gateway && mvn test`
- **GraphQL** : `cd graphql-medical-service && python -m pytest -v`
- **gRPC** : `cd grpc-telemetry-service && python -m pytest -v`
- **Orchestrator** : `cd healthcare-orchestrator && python -m pytest -v`
- **Frontend** : `cd frontend && npm run build`

---

## 7. Limitations Connues

- Les règles CNAM et les seuils IoT sont simulés à des fins pédagogiques.
- L'environnement Docker nécessite un accès réseau lors du premier build pour télécharger les images de base et dépendances.
