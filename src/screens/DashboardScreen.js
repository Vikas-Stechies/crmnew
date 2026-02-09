import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function DashboardScreen({ navigation }) {
  const { user, logout, canDeleteBookings } = useAuth();
  const { getTodayCheckins, getTodayCheckouts, getHotelById } = useData();
  const [checkins, setCheckins] = useState([]);
  const [checkouts, setCheckouts] = useState([]);
  const [hotel, setHotel] = useState(null);

  useEffect(() => {
    if (user?.hotelId) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = () => {
    const hotelData = getHotelById(user.hotelId);
    setHotel(hotelData);
    setCheckins(getTodayCheckins(user.hotelId));
    setCheckouts(getTodayCheckouts(user.hotelId));
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout },
      ]
    );
  };

  const navigateToCheckins = () => {
    navigation.navigate('CheckinCheckout', { type: 'checkin', bookings: checkins });
  };

  const navigateToCheckouts = () => {
    navigation.navigate('CheckinCheckout', { type: 'checkout', bookings: checkouts });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {hotel && (
          <View style={styles.hotelCard}>
            <Ionicons name="business" size={30} color="#4A90D9" />
            <View style={styles.hotelInfo}>
              <Text style={styles.hotelName}>{hotel.name}</Text>
              <Text style={styles.hotelDetails}>{hotel.totalRooms} Rooms</Text>
            </View>
          </View>
        )}

        <View style={styles.roleCard}>
          <View style={[styles.roleBadge, { backgroundColor: canDeleteBookings() ? '#4CAF5020' : '#FF980020' }]}>
            <Text style={[styles.roleText, { color: canDeleteBookings() ? '#4CAF50' : '#FF9800' }]}>
              {user?.role?.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.roleDescription}>
            {canDeleteBookings() 
              ? 'Full access including delete permissions' 
              : 'All access except delete permissions'}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Today's Overview</Text>
        
        <View style={styles.statsContainer}>
          <TouchableOpacity style={styles.statCard} onPress={navigateToCheckins}>
            <View style={[styles.statIcon, { backgroundColor: '#4CAF5020' }]}>
              <Ionicons name="log-in" size={28} color="#4CAF50" />
            </View>
            <Text style={styles.statNumber}>{checkins.length}</Text>
            <Text style={styles.statLabel}>Check-ins Today</Text>
            <View style={styles.viewMore}>
              <Text style={styles.viewMoreText}>View Details</Text>
              <Ionicons name="chevron-forward" size={16} color="#4A90D9" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statCard} onPress={navigateToCheckouts}>
            <View style={[styles.statIcon, { backgroundColor: '#f4433620' }]}>
              <Ionicons name="log-out" size={28} color="#f44336" />
            </View>
            <Text style={styles.statNumber}>{checkouts.length}</Text>
            <Text style={styles.statLabel}>Check-outs Today</Text>
            <View style={styles.viewMore}>
              <Text style={styles.viewMoreText}>View Details</Text>
              <Ionicons name="chevron-forward" size={16} color="#4A90D9" />
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('BookingForm')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#4A90D920' }]}>
              <Ionicons name="add-circle" size={24} color="#4A90D9" />
            </View>
            <Text style={styles.actionText}>New Booking</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('AgencyForm')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#9C27B020' }]}>
              <Ionicons name="business" size={24} color="#9C27B0" />
            </View>
            <Text style={styles.actionText}>Add Agency</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Bookings')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FF980020' }]}>
              <Ionicons name="list" size={24} color="#FF9800" />
            </View>
            <Text style={styles.actionText}>All Bookings</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Stats')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#4CAF5020' }]}>
              <Ionicons name="bar-chart" size={24} color="#4CAF50" />
            </View>
            <Text style={styles.actionText}>Statistics</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color="#4A90D9" />
          <Text style={styles.infoText}>
            Use the tabs below to navigate between Dashboard, Bookings, Travel Agencies, Monthly View, and Statistics.
          </Text>
        </View>
      </ScrollView>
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
  welcomeText: {
    fontSize: 14,
    color: '#e0e0e0',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  logoutButton: {
    padding: 5,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  hotelCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  hotelInfo: {
    marginLeft: 15,
  },
  hotelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  hotelDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  roleCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
  },
  roleText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  roleDescription: {
    flex: 1,
    fontSize: 13,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  viewMore: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  viewMoreText: {
    fontSize: 12,
    color: '#4A90D9',
    marginRight: 2,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  actionCard: {
    width: '47%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 45,
    height: 45,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#555',
    marginLeft: 10,
    lineHeight: 18,
  },
});
