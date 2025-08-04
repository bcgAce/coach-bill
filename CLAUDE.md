# CLAUDE.md - Project-Specific Memory

## Project: Coach Bill

### Project Overview
A modern Next.js application configured for Railway deployment with Neon PostgreSQL database.

### Key Technologies
- Next.js 15 with App Router and Turbopack
- TypeScript with strict configuration
- Tailwind CSS 4
- Drizzle ORM with Neon PostgreSQL
- Railway deployment configuration

### Database Setup
- Using Neon PostgreSQL as the database provider
- Drizzle ORM for type-safe database queries
- Schema located in `src/db/schema/`
- Database URL must be configured in `.env.local`

### Deployment
- Configured for Railway deployment
- Uses Nixpacks with Node.js 22.x
- Environment variable `RAILWAY_DEPLOYMENT=true` for production

### Development Workflow
1. Always run `npm run type-check` before committing
2. Use `npm run db:push` for development database updates
3. Use `npm run db:generate` for production migrations
4. Clean `.claude/archive/` after each session with `npm run claude:cleanup`

### Project-Specific Standards
- All components must include `data-testid` attributes
- Use the established directory structure in `src/`
- Follow the API response patterns from the global CLAUDE.md
- Implement proper error handling with the ApiResponse helper

### Recent Changes
- Initial project setup completed
- VS Code workspace configured
- Railway deployment files added
- Drizzle ORM configured with Neon
- Environment variables template created

### Next Steps
1. Get Neon database credentials from Engineering Lead
2. Configure actual DATABASE_URL in `.env.local`
3. Create initial database schema
4. Implement authentication if needed
5. Set up Railway project and connect GitHub repository