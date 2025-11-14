import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

const SOSScreen = ({ navigation }: any) => {
  const activateSOS = () => {
    Alert.alert(
      'Activate SOS?',
      'This will notify your trusted contacts and local authorities.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Activate',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement SOS activation
            Alert.alert('SOS Activated', 'Help is on the way!');
            navigation.goBack();
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Emergency SOS</Text>
        <Text style={styles.description}>
          Press the button below to send an emergency alert to your trusted contacts and authorities
        </Text>

        <View style={styles.features}>
          <Text style={styles.feature}>✓ Notifies trusted contacts</Text>
          <Text style={styles.feature}>✓ Shares your live location</Text>
          <Text style={styles.feature}>✓ Alerts nearby users</Text>
        </View>

        <TouchableOpacity style={styles.sosButton} onPress={activateSOS}>
          <Text style={styles.sosText}>ACTIVATE SOS</Text>
        </TouchableOpacity>

        <View style={styles.emergency}>
          <Text style={styles.emergencyTitle}>Emergency Numbers</Text>
          <Text style={styles.emergencyNumber}>Emergency: 911</Text>
          <Text style={styles.emergencyNumber}>Non-Emergency: 311</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fef2f2',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#111',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 30,
  },
  features: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 30,
  },
  feature: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
  },
  sosButton: {
    backgroundColor: '#dc2626',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 30,
  },
  sosText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  emergency: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#111',
  },
  emergencyNumber: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
});

export default SOSScreen;
