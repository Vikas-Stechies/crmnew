import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';

export default function CheckinCheckoutScreen({ navigation, route }) {
  const { type, bookings } = route.params;
  const { getTravelAgenciesByHotel } = useData();

  const getAgencyName = (agencyId, hotelId) => {
    const agencies = getTravelAgenciesByHotel(hotelId);
    const agency = agencies.find(a => a.id === agencyId);
    return agency ? agency.name : 'Direct Booking';
  };

  const getStatusColor = () => {
    return type === 'checkin' ? '#4CAF50' : '#f44336';
  };

  const renderBookingItem = ({ item }) => {
    const balance = parseFloat(item.balance) || 0;
    
    return (
      <View style={styles.bookingCard}>
        <View style={styles.bookingHeader}>
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]} />
          <Text style={styles.guestName}>{item.guestName}</Text>
        </View>

        <View style={styles.bookingDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="business-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              {getAgencyName(item.travelAgencyId, item.hotelId)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="bed-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.numberOfRooms} Room(s)</Text>
          </View>

          <View style={styles.dateRow}>
            <View style={styles.dateItem}>
              <Ionicons name="log-in-outline" size={16} color="#4CAF50" />
              <Text style={styles.detailText}>
                Check-in: {new Date(item.checkInDate).toLocaleDateString()}
              </Text>
            </View>
          </View>

          <View style={styles.dateRow}>
            <View style={styles.dateItem}>
              <Ionicons name="log-out-outline" size={16} color="#f44336" />
              <Text style={styles.detailText}>
                Check-out: {new Date(item.checkOutDate).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.paymentInfo}>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Total Cost:</Text>
            <Text style={styles.paymentValue}>₹{item.totalCost}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Balance:</Text>
            <Text style={[
              styles.paymentValue, 
              balance > 0 && styles.balanceDue
            ]}>
              ₹{balance}
            </Text>
          </View>
        </View>

        {item.comments && (
          <View style={styles.commentsSection}>
            <Text style={styles.commentsLabel}>Comments:</Text>
            <Text style={styles.commentsText}>{item.comments}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: getStatusColor() }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {type === 'checkin' ? 'Today\'s Check-ins' : 'Today\'s Check-outs'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.statsBar}>
        <Ionicons 
          name={type === 'checkin' ? 'log-in' : 'log-out'} 
          size={24} 
          color={getStatusColor()} 
        />
        <Text style={styles.statsText}>
          {bookings.length} {type === 'checkin' ? 'Guest(s) Arriving' : 'Guest(s) Departing'}
        </Text>
      </View>

      <FlatList
        data={bookings}
        renderItem={renderBookingItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons 
              name={type === 'checkin' ? 'enter-outline' : 'exit-outline'} 
              size={60} 
              color="#ccc" 
            />
            <Text style={styles.emptyText}>
              No {type === 'checkin' ? 'check-ins' : 'check-outs'} today
            </Text>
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
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  statsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  listContainer: {
    padding: 15,
    paddingBottom: 30,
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
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 4,
    height: 24,
    borderRadius: 2,
    marginRight: 10,
  },
  guestName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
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
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 8,
  },
  dateRow: {
    marginBottom: 6,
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
  commentsSection: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  commentsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  commentsText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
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
  },
});
