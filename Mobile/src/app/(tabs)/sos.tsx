import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence, withDelay } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { ScrollView, RefreshControl } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { getSocket } from '@/services/socket';

const { width } = Dimensions.get('window');

function AuthoritySosView() {
  const { theme } = useTheme();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAlerts = async () => {
    try {
      const { data } = await api.get('/sos/history');
      setAlerts(data.filter((a: any) => a.status === 'triggered' || a.status === 'acknowledged'));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const socket = getSocket();
    if (socket) {
      socket.on('sos:new', fetchAlerts);
      socket.on('sos:acknowledged', fetchAlerts);
    }
    return () => {
      if (socket) {
        socket.off('sos:new', fetchAlerts);
        socket.off('sos:acknowledged', fetchAlerts);
      }
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
    setRefreshing(false);
  };

  const handleAcknowledge = async (id: string) => {
    try {
      await api.put(`/sos/${id}/acknowledge`);
      fetchAlerts();
    } catch (err) {
      console.error('Failed to acknowledge', err);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.authHeaderArea}>
        <View style={[styles.shieldIconContainer, { backgroundColor: theme.primaryLight, marginBottom: 8 }]}>
          <Feather name="radio" size={32} color={theme.primary} />
        </View>
        <Text style={[styles.sosPrompt, { color: theme.text, fontSize: 22 }]}>Dispatch Dashboard</Text>
        <Text style={[styles.sosSubprompt, { color: theme.textSecondary }]}>
          Active emergency calls in your jurisdiction.
        </Text>
      </View>

      <ScrollView 
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
      >
        {alerts.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Feather name="check-circle" size={40} color={theme.success} style={{ marginBottom: 16 }} />
            <Text style={{ color: theme.textSecondary, fontSize: 16 }}>No active emergencies.</Text>
          </View>
        ) : (
          alerts.map(alert => (
            <View key={alert._id} style={[styles.trackingContainer, { backgroundColor: theme.surface, borderColor: theme.border, marginTop: 0, marginBottom: 16 }]}>
              <View style={styles.trackingHeader}>
                <View style={[styles.miniAckGlow, { backgroundColor: alert.status === 'triggered' ? theme.danger : theme.warning }]}>
                  <Feather name="alert-triangle" size={20} color="#ffffff" />
                </View>
                <Text style={[styles.trackingTitle, { color: theme.text }]}>SOS Alert</Text>
              </View>
              
              <View style={styles.trackingDetails}>
                <View style={styles.trackingRow}>
                  <Feather name="user" size={20} color={theme.textSecondary} />
                  <Text style={[styles.trackingLabel, { color: theme.textSecondary }]}>Resident:</Text>
                  <Text style={[styles.trackingValue, { color: theme.text }]}>{alert.resident?.name || 'Unknown'}</Text>
                </View>
                <View style={styles.trackingRow}>
                  <Feather name="map-pin" size={20} color={theme.textSecondary} />
                  <Text style={[styles.trackingLabel, { color: theme.textSecondary }]}>Coordinates:</Text>
                  <Text style={[styles.trackingValue, { color: theme.text, fontSize: 12 }]}>{alert.location?.coordinates?.map((c: number) => c.toFixed(4)).join(', ')}</Text>
                </View>
                <View style={[styles.trackingRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                  <Feather name="activity" size={20} color={theme.textSecondary} />
                  <Text style={[styles.trackingLabel, { color: theme.textSecondary }]}>Status:</Text>
                  <Text style={[styles.trackingValue, { color: alert.status === 'triggered' ? theme.danger : theme.warning, textTransform: 'capitalize' }]}>{alert.status}</Text>
                </View>
              </View>

              {alert.status === 'triggered' && (
                <View style={styles.trackingActions}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.primary }]} onPress={() => handleAcknowledge(alert._id)}>
                    <Feather name="check" size={18} color="#ffffff" />
                    <Text style={[styles.actionBtnText, { color: '#ffffff' }]}>Acknowledge & Respond</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ResidentSosView() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [sosStatus, setSosStatus] = useState<'idle' | 'counting' | 'active' | 'acknowledged'>('idle');
  const [countdown, setCountdown] = useState(3);

  // Radar Animation values
  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0);

  const ackScale = useSharedValue(0);

  useEffect(() => {
    // Start ambient radar pulse
    ring1Scale.value = withRepeat(withTiming(3, { duration: 3000, easing: Easing.out(Easing.ease) }), -1, false);
    ring1Opacity.value = withRepeat(
      withSequence(withTiming(0.3, { duration: 0 }), withTiming(0, { duration: 3000, easing: Easing.out(Easing.ease) })),
      -1, false
    );

    ring2Scale.value = withDelay(1500, withRepeat(withTiming(3, { duration: 3000, easing: Easing.out(Easing.ease) }), -1, false));
    ring2Opacity.value = withDelay(1500, withRepeat(
      withSequence(withTiming(0.3, { duration: 0 }), withTiming(0, { duration: 3000, easing: Easing.out(Easing.ease) })),
      -1, false
    ));
  }, []);

  const [assignedUnit, setAssignedUnit] = useState<any>(null);

  const animatedRing1 = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const animatedRing2 = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const animatedAckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ackScale.value }],
  }));

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const triggerBackendSOS = async () => {
      try {
        setSosStatus('active');
        // Trigger API
        const coordinates = user?.location?.coordinates || [77.6271, 12.9279];
        const { data } = await api.post('/sos/trigger', { coordinates });
        console.log('SOS triggered:', data);
        
        // Listen for acknowledgement via socket
        const socket = getSocket();
        if (socket) {
          socket.on('sos:acknowledged', (sosData) => {
            console.log('SOS Acknowledged event received:', sosData);
            setAssignedUnit(sosData.acknowledgedBy);
            setSosStatus('acknowledged');
          });
        } else {
          // Fallback simulation if socket is not available
          setTimeout(() => {
            setAssignedUnit({ name: 'Sgt. Davis (Fallback)' });
            setSosStatus('acknowledged');
          }, 3000);
        }
      } catch (error) {
        console.error('Failed to trigger SOS:', error);
        setSosStatus('idle');
      }
    };

    if (sosStatus === 'counting') {
      if (countdown > 0) {
        timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      } else {
        triggerBackendSOS();
      }
    } else if (sosStatus === 'acknowledged') {
      import('react-native-reanimated').then(({ withSpring }) => {
         ackScale.value = withSpring(1, { damping: 12, stiffness: 90 });
      });
      // Removed auto-reset so user can track the help arrival
    }
    
    return () => {
      clearTimeout(timer);
      const socket = getSocket();
      if (socket) {
        socket.off('sos:acknowledged');
      }
    };
  }, [sosStatus, countdown]);

  const handleSosPress = () => {
    if (sosStatus === 'idle') {
      setSosStatus('counting');
      setCountdown(3);
    }
  };

  const cancelSos = () => {
    setSosStatus('idle');
    setCountdown(3);
    ackScale.value = 0;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={styles.headerArea}>
          <View style={[styles.shieldIconContainer, { backgroundColor: theme.dangerLight }]}>
            <Feather name="shield" size={32} color={theme.danger} />
          </View>
          <Text style={[styles.sosPrompt, { color: theme.text }]}>Emergency Trigger</Text>
          <Text style={[styles.sosSubprompt, { color: theme.textSecondary }]}>
            {sosStatus === 'idle' ? 'Hold inside the geofence radius to alert authorities immediately.' :
             sosStatus === 'counting' ? 'Triggering SOS dispatch...' :
             sosStatus === 'active' ? 'SOS Sent. Waiting for dispatch.' :
             'Authorities are en route! Help is arriving.'}
          </Text>
        </View>

        {sosStatus === 'acknowledged' ? (
          <Animated.View style={[styles.trackingContainer, animatedAckStyle, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
            <View style={styles.trackingHeader}>
              <View style={[styles.miniAckGlow, { backgroundColor: theme.primary }]}>
                <Feather name="check" size={24} color="#ffffff" />
              </View>
              <Text style={[styles.trackingTitle, { color: theme.text }]}>Dispatch Confirmed</Text>
            </View>
            
            <View style={styles.trackingDetails}>
              <View style={styles.trackingRow}>
                <Feather name="truck" size={20} color={theme.textSecondary} />
                <Text style={[styles.trackingLabel, { color: theme.textSecondary }]}>Assigned Unit:</Text>
                <Text style={[styles.trackingValue, { color: theme.text }]}>Patrol Car 42</Text>
              </View>
              <View style={styles.trackingRow}>
                <Feather name="user" size={20} color={theme.textSecondary} />
                <Text style={[styles.trackingLabel, { color: theme.textSecondary }]}>Officer:</Text>
                <Text style={[styles.trackingValue, { color: theme.text }]}>{assignedUnit?.name || 'Assigned Officer'}</Text>
              </View>
              <View style={[styles.trackingRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                <Feather name="clock" size={20} color={theme.primary} />
                <Text style={[styles.trackingLabel, { color: theme.textSecondary }]}>Estimated Time:</Text>
                <Text style={[styles.trackingValueETA, { color: theme.primary }]}>3 mins</Text>
              </View>
            </View>

            <View style={styles.trackingActions}>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.primaryLight }]}>
                <Feather name="phone-call" size={18} color={theme.primary} />
                <Text style={[styles.actionBtnText, { color: theme.primary }]}>Contact</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.dangerLight }]} onPress={cancelSos}>
                <Feather name="x" size={18} color={theme.danger} />
                <Text style={[styles.actionBtnText, { color: theme.danger }]}>Resolve</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        ) : (
          <View style={styles.radarContainer}>
            {sosStatus !== 'acknowledged' && (
              <>
                <Animated.View style={[styles.radarRing, animatedRing1, { borderColor: theme.danger, backgroundColor: theme.dangerLight }]} />
                <Animated.View style={[styles.radarRing, animatedRing2, { borderColor: theme.danger, backgroundColor: theme.dangerLight }]} />
              </>
            )}

            <TouchableOpacity 
              style={[
                styles.sosCircleBtn, 
                { backgroundColor: theme.danger, shadowColor: theme.danger },
                (sosStatus === 'counting' || sosStatus === 'active') && styles.sosCircleBtnActive
              ]}
              onPress={handleSosPress}
              disabled={sosStatus !== 'idle'}
              activeOpacity={0.7}
            >
              {sosStatus === 'counting' ? (
                <Text style={styles.sosCountdownValue}>{countdown}</Text>
              ) : (
                <View style={[styles.pinCenter, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                  <Text style={[styles.sosCircleText, { color: theme.danger }]}>SOS</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

        {sosStatus === 'counting' && (
          <TouchableOpacity style={[styles.sosCancelBtn, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]} onPress={cancelSos}>
            <Text style={[styles.sosCancelBtnText, { color: theme.text }]}>Cancel Dispatch</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

export default function SosScreen() {
  const { role } = useAuth();
  if (role === 'Verified Local Authority') {
    return <AuthoritySosView />;
  }
  return <ResidentSosView />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 100, // accommodate tab bar
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 60,
  },
  authHeaderArea: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  shieldIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  sosPrompt: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
    fontFamily: 'serif',
    textAlign: 'center',
  },
  sosSubprompt: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 30,
    lineHeight: 22,
  },
  radarContainer: {
    width: width * 0.8,
    height: width * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
  },
  sosCircleBtn: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  pinCenter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  sosCircleBtnActive: {
    transform: [{ scale: 0.95 }],
    opacity: 0.8,
  },
  sosCircleText: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  sosCountdownValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#ffffff',
    fontFamily: 'monospace',
  },
  sosCancelBtn: {
    position: 'absolute',
    bottom: 120,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    borderWidth: 1,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  sosCancelBtnText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  ackGlow: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  trackingContainer: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    elevation: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    marginTop: 20,
  },
  trackingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.2)',
    paddingBottom: 16,
  },
  miniAckGlow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  trackingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  trackingDetails: {
    marginBottom: 24,
  },
  trackingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.1)',
  },
  trackingLabel: {
    fontSize: 15,
    marginLeft: 12,
    flex: 1,
  },
  trackingValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  trackingValueETA: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  trackingActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
});
