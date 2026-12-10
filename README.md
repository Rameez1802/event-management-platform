# Event Management & Registration Platform

A full-stack web application that enables organizations to create, customize, publish, and manage events while collecting and managing participant registrations through public event pages.

**GitHub Repository:** https://github.com/Rameez1802/event-management-platform

---

## 1. Project Overview

The Event Management & Registration Platform is designed to simplify event creation and registration management for organizations.

Organizations can register, create events, customize event landing pages, build dynamic registration forms, configure ticket categories, publish events, and manage participants through a centralized dashboard.

Visitors can explore published events and register without creating an account.

The platform also provides a separate administrator panel for managing organizations and moderating events.

All event registrations are free. No payment gateway is required.

## 2. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Building interactive user interfaces |
| Vite 8 | Frontend development and build tool |
| Tailwind CSS 4 | Responsive UI styling |
| React Router 7 | Client-side routing |
| Axios | API communication |
| React Hook Form | Form handling |
| Lucide React | Icons |
| React Hot Toast | Notifications |
| React Toastify | Toast notifications |
| qrcode.react | QR code generation |
| html2canvas | Downloadable registration tickets |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js 4 | REST API development |
| MongoDB | Database |
| Mongoose 8 | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Express Validator | Request validation |
| Cloudinary | Image and banner storage |
| Multer | File upload handling |
| Nodemailer | Confirmation emails |
| Cookie Parser | Cookie management |
| CORS | Cross-origin communication |
| Slugify | Readable event URLs |

## 3. Features

### Organization Authentication
- Organization registration and login.
- Secure password hashing.
- JWT-based authentication.
- Organization-specific dashboard.
- Organization-level data access control.
- Logout functionality.

### Event Management
- Create, view, edit, and delete events.
- Add event descriptions, dates, timings, venue, and organizer details.
- Upload event banners and images.
- Publish and unpublish events.
- Open and close event registrations.

### Event Landing Page Builder
- Customize event landing pages.
- Add and manage landing page sections:
  - About
  - Schedule
  - Speakers
  - Sponsors
  - FAQ
  - Venue
  - Contact Information
- Customize section titles and content.
- Preview event landing pages before publishing.

### Dynamic Registration Form Builder
- Create customized registration forms.
- Add and remove form fields.
- Configure required and optional fields.
- Support different input types.
- Configure dropdown, radio, and checkbox options.
- Save participant responses in the database.

### Ticket Categories and Capacity Management
- Create multiple ticket categories.
- Configure category-wise quantities.
- Set maximum event registration limits.
- Configure registration start and end dates.
- Display remaining seats on public event pages.
- Automatically restrict registrations when capacity is reached or the registration period ends.

### Public Event Registration
- Generate unique and readable public event URLs.
- Allow visitors to access published events without logging in.
- Display event information and registration forms.
- Generate unique registration IDs.
- Save participant details and custom form responses.
- Display registration confirmation pages.
- Send automated confirmation emails.

### Participant Management
- View registered participants.
- Search participants by name, email, or phone.
- Filter registrations by event, ticket category, status, and registration date.
- View participant details.
- Export participant records to CSV.
- Cancel registrations.

### Analytics and Dashboard
- Total events.
- Active events.
- Total registrations.
- Upcoming and past events.
- Recent registrations.
- Event-wise registration statistics.
- Ticket category registration breakdown.
- Remaining seat information.
- Registrations-over-time chart.

### Admin Panel
- Separate administrator login.
- View organizations.
- Manage organization activation and deactivation.
- View events across the platform.
- Moderate and take down inappropriate events.
- Platform-level registration overview.

### Bonus Features
- Downloadable registration tickets.
- QR code generation for registration tickets.
- Registration analytics chart.
- Separate platform administrator panel.

## 4. Project Structure

