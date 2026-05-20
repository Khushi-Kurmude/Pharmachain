# Medicine Supply Chain Frontend

React-based web application for the Medicine Supply Chain system.

## Overview

This frontend provides a clean, intuitive interface for:
- Registering new medicine batches
- Searching and viewing complete transaction history
- Real-time blockchain interaction

## Prerequisites

- Node.js 18+
- npm or yarn
- API server running (default: http://localhost:3000)

## Installation

```bash
npm install
```

## Configuration

The frontend connects to the API server via proxy configuration in `package.json`. For production, set the API URL:

```bash
export REACT_APP_API_URL=http://your-api-server:3000
```

## Running the Application

### Development mode
```bash
npm start
```

Runs on `http://localhost:3001` with hot reload.

### Production build
```bash
npm run build
```

Creates optimized production build in `build/` directory.

## Testing

```bash
npm test
```

Runs tests in watch mode.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── AddMedicine.js       # Batch registration form
│   │   ├── AddMedicine.css
│   │   ├── SearchHistory.js     # History search
│   │   ├── SearchHistory.css
│   │   ├── HistoryTimeline.js   # Transaction timeline
│   │   └── HistoryTimeline.css
│   ├── services/
│   │   └── apiService.js        # API client
│   ├── utils/
│   │   └── validation.js        # Form validation
│   ├── App.js                   # Main application
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## Components

### AddMedicine
Form component for registering new medicine batches with:
- Client-side validation
- Date validation (expiry > manufacturing)
- Error and success messaging
- Form reset after successful submission

### SearchHistory
Search component for querying batch history with:
- Batch ID input
- Loading states
- Error handling
- Not found messaging

### HistoryTimeline
Timeline component displaying:
- Chronological transaction history
- Formatted timestamps
- Owner information
- Transaction IDs
- Batch details for each transaction

## Features

- ✅ Responsive design (mobile-friendly)
- ✅ Real-time form validation
- ✅ Error handling with user-friendly messages
- ✅ Loading states for async operations
- ✅ Clean, modern UI with CSS styling
- ✅ Accessibility compliant

## API Integration

The frontend communicates with the API server using axios:

- `POST /add-medicine` - Create new batch
- `GET /history/:id` - Retrieve batch history

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Apache-2.0
