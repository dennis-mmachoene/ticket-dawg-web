import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { api } from '../services/api';

export default function IssueTicketScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastIssuedTicket, setLastIssuedTicket] = useState<{
    ticketID: string;
    email: string;
    issuedAt: string;
  } | null>(null);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleIssueTicket = async () => {
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      Alert.alert('Error', 'Please enter an email address');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.assignTicket(trimmedEmail);

      setLastIssuedTicket(response.data);
      setEmail('');

      Alert.alert(
        'Success!',
        `Ticket ${response.data.ticketID} has been assigned to ${response.data.email} and sent via email.`,
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      let errorMessage = 'Failed to issue ticket. Please try again.';

      if (error.message.includes('already has a ticket')) {
        errorMessage = 'This email already has a ticket assigned.';
      } else if (error.message.includes('No tickets available')) {
        errorMessage = 'No tickets available. All 65 tickets have been issued.';
      } else if (error.message.includes('Invalid email format')) {
        errorMessage = 'Please enter a valid email address.';
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const clearForm = () => {
    setEmail('');
    setLastIssuedTicket(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Issue Ticket</Text>
              <Text style={styles.subtitle}>
                Assign a ticket to a student's email address
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Student Email Address</Text>
                <TextInput
                  style={[styles.input, isLoading && styles.inputDisabled]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="student@university.ac.za"
                  placeholderTextColor="#6b7280"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                <Text style={styles.inputHint}>
                  The ticket will be sent to this email address as a PDF attachment
                </Text>
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.issueButton, isLoading && styles.issueButtonDisabled]}
                  onPress={handleIssueTicket}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <View style={styles.loadingContent}>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.issueButtonText}>Issuing...</Text>
                    </View>
                  ) : (
                    <Text style={styles.issueButtonText}>Issue Ticket</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={clearForm}
                  disabled={isLoading}
                >
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Last Issued Ticket Info */}
            {lastIssuedTicket && (
              <View style={styles.successContainer}>
                <View style={styles.successHeader}>
                  <Text style={styles.successIcon}>✅</Text>
                  <Text style={styles.successTitle}>Ticket Issued Successfully!</Text>
                </View>
                <View style={styles.ticketDetails}>
                  <View style={styles.ticketDetailRow}>
                    <Text style={styles.ticketDetailLabel}>Ticket ID:</Text>
                    <Text style={styles.ticketDetailValue}>
                      {lastIssuedTicket.ticketID}
                    </Text>
                  </View>
                  <View style={styles.ticketDetailRow}>
                    <Text style={styles.ticketDetailLabel}>Email:</Text>
                    <Text style={styles.ticketDetailValue}>
                      {lastIssuedTicket.email}
                    </Text>
                  </View>
                  <View style={styles.ticketDetailRow}>
                    <Text style={styles.ticketDetailLabel}>Issued At:</Text>
                    <Text style={styles.ticketDetailValue}>
                      {new Date(lastIssuedTicket.issuedAt).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Instructions */}
            <View style={styles.instructionsContainer}>
              <Text style={styles.instructionsTitle}>Instructions</Text>
              <View style={styles.instructionsList}>
                <Text style={styles.instructionItem}>
                  • Enter the student's email address
                </Text>
                <Text style={styles.instructionItem}>
                  • The system will automatically assign an available ticket
                </Text>
                <Text style={styles.instructionItem}>
                  • A PDF ticket with QR code will be sent to their email
                </Text>
                <Text style={styles.instructionItem}>
                  • Students must present the PDF at the entrance
                </Text>
                <Text style={styles.instructionItem}>
                  • Each email can only receive one ticket
                </Text>
              </View>
            </View>

            {/* Event Details */}
            <View style={styles.eventDetailsContainer}>
              <Text style={styles.eventDetailsTitle}>Event Details</Text>
              <Text style={styles.eventDetailsText}>
                📅 Date: 04 October 2025{'\n'}
                🕒 Time: Starts at 12:00{'\n'}
                🎉 BOB (Bring your own bottles){'\n'}
                🍸 Free food and cocktails provided{'\n'}
                🚌 Free transport available
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#009739', // ActionSA green
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#000000',
  },
  inputDisabled: {
    backgroundColor: '#f3f4f6',
    color: '#9ca3af',
  },
  inputHint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  buttonContainer: {
    gap: 12,
  },
  issueButton: {
    backgroundColor: '#009739', // green
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  issueButtonDisabled: {
    backgroundColor: '#6b7280',
  },
  issueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearButton: {
    backgroundColor: '#f3f4f6',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  clearButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  successContainer: {
    backgroundColor: '#ecfdf5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#009739',
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  successIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#009739',
  },
  ticketDetails: {
    gap: 8,
  },
  ticketDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketDetailLabel: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '600',
  },
  ticketDetailValue: {
    fontSize: 14,
    color: '#009739',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  instructionsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#009739', // green accent
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#009739',
    marginBottom: 12,
  },
  instructionsList: {
    gap: 8,
  },
  instructionItem: {
    fontSize: 14,
    color: '#000000',
    lineHeight: 20,
  },
  eventDetailsContainer: {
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
  eventDetailsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#009739',
    marginBottom: 12,
  },
  eventDetailsText: {
    fontSize: 14,
    color: '#000000',
    lineHeight: 22,
  },
});
