import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { auth } from '../config/firebase';
import { getUserData, logoutUser } from '../services/authService';
import LoadingSpinner from '../components/LoadingSpinner';
import CustomButton from '../components/CustomButton';

/**
 * Pantalla principal de la aplicación
 * Muestra información del usuario logueado y opciones de navegación
 */
const HomeScreen = ({ navigation }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Carga los datos del usuario desde Firestore
   */
  const loadUserData = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const result = await getUserData(user.uid);
        if (result.success) {
          setUserData(result.data);
        } else {
          // Si no hay datos en Firestore, usar datos básicos de Auth
          setUserData({
            nombre: user.displayName || 'Usuario',
            email: user.email,
            edad: 'No especificada',
            especialidad: 'No especificada',
          });
        }
      }
    } catch (error) {
      console.error('Error cargando datos del usuario:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos del usuario');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Maneja el cierre de sesión
   */
  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await logoutUser();
              if (result.success) {
                // El usuario será redirigido automáticamente por el AuthNavigator
                console.log('Logout exitoso');
              } else {
                Alert.alert('Error', 'No se pudo cerrar la sesión');
              }
            } catch (error) {
              Alert.alert('Error', 'Ocurrió un error al cerrar sesión');
            }
          },
        },
      ]
    );
  };

  /**
   * Maneja el refresh de la pantalla
   */
  const onRefresh = () => {
    setRefreshing(true);
    loadUserData();
  };

  /**
   * Navega a la pantalla de edición de perfil
   */
  const goToEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  useEffect(() => {
    loadUserData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header de bienvenida */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>¡Hola!</Text>
        <Text style={styles.userName}>
          {userData?.nombre || 'Usuario'}
        </Text>
        <Text style={styles.subtitle}>
          Bienvenido a tu aplicación móvil
        </Text>
      </View>

      {/* Tarjeta de información del usuario */}
      <View style={styles.userCard}>
        <Text style={styles.cardTitle}>Tu Información</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Nombre:</Text>
          <Text style={styles.infoValue}>{userData?.nombre}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email:</Text>
          <Text style={styles.infoValue}>{userData?.email}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Edad:</Text>
          <Text style={styles.infoValue}>{userData?.edad}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Especialidad:</Text>
          <Text style={styles.infoValue}>{userData?.especialidad}</Text>
        </View>
      </View>

      {/* Opciones rápidas */}
      <View style={styles.optionsContainer}>
        <Text style={styles.optionsTitle}>Opciones Rápidas</Text>
        
        <TouchableOpacity 
          style={styles.optionCard}
          onPress={goToEditProfile}
        >
          <Text style={styles.optionIcon}>✏️</Text>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Editar Perfil</Text>
            <Text style={styles.optionDescription}>
              Actualiza tu información personal
            </Text>
          </View>
          <Text style={styles.optionArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.optionCard}
          onPress={onRefresh}
        >
          <Text style={styles.optionIcon}>🔄</Text>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Actualizar Datos</Text>
            <Text style={styles.optionDescription}>
              Sincronizar información con el servidor
            </Text>
          </View>
          <Text style={styles.optionArrow}>→</Text>
        </TouchableOpacity>
      </View>

      {/* Información del sistema */}
      <View style={styles.systemInfo}>
        <Text style={styles.systemTitle}>Información del Sistema</Text>
        <Text style={styles.systemText}>
          📱 React Native + Firebase
        </Text>
        <Text style={styles.systemText}>
          🏫 Instituto Técnico Ricaldone
        </Text>
        <Text style={styles.systemText}>
          💻 Módulo 5: Desarrollo Móvil
        </Text>
      </View>

      {/* Botón de cerrar sesión */}
      <CustomButton
        title="Cerrar Sesión"
        onPress={handleLogout}
        style={styles.logoutButton}
        textStyle={styles.logoutButtonText}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 24,
    color: '#666',
    marginBottom: 5,
  },
  userName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  userCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
    color: '#1a1a2e',
    flex: 2,
    textAlign: 'right',
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  optionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  optionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
  },
  optionArrow: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  systemInfo: {
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  systemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976d2',
    marginBottom: 8,
  },
  systemText: {
    fontSize: 14,
    color: '#1976d2',
    marginBottom: 4,
  },
  logoutButton: {
    backgroundColor: '#ff6b6b',
    marginTop: 10,
  },
  logoutButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default HomeScreen;