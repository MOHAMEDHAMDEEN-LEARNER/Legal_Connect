# Legal Connect 🏛️

![Legal Connect](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=for-the-badge&logo=tailwind-css)

**AI-Powered Legal Research Platform** - Simplifying Legal Research & Connecting Lawyers, Clients, and Researchers

## ✨ Features

### 🔍 Legal Notice Analyzer
Extracts and verifies critical details in notices automatically using advanced NLP technology.

### 🤖 AI-Powered Case Insights
ML models predict case outcomes using past judgments to help you reach your legal goals.

### 💬 RAG-Based Chatbot
Answers judicial questions accurately with legal context using retrieval-augmented generation.

### 👥 Lawyer Discovery & Ratings
Find verified lawyers and provide transparent feedback for better legal representation.

### 🌐 Multilingual Support
Accessible in regional languages for inclusivity, making legal help available to everyone.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/legal_connect.git
cd legal_connect
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
legal_connect/
├── public/              # Static files
├── src/
│   ├── app/            # Next.js App Router
│   │   ├── (auth)/    # Auth routes (login, signup)
│   │   ├── (dashboard)/ # Dashboard routes
│   │   ├── api/       # API routes
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/     # React components
│   │   ├── layout/    # Layout components
│   │   └── ui/        # Reusable UI components
│   ├── config/        # Configuration files
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utility functions
│   ├── types/         # TypeScript types
│   └── utils/         # Helper functions
├── .env.example       # Environment variables template
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## 🎨 Landing Page Sections

### Header
- Professional logo with Legal Connect branding
- Navigation: Home | Features | How It Works | Pricing | Contact
- Login/Signup buttons with contrasting CTA

### Hero Section
- Headline: "Simplifying Legal Research & Connecting Lawyers, Clients, and Researchers"
- Subheadline: "AI-powered Legal Notice Analyzer, RAG Chatbot, and Case Prediction in One Platform"
- CTA buttons: "Get Started" and "Learn More"

### Features Section
- Legal Notice Analyzer
- AI-Powered Case Insights
- RAG-Based Chatbot
- Lawyer Discovery & Ratings
- Multilingual Support

### How It Works
1. **Upload Document** - Upload legal notice, judgment, or case file
2. **AI Analysis** - NLP & ML models extract details and check accuracy
3. **Insights & Recommendations** - Relevant cases and predicted outcomes
4. **Connect with Lawyers** - Contact verified lawyers with ratings

### CTA Section
Encourages sign-ups with prominent "Sign Up Now" button

### Footer
- Quick links navigation
- Contact information
- Social media icons
- Legal pages (Privacy Policy, Terms)

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Custom components with shadcn/ui patterns
- **Icons:** Heroicons (SVG)
- **Fonts:** Geist Sans & Geist Mono

## 📝 Available Scripts

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

## 🔗 Links

- **Documentation:** [Next.js Docs](https://nextjs.org/docs)
- **Deployment:** Deploy on [Vercel](https://vercel.com)
- **Issues:** [GitHub Issues](https://github.com/yourusername/legal_connect/issues)

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using Next.js and Tailwind CSS
