# Portfolio implementation plan

## Product scope

Build a responsive public portfolio and a protected content-management dashboard for Sriram Mandavakuriti. The public site will use only user-provided or repository-verified claims. Project 2 (Sales and Revenue Analysis Dashboard) is omitted because the user asked to skip it. Unknown dates, sources, results, certificate scans, résumé files, demos, and supporting letters will not be filled with fabricated values or placeholder downloads.

The site will include a public home page with the requested portfolio sections, plus individual project case-study routes for Industrial IoT Anomaly Detection, Customer Segmentation Analysis, Predictive Analytics Using Historical Data, and FinOpsFlow. FinOpsFlow will be labeled ongoing and show only the supplied name, subtitle/domain, assignment context, timeline, and status until more implementation details are supplied. Thiranex and EduSkills remain as supplied, with no invented dates or job outcomes. Infotact Solutions will appear as an ongoing internship with the dates and role wording supplied by the user.

## Technical approach

Use the initialized React, TypeScript, Vite, Express, tRPC, Drizzle, and managed MySQL stack. Use Manus OAuth for authentication, with server-side authorization limiting dashboard operations to the project owner/admin role. Public portfolio content will be stored in the database and edited through protected CRUD forms. Schema changes will be additive and tracked with Drizzle migrations.

The contact form will validate name, email, subject, and message; apply server-side bounds, a honeypot, and basic rate limiting; and persist valid submissions to the database. The dashboard will provide a protected message inbox. A project-owner notification will be attempted after successful storage. This is not customer-directed email delivery: direct email to an external mailbox would require a separately configured provider and secret.

Résumé, certificate, and supporting-document uploads will be handled through authenticated server routes and private storage. No private document will be placed in public HTML or public storage. Since no résumé PDF, certificate scan, offer letter, or assignment letter is available in the current uploads, no preview/download for those files will appear until the user uploads them through the admin dashboard. Supporting letters remain private by default.

## Public content and routes

- `/`: cinematic home page with navigation, hero, About, skills, project showcase, experience, education, certifications, achievements, résumé/contact, and footer.
- `/projects/industrial-iot-anomaly-mlops`: case study covering the verified code components: AI4I 2020 data workflow, preprocessing/scaling, Isolation Forest, saved model, evaluation artifacts, MLflow tracking scripts, DVC metadata, FastAPI, Streamlit, Docker, API tests, and GitHub Actions. Describe the drift report as a reference-versus-sampled-data analysis, not continuous production monitoring. Do not claim automatic model retraining, model-performance monitoring, or production deployment. Do not elevate a single metric into a headline until its experiment context is confirmed.
- `/projects/customer-segmentation-project`: case study for the repository-backed K-Means/Streamlit customer segmentation project. Mark the dataset's original source and exact cluster/metric results as unconfirmed.
- `/projects/predictive-analytics-using-historical-data`: case study for the repository-backed historical-sales forecasting dashboard. Mark data provenance and exact performance results as unconfirmed.
- `/projects/finopsflow`: ongoing assignment card/case-study shell; publish no unverified technologies, data sources, insights, screenshots, or results.
- `/admin`: authenticated dashboard for updating biography, projects, technologies/tags, experience, education, certifications, achievements, social/contact information, and résumé/certificate/private-document files. Public-visible changes will be controlled by publish/visibility fields.

Skill display will use categorized tags only. There will be no skill ratings, percentages, counters, or fabricated statistics. GitHub and LinkedIn will use the exact URLs the user confirmed. No LeetCode, Kaggle, or other unprovided profile links will be created. The résumé section will direct visitors to email the user for a résumé until a PDF is uploaded; no fake download button will be shown.

## Design direction

Use a neo-futurist AI research observatory aesthetic: deep midnight navy and charcoal surfaces, electric-blue/cyan as the signature accent, restrained violet gradients, and high-contrast editorial typography. The hero will use an original procedural neural-network/orbital visualization rather than a stock-photo template. A custom `SM` monogram and small “research console” interface details will support the personal brand without overwhelming the content.

The layout will use an asymmetric split hero, spacious editorial sections, compact telemetry-style labels, and project cards that resemble lab modules. Use Space Grotesk for display and Inter/system sans-serif for body copy. Motion will be restrained: pointer-reactive hero nodes, smooth anchor navigation, reduced-motion-aware reveal transitions, and small card interactions. No autoplay sound. Mobile will use a simplified, touch-friendly hero and compact navigation.

## Accessibility, privacy, and discoverability

Use semantic landmarks, keyboard-operable controls, visible focus states, sufficient contrast, descriptive link text, form labels/errors, and `prefers-reduced-motion` handling. Keep animations and visual effects lightweight, especially on mobile.

Public pages will have route-specific titles/descriptions and meaningful initial HTML content; `/admin` and private files will be excluded from indexing. Do not emit guessed canonical URLs or absolute social/sitemap URLs until a real public origin is available. The site will not be publicly published as part of implementation; publication and public visibility remain a separate user-controlled step. Before that step, confirm any personal phone-number exposure and the final content visibility.

## Main project structure

- `client/src/pages/`: public home, project detail, and admin pages.
- `client/src/components/`: navigation, hero visualization, section layouts, project cards, timelines, skill tags, contact form, and reusable admin forms.
- `client/src/lib/`: typed tRPC client, content helpers, and validation schemas.
- `server/routers/` or feature modules: public content queries, owner-only CRUD, contact submissions, and authenticated uploads/downloads.
- `drizzle/schema.ts` and `drizzle/`: portfolio content, contact message, and private-file metadata tables plus migrations.
- `public/manus-routes.json`: synchronized public/admin route manifest required before the first development-server start.
- `public/`: small local brand assets such as the favicon/monogram; no private documents.

## Delivery boundaries

Build and validate the website in Preview first. The website will not be described as publicly live until an explicit publication result confirms that state. Public publishing, any public phone-number display, connecting a third-party email provider, or moving private documents into public storage will be handled only through the relevant user-controlled confirmation/settings flow. The update guide will explain how to use the admin dashboard and how to add a résumé, certificates, and new project details.