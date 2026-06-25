# Legal Connect - Project Structure

## 📁 Folder Structure

```
legal_connect/
├── public/              # Static files (images, fonts, etc.)
├── src/
│   ├── app/            # Next.js App Router
│   │   ├── (auth)/    # Auth routes group
│   │   ├── (dashboard)/ # Dashboard routes group
│   │   ├── api/       # API routes
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/     # React components
│   │   ├── layout/    # Layout components (Header, Footer, etc.)
│   │   └── ui/        # Reusable UI components
│   ├── config/        # Configuration files
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utility functions and libraries
│   ├── types/         # TypeScript type definitions
│   └── utils/         # Helper functions
├── .env.example       # Environment variables template
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

## 📂 Directory Descriptions

### `/src/app`
- Next.js 14+ App Router directory
- Contains pages, layouts, and API routes
- Route groups like `(auth)` and `(dashboard)` for better organization

### `/src/components`
- **layout/**: Header, Footer, Sidebar, etc.
- **ui/**: Reusable UI components (Button, Card, Modal, etc.)

### `/src/lib`
- Utility functions, API clients, and third-party integrations
- Example: `utils.ts` for className merging

### `/src/hooks`
- Custom React hooks
- Example: `useLocalStorage`, `useAuth`, etc.

### `/src/types`
- TypeScript type definitions and interfaces
- Shared types across the application

### `/src/config`
- Application configuration
- Site metadata, constants, etc.

### `/src/utils`
- Helper functions and utilities
- Data formatting, validation, etc.

## 🚀 Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## 📝 Best Practices

- Keep components small and focused
- Use TypeScript for type safety
- Follow the established folder structure
- Write reusable components in `/components/ui`
- Use route groups for logical page organization
- Keep business logic in `/lib` and `/utils`
