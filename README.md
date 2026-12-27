# Dellivery NDR Rescue

An intelligent, multilingual delivery recovery system that helps customers resolve failed delivery attempts through a conversational interface and helps operations teams manage Non-Delivery Reports (NDRs).

## Problem Statement

Failed Cash on Delivery (COD) deliveries often lead to repeated delivery attempts, customer frustration, and Return to Origin (RTO) costs. Traditional NDR handling relies heavily on manual calls and delayed follow-ups.

Dellivery NDR Rescue aims to make this process faster by allowing customers to choose a suitable resolution through a chat interface.

## Key Features

- **Multilingual conversations:** Supports English, Hindi, Tamil, and Hinglish.
- **Delivery reattempt:** Customers can select a valid delivery date and time slot.
- **Address correction:** Accepts corrected addresses and checks pincode serviceability before updating the shipment.
- **Prepaid conversion:** Helps eligible COD customers switch to prepaid and receive a payment link.
- **Customer opt-out:** Supports STOP requests.
- **TMS integration:** Reads NDR and shipment information and writes supported outcomes back to the mock TMS.
- **Operations dashboard:** Displays NDR records with search and filtering.
- **Customer chat interface:** Provides a conversational way to resolve delivery failures.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- Axios
- dotenv

**Integration**
- Dellivery mock TMS API

## Project Structure

```text
dellivery-ndr-rescue/
├── backend/
│   ├── server.js
│   ├── agent.js
│   ├── tmsClient.js
│   └── package.json
├── frontend/
│   ├── src/
│   ├── customer.html
│   ├── package.json
│   └── ...
├── docs/
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Jajakooks/dellivery-ndr-rescue.git
cd dellivery-ndr-rescue
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
TMS_BASE_URL=https://d2fx6o52qv8n2b.cloudfront.net
TMS_API_KEY=your_tms_api_key_here
PORT=5000
EVAL_ENABLED=true
```

Replace the placeholder with your own TMS API key. Never commit the `.env` file.

Start the backend:

```bash
npm start
```

Backend health check:

```text
http://localhost:5000/api/health
```

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

## Evaluation API

The project includes evaluation endpoints for starting and continuing customer conversations.

**Start a conversation**

`POST /api/eval/conversations`

Request body:

```json
{
  "awb": "YOUR_AWB",
  "tms_api_key": "YOUR_TMS_API_KEY"
}
```

**Send a customer message**

`POST /api/eval/conversations/{id}/messages`

Request body:

```json
{
  "text": "I want to schedule another delivery"
}
```

Evaluation endpoints can be enabled or disabled using the `EVAL_ENABLED` environment variable.

## Main API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/ndrs` | Retrieve NDR records |
| GET | `/api/shipments/:awb` | Retrieve shipment details |
| POST | `/api/conversations` | Start a dashboard conversation |
| POST | `/api/conversations/:id/messages` | Send a customer message |
| POST | `/api/eval/conversations` | Start an evaluation conversation |
| POST | `/api/eval/conversations/:id/messages` | Continue an evaluation conversation |

## Testing

The following scenarios have been tested against the mock TMS:

- Delivery reattempt scheduling and TMS timeline update.
- Address correction with pincode serviceability validation.
- Prepaid conversion and payment-link generation.
- English, Hindi, Tamil, and Hinglish conversation flows.
- STOP request and customer opt-out handling.
- Backend health endpoint.

## Current Limitations

- Conversation state is currently stored in memory and is not persistent across backend restarts.
- Automated reminder and human-handoff timing still require verification.
- The conversation agent currently uses rule-based language and intent handling rather than a connected large language model.
- Public deployment and production monitoring are not yet confirmed.

## Security

- Keep API keys in environment variables.
- Do not commit `.env` files or credentials.
- Use `.env.example` only as a configuration template.
- Avoid exposing customer personal information in logs or public documentation.

## Future Improvements

- Persistent conversation storage.
- Reliable scheduled reminders and human-agent handoff.
- Expanded multilingual intent recognition.
- Advanced operations analytics and rescue-rate reporting.
- Production deployment, monitoring, and automated evaluation.

## Project

**Dellivery NDR Rescue**  
Built for the AccioJob India AI Open Round 2.
