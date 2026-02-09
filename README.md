# Hotel CRM Mobile Application

A comprehensive Hotel Customer Relationship Management mobile application built with React Native and Expo.

## Features

### Authentication & User Roles
- **Admin Panel**: Full system management with ability to create hotels and users
- **Hotel Owner**: Full access to all features including delete permissions
- **Hotel Manager**: Access to all features except deleting bookings

### Core Modules

1. **Login System**
   - Secure email/password authentication
   - Role-based access control
   - Default admin credentials: `admin@hotelcrm.com` / `admin123`

2. **Admin Panel**
   - Create and manage multiple hotels
   - Add hotel details (name, address, rooms, owner email)
   - Create users (Owners & Managers) for each hotel
   - Configure room capacity

3. **Dashboard**
   - Today's check-ins and check-outs overview
   - Quick action buttons for common tasks
   - Hotel and user information display
   - Role-based permission indicators

4. **Booking Management**
   - Create, Read, Update, Delete (CRUD) operations
   - Booking details include:
     - Guest name
     - Travel agency selection
     - Check-in/check-out dates
     - Number of rooms
     - Room rent and add-ons
     - Total cost calculation
     - Receipt/Advance payment tracking
     - Balance calculation
     - Comments
   - Email notifications on booking updates (simulated)
   - Balance payment tracking

5. **Travel Agency Management**
   - CRUD operations for travel agencies
   - Agency details: name, contact, phone, email, address
   - Commission rate tracking
   - Agency performance statistics

6. **Monthly Bookings View**
   - Filter bookings by month and year
   - Daily occupancy visualization
   - Occupancy percentage calculation
   - Monthly statistics summary

7. **Statistics & Reports**
   - Monthly and yearly statistics
   - Total bookings and revenue
   - Occupancy rate calculations
   - Travel agency performance metrics
   - Revenue breakdown by agency

## Technology Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Stack & Bottom Tabs)
- **State Management**: React Context API
- **Storage**: AsyncStorage for local data persistence
- **UI Components**: Custom components with React Native
- **Icons**: @expo/vector-icons

## Project Structure

```
hotel-crm/
├── src/
│   ├── App.js                 # Main application entry
│   ├── components/            # Reusable UI components
│   ├── context/
│   │   ├── AuthContext.js     # Authentication state management
│   │   └── DataContext.js     # Data operations and state
│   ├── navigation/
│   │   └── RootNavigator.js   # App navigation configuration
│   ├── screens/
│   │   ├── AdminPanelScreen.js
│   │   ├── AgencyFormScreen.js
│   │   ├── BookingFormScreen.js
│   │   ├── BookingsScreen.js
│   │   ├── CheckinCheckoutScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── HotelManagementScreen.js
│   │   ├── LoginScreen.js
│   │   ├── MonthlyBookingsScreen.js
│   │   ├── StatisticsScreen.js
│   │   ├── TravelAgenciesScreen.js
│   │   └── UserManagementScreen.js
│   ├── constants/             # App constants
│   └── utils/                 # Utility functions
├── assets/                    # Images and static assets
├── package.json
├── app.json
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on specific platform:
```bash
npm run android  # For Android
npm run ios      # For iOS
npm run web      # For Web
```

## User Roles & Permissions

| Feature | Admin | Owner | Manager |
|---------|-------|-------|---------|
| Create Hotels | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| Create Bookings | ❌ | ✅ | ✅ |
| Edit Bookings | ❌ | ✅ | ✅ |
| Delete Bookings | ❌ | ✅ | ❌ |
| Manage Agencies | ❌ | ✅ | ✅ |
| View Statistics | ❌ | ✅ | ✅ |
| View Dashboard | ❌ | ✅ | ✅ |

## Booking Calculation Logic

- **Total Cost** = (Room Rent × Number of Rooms × Number of Nights) + Add-ons
- **Balance** = Total Cost - Receipt (Advance Payment)

Example:
- Room Rent: ₹1000
- Rooms: 2
- Nights: 2
- Add-ons: ₹500
- Receipt: ₹1000

**Total Cost**: (1000 × 2 × 2) + 500 = ₹4500
**Balance**: 4500 - 1000 = ₹3500

## Data Storage

All data is stored locally using AsyncStorage:
- Users collection
- Hotels collection
- Bookings collection
- Travel Agencies collection

## Future Enhancements

- Cloud sync and backup
- Real email notifications
- Push notifications
- Multi-language support
- Dark mode
- Advanced reporting with charts
- Guest history tracking
- Online payment integration

## License

MIT License
