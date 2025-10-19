# Local Blood Donation Network

A real-time blood donation network connecting donors with hospitals using proximity-based matching.

## Features

- Donor registration with geolocation
- Hospital blood request system
- Automatic donor matching within 15km radius
- Firebase Cloud Messaging notifications
- Admin dashboard for monitoring
- Phone OTP authentication (stub)

## Tech Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Supabase Edge Functions
- Database: Supabase (PostgreSQL)
- Notifications: FCM integration ready

## Database Schema

- **donors**: Donor profiles with location and availability
- **requests**: Hospital blood requests
- **notifications**: Notification tracking log

## API Endpoints

All endpoints are available at: `{SUPABASE_URL}/functions/v1/{endpoint}`

### Authentication
- `POST /auth/send-otp` - Send OTP to phone
- `POST /auth/verify-otp` - Verify OTP and get token

### Donors
- `POST /donors` - Create/update donor profile
- `GET /donors?lat={lat}&lon={lon}&radius={km}&blood_group={type}` - Search donors

### Requests
- `POST /requests` - Create blood request (auto-triggers matching)
- `GET /requests` - List all requests
- `GET /requests/{id}` - Get request details with notifications

### Matching
- `POST /match-notify` - Match donors and send notifications (internal)

## Environment Variables

Required in `.env`:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Optional (for FCM):
```
FIREBASE_SERVER_KEY=your_fcm_server_key
```

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Matching Algorithm

1. Request created by hospital
2. Query donors with matching blood group + availability
3. For emergency (high urgency), include O- universal donors
4. Calculate distances using Haversine formula
5. Filter donors within 15km radius
6. Sort by distance, select top 5
7. Send FCM notifications to matched donors
8. Log all notification attempts

## Notes

- Location permission required for donor/hospital features
- FCM tokens collected during donor registration
- 90-day donation interval warning
- All coordinates use WGS84 (latitude/longitude)
