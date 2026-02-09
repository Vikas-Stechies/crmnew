import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function MonthlyBookingsScreen() {
  const { user } = useAuth();
  const { getBookingsByMonth, getMonthlyStats, getTravelAgenciesByHotel, getHotelById } = useData();
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [agencies, setAgencies] = useState([]);
  const [hotel, setHotel] = useState(null);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  useEffect(() => {
    if (user?.hotelId) {
      loadData();
    }
  }, [selectedMonth, selectedYear, user]);

  const loadData = () => {
    const monthBookings = getBookingsByMonth(selectedYear, selectedMonth, user.hotelId);
    setBookings(monthBookings.sort((a, b) => new Date(a.checkInDate) - new Date(b.checkInDate)));
    setStats(getMonthlyStats(selectedYear, selectedMonth, user.hotelId));
    setAgencies(getTravelAgenciesByHotel(user.hotelId));
    setHotel(getHotelById(user.hotelId));
  };

  const getAgencyName = (agencyId) => {
    const agency = agencies.find(a => a.id === agencyId);
    return agency ? agency.name : 'Direct Booking';
  };

  const getDaysInMonth = () => {
    return new Date(selectedYear, selectedMonth + 1, 0).getDate();
  };

  const getDailyOccupancy = () => {
    const daysInMonth = getDaysInMonth();
    const dailyData = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(selectedYear, selectedMonth, day);
      const occupiedRooms = bookings.reduce((total, booking) => {
        const checkIn = new Date(booking.checkInDate);
        const checkOut = new Date(booking.checkOutDate);
        checkIn.setHours(0, 0, 0, 0);
        checkOut.setHours(0, 0, 0, 0);
        
        if (date >= checkIn && date < checkOut) {
          return total + (parseInt(booking.numberOfRooms) || 0);
        }
        return total;
      }, 0);

      const totalRooms = hotel?.totalRooms || 0;
      const occupancyPercentage = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : 0;

      dailyData.push({
        day,
        date,
        occupiedRooms,
        totalRooms,
        occupancyPercentage,
      });
    }

    return dailyData;
  };

  const renderBookingItem = ({ item }) => {
    const balance = parseFloat(item.balance) || 0;
    
    return (
      <View style={styles.bookingCard}>
        <View style={styles.bookingHeader}>
          <Text style={styles.guestName}>{item.guestName}</Text>
          <Text style={styles.bookingDate}>
            {new Date(item.checkInDate).getDate()} - {new Date(item.checkOutDate).getDate()}
          </Text>
        </View>
        
        <View style={styles.bookingInfo}>
          <Text style={styles.agencyText}>{getAgencyName(item.travelAgencyId)}</Text>
          <Text style={styles.roomsText}>{item.numberOfRooms} Room(s)</Text>
        </View>

        <View style={styles.paymentRow}>
          <Text style={styles.paymentLabel}>Total: ₹{item.totalCost}</Text>
          <Text style={[styles.paymentLabel, balance > 0 && styles.balanceDue]}>
            Balance: ₹{balance}
          </Text>
        </View>
      </View>
    );
  };

  const dailyOccupancy = getDailyOccupancy();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Monthly Bookings</Text>
      </View>

      <View style={styles.filterContainer}>
        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Month</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {months.map((month, index) => (
              <TouchableOpacity
                key={month}
                style={[
                  styles.monthButton,
                  selectedMonth === index && styles.monthButtonActive,
                ]}
                onPress={() => setSelectedMonth(index)}
              >
                <Text style={[
                  styles.monthButtonText,
                  selectedMonth === index && styles.monthButtonTextActive,
                ]}>
                  {month.substring(0, 3)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Year</Text>
          <View style={styles.yearContainer}>
            {years.map((year) => (
              <TouchableOpacity
                key={year}
                style={[
                  styles.yearButton,
                  selectedYear === year && styles.yearButtonActive,
                ]}
                onPress={() => setSelectedYear(year)}
              >
                <Text style={[
                  styles.yearButtonText,
                  selectedYear === year && styles.yearButtonTextActive,
                ]}>
                  {year}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {stats && (
        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalBookings}</Text>
              <Text style={styles.statLabel}>Bookings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.occupancyPercentage}%</Text>
              <Text style={styles.statLabel}>Occupancy</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>₹{stats.totalRevenue.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Revenue</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.occupancySection}>
        <Text style={styles.sectionTitle}>Daily Occupancy</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.occupancyScroll}>
          {dailyOccupancy.map((day) => (
            <View 
              key={day.day} 
              style={[
                styles.dayCell,
                day.occupiedRooms > 0 && styles.dayCellOccupied,
              ]}
            >
              <Text style={styles.dayNumber}>{day.day}</Text>
              <Text style={styles.dayOccupancy}>{day.occupiedRooms}</Text>
              <Text style={styles.dayPercentage}>{day.occupancyPercentage}%</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.bookingsSection}>
        <Text style={styles.sectionTitle}>
          Bookings ({bookings.length})
        </Text>
        <FlatList
          data={bookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={50} color="#ccc" />
              <Text style={styles.emptyText}>No bookings for this month</Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4A90D9',
    padding: 20,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  filterContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerContainer: {
    marginBottom: 10,
  },
  pickerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  monthButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  monthButtonActive: {
    backgroundColor: '#4A90D9',
  },
  monthButtonText: {
    fontSize: 13,
    color: '#666',
  },
  monthButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  yearContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  yearButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  yearButtonActive: {
    backgroundColor: '#4A90D9',
  },
  yearButtonText: {
    fontSize: 13,
    color: '#666',
  },
  yearButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  statsCard: {
    backgroundColor: 'white',
    margin: 15,
    marginBottom: 0,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  occupancySection: {
    backgroundColor: 'white',
    margin: 15,
    marginBottom: 0,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  occupancyScroll: {
    flexGrow: 0,
  },
  dayCell: {
    width: 50,
    height: 70,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCellOccupied: {
    backgroundColor: '#4CAF5020',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  dayOccupancy: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 4,
  },
  dayPercentage: {
    fontSize: 10,
    color: '#666',
  },
  bookingsSection: {
    flex: 1,
    margin: 15,
    marginTop: 15,
  },
  listContainer: {
    paddingBottom: 20,
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  guestName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  bookingDate: {
    fontSize: 13,
    color: '#666',
  },
  bookingInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  agencyText: {
    fontSize: 12,
    color: '#666',
  },
  roomsText: {
    fontSize: 12,
    color: '#666',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 6,
  },
  paymentLabel: {
    fontSize: 12,
    color: '#666',
  },
  balanceDue: {
    color: '#f44336',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
  },
});
