Traditional monolith - Single chaos kitchen - single db, higher speeds/low latency - single process deployment - amounts to a big ball of mud, prone to db crashes due to tightly coupled schemas

Modular monolith - Compartmentalized kitchen - single db, separate schemas with only accessing different schema through an interface contract IServiceWindow, boundary leaks - without strict linter rules devs accidentally reference internal components across modules, breaking logical isolation. Runtime crashes still tank the single process.

Microservices - autonomous factory network - Services/pastries/breads spread across different locations with its own db's - higher latency due to over the network api communication, the distributed monolith anti-pattern - when microservices still share a database - combining higher latency tax of distributed computing with tight data coupling


LLM project:

perfectly fine for portfolio project:

Single-Module Monolith: handles the entire lifecycle of an LLM triage ticket under one roof.
LLM project is a monolith with Layered architecture - organizing folders by technical type (Controllers, Services, Models):

📁 repo-root/
 ├── 📁 react-ui/
 └── 📁 dotnet-api/
      ├── 📁 Controllers/ (TicketController, AiConfigController)
      ├── 📁 Services/    (TicketTriageService, LlmIntegrationService)
      └── 📁 Models/      (TicketEntity, AuditLogEntity)


If this single-module monolith were to be refactored from the above LAYERED architecture to ONION architecture:

Instead of organizing folders by technical type (Controllers, Services, Models), you would split your .NET backend into distinct C# projects (or strictly isolated folders) representing concentric circles.

