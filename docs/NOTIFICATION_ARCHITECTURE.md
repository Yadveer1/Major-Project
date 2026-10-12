# CampusOS — Real-Time Notification & Bulletin Architecture

## 1. Hybrid Notification Model
CampusOS provides dual-channel notification dispatch:
1. **Persistent Relational Storage:** Every notification is committed to the `notifications` table, ensuring users can review their full notification history and mark items as read across devices.
2. **Real-Time Push via WebSocket STOMP:** Simultaneously, alerts are dispatched instantly over persistent WebSocket connections to active clients.

```mermaid
flowchart LR
    A[Business Event: Ticket Assigned / SLA Breached] --> B[NotificationService]
    B --> C[(MySQL Database: notifications table)]
    B --> D[SimpMessagingTemplate]
    D -->|Private User Alert| E[/user/queue/notifications]
    D -->|Public Notice Broadcast| F[/topic/notices]
```

---

## 2. WebSocket Configuration & STOMP Protocol
- **Endpoint:** `/ws-campusos` with SockJS fallback.
- **Message Broker:** In-memory STOMP broker configured with:
  - Application Destination Prefix: `/app`
  - Broker Destinations: `/topic` (Public broadcasts) and `/queue` (Private direct messaging)
  - User Destination Prefix: `/user`

### 2.1 Subscribed Destinations
- **`/topic/notices`**: Subscribed by all connected campus dashboards to receive instant bulletin updates.
- **`/user/queue/notifications`**: Automatically routed to the authenticated user's session based on their `UserPrincipal` name.

---

## 3. Campus Notices & Bulletin Board
1. **Audience Segmentation:**
   - `ALL`: Broadcast to every campus member.
   - `STUDENTS`: Filtered to student dashboards.
   - `FACULTY`: Filtered to teaching staff.
   - `STAFF`: Filtered to administrative and maintenance staff.
2. **Pinned Notices:** Urgent announcements (e.g. emergency weather alerts or exam schedules) display at the top of the feed.
3. **Automated Cron Archival:**
   - Background job `@Scheduled(cron = "0 0 * * * *")` runs at the top of every hour.
   - Any notice where `expiresAt < now` is transitioned to `ARCHIVED`, ensuring the active notice board remains fresh and uncluttered.
