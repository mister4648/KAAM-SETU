# KAAM-SETU 🇮🇳
### Bridging the Gap Between Skilled Workers and Opportunities

**KAAM-SETU** is a digital platform designed to empower India's informal and skilled workforce by providing digital professional identities, work portfolios, and direct access to potential customers.

It connects skilled workers with people looking for reliable local services through worker discovery, QR-based profiles, job requests, and AI-assisted matching.

> Developed for the PromptWars × HackAegis × DYPTC Hackathon.

---

## 🚩 Problem Statement

Millions of skilled workers depend on word-of-mouth referrals and informal networks to find employment.

This creates several challenges:

- Limited digital visibility for skilled workers.
- Difficulty showcasing skills and previous work.
- Limited access to new employment opportunities.
- Difficulty for customers in discovering suitable professionals.
- Lack of a structured system for managing service requests.

## 💡 Our Solution

KAAM-SETU provides a digital bridge between skilled workers and customers.

Workers can create digital identities, showcase their skills, and receive job requests. Customers can discover professionals, explore their profiles, and manage service requests through a structured workflow.

## ✨ Key Features

### 👷 Worker Platform
- Digital professional identity.
- Unique worker profile and QR code.
- Skills, experience, languages, and service-area details.
- Work portfolio and proof uploads.
- Job request management.
- Job status tracking.

### 🏠 Customer Platform
- Discover skilled professionals.
- Browse public worker profiles.
- Find workers by trade and location.
- Submit service requests.
- Track job progress.
- Submit reviews after completed work.

### 🤖 AI-Powered Features
- AI-assisted worker matching.
- Matching based on service requirements, trade, and location.
- AI-assisted professional bio generation.
- Gemini integration with local fallback functionality.

### 🔐 Privacy and Security
- Password hashing.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Public profiles do not expose worker phone numbers.
- Consent-based phone-number sharing through the job workflow.
- Demo and self-declared information labels.

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js 16, React 19 |
| Programming Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Backend | Next.js App Router |
| Database | SQLite |
| ORM | Prisma |
| Authentication | jose, bcryptjs |
| AI Integration | Google Gemini API |
| QR Code | qrcode |

## 🔄 How It Works

1. A worker registers and creates a professional profile.
2. The worker adds skills, experience, and work proofs.
3. KAAM-SETU generates a QR-based digital identity.
4. Customers discover workers through the platform.
5. Customers submit service requests.
6. Workers review and respond to requests.
7. Job progress is tracked through the platform.
8. Customers can review workers after job completion.

## 🚀 Installation and Setup

### Prerequisites
- Node.js (LTS recommended)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/mister4648/KAAM-SETU.git
cd KAAM-SETU
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY="your_gemini_api_key"
```

The Gemini API key is optional if the local AI fallback is available.

Never commit real API keys or credentials.

### 4. Initialize the database

```bash
npm run db:push
npm run db:seed
```

### 5. Run the application

```bash
npm run dev
```

Visit:

http://localhost:3000

## 🧪 Demo Accounts

Use the following seeded accounts to explore the platform:

| Role | Demo Phone | Password |
|---|---|---|
| Worker | 9800010001 | demo1234 |
| Customer | 9800020001 | demo1234 |

Run the database seed command before logging in.

These are demonstration accounts, not real customer credentials.

## 📁 Project Structure

```text
KAAM-SETU/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── register/
│   │   ├── workers/
│   │   └── w/[code]/
│   ├── components/
│   └── lib/
├── uploads/
├── package.json
└── README.md
```

## ⚙️ Useful Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Synchronize Prisma schema |
| `npm run db:seed` | Insert demo data |

## 🔮 Future Scope

- Improved worker identity verification.
- More Indian regional language support.
- Advanced location-based discovery.
- Secure in-platform communication.
- Digital payments.
- Enhanced trust and reputation mechanisms.
- Wider accessibility for low-digital-literacy users.

## 🤝 Contributing

KAAM-SETU is a hackathon project. Feedback, suggestions, and contributions are welcome through GitHub Issues and Pull Requests.

## 📄 License

No open-source license has been added yet. Public repository visibility does not automatically grant permission to reuse or redistribute this code.

---

**KAAM-SETU — Making Skills Visible. Connecting People. Creating Opportunities.**