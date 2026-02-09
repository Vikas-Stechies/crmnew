import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const { user } = useAuth();
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [travelAgencies, setTravelAgencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [hotelsData, bookingsData, agenciesData] = await Promise.all([
        AsyncStorage.getItem('hotels'),
        AsyncStorage.getItem('bookings'),
        AsyncStorage.getItem('travelAgencies'),
      ]);
      
      setHotels(hotelsData ? JSON.parse(hotelsData) : []);
      setBookings(bookingsData ? JSON.parse(bookingsData) : []);
      setTravelAgencies(agenciesData ? JSON.parse(agenciesData) : []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setLoading(false);
  };

  // Hotel operations
  const addHotel = async (hotelData) => {
    try {
      const newHotel = {
        id: uuidv4(),
        ...hotelData,
        createdAt: new Date().toISOString(),
      };
      const updatedHotels = [...hotels, newHotel];
      await AsyncStorage.setItem('hotels', JSON.stringify(updatedHotels));
      setHotels(updatedHotels);
      return { success: true, hotel: newHotel };
    } catch (error) {
      return { success: false, message: 'Failed to add hotel' };
    }
  };

  const updateHotel = async (hotelId, hotelData) => {
    try {
      const updatedHotels = hotels.map(h => 
        h.id === hotelId ? { ...h, ...hotelData } : h
      );
      await AsyncStorage.setItem('hotels', JSON.stringify(updatedHotels));
      setHotels(updatedHotels);
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to update hotel' };
    }
  };

  const deleteHotel = async (hotelId) => {
    try {
      const updatedHotels = hotels.filter(h => h.id !== hotelId);
      await AsyncStorage.setItem('hotels', JSON.stringify(updatedHotels));
      setHotels(updatedHotels);
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to delete hotel' };
    }
  };

  const getHotelById = (hotelId) => {
    return hotels.find(h => h.id === hotelId);
  };

  // Booking operations
  const addBooking = async (bookingData) => {
    try {
      const newBooking = {
        id: uuidv4(),
        ...bookingData,
        hotelId: user?.hotelId,
        createdBy: user?.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updatedBookings = [...bookings, newBooking];
      await AsyncStorage.setItem('bookings', JSON.stringify(updatedBookings));
      setBookings(updatedBookings);
      return { success: true, booking: newBooking };
    } catch (error) {
      return { success: false, message: 'Failed to add booking' };
    }
  };

  const updateBooking = async (bookingId, bookingData, originalBooking = null) => {
    try {
      const updatedBookings = bookings.map(b => 
        b.id === bookingId ? { ...b, ...bookingData, updatedAt: new Date().toISOString() } : b
      );
      await AsyncStorage.setItem('bookings', JSON.stringify(updatedBookings));
      setBookings(updatedBookings);
      
      // Send email notification if booking was modified
      if (originalBooking) {
        await sendBookingUpdateEmail(originalBooking, { ...originalBooking, ...bookingData });
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to update booking' };
    }
  };

  const deleteBooking = async (bookingId) => {
    try {
      const updatedBookings = bookings.filter(b => b.id !== bookingId);
      await AsyncStorage.setItem('bookings', JSON.stringify(updatedBookings));
      setBookings(updatedBookings);
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to delete booking' };
    }
  };

  const getBookingById = (bookingId) => {
    return bookings.find(b => b.id === bookingId);
  };

  const getBookingsByHotel = (hotelId) => {
    return bookings.filter(b => b.hotelId === hotelId);
  };

  const getBookingsByDateRange = (startDate, endDate, hotelId) => {
    return bookings.filter(b => {
      const checkIn = new Date(b.checkInDate);
      const checkOut = new Date(b.checkOutDate);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return b.hotelId === hotelId && checkIn <= end && checkOut >= start;
    });
  };

  const getTodayCheckins = (hotelId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return bookings.filter(b => {
      const checkIn = new Date(b.checkInDate);
      checkIn.setHours(0, 0, 0, 0);
      return b.hotelId === hotelId && checkIn.getTime() === today.getTime();
    });
  };

  const getTodayCheckouts = (hotelId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return bookings.filter(b => {
      const checkOut = new Date(b.checkOutDate);
      checkOut.setHours(0, 0, 0, 0);
      return b.hotelId === hotelId && checkOut.getTime() === today.getTime();
    });
  };

  const getBookingsByMonth = (year, month, hotelId) => {
    return bookings.filter(b => {
      const checkIn = new Date(b.checkInDate);
      return b.hotelId === hotelId && 
             checkIn.getFullYear() === year && 
             checkIn.getMonth() === month;
    });
  };

  // Travel Agency operations
  const addTravelAgency = async (agencyData) => {
    try {
      const newAgency = {
        id: uuidv4(),
        ...agencyData,
        hotelId: user?.hotelId,
        createdAt: new Date().toISOString(),
      };
      const updatedAgencies = [...travelAgencies, newAgency];
      await AsyncStorage.setItem('travelAgencies', JSON.stringify(updatedAgencies));
      setTravelAgencies(updatedAgencies);
      return { success: true, agency: newAgency };
    } catch (error) {
      return { success: false, message: 'Failed to add travel agency' };
    }
  };

  const updateTravelAgency = async (agencyId, agencyData) => {
    try {
      const updatedAgencies = travelAgencies.map(a => 
        a.id === agencyId ? { ...a, ...agencyData } : a
      );
      await AsyncStorage.setItem('travelAgencies', JSON.stringify(updatedAgencies));
      setTravelAgencies(updatedAgencies);
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to update travel agency' };
    }
  };

  const deleteTravelAgency = async (agencyId) => {
    try {
      const updatedAgencies = travelAgencies.filter(a => a.id !== agencyId);
      await AsyncStorage.setItem('travelAgencies', JSON.stringify(updatedAgencies));
      setTravelAgencies(updatedAgencies);
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to delete travel agency' };
    }
  };

  const getTravelAgenciesByHotel = (hotelId) => {
    return travelAgencies.filter(a => a.hotelId === hotelId);
  };

  // Email notification simulation
  const sendBookingUpdateEmail = async (originalBooking, updatedBooking) => {
    const hotel = getHotelById(user?.hotelId);
    if (!hotel) return;

    const emailData = {
      to: hotel.ownerEmail || hotel.email,
      subject: `Booking Updated - ${updatedBooking.guestName}`,
      body: `
Booking has been modified.

PREVIOUS BOOKING DETAILS:
Guest: ${originalBooking.guestName}
Check-in: ${new Date(originalBooking.checkInDate).toLocaleDateString()}
Check-out: ${new Date(originalBooking.checkOutDate).toLocaleDateString()}
Rooms: ${originalBooking.numberOfRooms}
Room Rent: ₹${originalBooking.roomRent}
Add-ons: ₹${originalBooking.addOns || 0}
Total Cost: ₹${originalBooking.totalCost}
Receipt: ₹${originalBooking.receipt || 0}
Balance: ₹${originalBooking.balance || 0}

UPDATED BOOKING DETAILS:
Guest: ${updatedBooking.guestName}
Check-in: ${new Date(updatedBooking.checkInDate).toLocaleDateString()}
Check-out: ${new Date(updatedBooking.checkOutDate).toLocaleDateString()}
Rooms: ${updatedBooking.numberOfRooms}
Room Rent: ₹${updatedBooking.roomRent}
Add-ons: ₹${updatedBooking.addOns || 0}
Total Cost: ₹${updatedBooking.totalCost}
Receipt: ₹${updatedBooking.receipt || 0}
Balance: ₹${updatedBooking.balance || 0}
Comments: ${updatedBooking.comments || 'N/A'}

Modified by: ${user?.name}
Modified at: ${new Date().toLocaleString()}
      `,
    };

    console.log('Email notification:', emailData);
    // In a real app, you would send this to a backend API
  };

  // Statistics
  const getMonthlyStats = (year, month, hotelId) => {
    const monthBookings = getBookingsByMonth(year, month, hotelId);
    const hotel = getHotelById(hotelId);
    const totalRooms = hotel?.totalRooms || 0;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    let totalRevenue = 0;
    let totalOccupiedRooms = 0;
    
    monthBookings.forEach(booking => {
      totalRevenue += parseFloat(booking.totalCost) || 0;
      const checkIn = new Date(booking.checkInDate);
      const checkOut = new Date(booking.checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      totalOccupiedRooms += (parseInt(booking.numberOfRooms) || 0) * nights;
    });
    
    const maxPossibleOccupancy = totalRooms * daysInMonth;
    const occupancyPercentage = maxPossibleOccupancy > 0 
      ? ((totalOccupiedRooms / maxPossibleOccupancy) * 100).toFixed(2)
      : 0;
    
    return {
      totalBookings: monthBookings.length,
      totalRevenue,
      totalOccupiedRooms,
      occupancyPercentage,
      maxPossibleOccupancy,
    };
  };

  const getYearlyStats = (year, hotelId) => {
    const yearBookings = bookings.filter(b => {
      const checkIn = new Date(b.checkInDate);
      return b.hotelId === hotelId && checkIn.getFullYear() === year;
    });
    
    let totalRevenue = 0;
    yearBookings.forEach(booking => {
      totalRevenue += parseFloat(booking.totalCost) || 0;
    });
    
    return {
      totalBookings: yearBookings.length,
      totalRevenue,
    };
  };

  const getAgencyStats = (hotelId) => {
    const agencies = getTravelAgenciesByHotel(hotelId);
    const hotelBookings = getBookingsByHotel(hotelId);
    
    return agencies.map(agency => {
      const agencyBookings = hotelBookings.filter(b => b.travelAgencyId === agency.id);
      const totalRevenue = agencyBookings.reduce((sum, b) => sum + (parseFloat(b.totalCost) || 0), 0);
      
      return {
        agencyId: agency.id,
        agencyName: agency.name,
        totalBookings: agencyBookings.length,
        totalRevenue,
      };
    });
  };

  return (
    <DataContext.Provider value={{
      hotels,
      bookings,
      travelAgencies,
      loading,
      addHotel,
      updateHotel,
      deleteHotel,
      getHotelById,
      addBooking,
      updateBooking,
      deleteBooking,
      getBookingById,
      getBookingsByHotel,
      getBookingsByDateRange,
      getTodayCheckins,
      getTodayCheckouts,
      getBookingsByMonth,
      addTravelAgency,
      updateTravelAgency,
      deleteTravelAgency,
      getTravelAgenciesByHotel,
      getMonthlyStats,
      getYearlyStats,
      getAgencyStats,
    }}>
      {children}
    </DataContext.Provider>
  );
};
