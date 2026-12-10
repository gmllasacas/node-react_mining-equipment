import type { TipoEquipo } from '../types';

export interface FrontendMessages {
  meta: {
    title: string;
  };
  common: {
    cancel: string;
    close: string;
    equipmentTypes: Record<TipoEquipo, string>;
    equipmentTypeDescriptions: Record<TipoEquipo, string>;
  };
  api: {
    httpError: (status: number, statusText: string) => string;
  };
  header: {
    brandTitle: string;
    brandSubtitle: string;
    checking: string;
    apiHealthy: string;
    apiDisconnected: string;
    healthTitle: (status: string, dbStatus: string, latencyMs: number) => string;
    healthTitleDefault: string;
    newEquipment: string;
    languageLabel: string;
  };
  metrics: {
    totalMachinery: string;
    registeredUnits: string;
    operationalEquipment: string;
    requiresService: string;
    immediateAttention: string;
    noAlerts: string;
    totalFleetHours: string;
    operatingHours: string;
  };
  app: {
    pageTitle: string;
    pageSubtitle: string;
    tableViewTitle: string;
    gridViewTitle: string;
    searchPlaceholder: string;
    filterTypeLabel: string;
    filterAllTypes: string;
    filterAllStatus: string;
    filterOperational: string;
    filterRequiresService: string;
    loadingFleet: string;
    serverErrorTitle: string;
    serverConnectionFallbackError: string;
    retryConnection: string;
    noEquipmentTitle: string;
    noEquipmentFiltered: string;
    noEquipmentEmpty: string;
    footerText: string;
    closeNotificationAria: string;
    pingSuccess: (latencyMs: number) => string;
    pingError: (message: string) => string;
    equipmentUpdated: (code: string) => string;
    equipmentCreated: (code: string) => string;
    maintenanceAlert: (code: string, cycleHours: number) => string;
    hoursAdded: (increment: number, code: string, totalHours: number, cycleHours: number) => string;
    simulateHoursError: (message: string) => string;
    maintenanceRegistered: (code: string) => string;
    equipmentDeleted: (code: string) => string;
  };
  table: {
    code: string;
    type: string;
    totalHourMeter: string;
    operatingCycle: string;
    status: string;
    actions: string;
    intervalLabel: (hours: number) => string;
    lastServiceLabel: (hours: number) => string;
    requiresMaintenance: string;
    preventiveAlert: string;
    operational: string;
    simulateTitle: string;
    serviceButton: string;
    serviceTitle: string;
    historyTitle: string;
    editTitle: string;
    deleteTitle: string;
  };
  card: {
    editTitle: string;
    deleteTitle: string;
    urgentMaintenance: string;
    operationalRemaining: (hours: number) => string;
    totalHourMeter: string;
    lastService: string;
    cycleLabel: (hoursInCycle: number, interval: number) => string;
    simulateTitle: string;
    historyButton: string;
    historyTitle: string;
    serviceButton: string;
  };
  equipmentModal: {
    editTitle: string;
    createTitle: string;
    codeRequiredError: string;
    negativeHourMeterError: string;
    hourMeterBelowLastServiceError: (hours: number) => string;
    saveErrorFallback: string;
    uniqueCodeLabel: string;
    codePlaceholder: string;
    machineryTypeLabel: string;
    currentReadingLabel: string;
    initialHourMeterLabel: string;
    hoursUnitLabel: string;
    lastServiceHourMeter: (hours: number) => string;
    saving: string;
    saveChanges: string;
    createEquipment: string;
  };
  maintenanceModal: {
    title: string;
    equipmentPrefix: string;
    registerErrorFallback: string;
    atomicResetTitle: string;
    atomicResetPart1: string;
    atomicResetPart2: string;
    atomicResetPart3: string;
    technicianLabel: string;
    technicianPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitting: string;
    confirmButton: string;
  };
  historyModal: {
    title: string;
    equipmentPrefix: string;
    loadErrorFallback: string;
    loadingHistory: string;
    emptyTitle: string;
    emptyDescription: string;
    technicianPrefix: string;
    noNotes: string;
  };
  deleteModal: {
    title: string;
    deleteErrorFallback: string;
    confirmQuestionPrefix: string;
    confirmQuestionSuffix: string;
    permanentActionTitle: string;
    permanentActionDescription: string;
    deleting: string;
    deleteButton: string;
  };
}
