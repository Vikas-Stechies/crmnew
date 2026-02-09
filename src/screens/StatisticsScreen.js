import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function StatisticsScreen() {
  const { user } = useAuth();
  const { getMonthlyStats, getYearlyStats, getAgencyStats, getHotelById } = useData();
  
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [stats, setStats] = useState(null);
  const [yearlyStats, setYearlyStats] = useState(null);
  const [agencyStats, setAgencyStats] = useState([]);
  const [hotel, setHotel] = useState(null);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  useEffect(() => {
    if (user?.hotelId) {
      loadStats();
    }
  }, [selectedPeriod, selectedMonth, selectedYear, user]);

  const loadStats = () => {
    setStats(getMonthlyStats(selectedYear, selectedMonth, user.hotelId));
    setYearlyStats(getYearlyStats(selectedYear, user.hotelId));
    setAgencyStats(getAgencyStats(user.hotelId));
    setHotel(getHotelById(user.hotelId));
  };

  const formatCurrency = (amount) => {
    return '₹' + (amount || 0).toLocaleString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Statistics</Text>
      </View>

      <View style={styles.periodSelector}>
        <TouchableOpacity
          style={[
            styles.periodButton,
            selectedPeriod === 'month' && styles.periodButtonActive,
          ]}
          onPress={() => setSelectedPeriod('month')}
        >
          <Text style={[
            styles.periodButtonText,
            selectedPeriod === 'month' && styles.periodButtonTextActive,
          ]}>
            Monthly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.periodButton,
            selectedPeriod === 'year' && styles.periodButtonActive,
          ]}
          onPress={() => setSelectedPeriod('year')}
        >
          <Text style={[
            styles.periodButtonText,
            selectedPeriod === 'year' && styles.periodButtonTextActive,
          ]}>
            Yearly
          </Text>
        </TouchableOpacity>
      </View>

      {selectedPeriod === 'month' && (
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {months.map((month, index) => (
              <TouchableOpacity
                key={month}
                style={[
                  styles.filterButton,
                  selectedMonth === index && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedMonth(index)}
              >
                <Text style={[
                  styles.filterButtonText,
                  selectedMonth === index && styles.filterButtonTextActive,
                ]}>
                  {month}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.filterContainer}>
        <View style={styles.yearSelector}>
          {[selectedYear - 1, selectedYear, selectedYear + 1].map((year) => (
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

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {hotel && (
          <View style={styles.hotelCard}>
            <Ionicons name="business" size={30} color="#4A90D9" />
            <View style={styles.hotelInfo}>
              <Text style={styles.hotelName}>{hotel.name}</Text>
              <Text style={styles.hotelDetails}>{hotel.totalRooms} Total Rooms</Text>
            </View>
          </View>
        )}

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#4A90D920' }]}>
              <Ionicons name="calendar" size={24} color="#4A90D9" />
            </View>
            <Text style={styles.statValue}>
              {selectedPeriod === 'month' ? stats?.totalBookings : yearlyStats?.totalBookings}
            </Text>
            <Text style={styles.statLabel}>
              {selectedPeriod === 'month' ? 'Monthly Bookings' : 'Yearly Bookings'}
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#4CAF5020' }]}>
              <Ionicons name="cash" size={24} color="#4CAF50" />
            </View>
            <Text style={styles.statValue}>
              {formatCurrency(selectedPeriod === 'month' ? stats?.totalRevenue : yearlyStats?.totalRevenue)}
            </Text>
            <Text style={styles.statLabel}>
              {selectedPeriod === 'month' ? 'Monthly Revenue' : 'Yearly Revenue'}
            </Text>
          </View>
        </View>

        {selectedPeriod === 'month' && stats && (
          <View style={styles.detailCard}>
            <Text style={styles.detailTitle}>Monthly Details</Text>
            
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Occupancy Rate</Text>
                <Text style={styles.detailValue}>{stats.occupancyPercentage}%</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Room Nights</Text>
                <Text style={styles.detailValue}>{stats.totalOccupiedRooms}</Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressLabel}>
                <Text style={styles.progressText}>Occupancy</Text>
                <Text style={styles.progressText}>{stats.occupancyPercentage}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${Math.min(parseFloat(stats.occupancyPercentage), 100)}%` }
                  ]} 
                />
              </View>
            </View>
          </View>
        )}

        <View style={styles.agencySection}>
          <Text style={styles.sectionTitle}>Travel Agency Performance</Text>
          
          {agencyStats.length === 0 ? (
            <View style={styles.emptyAgency}>
              <Text style={styles.emptyText}>No agency data available</Text>
            </View>
          ) : (
            agencyStats.map((agency) => (
              <View key={agency.agencyId} style={styles.agencyCard}>
                <View style={styles.agencyHeader}>
                  <View style={styles.agencyIcon}>
                    <Ionicons name="business" size={20} color="#4A90D9" />
                  </View>
                  <Text style={styles.agencyName}>{agency.agencyName}</Text>
                </View>
                
                <View style={styles.agencyStats}>
                  <View style={styles.agencyStat}>
                    <Text style={styles.agencyStatValue}>{agency.totalBookings}</Text>
                    <Text style={styles.agencyStatLabel}>Bookings</Text>
                  </View>
                  <View style={styles.agencyStat}>
                    <Text style={styles.agencyStatValue}>
                      {formatCurrency(agency.totalRevenue)}
                    </Text>
                    <Text style={styles.agencyStatLabel}>Revenue</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <Ionicons name="trending-up" size={20} color="#4CAF50" />
            <Text style={styles.summaryText}>
              {selectedPeriod === 'month' 
                ? `Performance for ${months[selectedMonth]} ${selectedYear}`
                : `Annual performance for ${selectedYear}`
              }
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Ionicons name="information-circle" size={20} color="#4A90D9" />
            <Text style={styles.summaryText}>
              Data includes all confirmed bookings
            </Text>
          </View>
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
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#4A90D9',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#fff',
  },
  filterContainer: {
    backgroundColor: 'white',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#4A90D9',
  },
  filterButtonText: {
    fontSize: 13,
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  yearSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  yearButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  yearButtonActive: {
    backgroundColor: '#4A90D9',
  },
  yearButtonText: {
    fontSize: 14,
    color: '#666',
  },
  yearButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  hotelCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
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
  statsGrid: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 15,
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
    width: 45,
    height: 45,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  detailCard: {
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
  detailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90D9',
  },
  progressContainer: {
    marginTop: 5,
  },
  progressLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 13,
    color: '#666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  agencySection: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  emptyAgency: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  agencyCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  agencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  agencyIcon: {
    width: 35,
    height: 35,
    borderRadius: 17,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  agencyName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  agencyStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  agencyStat: {
    flex: 1,
    alignItems: 'center',
  },
  agencyStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A90D9',
  },
  agencyStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 13,
    color: '#555',
    marginLeft: 10,
  },
});
