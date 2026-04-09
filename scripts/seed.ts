import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyBbVZLQze-ktmeHAgf6pGuVWODXuVWY0j8',
  authDomain: 'knowledge-base-onboarding.firebaseapp.com',
  projectId: 'knowledge-base-onboarding',
  storageBucket: 'knowledge-base-onboarding.firebasestorage.app',
  messagingSenderId: '1077189779313',
  appId: '1:1077189779313:web:54f57663c2d8726aa3e0d0',
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const categories = [
  { id: 'engineering', name: 'Engineering', description: 'Technical guides, architecture decisions, and engineering best practices.', icon: '⚙️', sortOrder: 1 },
  { id: 'onboarding', name: 'Onboarding', description: 'Everything new team members need to get up and running.', icon: '🚀', sortOrder: 2 },
  { id: 'hr-admin', name: 'HR & Admin', description: 'Company policies, benefits, and administrative information.', icon: '📋', sortOrder: 3 },
  { id: 'product', name: 'Product', description: 'Product specs, roadmaps, and feature documentation.', icon: '📦', sortOrder: 4 },
  { id: 'design', name: 'Design', description: 'Design system, guidelines, and UX principles.', icon: '🎨', sortOrder: 5 },
]

const now = Timestamp.now()
const daysAgo = (n: number) => Timestamp.fromDate(new Date(Date.now() - n * 86400000))

