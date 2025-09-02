import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { auth } from '../config/firebase';
import { getUserData, updateUserData } from '../services/authService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Pantalla para editar la información del perfil del usuario
 * Permite actualizar datos personales almacenados en Firestore
 */
const EditProfileScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    edad: '',
    especialidad: '',
  });
  const [originalData, setOriginalData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  /**
   * Carga los datos actuales del usuario
   */
  const loadUserData = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const result = await getUserData(user.uid);
        if (result.success) {
          const data = {
            nombre: result.data.nombre || '',
            edad: result.data.edad?.toString() || '',
            especialidad: result.data.especialidad || '',
          };
          setFormData(data);
          setOriginalData(data);
        } else {
          // Si no hay datos en Firestore, usar datos básicos
          const basicData = {
            nombre: user.displayName || '',
            edad: '',
            especialidad: '',
          };
          setFormData(basicData);
          setOriginalData(basicData);
        }
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos del usuario');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Valida los datos del formulario
   * @returns {boolean} True si es válido, false si hay errores
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.edad.trim()) {
      newErrors.edad = 'La edad es requerida';
    } else if (isNaN(formData.edad) || parseInt(formData.edad) < 1) {
      newErrors.edad = 'Ingresa una edad válida';
    }

    if (!formData.especialidad.trim()) {
      newErrors.especialidad = 'La especialidad es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Verifica si hay cambios en los datos
   * @returns {boolean} True si hay cambios
   */
  const hasChanges = () => {
    return (
      formData.nombre !== originalData.nombre ||
      formData.edad !== originalData.edad ||
      formData.especialidad !== originalData.especialidad
    );
  };

  /**
   * Guarda los cambios en Firebase
   */
  const handleSave = async () => {
    if (!validateForm()) return;

    if (!hasChanges()) {
      Alert.alert('Sin Cambios', 'No hay cambios para guardar');
      return;
    }

    setSaving(true);
    try {
      const user = auth.currentUser;
      if (user) {
        const dataToUpdate = {
          nombre: formData.nombre.trim(),
          edad: parseInt(formData.edad),
          especialidad: formData.especialidad.trim(),
          updatedAt: new Date().toISOString(),
        };

        const result = await updateUserData(user.uid, dataToUpdate);
        
        if (result.success) {
          setOriginalData(formData);
          Alert.alert(
            'Éxito', 
            'Tu información ha sido actualizada correctamente',
            [
              {
                text: 'OK',
                onPress: () => navigation.goBack(),
              },
            ]
          );
        } else {
          Alert.alert('Error', result.error);
        }
      }
    } catch (error) {
      console.error('Error guardando datos:', error);
      Alert.alert('Error', 'No se pudieron guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Cancela los cambios y regresa
   */
  const handleCancel = () => {
    if (hasChanges()) {
      Alert.alert(
        'Cancelar Cambios',
        '¿Estás seguro? Se perderán los cambios no guardados.',
        [
          { text: 'Continuar Editando', style: 'cancel' },
          {
            text: 'Descartar Cambios',
            style: 'destructive',
            onPress: () => {
              setFormData(originalData);
              navigation.goBack();
            },
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  /**
   * Actualiza los datos del formulario
   */
  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpiar error del campo
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleCancel}>
            <Text style={styles.backButtonText}>← Atrás</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Editar Perfil</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>Información Personal</Text>

          <CustomInput
            label="Nombre Completo"
            value={formData.nombre}
            onChangeText={(value) => updateFormData('nombre', value)}
            placeholder="Ingresa tu nombre completo"
            error={errors.nombre}
          />

          <CustomInput
            label="Edad"
            value={formData.edad}
            onChangeText={(value) => updateFormData('edad', value)}
            placeholder="Tu edad"
            keyboardType="numeric"
            error={errors.edad}
          />

          <CustomInput
            label="Especialidad"
            value={formData.especialidad}
            onChangeText={(value) => updateFormData('especialidad', value)}
            placeholder="Tu especialidad técnica"
            error={errors.especialidad}
          />

          {/* Información del email (no editable) */}
          <View style={styles.readOnlyField}>
            <Text style={styles.readOnlyLabel}>Correo Electrónico</Text>
            <Text style={styles.readOnlyValue}>{auth.currentUser?.email}</Text>
            <Text style={styles.readOnlyNote}>
              * El correo no se puede modificar
            </Text>
          </View>

          {/* Botones de acción */}
          <View style={styles.buttonContainer}>
            <CustomButton
              title="Cancelar"
              onPress={handleCancel}
              style={styles.cancelButton}
              textStyle={styles.cancelButtonText}
            />

            <CustomButton
              title="Guardar Cambios"
              onPress={handleSave}
              loading={saving}
              style={[
                styles.saveButton,
                !hasChanges() && styles.disabledButton,
              ]}
              disabled={!hasChanges()}
            />
          </View>
        </View>

        {/* Información de ayuda */}
        <View style={styles.helpContainer}>
          <Text style={styles.helpTitle}>💡 Consejo</Text>
          <Text style={styles.helpText}>
            Mantén tu información actualizada para una mejor experiencia en la aplicación.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  placeholder: {
    width: 60, // Para equilibrar el header
  },
  form: {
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
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 20,
  },
  readOnlyField: {
    marginBottom: 16,
  },
  readOnlyLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  readOnlyValue: {
    fontSize: 16,
    color: '#666',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  readOnlyNote: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    flex: 0.45,
  },
  cancelButtonText: {
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    flex: 0.45,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  helpContainer: {
    backgroundColor: '#fff3cd',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
});

export default EditProfileScreen;