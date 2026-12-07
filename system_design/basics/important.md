## ✉️ RabbitMQ Worker Cloud Scaling Physics

### 1. The Code Constraint (`prefetchCount` Tuning)
* **The Target:** `_channel.BasicQos(prefetchSize: 0, prefetchCount: 1, global: false);`
* **The Rule:** Enforces a strict **Pull-on-Demand** limit. `prefetchCount` controls the maximum number of unacknowledged (`unacked`) messages RabbitMQ pushes into a worker container's local RAM simultaneously:
  * **`prefetchCount: 0` (Unlimited — Memory Bloat Trap 💥):** Dumps the entire queue into local RAM at once, causing `OutOfMemoryException` crashes under heavy backlogs.
  * **`prefetchCount: 1` (Fair Dispatch / Heavy Jobs 🐢):** Pulls **1 message at a time**. Best for heavy CPU/RAM workloads (e.g., generating large legal PDFs) so one slow container never hoards messages while sibling containers sit idle.
  * **`prefetchCount: 10–16` (High Throughput / Fast Jobs ⚡):** Buffers a small batch in RAM to eliminate network round-trip idle time on fast, lightweight payloads (MassTransit defaults to `16` per endpoint).

### 2. The Docker Container Layer
* **The Reality:** Your `BackgroundService` queue and worker code are packaged into a single **Docker Container Image**. This image serves as the static blueprint that the cloud multiplies.

### 3. Vertical Scaling (Size Tuning)
* **The Reality:** Adjusting the static resource limits (e.g., 0.5 vCPU, 1GB RAM) allocated to a running container instance. **This is configured in the cloud deployment manifest (Azure YAML), not the Dockerfile.** It does not clone workers or provide high availability.

### 4. Horizontal Scaling (Dynamic Cloning)
* **The Reality:** Handled entirely by Azure monitoring the queue depth (e.g., via KEDA / Azure Container Apps). The cloud starts with **2 container workers by default** for High Availability. During a sudden traffic spike, Azure dynamically **clones that Docker image up to 10 or 20 competing worker containers** to smash the workload—and because `prefetchCount` prevents message hoarding, all 20 clones share the queue evenly.
