import { getMessages, type Locale } from '../i18n';

export type TipoEquipo = 'camion' | 'excavadora' | 'perforadora';

export const INTERVALOS_MANTENIMIENTO: Record<TipoEquipo, number> = {
  camion: 500,
  excavadora: 250,
  perforadora: 300,
};

export function obtenerIntervaloMantenimiento(
  tipo: TipoEquipo | string,
  locale?: Locale
): number {
  const intervalo = INTERVALOS_MANTENIMIENTO[tipo as TipoEquipo];
  if (!intervalo) {
    throw new Error(getMessages(locale).maintenanceRules.invalidEquipmentType(tipo));
  }
  return intervalo;
}

export function calcularHorasEnCiclo(
  horometro: number,
  horometroUltimoMantenimiento: number,
  locale?: Locale
): number {
  if (horometro < horometroUltimoMantenimiento) {
    throw new Error(getMessages(locale).maintenanceRules.hourMeterBelowLastMaintenance);
  }
  return Number((horometro - horometroUltimoMantenimiento).toFixed(2));
}

export function evaluarRequiereMantenimiento(
  tipo: TipoEquipo | string,
  horasEnCiclo: number
): boolean {
  const intervalo = obtenerIntervaloMantenimiento(tipo);
  return horasEnCiclo >= intervalo;
}

export function validarHorometroConsistente(
  nuevoHorometro: number,
  horometroUltimoMantenimiento: number
): boolean {
  return nuevoHorometro >= horometroUltimoMantenimiento;
}

export function calcularReinicioCiclo(horometro: number) {
  return {
    horometroUltimoMantenimiento: horometro,
    horasEnCiclo: 0,
    requiereMantenimiento: false,
  };
}

