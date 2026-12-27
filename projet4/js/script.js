const categories = {
  length: {
    units: [
      { id: 'mm', label: 'Millimètre (mm)', factor: 0.001 },
      { id: 'cm', label: 'Centimètre (cm)', factor: 0.01 },
      { id: 'm', label: 'Mètre (m)', factor: 1 },
      { id: 'km', label: 'Kilomètre (km)', factor: 1000 },
      { id: 'in', label: 'Pouce (in)', factor: 0.0254 },
      { id: 'ft', label: 'Pied (ft)', factor: 0.3048 },
      { id: 'mi', label: 'Mile (mi)', factor: 1609.344 }
    ],
    defaults: ['m', 'km']
  },
  mass: {
    units: [
      { id: 'mg', label: 'Milligramme (mg)', factor: 0.001 },
      { id: 'g', label: 'Gramme (g)', factor: 1 },
      { id: 'kg', label: 'Kilogramme (kg)', factor: 1000 },
      { id: 't', label: 'Tonne (t)', factor: 1000000 },
      { id: 'oz', label: 'Once (oz)', factor: 28.349523125 },
      { id: 'lb', label: 'Livre (lb)', factor: 453.59237 }
    ],
    defaults: ['kg', 'g']
  },
  currency: {
    units: [
      { id: 'TND', label: 'Dinar tunisien (TND)', factor: 1 },
      { id: 'EUR', label: 'Euro (EUR)', factor: 3.4 },
      { id: 'USD', label: 'Dollar américain (USD)', factor: 3.1 }
    ],
    defaults: ['EUR', 'TND']
  },
  temperature: {
    units: [
      { id: 'C', label: 'Celsius (°C)', symbol: '°C' },
      { id: 'F', label: 'Fahrenheit (°F)', symbol: '°F' },
      { id: 'K', label: 'Kelvin (K)', symbol: 'K' }
    ],
    defaults: ['C', 'F']
  }
};

const category = document.querySelector('#category');
const valueField = document.querySelector('#value');
const from = document.querySelector('#from');
const to = document.querySelector('#to');
const result = document.querySelector('#result');
const detail = document.querySelector('#detail');
const formatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 6 });
const scientific = new Intl.NumberFormat('fr-FR', { notation: 'scientific', maximumFractionDigits: 6 });

function formatNumber(value) {
  const absolute = Math.abs(value);
  return absolute >= 1e12 || (absolute > 0 && absolute < 0.000001)
    ? scientific.format(value)
    : formatter.format(value);
}

function fillUnits() {
  const current = categories[category.value];
  document.querySelector('#rate-note').hidden = category.value !== 'currency';
  from.replaceChildren();
  to.replaceChildren();
  current.units.forEach((unit) => {
    from.add(new Option(unit.label, unit.id));
    to.add(new Option(unit.label, unit.id));
  });
  [from.value, to.value] = current.defaults;
  convert();
}

function toCelsius(value, unit) {
  if (unit === 'F') return (value - 32) * 5 / 9;
  if (unit === 'K') return value - 273.15;
  return value;
}

function fromCelsius(value, unit) {
  if (unit === 'F') return value * 9 / 5 + 32;
  if (unit === 'K') return value + 273.15;
  return value;
}

function convert() {
  const value = valueField.valueAsNumber;
  if (valueField.value.trim() === '' || !Number.isFinite(value)) {
    result.textContent = '—';
    detail.textContent = 'Saisissez une valeur numérique.';
    return;
  }
  const units = categories[category.value].units;
  const start = units.find((unit) => unit.id === from.value);
  const end = units.find((unit) => unit.id === to.value);
  let converted;
  if (start.id === end.id) {
    converted = value;
  } else if (category.value === 'temperature') {
    converted = fromCelsius(toCelsius(value, start.id), end.id);
  } else {
    converted = value * start.factor / end.factor;
  }
  if (!Number.isFinite(converted)) {
    result.textContent = '—';
    detail.textContent = 'Cette valeur est trop grande pour être convertie.';
    return;
  }
  const startSymbol = start.symbol || start.id;
  const endSymbol = end.symbol || end.id;
  result.textContent = `${formatNumber(converted)} ${endSymbol}`;
  detail.textContent = `${formatNumber(value)} ${startSymbol} = ${formatNumber(converted)} ${endSymbol}`;
}

category.addEventListener('change', fillUnits);
valueField.addEventListener('input', convert);
from.addEventListener('change', convert);
to.addEventListener('change', convert);
document.querySelector('#swap').addEventListener('click', () => {
  [from.value, to.value] = [to.value, from.value];
  convert();
});
fillUnits();
