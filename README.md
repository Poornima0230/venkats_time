# Events & Publications Portal

A responsive web portal for **Venkat’s Time** to showcase events and publications. Visitors can explore upcoming and completed activities, view event details, and access brochures or publication documents. Organizers can manage content through an admin interface.

## Features

- **Home page:** Event poster slider and an overview of the organization.
- **About:** Information about Venkat’s Time and its educational mission.
- **Events:** Separate views for upcoming and completed events.
- **Publications:** Separate views for upcoming and released publications.
- **Details:** Event and publication descriptions, dates, and related documents.
- **Admin management:** Restricted content management for organizers.
- **Responsive design:** Layout adapts to desktop, tablet, and mobile screens.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- PostgreSQL
- Supabase

## Getting Started

### Prerequisites

- Node.js and npm
- A PostgreSQL database
- Git

### Installation

Clone the repository:

```bash
git clone <your-repository-url>
cd <your-project-folder>
```

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

On Windows, you can create `.env` manually by copying `.env.example`.

Add your database connection string and any other required environment variables to `.env`. **Do not commit this file or share its secrets.**

Set up the database using the project's database setup instructions, then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run start    # Run the production server
npm run lint     # Run ESLint
```

Check `package.json` for the scripts available in your version of the project.

## Project Structure

```text
.
├── public/              # Static assets
├── src/
│   ├── app/             # App Router pages and layouts
│   └── lib/             # Shared utilities and database code
├── .env.example        # Environment variable template
├── package.json
└── README.md
```

The structure may change as the project develops.

## Deployment

The application is intended to be deployed on Vercel.

Before deploying:

1. Push the project to GitHub.
2. Add the required environment variables in the Vercel project settings.
3. Confirm that the production database is reachable from the deployed application.
4. Run a production build and test the deployed site.

## Screenshots

### Home Page

![Home page](./screenshots/home.png)

### Events

![Events page](./screenshots/events.png)

### Publications

![Publications page](./screenshots/publications.png)

## Future Improvements

- Add search and filtering for events and publications.
- Improve accessibility and loading states.
- Add automated tests.
- Add pagination if the content volume requires it.

## Author

**Poornima Perisetty**  
B.Tech, Computer Science and Engineering

- GitHub: (https://github.com/poornima0230)
