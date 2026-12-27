# Dellivery NDR Rescue – Discovery Note

## 1. Users

- Customers: People whose COD deliveries failed and who need to resolve delivery issues.
- Dellivery Operations Team: Agents responsible for contacting customers and reducing return-to-origin (RTO) shipments.
- D2C Brands: Businesses that want successful deliveries and lower logistics costs.
- Delivery Partners: Couriers who need updated delivery instructions through the TMS.

## 2. Current Process

Dellivery supports approximately 2,000 D2C brands. Around 18% of COD shipments fail on the first delivery attempt.

Common failure reasons include:
- Customer not reachable.
- Incorrect or incomplete delivery address.
- Customer refusing the delivery.
- Customer claiming they did not place the order.

Currently, a 40-member operations team in Gurugram manually contacts customers using spreadsheets. The team reaches approximately 35% of affected customers, sometimes only after the courier has marked the shipment for return.

Each RTO costs the brand approximately ₹150–₹200 in two-way freight.

## 3. Proposed Solution

Dellivery NDR Rescue is an AI-assisted conversational system that contacts customers through a WhatsApp-style web chat.

The system will:
1. Retrieve open NDR events from the Transport Management System (TMS).
2. Start a customer conversation based on the delivery failure reason.
3. Communicate in the customer's preferred language.
4. Offer suitable actions such as reattempt scheduling, address correction or prepaid conversion.
5. Validate pincodes before accepting address changes.
6. Write confirmed outcomes back to the TMS.
7. Display shipment status and conversation activity in an operations dashboard.
8. Allow operations staff to take over conversations when required.

## 4. Success Metrics

| Metric | Current / Baseline | Pilot Target |
|---|---|---|
| First-attempt COD failure | Approximately 18% | Monitor and reduce |
| Customer reach | Approximately 35% | Reach every NDR within 30 minutes |
| RTO rate | Approximately 31% | Below 24% |
| Reattempt success | Baseline to be measured | Above 70% |
| Median resolution time | Baseline to be measured | Below 2 hours |
| Cost per rescued shipment | Baseline to be measured | At or below ₹10 |

## 5. Project Scope

### In Scope
- TMS integration through API polling or webhooks.
- Customer-facing web chat.
- English, Hindi, Hinglish and Tamil support.
- Reason-specific conversation flows.
- Reattempt scheduling.
- Address correction with pincode validation.
- COD-to-prepaid conversion.
- RTO confirmation for customers who deny ordering.
- Customer opt-out using STOP.
- One reminder for customers who do not respond.
- Conversation history and shipment event timeline.
- Operations dashboard and human takeover.
- Retry handling and idempotent TMS write-backs.

### Out of Scope
- Guaranteed delivery or courier availability.
- Refunds, discounts or free-delivery promises.
- Unverified changes to customer addresses.
- Automatic resolution of abusive or complex disputes.
- Replacing the courier's delivery execution system.

## 6. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| TMS API failures | Retry with exponential backoff and respect rate limits. |
| Duplicate write-backs | Use idempotency keys for every write operation. |
| Customer does not respond | Send one reminder and route the case to operations. |
| Incorrect address | Collect required details and validate the pincode. |
| Customer denies ordering | Confirm the customer's response and support RTO processing. |
| Abusive messages | Respond politely and close the conversation. |
| Privacy exposure | Mask personal information in prompts and application logs. |
| Unwanted messages | Respect STOP requests and prevent further contact. |
| Incorrect AI promises | Restrict the agent to approved actions and responses. |

## 7. Pilot Rollout

The pilot will begin with a controlled set of NDR shipments. Operations staff will monitor conversations, verify TMS updates and review unresolved cases.

During the first week, the team will measure customer reach, reattempt success, RTO reduction, resolution time and cost per rescued shipment.

The system will be improved using conversation outcomes and operational feedback before expanding to more brands.
