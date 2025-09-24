import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface TicketStats {
  global: {
    total: number;
    sent: number;
    used: number;
    remaining: number;
  };
  personal?: {
    ticketsIssued: number;
    ticketsScanned: number;
  };
}

export default function DashboardScreen() {
  const { user, logout, isAdmin } = useAuth();
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await api.getTicketStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
      Alert.alert('Error', 'Failed to load statistics');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#009739" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.usernameText}>{user?.username}</Text>
            <Text style={styles.roleText}>
              {isAdmin ? 'Super Admin' : 'Ticket Issuer'}
            </Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Global Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Event Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.totalCard]}>
              <Text style={styles.statNumber}>{stats?.global.total || 0}</Text>
              <Text style={styles.statLabel}>Total Tickets</Text>
            </View>
            <View style={[styles.statCard, styles.sentCard]}>
              <Text style={styles.statNumber}>{stats?.global.sent || 0}</Text>
              <Text style={styles.statLabel}>Sent</Text>
            </View>
            <View style={[styles.statCard, styles.usedCard]}>
              <Text style={styles.statNumber}>{stats?.global.used || 0}</Text>
              <Text style={styles.statLabel}>Used</Text>
            </View>
            <View style={[styles.statCard, styles.remainingCard]}>
              <Text style={styles.statNumber}>{stats?.global.remaining || 0}</Text>
              <Text style={styles.statLabel}>Remaining</Text>
            </View>
          </View>
        </View>

        {/* Personal Statistics */}
        {!isAdmin && stats?.personal && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Statistics</Text>
            <View style={styles.personalStats}>
              <View style={[styles.statCard, styles.issuedCard]}>
                <Text style={styles.statNumber}>
                  {stats.personal.ticketsIssued}
                </Text>
                <Text style={styles.statLabel}>Tickets Issued</Text>
              </View>
              <View style={[styles.statCard, styles.scannedCard]}>
                <Text style={styles.statNumber}>
                  {stats.personal.ticketsScanned}
                </Text>
                <Text style={styles.statLabel}>Tickets Scanned</Text>
              </View>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={[styles.actionButton, styles.issueButton]}
              onPress={() => router.push('/issue-ticket')}
            >
              <Text style={styles.actionIcon}>🎫</Text>
              <Text style={styles.actionText}>Issue Ticket</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.scanButton]}
              onPress={() => router.push('/scan-ticket')}
            >
              <Text style={styles.actionIcon}>📷</Text>
              <Text style={styles.actionText}>Scan QR Code</Text>
            </TouchableOpacity>

            {isAdmin && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.usersButton]}
                  onPress={() => router.push('/admin/manage-users')}
                >
                  <Text style={styles.actionIcon}>👥</Text>
                  <Text style={styles.actionText}>Manage Users</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.ticketsButton]}
                  onPress={() => {
                    Alert.alert('Coming Soon', 'Ticket management screen');
                  }}
                >
                  <Text style={styles.actionIcon}>📋</Text>
                  <Text style={styles.actionText}>View All Tickets</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Event Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Event Information</Text>
          <View style={styles.eventCard}>
            <Text style={styles.eventTitle}>Action SA Students Chapter</Text>
            <Text style={styles.eventSubtitle}>Pool Party</Text>
            <Text style={styles.eventDate}>📅 04 October 2025</Text>
            <Text style={styles.eventTime}>🕒 Starts at 12:00</Text>
            <Text style={styles.eventNote}>
              BOB (Bring your own bottles) • Free food & cocktails • Free transport
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  welcomeText: {
    fontSize: 16,
    color: '#6b7280',
  },
  usernameText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000000',
  },
  roleText: {
    fontSize: 14,
    color: '#009739',
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#009739',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  personalStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  totalCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#009739',
  },
  sentCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#000000',
  },
  usedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  remainingCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#6b7280',
  },
  issuedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#009739',
    width: '45%',
  },
  scannedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#000000',
    width: '45%',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  issueButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#009739',
  },
  scanButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#000000',
  },
  usersButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#009739',
  },
  ticketsButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#000000',
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#009739',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  eventSubtitle: {
    fontSize: 16,
    color: '#009739',
    marginBottom: 12,
  },
  eventDate: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  eventNote: {
    fontSize: 12,
    color: '#009739',
    fontStyle: 'italic',
  },
});
