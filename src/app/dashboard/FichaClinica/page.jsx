"use client";
import { useState, useEffect } from "react";

// Base de la API configurable por entorno (dev/prod)
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function FichaClinica() {
  // Estados principales
  const [rut, setRut] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [paciente, setPaciente] = useState(null);
  const [fichas, setFichas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('nueva'); // 'nueva', 'historial', 'editar'
  
  // Estados para nueva ficha
  const [nuevaFicha, setNuevaFicha] = useState({
    fechaConsulta: '',
    anamnesis: '',
    diagnostico: '',
    indicaciones: '',
    observaciones: '',
    anotacionConsulta: ''
  });
  
  // Estados para edición
  const [fichaEditando, setFichaEditando] = useState(null);
  const [datosEdicion, setDatosEdicion] = useState({});
  
  // Estados para mensajes
  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  
  // Estados para búsqueda y filtros
  const [terminoBusqueda, setTerminoBusqueda] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");
  const [ordenamiento, setOrdenamiento] = useState('desc'); // 'asc' | 'desc'
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]); // Para múltiples resultados
  const [mostrandoResultados, setMostrandoResultados] = useState(false);



  // Funciones auxiliares
  function formatearFecha(valor) {
    if (!valor) return "";
    try {
      const fecha = new Date(valor);
      if (isNaN(fecha.getTime())) return "Fecha inválida";
      return fecha.toLocaleDateString('es-CL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return "Fecha inválida";
    }
  }

  function formatearFechaCorta(valor) {
    if (!valor) return "";
    const soloFecha = valor.toString().split("T")[0];
    const [yyyy, mm, dd] = soloFecha.split("-");
    if (!yyyy || !mm || !dd) return valor;
    return `${dd}/${mm}/${yyyy}`;
  }

  function formatearFechaInput(valor) {
    if (!valor) return "";
    return valor.toString().split("T")[0];
  }

  function normaliza(texto) {
    return (texto || "").replace(/\r\n/g, "\n");
  }

  // Auto-limpiar mensajes
  useEffect(() => {
    if (mensajeExito) {
      const timer = setTimeout(() => setMensajeExito(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [mensajeExito]);

  useEffect(() => {
    if (mensajeError) {
      const timer = setTimeout(() => setMensajeError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [mensajeError]);

  // Resetear pestaña activa cuando cambia el paciente
  useEffect(() => {
    if (paciente) {
      setActiveTab('nueva');
      cargarFichasPaciente();
    }
  }, [paciente]);




  // Buscar paciente por RUT
  async function buscarPaciente(evento) {
    if (evento) {
      evento.preventDefault();
    }
    
    if (!rut.trim()) {
      setMensajeError("Por favor ingrese un RUT o nombre para buscar");
      return;
    }

    setLoading(true);
    setMensajeError("");
    
    try {
      // Determinar si es RUT o nombre basado en el formato
      // Acepta: 12345678-9, 12.345.678-9, 12345678, o solo números
      const esRUT = /^[\d\.]+-?[\dkK]?$|^\d{7,10}$/.test(rut.trim()) || /^\d+$/.test(rut.trim());
      const endpoint = esRUT ? '/pacientes/contieneRut' : '/pacientes/contieneNombre';
      
      // Si es RUT, limpiar el formato (quitar puntos y guiones para buscar)
      let valorBusqueda = rut.trim();
      if (esRUT) {
        // Remover puntos y guiones, mantener solo números y K
        valorBusqueda = rut.trim().replace(/[\.\-]/g, '');
      }
      
      const body = esRUT ? { rut: valorBusqueda } : { nombre: valorBusqueda };
      
      const response = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();

      // Los endpoints del backend devuelven directamente el array de resultados
      if (Array.isArray(data) && data.length > 0) {
        if (data.length === 1) {
          // Si solo hay un resultado, seleccionarlo automáticamente
          seleccionarPaciente(data[0]);
        } else {
          // Si hay múltiples resultados, mostrar opciones
          setResultadosBusqueda(data);
          setMostrandoResultados(true);
          setMensajeError("");
          setMensajeExito(`Se encontraron ${data.length} pacientes. Seleccione uno:`);
        }
      } else {
        setPaciente(null);
        setFichas([]);
        setResultadosBusqueda([]);
        setMostrandoResultados(false);
        setMensajeError("No se encontró ningún paciente con esos datos");
      }
    } catch (error) {
      console.error('Error al buscar paciente:', error);
      setPaciente(null);
      setFichas([]);
      setMensajeError("Error de conexión al buscar paciente. Verifique la conexión a internet.");
    } finally {
      setLoading(false);
    }
  }

  // Seleccionar un paciente específico de los resultados
  async function seleccionarPaciente(pacienteSeleccionado) {
    setPaciente(pacienteSeleccionado);
    setResultadosBusqueda([]);
    setMostrandoResultados(false);
    setMensajeError("");
    setMensajeExito(`Paciente seleccionado: ${pacienteSeleccionado.nombre} ${pacienteSeleccionado.apellido}`);
    // Cargar fichas existentes usando el paciente seleccionado
    await cargarFichasPacienteEspecifico(pacienteSeleccionado.id_paciente);
  }

  // Cargar fichas clínicas del paciente
  async function cargarFichasPaciente() {
    if (!paciente || !paciente.id_paciente) {
      setFichas([]);
      return;
    }
    await cargarFichasPacienteEspecifico(paciente.id_paciente);
  }

  // Cargar fichas de un paciente específico por ID
  async function cargarFichasPacienteEspecifico(idPaciente) {
    if (!idPaciente) {
      setFichas([]);
      return;
    }

    try {
      const response = await fetch(`${API}/ficha/fichadepaciente`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id_paciente: idPaciente })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();

      // El backend devuelve directamente el array de fichas
      if (Array.isArray(data)) {
        setFichas(data);
      } else {
        setFichas([]);
        console.error('Error al cargar fichas - formato inesperado:', data);
      }
    } catch (error) {
      console.error('Error al cargar fichas:', error);
      setFichas([]);
    }
  }



  // Guardar nueva ficha clínica
  async function guardarNuevaFicha() {
    if (!paciente || !paciente.id_paciente) {
      setMensajeError("Debe seleccionar un paciente primero");
      return;
    }

    // Validar campos obligatorios
    const camposRequeridos = ['anamnesis', 'diagnostico', 'indicaciones'];
    for (let campo of camposRequeridos) {
      if (!nuevaFicha[campo] || !nuevaFicha[campo].trim()) {
        setMensajeError(`El campo ${campo} es obligatorio`);
        return;
      }
    }

    try {
      setLoading(true);
      setMensajeError("");
      
      const fichaData = {
        id_paciente: paciente.id_paciente,
        fechaConsulta: nuevaFicha.fechaConsulta || new Date().toISOString().split('T')[0],
        anamnesis: normaliza(nuevaFicha.anamnesis),
        diagnostico: normaliza(nuevaFicha.diagnostico),
        indicaciones: normaliza(nuevaFicha.indicaciones),
        observaciones: normaliza(nuevaFicha.observaciones || ''),
        anotacionConsulta: normaliza(nuevaFicha.anotacionConsulta || '')
      };

      const response = await fetch(`${API}/ficha/crearFicha`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fichaData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMensajeExito("Ficha clínica creada exitosamente");
        setMensajeError("");
        
        // Limpiar formulario
        setNuevaFicha({
          fechaConsulta: '',
          anamnesis: '',
          diagnostico: '',
          indicaciones: '',
          observaciones: '',
          anotacionConsulta: ''
        });
        
        // Recargar fichas
        await cargarFichasPaciente();
        setActiveTab('historial');
      } else {
        setMensajeError(`Error: ${data.message || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      setMensajeError("Error de conexión al crear la ficha clínica");
    } finally {
      setLoading(false);
    }
  }

  // Actualizar ficha existente
  async function actualizarFicha(evento) {
    evento.preventDefault();
    
    if (!fichaEditando || !paciente) {
      setMensajeError("Error en la selección de ficha para editar");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API}/ficha/editarFicha`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_paciente: paciente.id_paciente,
          id_ficha: fichaEditando.id_ficha,
          fechaConsulta: datosEdicion.fechaConsulta,
          observaciones: normaliza(datosEdicion.observaciones),
          anotacionConsulta: normaliza(datosEdicion.anotacionConsulta),
          anamnesis: normaliza(datosEdicion.anamnesis),
          diagnostico: normaliza(datosEdicion.diagnostico),
          indicaciones: normaliza(datosEdicion.indicaciones),
        })
      });

      const data = await res.json();

      if (res.ok) {
        setMensajeExito("Ficha clínica actualizada exitosamente");
        
        // Limpiar estado de edición
        setFichaEditando(null);
        setDatosEdicion({});
        
        // Recargar fichas
        await cargarFichasPaciente();
        
        // Volver a historial
        setActiveTab('historial');
      } else {
        setMensajeError(`Error al actualizar: ${data.message || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      setMensajeError("Error de conexión al actualizar la ficha");
    } finally {
      setLoading(false);
    }
  }



  // Seleccionar ficha para editar
  function seleccionarFichaParaEditar(ficha) {
    setFichaEditando(ficha);
    setDatosEdicion({
      fechaConsulta: formatearFechaInput(ficha.fechaConsulta),
      anamnesis: ficha.anamnesis || '',
      diagnostico: ficha.diagnostico || '',
      indicaciones: ficha.indicaciones || '',
      observaciones: ficha.observaciones || '',
      anotacionConsulta: ficha.anotacionConsulta || ''
    });
    setActiveTab('editar');
    setMensajeExito("Ficha seleccionada para edición");
  }

  // Eliminar ficha clínica
  async function eliminarFicha(ficha) {
    const confirmar = window.confirm(
      `¿Está seguro de que desea eliminar la ficha clínica del ${formatearFechaCorta(ficha.fechaConsulta)}?\n\nEsta acción no se puede deshacer.`
    );
    
    if (!confirmar) return;

    try {
      setLoading(true);
      const res = await fetch(`${API}/ficha/eliminar`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id_paciente: paciente.id_paciente, 
          id_ficha: ficha.id_ficha 
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMensajeExito("Ficha clínica eliminada correctamente");
        
        // Si estamos editando esta ficha, cancelar la edición
        if (fichaEditando?.id_ficha === ficha.id_ficha) {
          setFichaEditando(null);
          setDatosEdicion({});
          setActiveTab('historial');
        }
        
        // Recargar fichas
        await cargarFichasPaciente();
      } else {
        setMensajeError(`Error al eliminar: ${data.message || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      setMensajeError("Error de conexión al eliminar la ficha");
    } finally {
      setLoading(false);
    }
  }

  // Cancelar edición
  function cancelarEdicion() {
    setFichaEditando(null);
    setDatosEdicion({});
    setActiveTab('historial');
    setMensajeExito("Edición cancelada");
  }

  // Filtrar fichas según término de búsqueda
  function fichasFiltradas() {
    let fichasFiltradas = [...fichas];
    
    // Filtrar por término de búsqueda
    if (terminoBusqueda.trim()) {
      const termino = terminoBusqueda.toLowerCase();
      fichasFiltradas = fichasFiltradas.filter(ficha => 
        (ficha.diagnostico || '').toLowerCase().includes(termino) ||
        (ficha.anamnesis || '').toLowerCase().includes(termino) ||
        (ficha.indicaciones || '').toLowerCase().includes(termino) ||
        (ficha.observaciones || '').toLowerCase().includes(termino)
      );
    }
    
    // Filtrar por fecha
    if (filtroFecha) {
      fichasFiltradas = fichasFiltradas.filter(ficha => {
        const fechaFicha = formatearFechaInput(ficha.fechaConsulta);
        return fechaFicha === filtroFecha;
      });
    }
    
    // Ordenar
    fichasFiltradas.sort((a, b) => {
      const fechaA = new Date(a.fechaConsulta);
      const fechaB = new Date(b.fechaConsulta);
      return ordenamiento === 'desc' ? fechaB - fechaA : fechaA - fechaB;
    });
    
    return fichasFiltradas;
  }



  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Gestión de Ficha Clínica</h1>
              <p className="text-slate-200">Gestión integral del historial médico de pacientes</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Última actualización: {new Date().toLocaleString('es-CL')}</span>
          </div>
        </div>

        {/* Búsqueda de Paciente */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Buscar Paciente</h2>
          </div>
          
          <form onSubmit={buscarPaciente} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={rut}
              onChange={(e) => setRut(e.target.value)}
              placeholder="Ingrese RUT o nombre del paciente (ej: 12345678-9 o Juan)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-md hover:from-blue-700 hover:to-blue-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </form>
        </div>

        {/* Resultados de Búsqueda Múltiples */}
        {mostrandoResultados && resultadosBusqueda.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Seleccionar Paciente</h2>
            </div>

            <div className="space-y-4">
              {resultadosBusqueda.map((resultado, index) => (
                <div 
                  key={resultado.id_paciente || index}
                  className="border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer overflow-hidden"
                  onClick={() => seleccionarPaciente(resultado)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {resultado.nombre} {resultado.apellido}
                          </h3>
                          <p className="text-sm text-gray-600">ID: {resultado.id_paciente}</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium">
                        Seleccionar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">RUT</p>
                        <p className="text-sm font-semibold text-gray-900 font-mono">{resultado.rut || 'No registrado'}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Fecha de Nacimiento</p>
                        <p className="text-sm font-semibold text-gray-900">{resultado.nacimiento ? formatearFecha(resultado.nacimiento) : 'No registrada'}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Sexo</p>
                        <p className="text-sm font-semibold text-gray-900">{resultado.sexo || 'No registrado'}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Teléfono</p>
                        <p className="text-sm font-semibold text-gray-900">{resultado.telefono || 'No registrado'}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Email</p>
                        <p className="text-sm font-semibold text-gray-900 truncate">{resultado.correo || 'No registrado'}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">País</p>
                        <p className="text-sm font-semibold text-gray-900">{resultado.pais || 'No registrado'}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wider">Dirección</p>
                        <p className="text-sm font-semibold text-gray-900">{resultado.direccion || 'No registrada'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setMostrandoResultados(false);
                  setResultadosBusqueda([]);
                  setMensajeExito("");
                }}
                className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                ← Realizar nueva búsqueda
              </button>
            </div>
          </div>
        )}

        {/* Información del Paciente */}
        {paciente && !mostrandoResultados && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Datos del Paciente</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Nombre Completo</p>
                <p className="text-lg font-semibold text-gray-900">{paciente.nombre} {paciente.apellido}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600">RUT</p>
                <p className="text-lg font-semibold text-gray-900 font-mono">{paciente.rut}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Fecha de Nacimiento</p>
                <p className="text-lg font-semibold text-gray-900">{formatearFecha(paciente.nacimiento)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Sexo</p>
                <p className="text-lg font-semibold text-gray-900">{paciente.sexo}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Teléfono</p>
                <p className="text-lg font-semibold text-gray-900">{paciente.telefono || 'No registrado'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Email</p>
                <p className="text-lg font-semibold text-gray-900">{paciente.correo || 'No registrado'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Pestañas principales */}
        {paciente && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200">
              <nav className="flex">
                {[
                  { id: 'nueva', name: 'Nueva Ficha', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6' },
                  { id: 'historial', name: 'Historial Clínico', icon: 'M9 12h6m-6 4h6m-7 9V7a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H8a2 2 0 01-2-2z' },
                  ...(fichaEditando ? [{ id: 'editar', name: 'Editar Ficha', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' }] : [])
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

            <div className="p-6">
              {/* Pestaña: Nueva Ficha */}
              {activeTab === 'nueva' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-gray-900">Crear Nueva Ficha Clínica</h3>
                  <form onSubmit={(e) => { e.preventDefault(); guardarNuevaFicha(); }} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Consulta *</label>
                      <input
                        type="date"
                        value={nuevaFicha.fechaConsulta}
                        onChange={(e) => setNuevaFicha({...nuevaFicha, fechaConsulta: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Anamnesis</label>
                        <textarea
                          value={nuevaFicha.anamnesis}
                          onChange={(e) => setNuevaFicha({...nuevaFicha, anamnesis: e.target.value})}
                          placeholder="Historial clínico y antecedentes del paciente..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico</label>
                        <textarea
                          value={nuevaFicha.diagnostico}
                          onChange={(e) => setNuevaFicha({...nuevaFicha, diagnostico: e.target.value})}
                          placeholder="Diagnóstico clínico del paciente..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Indicaciones / Tratamiento</label>
                        <textarea
                          value={nuevaFicha.indicaciones}
                          onChange={(e) => setNuevaFicha({...nuevaFicha, indicaciones: e.target.value})}
                          placeholder="Plan de tratamiento e indicaciones..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                        <textarea
                          value={nuevaFicha.observaciones}
                          onChange={(e) => setNuevaFicha({...nuevaFicha, observaciones: e.target.value})}
                          placeholder="Observaciones adicionales..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Anotaciones de Consulta</label>
                      <textarea
                        value={nuevaFicha.anotacionConsulta}
                        onChange={(e) => setNuevaFicha({...nuevaFicha, anotacionConsulta: e.target.value})}
                        placeholder="Notas internas y recordatorios..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-md hover:from-green-700 hover:to-green-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? 'Guardando...' : 'Guardar Ficha Clínica'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Pestaña: Historial Clínico */}
              {activeTab === 'historial' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h3 className="text-xl font-semibold text-gray-900">
                      Historial Clínico ({fichasFiltradas().length} registros)
                    </h3>
                    
                    {/* Controles de búsqueda y filtros */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={terminoBusqueda}
                        onChange={(e) => setTerminoBusqueda(e.target.value)}
                        placeholder="Buscar en fichas..."
                        className="px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <input
                        type="date"
                        value={filtroFecha}
                        onChange={(e) => setFiltroFecha(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      <select
                        value={ordenamiento}
                        onChange={(e) => setOrdenamiento(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      >
                        <option value="desc">Más recientes</option>
                        <option value="asc">Más antiguos</option>
                      </select>
                    </div>
                  </div>

                  {fichasFiltradas().length === 0 ? (
                    <div className="text-center py-12">
                      <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-500">No hay fichas clínicas registradas</p>
                      <p className="text-sm text-gray-400">Las fichas aparecerán aquí una vez creadas</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {fichasFiltradas().map((ficha) => (
                        <div key={ficha.id_ficha} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900">
                                Consulta del {formatearFecha(ficha.fechaConsulta)}
                              </h4>
                              <p className="text-sm text-gray-500">
                                Registrado el {formatearFechaCorta(ficha.fechaCreacion || ficha.fechaConsulta)}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => seleccionarFichaParaEditar(ficha)}
                                className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => eliminarFicha(ficha)}
                                className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {ficha.anamnesis && (
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Anamnesis</h5>
                                <p className="text-gray-700 whitespace-pre-wrap text-sm">{ficha.anamnesis}</p>
                              </div>
                            )}
                            {ficha.diagnostico && (
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Diagnóstico</h5>
                                <p className="text-gray-700 whitespace-pre-wrap text-sm">{ficha.diagnostico}</p>
                              </div>
                            )}
                            {ficha.indicaciones && (
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Indicaciones / Tratamiento</h5>
                                <p className="text-gray-700 whitespace-pre-wrap text-sm">{ficha.indicaciones}</p>
                              </div>
                            )}
                            {ficha.observaciones && (
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Observaciones</h5>
                                <p className="text-gray-700 whitespace-pre-wrap text-sm">{ficha.observaciones}</p>
                              </div>
                            )}
                            {ficha.anotacionConsulta && (
                              <div className="lg:col-span-2">
                                <h5 className="font-medium text-gray-900 mb-2">Anotaciones de Consulta</h5>
                                <p className="text-gray-700 whitespace-pre-wrap text-sm">{ficha.anotacionConsulta}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Pestaña: Editar Ficha */}
              {activeTab === 'editar' && fichaEditando && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-900">
                      Editar Ficha del {formatearFecha(fichaEditando.fechaConsulta)}
                    </h3>
                    <button
                      onClick={cancelarEdicion}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                  
                  <form onSubmit={actualizarFicha} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Consulta *</label>
                      <input
                        type="date"
                        value={datosEdicion.fechaConsulta}
                        onChange={(e) => setDatosEdicion({...datosEdicion, fechaConsulta: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Anamnesis</label>
                        <textarea
                          value={datosEdicion.anamnesis}
                          onChange={(e) => setDatosEdicion({...datosEdicion, anamnesis: e.target.value})}
                          placeholder="Historial clínico y antecedentes del paciente..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico</label>
                        <textarea
                          value={datosEdicion.diagnostico}
                          onChange={(e) => setDatosEdicion({...datosEdicion, diagnostico: e.target.value})}
                          placeholder="Diagnóstico clínico del paciente..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Indicaciones / Tratamiento</label>
                        <textarea
                          value={datosEdicion.indicaciones}
                          onChange={(e) => setDatosEdicion({...datosEdicion, indicaciones: e.target.value})}
                          placeholder="Plan de tratamiento e indicaciones..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                        <textarea
                          value={datosEdicion.observaciones}
                          onChange={(e) => setDatosEdicion({...datosEdicion, observaciones: e.target.value})}
                          placeholder="Observaciones adicionales..."
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Anotaciones de Consulta</label>
                      <textarea
                        value={datosEdicion.anotacionConsulta}
                        onChange={(e) => setDatosEdicion({...datosEdicion, anotacionConsulta: e.target.value})}
                        placeholder="Notas internas y recordatorios..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={cancelarEdicion}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-md hover:from-blue-700 hover:to-blue-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? 'Actualizando...' : 'Actualizar Ficha'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mensajes de estado */}
        {(mensaje || mensajeExito || mensajeError) && (
          <div className="space-y-3">
            {mensaje && (
              <div className="p-4 rounded-lg border-l-4 bg-blue-50 border-blue-400 text-blue-800">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-blue-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="font-medium">{mensaje}</p>
                </div>
              </div>
            )}
            
            {mensajeExito && (
              <div className="p-4 rounded-lg border-l-4 bg-green-50 border-green-400 text-green-800">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-green-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <p className="font-medium">{mensajeExito}</p>
                </div>
              </div>
            )}
            
            {mensajeError && (
              <div className="p-4 rounded-lg border-l-4 bg-red-50 border-red-400 text-red-800">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L10 11.414l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="font-medium">{mensajeError}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
