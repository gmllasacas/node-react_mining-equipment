import type { Messages } from './types';

export const es: Messages = {
  app: {
    apiName: 'API de Registro de Equipos Mineros',
    corsBlocked: (origin: string) => `Bloqueado por CORS: origen no permitido (${origin})`,
    routeNotFound: (method: string, path: string) => `Ruta no encontrada: ${method} ${path}`,
    internalServerError: 'Error interno del servidor',
    unhandledErrorLog: 'Error no controlado:',
    serverStarted: (port: number) => `[API] Servidor iniciado y escuchando en http://localhost:${port}`,
    healthCheckUrl: (port: number) => `[API] Health check disponible en http://localhost:${port}/health`,
    shuttingDown: '\n[API] Apagando servidor de forma ordenada...',
    dbDisconnected: '[API] Conexión a la base de datos cerrada.',
  },
  auth: {
    missingApiKeyLog: '[Seguridad] Variable API_KEY no configurada en el servidor.',
    securityConfigError: 'Error de configuración de seguridad en el servidor',
    unauthorized: 'Acceso no autorizado: la cabecera x-api-key o Authorization Bearer es inválida o está ausente',
  },
  health: {
    databaseConnectionError: 'No se pudo conectar con la base de datos',
  },
  maintenanceRules: {
    invalidEquipmentType: (type: string) =>
      `Tipo de equipo no válido: "${type}". Tipos permitidos: camion, excavadora, perforadora.`,
    hourMeterBelowLastMaintenance:
      'El horómetro acumulado no puede ser menor al horómetro del último mantenimiento.',
  },
  equipment: {
    listError: 'Error interno al consultar los equipos',
    invalidId: 'El identificador de equipo debe ser un número entero válido',
    notFound: (id: number) => `Equipo con ID ${id} no encontrado`,
    detailError: 'Error interno al obtener el detalle del equipo',
    codeRequired: 'El código del equipo es obligatorio y debe ser una cadena no vacía',
    codeEmpty: 'El código de equipo no puede ser vacío',
    invalidType: (acceptedTypes: string) =>
      `El tipo de equipo no es válido. Tipos aceptados: ${acceptedTypes}`,
    invalidHourMeter: 'El horómetro debe ser un número igual o mayor a cero',
    duplicateCode: (code: string) =>
      `Ya existe un equipo registrado con el código "${code}"`,
    duplicateCodeOther: (code: string) =>
      `El código "${code}" ya pertenece a otro equipo`,
    hourMeterBelowLastMaintenance: (newValue: number, lastMaintenanceValue: number) =>
      `El horómetro (${newValue}h) no puede ser inferior al horómetro del último mantenimiento (${lastMaintenanceValue}h)`,
    createError: 'Error interno al registrar el nuevo equipo',
    updateError: 'Error interno al actualizar el equipo',
    deletedSuccess: (code: string) =>
      `Equipo ${code} eliminado exitosamente con su historial asociado`,
    deleteError: 'Error interno al eliminar el equipo',
  },
  maintenance: {
    registeredSuccess: 'Mantenimiento registrado y ciclo de servicio reiniciado exitosamente',
    registerError: 'Error interno al registrar el mantenimiento',
    historyError: 'Error interno al consultar el historial de mantenimientos',
  },
};
