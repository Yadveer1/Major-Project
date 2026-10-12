# CampusOS — Complaint Lifecycle & Intelligent SLA Engine

## 1. Complaint State Machine

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: Student files complaint
    SUBMITTED --> ASSIGNED: Admin/Staff assigns ticket
    ASSIGNED --> IN_PROGRESS: Staff initiates work
    IN_PROGRESS --> RESOLVED: Staff completes resolution
    RESOLVED --> CLOSED: Student accepts resolution
    RESOLVED --> REOPENED: Student disputes resolution
    REOPENED --> ASSIGNED: Ticket re-queued with reset SLA
    SUBMITTED --> REJECTED: Invalid or duplicate ticket
    CLOSED --> [*]
```

---

## 2. Smart Heuristic Auto-Classification
When a user submits a grievance, `ComplaintClassificationService` analyzes the title, description, and location using deterministic keyword heuristics:

| Detected Domain | Trigger Keywords | Suggested Category | Suggested Department | Priority | Confidence |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Electrical Danger** | spark, electric shock, fire, smoke | `ELECTRICAL` | `MAINTENANCE` | `CRITICAL` | 0.95 |
| **Physical Security** | theft, stolen, intruder, fight, harassment | `SECURITY` | `SECURITY` | `CRITICAL` | 0.90 |
| **IT Connectivity** | wifi, internet, network, router, lan | `IT_NETWORK` | `IT_SUPPORT` | `MEDIUM` / `HIGH` | 0.88 |
| **Water / Plumbing** | leak, pipe, tap, drinking water, overflow | `WATER` | `MAINTENANCE` | `MEDIUM` / `HIGH` | 0.85 |
| **Sanitation** | clean, garbage, trash, washroom, toilet | `CLEANLINESS` | `MAINTENANCE` | `MEDIUM` | 0.82 |
| **Infrastructure** | bench, desk, chair, blackboard, door | `INFRASTRUCTURE` | `MAINTENANCE` | `LOW` | 0.80 |
| **General Fallback** | *(No strong keyword match)* | `OTHER` | `ADMIN` | `LOW` | 0.50 |

---

## 3. Duplicate Complaint Detection Algorithm
To prevent duplicate ticket spamming from common campus areas (e.g. multiple students reporting the same hostel washroom leak):
1. **Candidate Retrieval:** Queries active complaints (`SUBMITTED`, `ASSIGNED`, `IN_PROGRESS`, `REOPENED`) filed within the **last 7 days** matching the same `categoryId` and `location`.
2. **Text Similarity Evaluation:** Calculates Word-Set Jaccard overlap between the submitted title and candidate titles:
   $$\text{Similarity}(S_1, S_2) = \frac{|W_1 \cap W_2|}{\max(|W_1|, |W_2|)}$$
3. **Threshold Guard:** Any candidate scoring $\ge 0.30$ (30% keyword overlap) or matching exact category and location within 7 days is returned as a duplicate suggestion to help admins consolidate related tickets.

---

## 4. SLA Policy & Dynamic Status Evaluation

### 4.1 Resolution Target Hours
Configured in `sla_policies` table:
- **`CRITICAL`**: 4 Hours
- **`HIGH`**: 24 Hours (1 Day)
- **`MEDIUM`**: 48 Hours (2 Days)
- **`LOW`**: 72 Hours (3 Days)

### 4.2 Real-Time Status Computation
Rather than stale static columns, `SlaService.evaluateCurrentStatus()` evaluates SLA health dynamically:
- **`RESOLVED`**: Ticket has a recorded `resolvedAt` timestamp.
- **`BREACHED`**: Current time is strictly greater than `dueAt`.
- **`AT_RISK`**: Elapsed time $\ge 75\%$ of the total allowed SLA window.
- **`WITHIN_SLA`**: Ticket is progressing comfortably ahead of deadline.

---

## 5. Automated Hierarchical Escalation
Spring's `@Scheduled(fixedRate = 60000)` job executes every 60 seconds:
1. Identifies all active complaints where `dueAt < now` and `slaStatus != BREACHED`.
2. Marks `slaStatus = BREACHED`.
3. Checks current escalation level for the complaint (defaults to level 0).
4. Idempotently creates an `Escalation` record at level `current + 1`:
   - **Level 1:** Escalated to Department Coordinator / Supervisor.
   - **Level 2:** Escalated to Head of Department (HOD).
   - **Level 3:** Escalated to University Dean / Executive Admin.
5. Emits a WebSocket push alert to the escalated authority.
6. Records an immutable audit timeline entry in `complaint_timelines`.
