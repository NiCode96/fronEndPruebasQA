// esto no puede ejecutarse del lado del cliente con el useclient
"use client";
import { useState, useEffect } from "react";
import FormularIngresoCliente from "@/componentes/FormularIngresoCliente";
import { se } from "date-fns/locale";
import { useRouter } from "next/navigation";

// Base de la API configurable por entorno (dev/prod)
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function GestionPaciente() {
  const [rut, setrut] = useState("");
  const [nombre, setnombre] = useState("");
  const [mensajeBusqueda, setmensajeBusqueda] = useState("");
  const [tablaPaciente, settablaPaciente] = useState([]);

  const router = useRouter();

  function seleccionarPaciente(paciente){
  router.push(`/dashboard/paciente/${paciente.rut}`);
  }

  async function coincidenciaRut(event) {
    event.preventDefault();

    try {
      const res = await fetch(`${API}/pacientes/contieneRut`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rut }),
      });

      const data = await res.json();

      if (!res.ok || !Array.isArray(data)) {
        setmensajeBusqueda("No hay conicidecias con la busqueda");
      } else {
        setmensajeBusqueda("Coincidencia encontrada");
        // SIEMPRE un array para que el .map no reviente
        settablaPaciente(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      alert(
        "Problema con la conexion a la base de datos contacte al equipo de soporte TI de NEX.IO"
      );
    }
  }



    async function coincidenciaNombre(event) {
    event.preventDefault();

    try {
      const res = await fetch(`${API}/pacientes/contieneNombre`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre }),
      });

      const data = await res.json();

      if (!res.ok || !Array.isArray(data)) {
        setmensajeBusqueda("No hay conicidecias con la busqueda");
      } else {
        setmensajeBusqueda("Coincidencia encontrada");
        // SIEMPRE un array para que el .map no reviente
        settablaPaciente(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      alert(
        "Problema con la conexion a la base de datos contacte al equipo de soporte TI de NEX.IO"
      );
    }
  }

  async function tablaPcientes() {
    const res = await fetch(`${API}/pacientes`);
    const data = await res.json();
    if (!res.ok) {
      setmensajeBusqueda(
        "No se logro conectar a la base de datos contacte al equipo de Soporte de NEX.IO"
      );
      return;
    } else {
      settablaPaciente(data);
    }
  }

  useEffect(() => {
    tablaPcientes(); // se ejecuta cuando se monta el componente
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Gestión de Pacientes</h1>
              <p className="text-slate-200">Registra nuevos pacientes y gestiona la información existente</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Última actualización: {new Date().toLocaleString('es-CL')}</span>
          </div>
        </div>

        {/* Formulario de Nuevo Paciente */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Registrar Nuevo Paciente</h2>
          <FormularIngresoCliente />
        </div>

        {/* Panel de Búsqueda */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Buscar Pacientes</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Búsqueda por RUT */}
            <div>
              <form onSubmit={coincidenciaRut} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Buscar por RUT</label>
                  <div className="flex gap-2">
                    <input
                      value={rut}
                      id="rut"
                      name="rut"
                      onChange={(event) => setrut(event.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Ingrese el RUT a buscar..."
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm transition-colors"
                    >
                      Buscar
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Búsqueda por Nombre */}
            <div>
              <form onSubmit={coincidenciaNombre} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Buscar por Nombre</label>
                  <div className="flex gap-2">
                    <input
                      value={nombre}
                      id="nombre"
                      name="nombre"
                      onChange={(event) => setnombre(event.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      placeholder="Ingrese el nombre a buscar..."
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm transition-colors"
                    >
                      Buscar
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Mensaje de búsqueda */}
          {mensajeBusqueda && (
            <div className={`mt-4 p-3 rounded-md text-sm ${
              mensajeBusqueda.includes('encontrada') ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {mensajeBusqueda}
            </div>
          )}
        </div>

        {/* Lista de Pacientes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Pacientes Registrados ({Array.isArray(tablaPaciente) ? tablaPaciente.length : 0})
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-900">Nombre</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-900">Apellido</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-900">RUT</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-900">Teléfono</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-900">Correo</th>
                  <th className="px-4 py-3 text-center font-medium text-gray-900">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {!Array.isArray(tablaPaciente) || tablaPaciente.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      <div className="flex flex-col items-center">
                        <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                        </svg>
                        No hay pacientes registrados
                      </div>
                    </td>
                  </tr>
                ) : (
                  tablaPaciente.map((paciente, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{paciente.nombre}</td>
                      <td className="px-4 py-3 text-gray-600">{paciente.apellido}</td>
                      <td className="px-4 py-3 text-gray-600 font-mono text-xs">{paciente.rut}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{paciente.telefono}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{paciente.correo}</td>
                      <td className="px-4 py-3 text-center">
                        <button 
                          onClick={() => seleccionarPaciente(paciente)}
                          type="button"
                          className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-xs font-medium transition-colors"
                        >
                          Ver Paciente
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
