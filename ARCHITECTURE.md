
# System Architecture – Dellivery NDR Rescue

## 1. Overview

Dellivery NDR Rescue is a delivery recovery application designed to help customers resolve failed delivery attempts through multilingual conversations.

The system connects a React-based frontend to a Node.js and Express backend. The backend communicates with the Dellivery mock Transport Management System (TMS) to retrieve shipment information and submit delivery resolution updates.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[Customer] --> B[Customer Chat Interface]
    C[Operations Team] --> D[Operations Dashboard]

    B --> E[React Frontend]
    D --> E

    E --> F[Node.js / Express Backend]

    F --> G[Conversation Agent]
    F --> H[TMS Client]

    G --> H
    H --> I[Dellivery Mock TMS API]

    I --> H
    H --> F
    F --> E
    E --> B
    E --> D
```

## 3. Main Components

### A. Customer Chat Interface

- Allows customers to enter their shipment AWB number.
- Starts a conversation about a failed delivery.
- Collects customer preferences and responses.
- Displays delivery resolution messages.
- Supports English, Hindi, Tamil, and Hinglish conversation flows.

### B. Operations Dashboard

- Displays available NDR records.
- Provides search and filtering functionality.
- Allows operations staff to view shipment information.
- Connects to the backend to retrieve updated NDR data.

### C. Backend Server

The backend is developed using Node.js and Express.js.

Responsibilities:
- Handles frontend API requests.
- Manages customer conversations.
- Connects the application to the TMS.
- Processes delivery resolution requests.
- Provides evaluation endpoints.
- Returns shipment and conversation information.

### D. Conversation Agent

The conversation agent manages the customer interaction flow.

It handles:
- Failed delivery greetings.
- Delivery reattempt requests.
- Date and delivery-slot selection.
- Address correction.
- Pincode validation.
- COD-to-prepaid conversion.
- Customer opt-out requests.
- Basic language and intent detection.

The current implementation uses rule-based intent and language handling.

### E. TMS Client

The TMS client manages communication with the external mock TMS API.

Responsibilities:
- Retrieves NDR records.
- Retrieves shipment details.
- Validates pincodes.
- Schedules delivery reattempts.
- Updates shipment addresses.
- Changes payment mode to prepaid.
- Sends supported outcome updates to the TMS.

The client also includes request retry handling, rate limiting, pagination support, and idempotency keys for write operations.

## 4. Conversation and Resolution Flow

1. The customer enters an AWB number.
2. The backend retrieves the corresponding NDR information from the TMS.
3. The conversation agent generates an appropriate greeting.
4. The customer selects or describes a preferred resolution.
5. The agent validates the required information.
6. The backend submits the corresponding update to the TMS.
7. The customer receives a confirmation message.
8. The updated shipment information can be retrieved by the operations dashboard.

## 5. Supported Resolution Scenarios

| Scenario | System Action |
|---|---|
| Customer unavailable | Collects a new delivery date and slot |
| Incorrect address | Validates pincode and updates address |
| COD payment not ready | Supports prepaid conversion |
| Customer never ordered | Supports the RTO resolution flow |
| Customer refuses further messages | Processes STOP and opt-out |

## 6. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| HTTP communication | Axios |
| Environment configuration | dotenv |
| Frontend icons | Lucide React |
| External integration | Dellivery Mock TMS API |

## 7. Security and Reliability

- API credentials are stored in environment variables.
- `.env` files are excluded from Git tracking.
- TMS requests use authenticated API access.
- Retry handling supports temporary network and server failures.
- Rate limiting helps respect the TMS request limit.
- Idempotency keys help prevent duplicate write operations.
- Customer opt-out requests are handled by the conversation agent.

## 8. Current Implementation Notes

- Conversation state is currently maintained in backend memory.
- Persistent database storage is not yet implemented.
- Automated reminder and human-handoff timing require further verification.
- The current conversation agent is rule-based and does not use a connected LLM.
- Public deployment and production monitoring are still pending verification.

## 9. Future Enhancements

- Add persistent conversation storage.
- Implement reliable scheduled reminders and human-agent handoff.
- Improve multilingual natural-language understanding.
- Add advanced operations analytics.
- Add automated evaluation and monitoring.
- Deploy the application for continuous availability.

---

**Project:** Dellivery NDR Rescue  
**Purpose:** Multilingual delivery failure recovery and NDR resolution.
