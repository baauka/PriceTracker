# Spending Tracker

A modern web application to track your monthly spendings organized by categories.

## Features

- 📝 Add and track your spendings
- 🏷️ Organize spendings by categories (Food, Clothes, Books, Sadaqa, Entertainment, etc.)
- 📊 Visualize your spending patterns with charts and analytics
- 📅 Filter spendings by month and year
- 💾 Persistent storage with SQLite database

## Tech Stack

- **Frontend**: Next.js 14 with React and TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Charts**: Recharts

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Initialize Categories**: On first use, click "Manage Categories" and initialize default categories or create your own.

2. **Add Spending**: Click "Add Spending" to record a new expense with amount, description, category, and date.

3. **View Analytics**: Navigate to the "View Analytics" page to see visualizations of your spending patterns.

4. **Filter by Month**: Use the month/year selectors to view spendings for specific periods.

## Default Categories

- Food
- Clothes
- Books
- Sadaqa
- Entertainment
- Transport
- Bills
- Healthcare
- Other

You can add, remove, or customize categories as needed.

