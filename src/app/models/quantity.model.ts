export interface QuantityDTO {
  value: number;
  unit: string;
  type: string;
}

export interface QuantityInputDTO {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
}

export interface QuantityMeasurementDTO {
  id: number;
  thisValue: number;
  thisUnit: string;
  thisMeasurementType: string;
  thatValue: number;
  thatUnit: string;
  thatMeasurementType: string;
  operation: string;
  resultString: string;
  resultValue: number;
  resultUnit: string;
  resultMeasurementType: string;
  errorMessage: string;
  error: boolean;
  createdAt: string;
}

export enum MeasurementType {
  LENGTH = 'LENGTH',
  WEIGHT = 'WEIGHT',
  VOLUME = 'VOLUME',
  TEMPERATURE = 'TEMPERATURE'
}

export const getUnitsForType = (type: MeasurementType): string[] => {
  const units: Record<MeasurementType, string[]> = {
    [MeasurementType.LENGTH]: ['FEET', 'INCHES', 'YARD', 'CENTIMETER'],
    [MeasurementType.WEIGHT]: ['KILOGRAM', 'GRAM', 'TONNE'],
    [MeasurementType.VOLUME]: ['GALLON', 'LITER', 'MILLILITER'],
    [MeasurementType.TEMPERATURE]: ['CELSIUS', 'FAHRENHEIT', 'KELVIN']
  };
  return units[type] || [];
};

export const UNITS: Record<MeasurementType, string[]> = {
  [MeasurementType.LENGTH]: ['FEET', 'INCHES', 'YARD', 'CENTIMETER'],
  [MeasurementType.WEIGHT]: ['KILOGRAM', 'GRAM', 'TONNE'],
  [MeasurementType.VOLUME]: ['GALLON', 'LITER', 'MILLILITER'],
  [MeasurementType.TEMPERATURE]: ['CELSIUS', 'FAHRENHEIT', 'KELVIN']
};

export const UNIT_LABELS: Record<string, string> = {
  FEET: 'Feet',
  INCHES: 'Inches',
  YARD: 'Yard',
  CENTIMETER: 'Centimeter',
  KILOGRAM: 'Kilogram',
  GRAM: 'Gram',
  TONNE: 'Tonne',
  GALLON: 'Gallon',
  LITER: 'Liter',
  MILLILITER: 'Milliliter',
  CELSIUS: 'Celsius',
  FAHRENHEIT: 'Fahrenheit',
  KELVIN: 'Kelvin'
};
