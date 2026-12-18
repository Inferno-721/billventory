# Billventory

Smart business billing and inventory management app with AI integration.

## Setup

1.  Run `npm install` to install dependencies.
2.  Copy `.env.example` to `.env` and fill in your Gemini API key and MongoDB URI:
    ```
    API_KEY=your-gemini-api-key
    MONGODB_URI=your-mongodb-connection-string
    ```
3.  Run `npm run dev` to start the local development server.

## Features
- **Dashboard**: Overview of sales, purchases, and profit.
- **Sales & Purchases**: Manage bills and vendor invoices.
- **Inventory**: Automatic stock tracking based on transactions.
- **AI Integration**:
    - Upload invoice images to auto-fill forms.
    - Chat assistant for business queries.
    - Monthly AI business reports.

## Security note

The Gemini API key is used only by the Express server (`server/ai.js`). The browser calls
`/api/ai/*` and never sees the key. Run `npm test` for the AI route tests (no key or network needed).
