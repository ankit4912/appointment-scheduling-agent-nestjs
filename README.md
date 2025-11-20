📘 Appointment Scheduling Agent – NestJS

An intelligent conversational backend service built using NestJS that assists users in booking appointments, checking availability, and answering common FAQs.
The system includes a chat-driven agent, Calendly-style scheduling APIs, RAG-based FAQ responses, and a multi-step appointment flow.

📝 Short Description

The Appointment Scheduling Agent is a NestJS-based system that handles automated appointment booking through natural chat interaction.
It understands user intent, manages a step-by-step booking workflow, retrieves available time slots, collects patient information, and confirms appointments.

⭐ Features
🤖 Chat-Based Agent

Detects user intent automatically

Handles multi-step appointment conversations

Persists session state per user

Collects reason, preferred date/time, and patient details

📅 Calendly-Style Scheduling

Fetch availability using GET /calendly/availability

Book an appointment using POST /calendly/book

Supports structured DTO validation with Swagger

📚 FAQ (RAG Simulation)

Handles common questions:

Clinic hours

Parking

Insurance

Cancellation policies

COVID guidelines

📘 Swagger Documentation

Detailed DTOs

API tags

Descriptions for each endpoint

🔄 Flow Overview

User: “I want to book an appointment.”

Agent: Asks for visit reason.

User provides reason.

Agent: Asks for preferred date/time.

System checks availability for next 7 days.

Returns available slots.

User selects slot.

Agent: Requests patient details.

User provides name, email, phone.

Appointment is confirmed.

🛠 Tech Stack
Component Technology
Framework NestJS
Language TypeScript
Validation class-validator
Serialization class-transformer
Docs Swagger (OpenAPI)
Services RAG, Calendly, Scheduling
Agent State In-memory sessions
▶️ How to Run

1. Install dependencies
   npm install

2. Run in development
   npm run start:dev

3. Open Swagger UI

👉 http://localhost:3000/api

📁 Project Structure

Below is your exact final structure:

src/
│
├── agent/
│ ├── agent.module.ts
│ ├── agent.controller.ts
│ ├── agent.service.ts
│ ├── dto/
│ │ └── get-agent.dto.ts
│
├── calendly/
│ ├── calendly.module.ts
│ ├── calendly.controller.ts
│ ├── calendly.service.ts
│ ├── dto/
│ │ ├── get-calendly.dto.ts
│
├── chat/
│ ├── chat.module.ts
│ ├── chat.controller.ts
│ ├── chat.service.ts
│ ├── dto/
│ │ ├── get-chat.dto.ts
│
├── rag/
│ ├── rag.module.ts
│ ├── rag.service.ts
│
├── scheduling/
│ ├── scheduling.module.ts
│ ├── scheduling.service.ts
│
├── app.module.ts
└── main.ts

📝 Notes

In-memory sessions are used; replace with Redis for production.

Availability responses are simulated; integrate real Calendly API if needed.

RAG service returns hardcoded answers; replace with OpenAI + vector DB for actual RAG.

Authentication is not added — include JWT for real-world use cases.

DTOs include validation & Swagger decorators.

📝 Postman Example Requests – Step by Step

Below is an example chat flow for booking an appointment using the /chat/message endpoint. Each request represents the next step in the conversation.

Base URL: http://localhost:3000

1️⃣ /agent/message

Method: POST
Description: Send a message to the agent (similar to chat endpoint)

Request Body:

{
"user_id": "user_123",
"message": "I want to book an appointment for tomorrow."
}

Step 1 Response (Ask reason for visit):

{
"type": "question",
"text": "Sure — what is the reason for your visit? (e.g., checkup, follow-up, physical)"
}

Step 2 (Provide reason):

{
"user_id": "user_123",
"message": "I need a checkup."
}

Step 2 Response (Ask date preference):

{
"type": "question",
"text": "Do you have a preferred date or preference (morning/afternoon/any)?"
}

2️⃣ /calendly/availability

Method: GET
Description: Get available slots for a specific date & appointment type

Query Params:

date (YYYY-MM-DD)

appointment_type ("consultation" | "followup" | "physical" | "specialist")

Example Request URL:

GET http://localhost:3000/calendly/availability?date=2025-11-21&appointment_type=consultation

Example Response:

{
"available_slots": [
{ "start_time": "09:00", "end_time": "09:30", "available": true },
{ "start_time": "10:00", "end_time": "10:30", "available": true },
{ "start_time": "11:00", "end_time": "11:30", "available": false }
]
}

3️⃣ /calendly/book

Method: POST
Description: Book an appointment for a specific slot

Request Body (BookAppointmentDto):

{
"appointment_type": "consultation",
"date": "2025-11-21",
"start_time": "10:00",
"patient": {
"name": "Ankit Pawar",
"email": "ankit@gmail.com",
"phone": "+919967807682"
},
"reason": "Checkup"
}

Example Response:

{
"appointment_type": "consultation",
"date": "2025-11-21",
"start_time": "10:00",
"patient": {
"name": "Ankit Pawar",
"email": "ankit@gmail.com",
"phone": "+919967807682"
},
"reason": "Checkup",
"status": "confirmed",
"confirmation_code": "ABC123"
}

4️⃣ /chat/message

Method: POST
Description: Handles the chat conversation flow including FAQ and booking

Step-by-Step Requests & Responses:

Step 1 – Start Booking
{
"user_id": "user_123",
"message": "I want to book an appointment for tomorrow."
}

Response:

{
"type": "question",
"text": "Sure — what is the reason for your visit? (e.g., checkup, follow-up, physical)"
}

Step 2 – Reason for Visit
{
"user_id": "user_123",
"message": "I need a checkup."
}

Response:

{
"type": "question",
"text": "Do you have a preferred date or preference (morning/afternoon/any)?"
}

Step 3 – Date Preference
{
"user_id": "user_123",
"message": "Tomorrow morning"
}

Response:

{
"type": "suggestions",
"date": "2025-11-21",
"suggestions": [
{ "start_time": "09:00", "end_time": "09:30", "available": true },
{ "start_time": "10:00", "end_time": "10:30", "available": true }
],
"explain": "These match your preference and clinic availability."
}

Step 4 – Choose Slot
{
"user_id": "user_123",
"message": "10:00"
}

Response:

{
"type": "question",
"text": "Great — please provide your full name, email, and phone separated by commas (e.g. John Doe, john@example.com, +1-555-0100)"
}

Step 5 – Patient Details
{
"user_id": "user_123",
"message": "Ankit Pawar, ankit@gmail.com, +919967807682"
}

Response:

{
"type": "booking_confirmed",
"booking": {
"appointment_type": "consultation",
"date": "2025-11-21",
"start_time": "10:00",
"patient": {
"name": "Ankit Pawar",
"email": "ankit@gmail.com",
"phone": "+919967807682"
},
"reason": "Checkup",
"status": "confirmed",
"confirmation_code": "ABC123"
}
}

FAQ Example
{
"user_id": "user_123",
"message": "What are your clinic hours?"
}

Response:

{
"type": "faq",
"answer": "We are open Mon-Fri 8:00 AM - 6:00 PM. Saturday 9:00 AM - 2:00 PM."
}
