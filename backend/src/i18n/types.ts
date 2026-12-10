export interface Messages {
  app: {
    apiName: string;
    corsBlocked: (origin: string) => string;
    routeNotFound: (method: string, path: string) => string;
    internalServerError: string;
    unhandledErrorLog: string;
    serverStarted: (port: number) => string;
    healthCheckUrl: (port: number) => string;
    shuttingDown: string;
    dbDisconnected: string;
  };
  auth: {
    missingApiKeyLog: string;
    securityConfigError: string;
    unauthorized: string;
  };
  health: {
    databaseConnectionError: string;
  };
  maintenanceRules: {
    invalidEquipmentType: (type: string) => string;
    hourMeterBelowLastMaintenance: string;
  };
  equipment: {
    listError: string;
    invalidId: string;
    notFound: (id: number) => string;
    detailError: string;
    codeRequired: string;
    codeEmpty: string;
    invalidType: (acceptedTypes: string) => string;
    invalidHourMeter: string;
    duplicateCode: (code: string) => string;
    duplicateCodeOther: (code: string) => string;
    hourMeterBelowLastMaintenance: (newValue: number, lastMaintenanceValue: number) => string;
    createError: string;
    updateError: string;
    deletedSuccess: (code: string) => string;
    deleteError: string;
  };
  maintenance: {
    registeredSuccess: string;
    registerError: string;
    historyError: string;
  };
}