const articles = [
  {
    id: 'git-branching-strategy',
    title: 'Git Branching Strategy',
    summary: 'Our conventions for branch naming, commit messages, and pull request workflows.',
    category: 'engineering',
    tags: ['git', 'workflow', 'best-practices'],
    author: 'Ana Silva',
    createdAt: daysAgo(30),
    updatedAt: daysAgo(5),
    isPinned: true,
    viewCount: 142,
    content: `# Git Branching Strategy

## Overview

We follow a trunk-based development model with short-lived feature branches. This keeps the main branch always deployable and reduces merge conflicts.

## Branch Naming

Branches should follow this pattern:

\`\`\`
<type>/<ticket-id>-<short-description>
\`\`\`

Examples:
- \`feat/KB-42-article-search\`
- \`fix/KB-51-sidebar-mobile\`
- \`chore/KB-60-upgrade-deps\`

### Types

| Type | Use case |
|------|----------|
| \`feat\` | New feature |
| \`fix\` | Bug fix |
| \`chore\` | Maintenance, deps |
| \`docs\` | Documentation only |
| \`refactor\` | Code restructure without behaviour change |

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

\`\`\`
feat(articles): add tag filter to list page
fix(sidebar): collapse on mobile nav click
docs(readme): update local setup steps
\`\`\`

## Pull Requests

1. Keep PRs small — ideally under 400 lines changed
2. Add a description explaining *why*, not just *what*
3. Request at least one review before merging
4. Squash commits on merge to keep history clean

## Protecting Main

The \`main\` branch is protected:
- Direct pushes are blocked
- CI must pass before merging
- At least 1 approval required
`,
  },
  {
    id: 'system-architecture',
    title: 'System Architecture Overview',
    summary: 'High-level overview of our services, data flow, and infrastructure decisions.',
    category: 'engineering',
    tags: ['architecture', 'infrastructure', 'backend'],
    author: 'Carlos Mendes',
    createdAt: daysAgo(45),
    updatedAt: daysAgo(2),
    isPinned: true,
    viewCount: 98,
    content: `# System Architecture Overview

## Services

Our platform is composed of three main services:

\`\`\`
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Web App    │────▶│  API Layer  │────▶│  Database   │
│  (React)   │     │  (Node.js)  │     │  (Firestore)│
└─────────────┘     └─────────────┘     └─────────────┘
\`\`\`

## Frontend

- **Framework**: React 18 + TypeScript
- **Build tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **State**: React Query for server state, Zustand for UI state
- **Routing**: React Router v6

## Backend / API

All data access goes through Firebase SDKs directly from the client. There is no separate API server for the knowledge base — Firestore security rules handle authorisation.

## Infrastructure

| Service | Provider |
|---------|----------|
| Hosting | Firebase Hosting |
| Database | Firestore |
| Auth | Firebase Auth |
| Storage | Firebase Storage |
| CI/CD | GitHub Actions |

## Data Flow

1. User authenticates via Firebase Auth
2. Client reads/writes directly to Firestore
3. Firestore rules enforce per-user and per-role permissions
4. Static assets are served from Firebase Hosting CDN

## Deployment

\`\`\`bash
# Build
npm run build

# Deploy
firebase deploy
\`\`\`

CI automatically deploys \`main\` to production on every merge.
`,
  },
  {
    id: 'local-dev-setup',
    title: 'Local Development Setup',
    summary: 'Step-by-step guide to setting up the project on your machine.',
    category: 'onboarding',
    tags: ['setup', 'getting-started', 'onboarding'],
    author: 'Rita Ferreira',
    createdAt: daysAgo(60),
    updatedAt: daysAgo(10),
    isPinned: true,
    viewCount: 231,
    content: `# Local Development Setup

Welcome! Follow these steps to get the project running locally.

## Prerequisites

- Node.js 20+ ([nvm](https://github.com/nvm-sh/nvm) recommended)
- Git
- Firebase CLI

\`\`\`bash
npm install -g firebase-tools
\`\`\`

## Clone & Install

\`\`\`bash
git clone https://github.com/your-org/knowledge-base.git
cd knowledge-base
npm install
\`\`\`

## Environment Variables

Copy the example env file and fill in your values:

\`\`\`bash
cp .env.example .env
\`\`\`

Ask a teammate for the Firebase project credentials or find them in the Firebase console.

## Start Dev Server

\`\`\`bash
npm run dev
\`\`\`

The app will be available at [http://localhost:5173](http://localhost:5173).

## Seed the Database

To populate Firestore with sample data:

\`\`\`bash
npm run seed
\`\`\`

## Useful Scripts

| Script | Description |
|--------|-------------|
| \`npm run dev\` | Start dev server |
| \`npm run build\` | Production build |
| \`npm run seed\` | Seed Firestore |
| \`npm run lint\` | Lint code |

## Troubleshooting

**Port already in use?**
\`\`\`bash
lsof -ti:5173 | xargs kill
\`\`\`

**Firebase permission denied?**
Make sure you're running in Firestore test mode or have correct security rules.
`,
  },
  {
    id: 'first-week-checklist',
    title: 'First Week Checklist',
    summary: 'Everything you need to do in your first week at the company.',
    category: 'onboarding',
    tags: ['onboarding', 'checklist', 'new-hire'],
    author: 'Joana Pinto',
    createdAt: daysAgo(90),
    updatedAt: daysAgo(20),
    isPinned: false,
    viewCount: 187,
    content: `# First Week Checklist

Welcome to the team! Here's a checklist to help you get settled.

## Day 1

- [ ] Meet your manager and buddy
- [ ] Get your laptop set up (see [Local Dev Setup](/articles/local-dev-setup))
- [ ] Join Slack and introduce yourself in #general
- [ ] Set up your email signature
- [ ] Read the company handbook

## Day 2–3

- [ ] Complete the HR onboarding form
- [ ] Set up 2FA on all company accounts
- [ ] Review the architecture overview
- [ ] Attend your first team standup
- [ ] Schedule 1:1s with your immediate teammates

## End of Week 1

- [ ] Complete first small task or bug fix
- [ ] Open your first pull request
- [ ] Attend the weekly all-hands

## Accounts to Request

| Tool | Who to ask |
|------|------------|
| GitHub | Your manager |
| Firebase Console | DevOps team |
| Figma | Design team |
| Linear | Your manager |

## Questions?

Don't hesitate to ask in #ask-anything on Slack. No question is too small!
`,
  },
  {
    id: 'vacation-policy',
    title: 'Vacation & Time Off Policy',
    summary: 'How to request time off, our vacation allowance, and public holidays.',
    category: 'hr-admin',
    tags: ['hr', 'vacation', 'policy'],
    author: 'Marta Costa',
    createdAt: daysAgo(120),
    updatedAt: daysAgo(15),
    isPinned: false,
    viewCount: 312,
    content: `# Vacation & Time Off Policy

## Annual Leave

All full-time employees receive **25 days** of paid annual leave per year, in addition to public holidays.

Leave accrues monthly from your start date.

## How to Request Time Off

1. Check with your manager for any team conflicts
2. Submit your request in [BambooHR](https://example.bamboohr.com) at least:
   - **2 days** in advance for 1–2 days off
   - **1 week** in advance for 3–5 days
   - **4 weeks** in advance for more than 5 consecutive days
3. Block your calendar and set an out-of-office auto-reply

## Public Holidays

We follow Portuguese public holidays. A full list is available in the company calendar.

## Sick Leave

Notify your manager as early as possible on your first day of illness. Medical certificates are required for absences longer than **3 consecutive days**.

## Special Leave

| Type | Days |
|------|------|
| Marriage | 5 |
| Bereavement (immediate family) | 5 |
| Paternity | 28 |
| Jury duty | As required |

## Carry-Over

Up to **5 unused days** can be carried over to the following year and must be used by **31 March**.

## Questions?

Contact HR at hr@company.com or ask in #hr-questions on Slack.
`,
  },
  {
    id: 'q3-product-roadmap',
    title: 'Q3 Product Roadmap',
    summary: 'Planned features and priorities for Q3, including the knowledge base and onboarding redesign.',
    category: 'product',
    tags: ['roadmap', 'planning', 'q3'],
    author: 'Bruno Alves',
    createdAt: daysAgo(14),
    updatedAt: daysAgo(1),
    isPinned: false,
    viewCount: 76,
    content: `# Q3 Product Roadmap

## Vision

In Q3 we're focused on two themes: **discoverability** and **onboarding velocity**. We want new team members to find what they need faster and engineers to spend less time answering repeated questions.

## Themes & Initiatives

### 1. Knowledge Base

| Feature | Status | Owner |
|---------|--------|-------|
| Article list with search & filters | 🔨 In progress | Frontend team |
| Article detail page with markdown | 🗓 Planned | Frontend team |
| Article editor | 🗓 Planned | Frontend team |
| Categories management | 🗓 Planned | Frontend team |
| Full-text search (Algolia) | 🔍 Discovery | Product |

### 2. Onboarding Flow

- Redesign the first-week checklist as an interactive flow
- Automate account provisioning via Okta
- Build a "who's who" directory

### 3. Notifications

- Slack digest for new/updated articles
- @mention support in article comments

## Out of Scope for Q3

- Mobile app
- Public-facing documentation site
- SSO / SAML

## Timeline

\`\`\`
Week 1–3   Articles list + detail page
Week 4–6   Article editor
Week 7–9   Categories + admin tools
Week 10–12 Stretch goals / polish
\`\`\`

## Success Metrics

- 80% of new hires complete onboarding without 1:1 help
- Average "time to first answer" < 2 minutes via search
`,
  },
  {
    id: 'design-system-tokens',
    title: 'Design System — Tokens & Foundations',
    summary: 'Colour palette, typography scale, spacing system, and how to use design tokens.',
    category: 'design',
    tags: ['design-system', 'tokens', 'typography', 'colour'],
    author: 'Inês Rodrigues',
    createdAt: daysAgo(50),
    updatedAt: daysAgo(7),
    isPinned: false,
    viewCount: 54,
    content: `# Design System — Tokens & Foundations

## Colour Palette

Our colours are defined as CSS custom properties and mapped through Tailwind.

### Brand

| Token | Value | Use |
|-------|-------|-----|
| \`--primary\` | \`#0F172A\` | Primary actions, headings |
| \`--accent\` | \`#6366F1\` | Highlights, links |
| \`--destructive\` | \`#EF4444\` | Errors, delete actions |

### Neutrals

We use a slate scale (50–950) for backgrounds, borders, and text.

## Typography

| Style | Size | Weight | Use |
|-------|------|--------|-----|
| Display | 36px | 700 | Hero headings |
| H1 | 24px | 600 | Page titles |
| H2 | 20px | 600 | Section headings |
| Body | 14px | 400 | Default text |
| Caption | 12px | 400 | Labels, metadata |

Font family: **Inter** (system fallback: \`system-ui\`)

## Spacing

We use a **4px base grid**. Use multiples of 4 for all spacing values.

\`\`\`
4px  = space-1
8px  = space-2
12px = space-3
16px = space-4
24px = space-6
32px = space-8
\`\`\`

## Radius

| Token | Value | Use |
|-------|-------|-----|
| \`--radius-sm\` | 4px | Badges, chips |
| \`--radius\` | 6px | Cards, inputs |
| \`--radius-lg\` | 10px | Modals, panels |

## Icons

We use [Lucide](https://lucide.dev) for all icons. Always use the \`h-4 w-4\` or \`h-5 w-5\` size classes for consistency.

\`\`\`tsx
import { Search } from 'lucide-react'

<Search className="h-4 w-4 text-muted-foreground" />
\`\`\`

## Using Tokens in Code

Always reference tokens rather than hard-coded values:

\`\`\`tsx
// ✅ Good
<div className="bg-background text-foreground border border-border" />

// ❌ Avoid
<div style={{ background: '#fff', color: '#0f172a' }} />
\`\`\`
`,
  },
  {
    id: 'api-error-handling',
    title: 'API Error Handling Standards',
    summary: 'Conventions for error codes, error responses, and how the frontend should handle them.',
    category: 'engineering',
    tags: ['api', 'errors', 'backend', 'standards'],
    author: 'Carlos Mendes',
    createdAt: daysAgo(25),
    updatedAt: daysAgo(3),
    isPinned: false,
    viewCount: 63,
    content: `# API Error Handling Standards

## Error Response Shape

All API errors must return a consistent JSON body:

\`\`\`json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Article with id 'abc' does not exist.",
    "details": {}
  }
}
\`\`\`

## HTTP Status Codes

| Code | Meaning | Use |
|------|---------|-----|
| 400 | Bad Request | Validation error |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Valid token, insufficient permissions |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Duplicate resource |
| 422 | Unprocessable | Business logic failure |
| 500 | Server Error | Unexpected failure |

## Error Codes

Use \`SCREAMING_SNAKE_CASE\` for machine-readable codes:

\`\`\`
VALIDATION_ERROR
RESOURCE_NOT_FOUND
PERMISSION_DENIED
DUPLICATE_RESOURCE
RATE_LIMIT_EXCEEDED
\`\`\`

## Frontend Handling

\`\`\`typescript
async function fetchArticle(id: string) {
  try {
    const article = await getArticle(id)
    return article
  } catch (err) {
    if (err instanceof FirestoreError) {
      if (err.code === 'permission-denied') {
        toast.error('You do not have access to this article.')
        return null
      }
    }
    toast.error('Something went wrong. Please try again.')
    throw err
  }
}
\`\`\`

## Logging

- Log all 5xx errors with stack traces
- Do **not** log sensitive data (tokens, passwords, PII)
- Use structured logging: \`{ level, message, code, userId }\`

## Never Expose Internals

\`\`\`json
// ❌ Never return this to the client
{ "error": "TypeError: Cannot read property 'id' of undefined at /app/src/..." }

// ✅ Return this
{ "error": { "code": "INTERNAL_ERROR", "message": "An unexpected error occurred." } }
\`\`\`
`,
  },
]

async function seed() {
  console.log('Seeding categories...')
  for (const cat of categories) {
    await setDoc(doc(collection(db, 'categories'), cat.id), cat)
    console.log(`  ✓ ${cat.name}`)
  }

  console.log('\nSeeding articles...')
  for (const article of articles) {
    const { id, ...data } = article
    await setDoc(doc(collection(db, 'articles'), id), data)
    console.log(`  ✓ ${article.title}`)
  }

  console.log('\n✅ Seeding complete!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
