import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, Camera } from 'expo-camera';
import { api } from '../services/api';

interface ScannedTicket {
  ticketID: string;
  email: string;
  issuedAt: string;
  usedAt: string;
  issuedBy: string;
}

export default function ScanTicketScreen() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [lastScannedTicket, setLastScannedTicket] = useState<ScannedTicket | null>(null);
  const [scanCooldown, setScanCooldown] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const getCameraPermissions = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getCameraPermissions();
  }, []);

  // Countdown effect for scan cooldown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (scanCooldown && countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setScanCooldown(false);
            setScanned(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [scanCooldown, countdown]);

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (scanned || isValidating || scanCooldown) return;

    setScanned(true);
    setIsValidating(true);
    Vibration.vibrate(100);

    try {
      const response = await api.validateTicket(data);
      setLastScannedTicket(response.data);
      
      Alert.alert(
        'Ticket Validated! ✅',
        `Ticket ${response.data.ticketID} for ${response.data.email} has been successfully validated.`,
        [
          {
            text: 'Scan Another',
            onPress: () => {
              setIsValidating(false);
              startScanCooldown();
            },
          },
          {
            text: 'Done',
            style: 'cancel',
            onPress: () => {
              setScanned(false);
              setIsValidating(false);
            },
          },
        ]
      );
    } catch (error: any) {
      let errorMessage = 'Failed to validate ticket';
      let alertTitle = 'Validation Error';

      if (error.message.includes('Invalid QR code')) {
        errorMessage = 'This QR code is not a valid ticket.';
        alertTitle = 'Invalid Ticket ❌';
      } else if (error.message.includes('Ticket not assigned')) {
        errorMessage = 'This ticket has not been assigned to anyone yet.';
        alertTitle = 'Unassigned Ticket ⚠️';
      } else if (error.message.includes('already used')) {
        errorMessage = 'This ticket has already been used for entry.';
        alertTitle = 'Already Used ❌';
      }

      Alert.alert(alertTitle, errorMessage, [
        {
          text: 'Try Again',
          onPress: () => {
            setIsValidating(false);
            startScanCooldown();
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            setScanned(false);
            setIsValidating(false);
          },
        },
      ]);
    }
  };

  const startScanCooldown = () => {
    setScanCooldown(true);
    setCountdown(5); // 5 second cooldown
  };

  const resetScanner = () => {
    setScanned(false);
    setIsValidating(false);
    setScanCooldown(false);
    setCountdown(0);
    setLastScannedTicket(null);
  };

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#1a365d" />
          <Text style={styles.loadingText}>Requesting camera permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorTitle}>Camera Permission Required</Text>
          <Text style={styles.errorText}>
            This app needs camera access to scan QR codes on tickets.
          </Text>
          <Text style={styles.errorText}>
            Please enable camera permission in your device settings.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const canScan = !scanned && !isValidating && !scanCooldown;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={canScan ? handleBarcodeScanned : undefined}
          barcodeScannerSettings={{
            barcodeTypes: ["qr", "pdf417"],
          }}
        />
        
        {/* Scanning Overlay */}
        <View style={styles.overlay}>
          <View style={styles.overlayTop}>
            <Text style={styles.instructionText}>
              {isValidating 
                ? 'Validating ticket...' 
                : scanCooldown 
                  ? `Ready to scan in ${countdown}s...`
                  : scanned
                    ? 'Scan complete'
                    : 'Point camera at the QR code on the ticket'
              }
            </Text>
          </View>
          
          <View style={styles.scanArea}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>
          
          <View style={styles.overlayBottom}>
            {isValidating && (
              <View style={styles.validatingContainer}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.validatingText}>Validating...</Text>
              </View>
            )}
            {scanCooldown && (
              <View style={styles.cooldownContainer}>
                <Text style={styles.cooldownText}>
                  Next scan available in {countdown}s
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        {lastScannedTicket && (
          <View style={styles.lastTicketInfo}>
            <Text style={styles.lastTicketTitle}>Last Validated Ticket</Text>
            <Text style={styles.lastTicketDetail}>
              ID: {lastScannedTicket.ticketID}
            </Text>
            <Text style={styles.lastTicketDetail}>
              Email: {lastScannedTicket.email}
            </Text>
            <Text style={styles.lastTicketDetail}>
              Time: {new Date(lastScannedTicket.usedAt).toLocaleTimeString()}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.resetButton,
            (isValidating || scanCooldown) && styles.resetButtonDisabled,
          ]}
          onPress={resetScanner}
          disabled={isValidating || scanCooldown}
        >
          <Text style={styles.resetButtonText}>
            {scanCooldown 
              ? `Reset Available in ${countdown}s`
              : scanned 
                ? 'Reset Scanner' 
                : 'Reset Scanner'
            }
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 16,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  overlayTop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  instructionText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '600',
  },
  scanArea: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#fff',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  overlayBottom: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  validatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  validatingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cooldownContainer: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  cooldownText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  bottomControls: {
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  lastTicketInfo: {
    backgroundColor: '#ecfdf5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  lastTicketTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 8,
  },
  lastTicketDetail: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 2,
  },
  resetButton: {
    backgroundColor: '#1a365d',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resetButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});