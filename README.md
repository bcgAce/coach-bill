# Coach Bill

A modern Next.js application with Railway deployment and Neon database integration.

## Tech Stack

- **Frontend**: Next.js 15 with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Deployment**: Railway
- **Type Safety**: TypeScript with strict mode, Zod validation

## Getting Started

### Prerequisites

- Node.js 22.x LTS
- npm 9.x
- Neon database account
- Railway account (for deployment)

### Local Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Add your Neon database URL
   - Update other environment variables as needed

4. Push database schema to development database:
   ```bash
   npm run db:push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

Visit [http://localhost:3000](http://localhost:3000) to see your application.

## Available Scripts

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run type-check   # Run TypeScript type checking
npm run db:generate  # Generate database migrations
npm run db:push      # Push schema to development database
npm run db:studio    # Open Drizzle Studio
npm run db:migrate   # Run database migrations (production)
npm run claude:cleanup # Clean up .claude/archive directory
```

## Project Structure

```
.claude/             # AI-generated utilities and documentation
├── scripts/         # Helper scripts
├── docs/            # Architecture documentation
└── archive/         # Temporary experiments (clean after each session)

src/
├── app/             # Next.js App Router pages
├── components/      # React components
│   ├── ui/          # Base UI components
│   └── features/    # Feature-specific components
├── lib/             # Utilities and configurations
├── hooks/           # Custom React hooks
├── types/           # TypeScript type definitions
└── db/              # Database schema and configurations
    └── schema/      # Drizzle schema definitions

docs/                # Project documentation
```

## Database Management

This project uses Drizzle ORM with Neon PostgreSQL.

### Development Workflow

1. Make schema changes in `src/db/schema/`
2. Push changes to development database: `npm run db:push`
3. Use Drizzle Studio to inspect data: `npm run db:studio`

### Production Deployment

1. Generate migration files: `npm run db:generate`
2. Review generated SQL in `drizzle/` directory
3. Deploy with migrations: `npm run db:migrate`

## Deployment

### Railway Deployment

1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard:
   - `DATABASE_URL` - Your Neon database URL
   - `RAILWAY_DEPLOYMENT` - Set to `true`
   - Other environment variables as needed

3. Railway will automatically deploy on git push to main branch

## Development Standards

This project follows strict engineering standards:

- **TypeScript**: Strict mode enabled with no `any` types
- **Components**: All components must include `data-testid` attributes
- **Error Handling**: Graceful error handling with user feedback
- **Code Quality**: Run `npm run pre-commit` before committing
- **DRY Principle**: Extract common logic to hooks/utilities

See `CLAUDE.md` in the Downloads folder for detailed engineering standards.

## Contributing

1. Create a feature branch
2. Make your changes
3. Run `npm run pre-commit` to ensure code quality
4. Submit a pull request

## License

[Your License Here]