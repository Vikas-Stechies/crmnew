import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function BookingsScreen({ navigation }) {
  const { user, canDeleteBookings } = useAuth();
  const { getBookingsByHotel, deleteBooking, getTravelAgenciesByHotel } = useData();
  const [bookings, setBookings] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const hotelBookings = getBookingsByHotel(user?.hotelId);
    setBookings(hotelBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    setAgencies(getTravelAgenciesByHotel(user?.hotelId));
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
    setRefreshing(false);
  };

  const getAgencyName = (agencyId) => {
    const agency = agencies.find(a => a.id === agencyId);
    return agency ? agency.name : 'Direct Booking';
  };

  const handleEdit = (booking) => {
    navigation.navigate('BookingForm', { booking });
  };

  const handleDelete = (booking) => {
    if (!canDeleteBookings()) {
      Alert.alert('Permission Denied', 'Only owners can delete bookings');
      return;
    }

    Alert.alert(
      'Delete Booking',
      `Are you sure you want to delete the booking for "${booking.guestName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            const result = await deleteBooking(booking.id);
            if (result.success) {
              loadData();
            } else {
              Alert.alert('Error', result.message);
            }
          }
        },
      ]
    );
  };

  const getStatusColor = (checkIn, checkOut) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkInDate = new Date(checkIn);
    checkInDate.setHours(0, 0, 0, 0);
    const checkOutDate = new Date(checkOut);
    checkOutDate.setHours(0, 0, 0, 0);

    if (today < checkInDate) return '#FF9800';
    if (today >= checkInDate && today <= checkOutDate) return '#4CAF50';
    return '#9E9E9E';
  };

  const getStatusText = (checkIn, checkOut) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkInDate = new Date(checkIn);
    checkInDate.setHours(0, 0, 0, 0);
    const checkOutDate = new Date(checkOut);
    checkOutDate.setHours(0, 0, 0, 0);

    if (today < checkInDate) return 'Upcoming';
    if (today >= checkInDate && today <= checkOutDate) return 'Active';
    return 'Completed';
  };

  const renderBookingItem = ({ item }) => {
    const statusColor = getStatusColor(item.checkInDate, item.checkOutDate);
    const statusText = getStatusText(item.checkInDate, item.checkOutDate);
    const balance = parseFloat(item.balance) || 0;

    return (
      <View style={styles.bookingCard}>
        <View style={styles.bookingHeader}>
          <Text style={styles.guestName}>{item.guestName}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
          </View>
        </View>

        <View style={styles.bookingDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="business-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{getAgencyName(item.travelAgencyId)}</Text>
          </View>

          <View style={styles.dateRow}>
            <View style={styles.dateItem}>
              <Ionicons name="log-in-outline" size={16} color="#4CAF50" />
              <Text style={styles.detailText}>
                {new Date(item.checkInDate).toLocaleDateString()}
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={16} color="#999" />
            <View style={styles.dateItem}>
              <Ionicons name="log-out-outline" size={16} color="#f44336" />
              <Text style={styles.detailText}>
                {new Date(item.checkOutDate).toLocaleDateString()}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="bed-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.numberOfRooms} Room(s)</Text>
          </View>
        </View>

        <View style={styles.paymentInfo}>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Total Cost:</Text>
            <Text style={styles.paymentValue}>₹{item.totalCost}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Receipt:</Text>
            <Text style={styles.paymentValue}>₹{item.receipt || 0}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Balance:</Text>
            <Text style={[
              styles.paymentValue, 
              balance > 0 && styles.balanceDue
            ]}>₹{balance}</Text>
          </View>
        </View>

        <View style={styles.bookingActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]} 
            onPress={() => handleEdit(item)}
          >
            <Ionicons name="create-outline" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          
          {canDeleteBookings() && (
            <TouchableOpacity 
              style={[styles.actionButton, styles.deleteButton]} 
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookings</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('BookingForm')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={bookings}
        renderItem={renderBookingItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No bookings found</Text>
            <TouchableOpacity 
              style={styles.createButton}
              onPress={() => navigation.navigate('BookingForm')}
            >
              <Text style={styles.createButtonText}>Create New Booking</Text>
            </TouchableOpacity>
          </View>
        }
      />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 15,
    paddingBottom: 80,
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  guestName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bookingDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  paymentLabel: {
    fontSize: 13,
    color: '#666',
  },
  paymentValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  balanceDue: {
    color: '#f44336',
  },
  bookingActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 5,
  },
  editButton: {
    backgroundColor: '#4A90D9',
  },
  deleteButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#4A90D9',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