📁 repo-root/
 ├── 📁 react-ui/                (Frontend SPA: Consumes WebAPI endpoints via clean DTOs)
 └── 📁 dotnet-api/              (The Backend Solution)
      │
      ├── 📁 1.Domain/           <── THE INNER CORE (Zero external dependencies; pure C# business rules)
      │    │── 📁 Entities/      (Core business models with identity & domain validation: TriageTicket, AiClassification)
      │    │── 📁 ValueObjects/  (Immutable, self-validating types with no ID: PromptTemplate, TicketPriority)
      │    └── 📁 Interfaces/    (The Gate Intercoms: Public contracts defining *what* data/AI is needed, not *how*)
      │
      ├── 📁 2.Application/      <── THE ORCHESTRATOR (Depends ONLY on 1.Domain; never knows Postgres or OpenAI exist)
      │    │── 📁 UseCases/      (Application workflows & business logic: TriageIncomingTicketCommand, GetOpenTicketsQuery)
      │    └── 📁 Dtos/          (Safe, flat data contracts sent across boundaries: TicketSummaryDto, ClassificationResultDto)
      │
      ├── 📁 3.Infrastructure/   <── THE OUTER MACHINERY (Depends on 1.Domain & 2.Application; implementations locked as 'internal')
      │    │── 📁 Persistence/   (Database plumbing: PostgresDbContext, internal TicketRepository implementing ITicketRepository)
      │    └── 📁 ExternalApis/  (3rd-party integrations: internal OpenAiLlmService implementing ILlmService, IHttpClientFactory)
      │
      └── 📁 4.WebAPI/           <── THE ENTRY POINT & COMPOSITION ROOT (Depends on Application & Infrastructure)
           ├── 📁 Controllers/   (Thin HTTP endpoints: Validates requests, calls UseCases, maps results to HTTP Status Codes)
           └── 📄 Program.cs     (The Composition Root: The ONLY place where concrete Infrastructure is wired to Domain Interfaces)

### 🧅 Onion Architecture Interview Q&A

**Q1: What is the #1 core rule of Onion Architecture?**
**A:** **The Dependency Rule.** All source code dependencies must strictly point **inward**. Outer layers (UI, Infrastructure) can depend on inner layers (Application, Domain), never the other way around.

**Q2: What is the difference between the Domain layer and the Application layer?**
**A:** The **Domain layer** holds pure enterprise business rules, entities, and value objects with zero external NuGet dependencies. The **Application layer** orchestrates specific use cases (commands, queries, DTOs) and defines interfaces for external resources.

**Q3: How does the Application layer query the database if it cannot reference the Infrastructure layer?**
**A:** Through the **Dependency Inversion Principle (DIP)**. The inner Application layer defines the repository interface (e.g., `IContractRepository`), and the outer Infrastructure layer implements it using EF Core. Dependency Injection wires them together at runtime.

**Q4: Where does Entity Framework Core (`DbContext`) live, and why?**
**A:** Strictly in the **Infrastructure layer**. Keeping `DbContext` and ORM attributes out of the Domain prevents database schemas from polluting core business logic and makes unit testing fast without needing a real database.

**Q5: How do you stop teammates from accidentally breaking the layer boundaries?**
**A:** Two ways: **Project Reference Restrictions** (the compiler physically prevents inner `.csproj` files from referencing outer projects) and automated **Architecture Unit Tests** (using a library like `NetArchTest` in CI/CD).

**Q6: What is the main trade-off or downside of Onion Architecture?**
**A:** **Boilerplate and mapping overhead.** Maintaining separate Domain entities, Application DTOs, and Infrastructure persistence models adds extra code—making it overkill for simple CRUD applications.

**Q7: How does Onion Architecture help if we later extract a module into a microservice?**
**A:** Because all external plumbing (EF Core, MassTransit, HTTP clients) is isolated in the outer Infrastructure ring, your core business logic remains untouched. You only swap out the outer infrastructure adapters when moving to a standalone service.

---

If the LLM project were a modular monolith...

📁 dotnet-api/
 ├── 📁 Modules/
 │    ├── 📁 Ingestion/   (Code here CANNOT touch the AI Triage schema directly)
 │    ├── 📁 AiTriage/    (Isolated logic for prompt engineering and LLM calls)
 │    └── 📁 Operations/  (Isolated logic for human agent assignments)
 └── 📁 Host/             (The Web API project that stitches them together at runtime)

In a Modular Monolith, these three areas would be locked down so they can only talk to each other through strict internal channels (like in-memory events)

Over-modularising a small domain creates "distributed monolith" symptoms early on—where you spend more time writing internal events and mapping models between fake boundaries than actually building cool LLM features.




A **distributed monolith** runs as separate microservices but behaves like a tightly coupled monolith, combining network complexities(e.g higher latency) of distributed systems with the rigidity of single-tier apps.

most critical symptoms of a distributed monolith:

1. Coordinated releases - Symptom: you cannot deploy service A without deploying service B and C simultaneously. Cause: breaking changes cause domino effects across the network

2. Chatty sync latency - Symptom: one user request triggers a long chain of synchronous HTTP/gRPC API calls. Cause: Services rely on live network lookups rather than async events or independent data ownership.

3. Circular dependencies - Symptom: Service A calls B, which calls C, which loops back to query A. Cause: Poorly defined domain boundaries create structural gridlocks and tracing nightmares.

---

# Architectural Communication Matrix

| Metric | Modular Monolith | Microservices |
| :--- | :--- | :--- |
| **Physical Boundary** | Shared Process / Single Server RAM | Network Cables / Separate Servers |
| **Sync Protocol** | Direct C# Interface Method Invocation | HTTP (REST) / gRPC Network Calls |
| **Async Protocol** | In-Memory Bus (MediatR / In-Memory MassTransit) | Distributed Message Broker (RabbitMQ / Kafka) |
| **Latency Cost** | **Nanoseconds** (Direct CPU memory jumps) | **Milliseconds** (Network transport & serialization) |
| **Failure Risk** | Extremely Low (If the process dies, everything dies) | **High** (Partial network partitions, timeouts, dropped packets) |

---

### 🟢 Core Intermediate Architectural Triggers

#### 1. Monolith vs. Microservice, when to Split?
* **When to Split:** Only split when a feature demands **drastically different scaling axes** (e.g., heavy CPU document parsing vs. low-idle billing) or when distinct **engineering teams require independent deployment cycles** without code dependency blocks.
* **The Trade-off:** Microservices are not a free upgrade. You trade simple local code readability and fast in-memory execution for complex network latency, distributed partial failure states, and data consistency overhead.

#### 2. Synchronous vs. Asynchronous Communication in microservices architecture?
* **Synchronous (HTTP/gRPC):** Use strictly when Service A requires an **immediate, blocking response** from Service B to complete the current user action (e.g., checking if a credit card transaction cleared before showing a success screen).
**Rule:** Use this when a service cannot proceed without an immediate response from another service. It is a "Request/Response" model.
The Frontend-Gateway needs to fetch the raw ticket details from the Ticket-Service right now to render the screen for the user. If the network call fails or lags, the user sees a loading spinner or an error.

[React UI] ──(HTTP GET /tickets/42)──> [API Gateway] ──(gRPC Request)──> [Ticket-Service]
                                                                                │ (Queries DB)
[React UI] <──(Returns JSON Data)────── [API Gateway] <──(Binary Response)──────┘


* **Asynchronous (RabbitMQ + MassTransit):** Use for **everything else** where the task can happen out-of-band (e.g., generating a legal PDF, sending notifications, or syncing an analytics database). **MassTransit** acts as the .NET abstraction layer over **RabbitMQ**, handling serialization, automatic retries, and dead-letter routing for both messaging patterns:
  * **Rule 1 — Point-to-Point Commands (`MassTransit.Send` ➔ RabbitMQ Queue):** Use when offloading a specific, heavy job to one dedicated worker pool (e.g., *"Generate this PDF"*).
    * **Rule 2 — Publish/Subscribe Events (`MassTransit.Publish` ➔ RabbitMQ Exchange):** Use when a service announces that something already happened and doesn't care **who reacts or when they react** (e.g., *"PDF was generated"* — allowing the UI Notification Service, Audit Ledger, and Elasticsearch Indexer to react independently at their own pace).

The Ingestion-Service saves the raw ticket. It then needs to trigger the AI Triage process and notify managers. Instead of calling those services over HTTP and waiting for a slow LLM to respond, it drops a message into a queue and finishes immediately.

[Ingestion-Service] 
       │
       ▼ (Publish Event: "TicketReceivedEvent")
 ┌───────────┐
 │   QUEUE   │ ──(Worker picks up message when ready)──> [AI-Triage-Service] (Calls LLM)
 │ (Broker)  │ ──(Worker picks up message when ready)──> [Notification-Service] (Sends Email)
 └───────────┘


#### 3. Database Selection: SQL vs. NoSQL
* **SQL (Relational):** Choose when your data structure demands **strict ACID transactions, complex tabular joins, and structured relationship integrity** (e.g., user authorization roles, billing Ledgers, financial accounting systems).
* **NoSQL (Non-Relational):** Choose when you require **high-throughput, ultra-fast write scaling, or a flexible, polymorphic schema** (e.g., unstructured document dumps, high-speed audit log aggregation, or caching high-volume metadata).



System design scaneario's ???