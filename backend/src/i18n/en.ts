import type { Messages } from './types';

export const en: Messages = {
  app: {
    apiName: 'Mining Equipment Registry API',
    corsBlocked: (origin: string) => `Blocked by CORS: origin not allowed (${origin})`,
    routeNotFound: (method: string, path: string) => `Route not found: ${method} ${path}`,
    internalServerError: 'Internal server error',
    unhandledErrorLog: 'Unhandled error:',
    serverStarted: (port: number) => `[API] Server started and listening on http://localhost:${port}`,
    healthCheckUrl: (port: number) => `[API] Health check available at http://localhost:${port}/health`,
    shuttingDown: '\n[API] Shutting down server gracefully...',
    dbDisconnected: '[API] Database connection closed.',
  },
  auth: {
    missingApiKeyLog: '[Security] API_KEY environment variable is not configured on the server.',
    securityConfigError: 'Server security configuration error',
    unauthorized: 'Unauthorized access: x-api-key or Authorization Bearer header is missing or invalid',
  },
  health: {
    databaseConnectionError: 'Could not connect to the database',
  },
  maintenanceRules: {
    invalidEquipmentType: (type: string) =>
      `Invalid equipment type: "${type}". Allowed types: camion, excavadora, perforadora.`,
    hourMeterBelowLastMaintenance:
      'Accumulated hour meter cannot be less than the hour meter of the last maintenance.',
  },
  equipment: {
    listError: 'Internal error while querying equipment',
    invalidId: 'Equipment ID must be a valid integer',
    notFound: (id: number) => `Equipment with ID ${id} not found`,
    detailError: 'Internal error while retrieving equipment details',
    codeRequired: 'Equipment code is required and must be a non-empty string',
    codeEmpty: 'Equipment code cannot be empty',
    invalidType: (acceptedTypes: string) =>
      `Invalid equipment type. Accepted types: ${acceptedTypes}`,
    invalidHourMeter: 'Hour meter must be a number greater than or equal to zero',
    duplicateCode: (code: string) =>
      `An equipment record with code "${code}" already exists`,
    duplicateCodeOther: (code: string) =>
      `Code "${code}" already belongs to another equipment record`,
    hourMeterBelowLastMaintenance: (newValue: number, lastMaintenanceValue: number) =>
      `Hour meter (${newValue}h) cannot be lower than the last maintenance hour meter (${lastMaintenanceValue}h)`,
    createError: 'Internal error while creating the new equipment',
    updateError: 'Internal error while updating the equipment',
    deletedSuccess: (code: string) =>
      `Equipment ${code} and its associated history were deleted successfully`,
    deleteError: 'Internal error while deleting the equipment',
  },
  maintenance: {
    registeredSuccess: 'Maintenance recorded and service cycle reset successfully',
    registerError: 'Internal error while recording maintenance',
    historyError: 'Internal error while querying maintenance history',
  },
};
