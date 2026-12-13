# EduManage

A full-stack education management platform for managing students, teachers,
attendance, examinations, fees, and academic records.

## Tech Stack (latest versions)

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Backend:** Node.js (Next.js API routes + Server Actions)
- **Database:** PostgreSQL
- **ORM:** Prisma 6
- **Auth:** Custom JWT + bcryptjs sessions (httpOnly cookies)
- **Validation:** Zod + React Hook Form
- **Charts:** Recharts
- **Icons:** Lucide React

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up environment

Copy the example env file and configure your database:

```bash
cp .env.example .env
```

Edit `.env` and set:

```
DATABASE_URL="postgresql://user:password@localhost:5432/edumanage?schema=public"
JWT_SECRET="a-long-random-secret-string"
AUTH_SECRET="another-random-secret"
BCRYPT_SALT_ROUNDS=12
```

### 3. Initialize the database

Generate the Prisma client and push the schema to PostgreSQL:

```bash
pnpm db:generate
pnpm db:push
```

Or run migrations:

```bash
pnpm db:migrate
```

### 4. Seed demo data (optional)

```bash
pnpm db:seed
```

Demo credentials:

| Role    | Email                        | Password   |
|---------|------------------------------|------------|
| Admin   | admin@edumanage.edu          | admin123   |
| Teacher | sarah.johnson@edumanage.edu  | teacher123 |
| Student | alice.smith@student.edu      | student123 |

### 5. Run the development server

```bash
pnpm dev
```

Open http://localhost:3000

## Available Scripts

| Script             | Description                  |
|--------------------|------------------------------|
| `pnpm dev`         | Start dev server (port 3000) |
| `pnpm build`       | Build for production         |
| `pnpm start`       | Start production server      |
| `pnpm db:generate` | Generate Prisma client       |
| `pnpm db:push`     | Push schema to DB            |
| `pnpm db:migrate`  | Run Prisma migrations        |
| `pnpm db:studio`   | Open Prisma Studio           |
| `pnpm db:seed`     | Seed demo data               |

## Project Structure

```
app/                    Next.js App Router (pages + API routes)
  (auth)/               Login & register pages
  (dashboard)/          Role-based dashboards (admin, teacher, student)
  api/                  REST API routes (auth, students, teachers, classes, attendance, examinations, fees, enrollments)
components/
  ui/                   shadcn/ui primitives
  layout/               Sidebar, header, dashboard shell
lib/                    prisma client, auth (JWT/bcrypt), zod validations
prisma/                 schema.prisma + seed.ts
```

## Features

- Role-based access control (Admin / Teacher / Student)
- Student & teacher management with profiles
- Class & subject management
- Attendance marking & reports
- Examinations & result/grade entry
- Fee invoicing & payment tracking
- Academic records / transcripts
- Per-role dashboards with stats

## License

MIT