"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

// Base de la API configurable por entorno (dev/prod)
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function PerfilPaciente() {
  const { rut } = useParams();
  const router = useRouter();
  const [paciente, setPaciente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('datos'); // 'datos', 'editar', 'tratamientos', 'historial'
  const [mensaje, setMensaje] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados para edición
  const [datosEdicion, setDatosEdicion] = useState({});
  
  // Estados para tratamiento
  const [nuevoTratamiento, setNuevoTratamiento] = useState({
    fecha: new Date().toISOString().split('T')[0],
    diagnostico: '',
    tratamiento: '',
    observaciones: '',
    proximaCita: ''
  });

  // Estados para historial
  const [nuevoHistorial, setNuevoHistorial] = useState({
    fecha: new Date().toISOString().split('T')[0],
    motivo: '',
    sintomas: '',
    evaluacion: '',
    plan: '',
    medicamentos: ''
  });

  function formatearFecha(valor) {
    if (!valor) return "";
    const soloFecha = valor.toString().split("T")[0];
    const [yyyy, mm, dd] = soloFecha.split("-");
    if (!yyyy || !mm || !dd) return valor;
    return `${dd}/${mm}/${yyyy}`;
  }

  function formatearFechaInput(valor) {
    if (!valor) return "";
    const soloFecha = valor.toString().split("T")[0];
    return soloFecha; // Ya está en formato YYYY-MM-DD para input[type="date"]
  }

  async function cargarPaciente() {
    try {
      setLoading(true);
      const res = await fetch(`${API}/pacientes/pacientesEspecifico`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rut }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensaje("No se pudo cargar la información del paciente");
      } else {
        // El backend devuelve un array, tomamos el primer elemento
        const pacienteData = Array.isArray(data) && data.length > 0 ? data[0] : null;
        
        if (!pacienteData) {
          setMensaje("No se encontró el paciente con el RUT especificado");
          return;
        }
        
        setPaciente(pacienteData);
        setDatosEdicion({
          nombre: pacienteData.nombre || '',
          apellido: pacienteData.apellido || '',
          rut: pacienteData.rut || '',
          nacimiento: formatearFechaInput(pacienteData.nacimiento) || '',
          sexo: pacienteData.sexo || '',
          prevision_id: pacienteData.prevision_id || '',
          telefono: pacienteData.telefono || '',
          correo: pacienteData.correo || '',
          direccion: pacienteData.direccion || '',
          pais: pacienteData.pais || ''
        });
      }
    } catch (error) {
      console.error('Error:', error);
      setMensaje("Error de conexión al cargar el paciente");
    } finally {
      setLoading(false);
    }
  }

  async function actualizarPaciente(e) {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const res = await fetch(`${API}/pacientes/pacientesActualizar`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id_paciente: paciente.id_paciente,
          ...datosEdicion 
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje("Datos del paciente actualizados correctamente");
        await cargarPaciente(); // Recargar datos
        setActiveTab('datos'); // Volver a la vista de datos
      } else {
        setMensaje(`Error al actualizar los datos del paciente: ${data.message || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      setMensaje("Error de conexión al actualizar");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function guardarTratamiento(e) {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      // Aquí implementarías la llamada al backend para guardar tratamientos
      // Por ahora simularemos el guardado
      setMensaje("Tratamiento guardado correctamente");
      setNuevoTratamiento({
        fecha: new Date().toISOString().split('T')[0],
        diagnostico: '',
        tratamiento: '',
        observaciones: '',
        proximaCita: ''
      });
    } catch (error) {
      console.error('Error:', error);
      setMensaje("Error al guardar el tratamiento");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function guardarHistorial(e) {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      // Aquí implementarías la llamada al backend para guardar historial
      // Por ahora simularemos el guardado
      setMensaje("Entrada de historial guardada correctamente");
      setNuevoHistorial({
        fecha: new Date().toISOString().split('T')[0],
        motivo: '',
        sintomas: '',
        evaluacion: '',
        plan: '',
        medicamentos: ''
      });
    } catch (error) {
      console.error('Error:', error);
      setMensaje("Error al guardar el historial");
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    if (rut) {
      cargarPaciente();
    }
  }, [rut]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando información del paciente...</p>
        </div>
      </div>
    );
  }

  if (!paciente) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">No se pudo encontrar la información del paciente</p>
            <button 
              onClick={() => router.back()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header del Paciente */}
        <div className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold">{paciente.nombre} {paciente.apellido}</h1>
                <p className="text-slate-200">RUT: {paciente.rut}</p>
                <p className="text-slate-300 text-sm">Fecha de nacimiento: {formatearFecha(paciente.nacimiento)}</p>
              </div>
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-all"
            >
              ← Volver
            </button>
          </div>
        </div>

        {/* Navegación por pestañas */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: 'datos', name: 'Datos Personales', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
                { id: 'editar', name: 'Editar Datos', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
                { id: 'tratamientos', name: 'Tratamientos', icon: 'M9 12h6m-6 4h6m-7 9V7a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H8a2 2 0 01-2-2z' },
                { id: 'historial', name: 'Historial Clínico', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-6 text-sm font-medium text-center hover:bg-gray-50 focus:z-10 ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                    </svg>
                    <span className="hidden sm:inline">{tab.name}</span>
                  </div>
                </button>
              ))}
            </nav>
          </div>

          {/* Contenido de las pestañas */}
          <div className="p-6">
            {/* Pestaña: Datos Personales */}
            {activeTab === 'datos' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Información del Paciente</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Nombre Completo</label>
                    <p className="text-lg font-semibold text-gray-900">{paciente.nombre} {paciente.apellido}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">RUT</label>
                    <p className="text-lg font-semibold text-gray-900 font-mono">{paciente.rut}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Fecha de Nacimiento</label>
                    <p className="text-lg font-semibold text-gray-900">{formatearFecha(paciente.nacimiento)}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Sexo</label>
                    <p className="text-lg font-semibold text-gray-900">{paciente.sexo}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Previsión</label>
                    <p className="text-lg font-semibold text-gray-900">
                      {paciente.prevision_id === 1 ? 'Fonasa' : 
                       paciente.prevision_id === 2 ? 'Isapre' : 
                       paciente.prevision_id === 3 ? 'Otro' : 'No especificada'}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Teléfono</label>
                    <p className="text-lg font-semibold text-gray-900">{paciente.telefono || 'No registrado'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Correo Electrónico</label>
                    <p className="text-lg font-semibold text-gray-900">{paciente.correo || 'No registrado'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Dirección</label>
                    <p className="text-lg font-semibold text-gray-900">{paciente.direccion || 'No registrada'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-600 mb-1">País</label>
                    <p className="text-lg font-semibold text-gray-900">{paciente.pais || 'No especificado'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Pestaña: Editar Datos */}
            {activeTab === 'editar' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Editar Información del Paciente</h2>
                <form onSubmit={actualizarPaciente} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                      <input
                        type="text"
                        value={datosEdicion.nombre}
                        onChange={(e) => setDatosEdicion({...datosEdicion, nombre: e.target.value.toUpperCase()})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Apellido *</label>
                      <input
                        type="text"
                        value={datosEdicion.apellido}
                        onChange={(e) => setDatosEdicion({...datosEdicion, apellido: e.target.value.toUpperCase()})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">RUT *</label>
                      <input
                        type="text"
                        value={datosEdicion.rut}
                        onChange={(e) => setDatosEdicion({...datosEdicion, rut: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">El RUT no puede ser modificado</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
                      <input
                        type="date"
                        value={datosEdicion.nacimiento}
                        onChange={(e) => setDatosEdicion({...datosEdicion, nacimiento: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sexo *</label>
                      <select
                        value={datosEdicion.sexo}
                        onChange={(e) => setDatosEdicion({...datosEdicion, sexo: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Selecciona...</option>
                        <option value="MASCULINO">Masculino</option>
                        <option value="FEMENINO">Femenino</option>
                        <option value="OTRO">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Previsión *</label>
                      <select
                        value={datosEdicion.prevision_id}
                        onChange={(e) => setDatosEdicion({...datosEdicion, prevision_id: parseInt(e.target.value) || ""})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Selecciona...</option>
                        <option value="1">Fonasa</option>
                        <option value="2">Isapre</option>
                        <option value="3">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                      <input
                        type="tel"
                        value={datosEdicion.telefono}
                        onChange={(e) => setDatosEdicion({...datosEdicion, telefono: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="+56 9 2344 3315"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                      <input
                        type="email"
                        value={datosEdicion.correo}
                        onChange={(e) => setDatosEdicion({...datosEdicion, correo: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="correo@ejemplo.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                      <input
                        type="text"
                        value={datosEdicion.direccion}
                        onChange={(e) => setDatosEdicion({...datosEdicion, direccion: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Avenida Siempre Viva 123"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">País</label>
                      <input
                        type="text"
                        value={datosEdicion.pais}
                        onChange={(e) => setDatosEdicion({...datosEdicion, pais: e.target.value.toUpperCase()})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Chile"
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('datos')}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-md hover:from-blue-700 hover:to-blue-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Pestaña: Tratamientos */}
            {activeTab === 'tratamientos' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Gestión de Tratamientos</h2>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Nuevo Tratamiento</h3>
                  <form onSubmit={guardarTratamiento} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha *</label>
                        <input
                          type="date"
                          value={nuevoTratamiento.fecha}
                          onChange={(e) => setNuevoTratamiento({...nuevoTratamiento, fecha: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Próxima Cita</label>
                        <input
                          type="date"
                          value={nuevoTratamiento.proximaCita}
                          onChange={(e) => setNuevoTratamiento({...nuevoTratamiento, proximaCita: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico *</label>
                      <textarea
                        value={nuevoTratamiento.diagnostico}
                        onChange={(e) => setNuevoTratamiento({...nuevoTratamiento, diagnostico: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                        placeholder="Ingrese el diagnóstico principal..."
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Plan de Tratamiento *</label>
                      <textarea
                        value={nuevoTratamiento.tratamiento}
                        onChange={(e) => setNuevoTratamiento({...nuevoTratamiento, tratamiento: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        rows={4}
                        placeholder="Describa el plan de tratamiento detallado..."
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                      <textarea
                        value={nuevoTratamiento.observaciones}
                        onChange={(e) => setNuevoTratamiento({...nuevoTratamiento, observaciones: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                        placeholder="Observaciones adicionales, recomendaciones, etc..."
                      />
                    </div>
                    
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-md hover:from-green-700 hover:to-green-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? 'Guardando...' : 'Guardar Tratamiento'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Lista de tratamientos anteriores */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial de Tratamientos</h3>
                  <div className="text-center py-8 text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>No hay tratamientos registrados para este paciente</p>
                    <p className="text-sm">Los tratamientos aparecerán aquí una vez que sean guardados</p>
                  </div>
                </div>
              </div>
            )}

            {/* Pestaña: Historial Clínico */}
            {activeTab === 'historial' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Historial Clínico</h2>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Nueva Entrada de Historial</h3>
                  <form onSubmit={guardarHistorial} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Consulta *</label>
                      <input
                        type="date"
                        value={nuevoHistorial.fecha}
                        onChange={(e) => setNuevoHistorial({...nuevoHistorial, fecha: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Motivo de Consulta *</label>
                      <textarea
                        value={nuevoHistorial.motivo}
                        onChange={(e) => setNuevoHistorial({...nuevoHistorial, motivo: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        rows={2}
                        placeholder="¿Por qué motivo consulta el paciente?"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Síntomas Presentados</label>
                      <textarea
                        value={nuevoHistorial.sintomas}
                        onChange={(e) => setNuevoHistorial({...nuevoHistorial, sintomas: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        rows={3}
                        placeholder="Describa los síntomas observados o reportados..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Evaluación Clínica *</label>
                      <textarea
                        value={nuevoHistorial.evaluacion}
                        onChange={(e) => setNuevoHistorial({...nuevoHistorial, evaluacion: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        rows={4}
                        placeholder="Evaluación profesional del estado del paciente..."
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Plan de Acción</label>
                      <textarea
                        value={nuevoHistorial.plan}
                        onChange={(e) => setNuevoHistorial({...nuevoHistorial, plan: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        rows={3}
                        placeholder="Plan de seguimiento y próximas acciones..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Medicamentos / Prescripciones</label>
                      <textarea
                        value={nuevoHistorial.medicamentos}
                        onChange={(e) => setNuevoHistorial({...nuevoHistorial, medicamentos: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        rows={3}
                        placeholder="Medicamentos prescritos, dosis, frecuencia..."
                      />
                    </div>
                    
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-md hover:from-emerald-700 hover:to-emerald-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? 'Guardando...' : 'Guardar Entrada'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Lista de entradas de historial */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Entradas Anteriores</h3>
                  <div className="text-center py-8 text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <p>No hay entradas de historial clínico registradas</p>
                    <p className="text-sm">Las consultas y evaluaciones aparecerán aquí cronológicamente</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mensaje de estado */}
        {mensaje && (
          <div className={`p-4 rounded-lg border-l-4 ${
            mensaje.includes('correctamente') ? 'bg-green-50 border-green-400 text-green-800' :
            mensaje.includes('Error') || mensaje.includes('error') ? 'bg-red-50 border-red-400 text-red-800' :
            'bg-blue-50 border-blue-400 text-blue-800'
          }`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {mensaje.includes('correctamente') ? (
                  <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : mensaje.includes('Error') || mensaje.includes('error') ? (
                  <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L10 11.414l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{mensaje}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}