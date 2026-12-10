import { describe, it, expect } from 'vitest';
import {
  calcularHorasEnCiclo,
  obtenerIntervaloMantenimiento,
  evaluarRequiereMantenimiento,
  validarHorometroConsistente,
  calcularReinicioCiclo,
  INTERVALOS_MANTENIMIENTO,
} from '../../src/services/maintenanceRules';

describe('Maintenance Business Rules (Pure Domain Logic)', () => {
  describe('1. Maintenance Intervals by Equipment Type', () => {
    it('defines 500 hours for truck (camion)', () => {
      expect(obtenerIntervaloMantenimiento('camion')).toBe(500);
      expect(INTERVALOS_MANTENIMIENTO.camion).toBe(500);
    });

    it('defines 250 hours for excavator (excavadora)', () => {
      expect(obtenerIntervaloMantenimiento('excavadora')).toBe(250);
      expect(INTERVALOS_MANTENIMIENTO.excavadora).toBe(250);
    });

    it('defines 300 hours for drill (perforadora)', () => {
      expect(obtenerIntervaloMantenimiento('perforadora')).toBe(300);
      expect(INTERVALOS_MANTENIMIENTO.perforadora).toBe(300);
    });

    it('throws an error for unrecognized equipment types (EN default and ES)', () => {
      expect(() => obtenerIntervaloMantenimiento('grua')).toThrowError(
        /Invalid equipment type/
      );
      expect(() => obtenerIntervaloMantenimiento('grua', 'es')).toThrowError(
        /Tipo de equipo no válido/
      );
    });
  });

  describe('2. Operating Cycle Hours Calculation', () => {
    it('calculates elapsed hours in the current cycle accurately', () => {
      const horas = calcularHorasEnCiclo(275.5, 250.0);
      expect(horas).toBe(25.5);
    });

    it('handles initial zero hour meters properly', () => {
      const horas = calcularHorasEnCiclo(0, 0);
      expect(horas).toBe(0);
    });

    it('calculates hours when the last maintenance was at 0', () => {
      const horas = calcularHorasEnCiclo(150.0, 0);
      expect(horas).toBe(150.0);
    });

    it('throws an error when current hour meter is less than last maintenance hour meter', () => {
      expect(() => calcularHorasEnCiclo(200.0, 250.0)).toThrowError(
        /cannot be less than the hour meter of the last maintenance/
      );
      expect(() => calcularHorasEnCiclo(200.0, 250.0, 'es')).toThrowError(
        /no puede ser menor al horómetro del último mantenimiento/
      );
    });
  });

  describe('3. Required Maintenance Alert Evaluation', () => {
    it('returns true when cycle hours match the threshold exactly', () => {
      expect(evaluarRequiereMantenimiento('camion', 500)).toBe(true);
      expect(evaluarRequiereMantenimiento('excavadora', 250)).toBe(true);
      expect(evaluarRequiereMantenimiento('perforadora', 300)).toBe(true);
    });

    it('returns true when cycle hours exceed the configured threshold', () => {
      expect(evaluarRequiereMantenimiento('camion', 520.5)).toBe(true);
      expect(evaluarRequiereMantenimiento('excavadora', 260)).toBe(true);
      expect(evaluarRequiereMantenimiento('perforadora', 315)).toBe(true);
    });

    it('returns false when cycle hours are below the threshold', () => {
      expect(evaluarRequiereMantenimiento('camion', 499.9)).toBe(false);
      expect(evaluarRequiereMantenimiento('excavadora', 249)).toBe(false);
      expect(evaluarRequiereMantenimiento('perforadora', 299)).toBe(false);
    });

    it('returns false when cycle hours are zero after maintenance', () => {
      expect(evaluarRequiereMantenimiento('camion', 0)).toBe(false);
    });
  });

  describe('4. Hour Meter Consistency Validation', () => {
    it('accepts hour meter readings greater than or equal to last maintenance', () => {
      expect(validarHorometroConsistente(300, 250)).toBe(true);
      expect(validarHorometroConsistente(250, 250)).toBe(true);
    });

    it('rejects hour meter readings lower than the recorded last maintenance', () => {
      expect(validarHorometroConsistente(249.9, 250)).toBe(false);
    });
  });

  describe('5. Operating Cycle Reset', () => {
    it('updates maintenance baseline to current reading and resets cycle hours', () => {
      const resultado = calcularReinicioCiclo(520.0);
      expect(resultado).toEqual({
        horometroUltimoMantenimiento: 520.0,
        horasEnCiclo: 0,
        requiereMantenimiento: false,
      });
    });
  });
});

