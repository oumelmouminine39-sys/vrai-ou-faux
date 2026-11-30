# Project Instructions — Vrai ou Faux ?

## 1. Project Overview
Build a modern, interactive educational web application called "Vrai ou Faux ?".

The application helps users distinguish climate-related facts from misconceptions through an engaging quiz experience.

The user interface must be in French.

## 2. Technology Stack
- Next.js 16 with App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui for reusable UI components.
- Supabase PostgreSQL for the database.
- Next.js Server Actions for server-side operations.
- Zod for data validation.
- Playwright for testing.

## 3. Architecture Rules
- Use the App Router architecture.
- Keep pages organized inside `src/app/`.
- Put reusable components inside `src/components/`.
- Put shared utilities inside `src/lib/`.
- Separate UI components from business logic.
- Use Server Components by default.
- Use Client Components only when interactivity requires them.
- Use Server Actions for database mutations.

## 4. Code Quality
- Use TypeScript with strict typing.
- Avoid using `any` unless absolutely necessary.
- Write clean, readable and maintainable code.
- Reuse components instead of duplicating code.
- Handle errors properly.
- Validate external inputs with Zod.

## 5. Design Guidelines
- Create a consistent visual identity.
- Prioritize accessibility and responsive design.
- Support mobile, tablet and desktop screens.
- Use smooth and purposeful animations.
- Maintain consistent spacing, typography and colors.
- Avoid unnecessary visual complexity.

## 6. Security
- Never expose Supabase service role keys in client-side code.
- Keep sensitive environment variables server-side.
- Validate all data received by Server Actions.
- Configure Supabase Row Level Security appropriately.

## 7. Development Workflow
- Inspect existing code before modifying it.
- Explain important technical decisions.
- Work in small, organized steps.
- Do not introduce unnecessary dependencies.
- Do not overwrite existing files without understanding their purpose.
- Ask for approval before major architectural changes.
- Do not implement features outside the agreed project scope.

## 8. Collaboration
The project is developed by one student with the assistance of Claude Code.

Prioritize explanations that help the developer understand the code and learn the technologies used.
## 9. Internationalization (i18n)

- The application must support two languages: French and Arabic.
- French is the default language.
- Provide a visible language switcher (FR / AR).
- All interface text must be translated into both languages.
- Never hardcode user-facing text directly inside components.
- Organize translations in dedicated files.

### Direction and Layout
- French: LTR (Left to Right).
- Arabic: RTL (Right to Left).
- Automatically update the document direction when changing languages.
- Ensure that navigation, cards, buttons and layouts adapt correctly to RTL.
- Use Arabic-compatible typography.
- Maintain a consistent visual identity in both languages.
## 10. Visual Identity

The application must follow an elegant, minimalist and professional visual direction.

### Color Palette
- Primary: Deep forest green.
- Background: Warm ivory / cream.
- Secondary: Soft sage green.
- Accent: Subtle warm gold.

### Design Style
- Elegant typography and clear visual hierarchy.
- Generous whitespace.
- Clean layouts and refined cards.
- Rounded corners without excessive decoration.
- Subtle illustrations inspired by nature and climate.
- Soft shadows and discreet borders.
- Smooth, purposeful transitions.

### Design Principles
- Avoid childish or overly playful interfaces.
- Avoid excessive colors, gradients and animations.
- Prioritize readability and accessibility.
- Maintain visual consistency across all pages.
- Ensure the design works equally well in French (LTR) and Arabic (RTL).

The final result should feel like a polished educational digital product, not a basic school project.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