```text
event-management-platform/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   └── dashboard/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## 5. Database Design

The application uses MongoDB with Mongoose for database management.

### Main Collections

| Collection | Description |
|---|---|
| Organizations | Stores organization account information and activation status |
| Admins | Stores platform administrator accounts |
| Events | Stores event details, landing page sections, ticket categories, and capacity information |
| Registrations | Stores participant details, registration IDs, selected ticket categories, and custom responses |
| Notifications | Stores registration-related notifications |

### Database Relationships

- One organization can create multiple events.
- Each event belongs to an organization.
- One event can have multiple ticket categories.
- One event can have multiple registrations.
- Each registration is associated with an event and organization.
- Administrators manage platform-level organizations and events.

## 6. Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB
- Cloudinary account
- Gmail account with an App Password for email functionality

### Step 1: Clone the Repository

```bash
git clone https://github.com/Rameez1802/event-management-platform.git

cd event-management-platform
```

### Step 2: Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` directory.

Copy the configuration from `.env.example` and add your own credentials.

Start the backend development server:

```bash
npm run dev
```

The backend runs on the port configured in your environment variables, defaulting to port 5000.

For production:

```bash
npm start
```

### Step 3: Frontend Setup

Open another terminal from the project root:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

### Step 4: Build for Production

To generate the production frontend build:

```bash
cd client
npm run build
```

To preview the production build:

```bash
npm run preview
```

## 7. Environment Configuration

Create a `.env` file inside the `server` directory using the following template.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_USER=your_email_address
EMAIL_PASS=your_email_password

ADMIN_JWT_SECRET=your_admin_jwt_secret_key

ADMIN_NAME=Admin
ADMIN_EMAIL=your_admin_email_address
ADMIN_PASSWORD=your_admin_password
```

**Important:**
- Replace all placeholder values with your own credentials.
- Use a Gmail App Password for SMTP email configuration.
- Never upload your actual `.env` file to GitHub.
- Keep API keys, passwords, and database credentials private.

## 8. API Health Check

After starting the backend, open:

```text
http://localhost:5000/api/health
```

This endpoint provides the backend server and database connection status.

## 9. Test Credentials

### Organization Account

Email: `[Add test organization email]`

Password: `[Add test organization password]`

### Administrator Account

Email: `[Add admin email]`

Password: `[Add admin password]`

These credentials should be replaced with working test account credentials before submission.

## 10. Deployment

**GitHub Repository:**

https://github.com/Rameez1802/event-management-platform

**Live Frontend:** `event-management-app-pi-ruby.vercel.app`

**Live Backend:** `https://event-management-platform-api-qkkp.onrender.com`

The frontend and backend can be deployed separately using Vercel and Render.

MongoDB Atlas is used for cloud database hosting, and Cloudinary is used for image storage.

## 11. Features Completed and Skipped

### Completed
- Organization authentication and dashboard.
- Event creation and management.
- Landing page builder.
- Dynamic registration form builder.
- Ticket categories and capacity management.
- Public event publishing and registration.
- Registration confirmation and email notifications.
- Participant management and CSV export.
- Event-wise analytics.
- Admin panel and event moderation.
- Responsive user interface.
- Downloadable QR tickets.

### Skipped Features

`[List any assignment requirements that have not been implemented. Update this section after final verification.]`

### Known Issues

`[List any known issues. If none are identified after testing, state that no known issues remain.]`

## 12. Assumptions

- All event registrations are free.
- No payment gateway is required.
- Organizations manage their own events and participants.
- Visitors can register for published events without creating an account.
- Ticket categories control registration limits and availability.
- Platform administration is separate from organization accounts.

## 13. Demo Video

The demonstration video will cover the complete event creation and registration workflow:

1. Organization signup and login.
2. Creating an event.
3. Building and customizing the landing page.
4. Creating a dynamic registration form.
5. Configuring ticket categories and capacity.
6. Publishing the event.
7. Registering as a visitor.
8. Viewing participants and exporting registration data.

**Demo Video:** `[Add Loom or unlisted YouTube URL]`

## 14. License

Developed as an individual hiring assignment for educational and evaluation purposes.

---

**Developed by Rameez Ansari**

GitHub: https://github.com/Rameez1802
