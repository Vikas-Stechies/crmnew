import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function BookingFormScreen({ navigation, route }) {
  const { user } = useAuth();
  const { addBooking, updateBooking, getTravelAgenciesByHotel } = useData();
  const editingBooking = route.params?.booking;
  
  const [agencies, setAgencies] = useState([]);
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);
  
  const [formData, setFormData] = useState({
    guestName: '',
    travelAgencyId: '',
    checkInDate: new Date(),
    checkOutDate: new Date(Date.now() + 86400000),
    numberOfRooms: '1',
    roomRent: '',
    addOns: '',
    totalCost: '0',
    receipt: '',
    balance: '0',
    comments: '',
  });

  useEffect(() => {
    setAgencies(getTravelAgenciesByHotel(user?.hotelId));
    
    if (editingBooking) {
      setFormData({
        guestName: editingBooking.guestName,
        travelAgencyId: editingBooking.travelAgencyId || '',
        checkInDate: new Date(editingBooking.checkInDate),
        checkOutDate: new Date(editingBooking.checkOutDate),
        numberOfRooms: editingBooking.numberOfRooms.toString(),
        roomRent: editingBooking.roomRent.toString(),
        addOns: editingBooking.addOns?.toString() || '',
        totalCost: editingBooking.totalCost.toString(),
        receipt: editingBooking.receipt?.toString() || '',
        balance: editingBooking.balance?.toString() || '0',
        comments: editingBooking.comments || '',
      });
    }
  }, []);

  useEffect(() => {
    calculateTotals();
  }, [formData.roomRent, formData.addOns, formData.numberOfRooms, formData.receipt]);

  const calculateTotals = () => {
    const roomRent = parseFloat(formData.roomRent) || 0;
    const addOns = parseFloat(formData.addOns) || 0;
    const numberOfRooms = parseInt(formData.numberOfRooms) || 1;
    const receipt = parseFloat(formData.receipt) || 0;
    
    const checkIn = new Date(formData.checkInDate);
    const checkOut = new Date(formData.checkOutDate);
    const nights = Math.max(1, Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)));
    
    const totalCost = (roomRent * numberOfRooms * nights) + addOns;
    const balance = totalCost - receipt;
    
    setFormData(prev => ({
      ...prev,
      totalCost: totalCost.toString(),
      balance: balance.toString(),
    }));
  };

  const handleDateChange = (event, selectedDate, type) => {
    if (type === 'checkIn') {
      setShowCheckInPicker(Platform.OS === 'ios');
      if (selectedDate) {
        setFormData({ ...formData, checkInDate: selectedDate });
        if (selectedDate >= formData.checkOutDate) {
          const nextDay = new Date(selectedDate);
          nextDay.setDate(nextDay.getDate() + 1);
          setFormData(prev => ({ ...prev, checkInDate: selectedDate, checkOutDate: nextDay }));
        }
      }
    } else {
      setShowCheckOutPicker(Platform.OS === 'ios');
      if (selectedDate) {
        if (selectedDate > formData.checkInDate) {
          setFormData({ ...formData, checkOutDate: selectedDate });
        } else {
          Alert.alert('Invalid Date', 'Check-out date must be after check-in date');
        }
      }
    }
  };

  const handleSave = async () => {
    if (!formData.guestName || !formData.roomRent) {
      Alert.alert('Error', 'Please fill in guest name and room rent');
      return;
    }

    const bookingData = {
      guestName: formData.guestName,
      travelAgencyId: formData.travelAgencyId || null,
      checkInDate: formData.checkInDate.toISOString(),
      checkOutDate: formData.checkOutDate.toISOString(),
      numberOfRooms: parseInt(formData.numberOfRooms) || 1,
      roomRent: parseFloat(formData.roomRent) || 0,
      addOns: parseFloat(formData.addOns) || 0,
      totalCost: parseFloat(formData.totalCost) || 0,
      receipt: parseFloat(formData.receipt) || 0,
      balance: parseFloat(formData.balance) || 0,
      comments: formData.comments,
    };

    let result;
    if (editingBooking) {
      result = await updateBooking(editingBooking.id, bookingData, editingBooking);
    } else {
      result = await addBooking(bookingData);
    }

    if (result.success) {
      Alert.alert(
        'Success',
        editingBooking ? 'Booking updated successfully' : 'Booking created successfully',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } else {
      Alert.alert('Error', result.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {editingBooking ? 'Edit Booking' : 'New Booking'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Guest Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Guest Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.guestName}
              onChangeText={(text) => setFormData({ ...formData, guestName: text })}
              placeholder="Enter guest name"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Travel Agency</Text>
            <View style={styles.agencyList}>
              <TouchableOpacity
                style={[
                  styles.agencyButton,
                  !formData.travelAgencyId && styles.agencyButtonActive,
                ]}
                onPress={() => setFormData({ ...formData, travelAgencyId: '' })}
              >
                <Text style={[!formData.travelAgencyId && styles.agencyButtonTextActive]}>
                  Direct Booking
                </Text>
              </TouchableOpacity>
              {agencies.map((agency) => (
                <TouchableOpacity
                  key={agency.id}
                  style={[
                    styles.agencyButton,
                    formData.travelAgencyId === agency.id && styles.agencyButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, travelAgencyId: agency.id })}
                >
                  <Text style={[formData.travelAgencyId === agency.id && styles.agencyButtonTextActive]}>
                    {agency.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Dates</Text>
          
          <View style={styles.dateContainer}>
            <TouchableOpacity 
              style={styles.dateButton}
              onPress={() => setShowCheckInPicker(true)}
            >
              <Text style={styles.dateLabel}>Check-in Date</Text>
              <Text style={styles.dateValue}>
                {formData.checkInDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.dateButton}
              onPress={() => setShowCheckOutPicker(true)}
            >
              <Text style={styles.dateLabel}>Check-out Date</Text>
              <Text style={styles.dateValue}>
                {formData.checkOutDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          </View>

          {showCheckInPicker && (
            <DateTimePicker
              value={formData.checkInDate}
              mode="date"
              display="default"
              onChange={(e, date) => handleDateChange(e, date, 'checkIn')}
              minimumDate={new Date()}
            />
          )}

          {showCheckOutPicker && (
            <DateTimePicker
              value={formData.checkOutDate}
              mode="date"
              display="default"
              onChange={(e, date) => handleDateChange(e, date, 'checkOut')}
              minimumDate={new Date(formData.checkInDate.getTime() + 86400000)}
            />
          )}
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Room & Pricing</Text>
          
          <View style={styles.rowInputs}>
            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>No. of Rooms</Text>
              <TextInput
                style={styles.input}
                value={formData.numberOfRooms}
                onChangeText={(text) => setFormData({ ...formData, numberOfRooms: text })}
                keyboardType="numeric"
                placeholder="1"
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>Room Rent (₹) *</Text>
              <TextInput
                style={styles.input}
                value={formData.roomRent}
                onChangeText={(text) => setFormData({ ...formData, roomRent: text })}
                keyboardType="decimal-pad"
                placeholder="0.00"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Add-ons (₹)</Text>
            <TextInput
              style={styles.input}
              value={formData.addOns}
              onChangeText={(text) => setFormData({ ...formData, addOns: text })}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Payment Details</Text>
          
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Cost:</Text>
              <Text style={styles.summaryValue}>₹{formData.totalCost}</Text>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Receipt / Advance (₹)</Text>
            <TextInput
              style={styles.input}
              value={formData.receipt}
              onChangeText={(text) => setFormData({ ...formData, receipt: text })}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Balance:</Text>
              <Text style={[
                styles.summaryValue,
                parseFloat(formData.balance) > 0 && styles.balanceDue
              ]}>
                ₹{formData.balance}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Additional Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Comments</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.comments}
              onChangeText={(text) => setFormData({ ...formData, comments: text })}
              placeholder="Add any special requests or notes..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {editingBooking ? 'Update Booking' : 'Create Booking'}
          </Text>
        </TouchableOpacity>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  formSection: {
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
    marginBottom: 15,
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  agencyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  agencyButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fafafa',
  },
  agencyButtonActive: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  agencyButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  dateContainer: {
    flexDirection: 'row',
    gap: 15,
  },
  dateButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fafafa',
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 15,
  },
  summaryCard: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  balanceDue: {
    color: '#f44336',
  },
  saveButton: {
    backgroundColor: '#4A90D9',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
