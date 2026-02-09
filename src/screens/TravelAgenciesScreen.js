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

export default function TravelAgenciesScreen({ navigation }) {
  const { user, canDeleteBookings } = useAuth();
  const { getTravelAgenciesByHotel, deleteTravelAgency } = useData();
  const [agencies, setAgencies] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAgencies();
  }, []);

  const loadAgencies = () => {
    setAgencies(getTravelAgenciesByHotel(user?.hotelId));
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAgencies();
    setRefreshing(false);
  };

  const handleEdit = (agency) => {
    navigation.navigate('AgencyForm', { agency });
  };

  const handleDelete = (agency) => {
    if (!canDeleteBookings()) {
      Alert.alert('Permission Denied', 'Only owners can delete travel agencies');
      return;
    }

    Alert.alert(
      'Delete Agency',
      `Are you sure you want to delete "${agency.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            const result = await deleteTravelAgency(agency.id);
            if (result.success) {
              loadAgencies();
            } else {
              Alert.alert('Error', result.message);
            }
          }
        },
      ]
    );
  };

  const renderAgencyItem = ({ item }) => (
    <View style={styles.agencyCard}>
      <View style={styles.agencyHeader}>
        <View style={styles.agencyIcon}>
          <Ionicons name="business" size={28} color="#4A90D9" />
        </View>
        <View style={styles.agencyInfo}>
          <Text style={styles.agencyName}>{item.name}</Text>
          {item.contactPerson && (
            <Text style={styles.agencyDetail}>{item.contactPerson}</Text>
          )}
        </View>
      </View>

      <View style={styles.agencyDetails}>
        {item.phone && (
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.phone}</Text>
          </View>
        )}
        {item.email && (
          <View style={styles.detailRow}>
            <Ionicons name="mail-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.email}</Text>
          </View>
        )}
        {item.address && (
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.address}</Text>
          </View>
        )}
        {item.commissionRate && (
          <View style={styles.detailRow}>
            <Ionicons name="percent-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{item.commissionRate}% Commission</Text>
          </View>
        )}
      </View>

      <View style={styles.agencyActions}>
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Travel Agencies</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AgencyForm')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={agencies}
        renderItem={renderAgencyItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No travel agencies added yet</Text>
            <TouchableOpacity 
              style={styles.createButton}
              onPress={() => navigation.navigate('AgencyForm')}
            >
              <Text style={styles.createButtonText}>Add Travel Agency</Text>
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
  agencyCard: {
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
  agencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  agencyIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  agencyInfo: {
    flex: 1,
  },
  agencyName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  agencyDetail: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  agencyDetails: {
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
  agencyActions: {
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
