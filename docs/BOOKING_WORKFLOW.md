# CampusOS — Facility Booking Workflow & Concurrency Control

## 1. Concurrency Problem Definition
In a busy university campus, high-demand facilities such as the **Main Auditorium**, **Seminar Halls**, and **Computer Labs** face simultaneous booking requests from multiple student clubs, faculty members, and departments. 

A naive approach (`SELECT` check followed by `INSERT`) is vulnerable to **race conditions**:
- Two concurrent transactions check for conflicts simultaneously.
- Both observe that the slot 10:00–12:00 is unallocated.
- Both proceed to insert their bookings.
- The system suffers an embarrassing double-booking conflict.

---

## 2. CampusOS Concurrency Solution

### 2.1 Database-Level Pessimistic Locking
To guarantee zero double bookings under maximum concurrency, `BookingService.createBooking` locks the target facility row:

```java
// Acquire row-level exclusive write lock in MySQL (SELECT ... FOR UPDATE)
Facility facility = facilityRepository.findByIdForUpdate(dto.getFacilityId())
        .orElseThrow(() -> new ResourceNotFoundException("Facility", "id", dto.getFacilityId()));
```

While Transaction A holds this lock:
- Any concurrent Transaction B attempting to book the same facility is suspended at the database layer until Transaction A commits or rolls back.
- When Transaction B resumes, it reads the updated state including Transaction A's newly inserted booking, accurately detecting the conflict.

---

### 2.2 Mathematical Overlap Interval Arithmetic
Two time intervals $[S_1, E_1)$ and $[S_2, E_2)$ overlap if and only if:
$$\text{Overlap} \iff (S_1 < E_2) \land (E_1 > S_2)$$

This is implemented directly in the database repository:
```sql
SELECT b FROM FacilityBooking b 
WHERE b.facility.id = :facilityId 
  AND b.bookingDate = :date 
  AND b.status IN (:activeStatuses)
  AND (b.startTime < :endTime AND b.endTime > :startTime)
```

Active statuses that cause conflicts include:
- `PENDING` (Holding the requested slot during administrative review)
- `APPROVED` (Confirmed reservation)

Rejected and Cancelled bookings do not obstruct availability.

---

## 3. Booking Lifecycle & State Transitions

```mermaid
stateDiagram-v2
    [*] --> PENDING: User submits booking request
    PENDING --> APPROVED: HOD or Admin approves slot
    PENDING --> REJECTED: Slot rejected with reason
    PENDING --> CANCELLED: Requester withdraws request
    APPROVED --> CANCELLED: Cancellation before start time
    APPROVED --> COMPLETED: Slot time concludes
    REJECTED --> [*]
    CANCELLED --> [*]
    COMPLETED --> [*]
```

---

## 4. Availability Check Endpoint
Clients can query slot availability before attempting to submit:
`GET /api/v1/bookings/availability?facilityId=1&date=2026-10-15&startTime=10:00:00&endTime=12:00:00`

- Returns boolean `available: true/false`.
- If false, provides a human-readable explanation and lists all existing scheduled bookings for that day to help the user choose an alternate time window.
