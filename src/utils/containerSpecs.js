export const SIZE_DIMENSIONS = {
  '10FT': {
    external_length: "10'0\"", external_width: "8'0\"", external_height: "8'6\"",
    internal_length: "9'3\"", internal_width: "7'8\"", internal_height: "7'10\"",
    door_width: "7'8\"", door_height: "6'6\"",
    tare_weight: '2,850 lbs', payload: '19,300 lbs', max_gross: '22,150 lbs', volume: '563 cu ft',
  },
  '20FT': {
    external_length: "20'0\"", external_width: "8'0\"", external_height: "8'6\"",
    internal_length: "19'4\"", internal_width: "7'8\"", internal_height: "7'10\"",
    door_width: "7'8\"", door_height: "7'5\"",
    tare_weight: '5,070 lbs', payload: '55,100 lbs', max_gross: '60,170 lbs', volume: '1,172 cu ft',
  },
  '40FT': {
    external_length: "40'0\"", external_width: "8'0\"", external_height: "8'6\"",
    internal_length: "39'5\"", internal_width: "7'8\"", internal_height: "7'10\"",
    door_width: "7'8\"", door_height: "7'5\"",
    tare_weight: '8,160 lbs', payload: '58,040 lbs', max_gross: '66,200 lbs', volume: '2,390 cu ft',
  },
  '45FT': {
    external_length: "45'0\"", external_width: "8'0\"", external_height: "9'6\"",
    internal_length: "44'4\"", internal_width: "7'8\"", internal_height: "8'10\"",
    door_width: "7'8\"", door_height: "8'5\"",
    tare_weight: '10,600 lbs', payload: '55,600 lbs', max_gross: '66,200 lbs', volume: '2,720 cu ft',
  },
  '53FT': {
    external_length: "53'0\"", external_width: "8'6\"", external_height: "9'6\"",
    internal_length: "52'4\"", internal_width: "8'2\"", internal_height: "8'10\"",
    door_width: "8'2\"", door_height: "8'5\"",
    tare_weight: '10,700 lbs', payload: '55,500 lbs', max_gross: '66,200 lbs', volume: '3,030 cu ft',
  },
};

export const STANDARD_SPECS = [
  { label: 'Wall Material', value: 'Corten Steel — 14-gauge corrugated' },
  { label: 'Floor Type', value: 'Marine Plywood — 28mm tongue & groove' },
  { label: 'Floor Capacity', value: 'Up to 40,000 lbs distributed load' },
  { label: 'Roof Type', value: 'Corrugated steel — watertight welded seams' },
  { label: 'Door System', value: 'Cam-lock dual-leaf shipping doors' },
  { label: 'Locking Hardware', value: '4 cam rods + lock box (high security)' },
  { label: 'CSC Plate', value: 'Bureau Veritas certified (where applicable)' },
  { label: 'Ventilation', value: '2–4 marine-grade louvered vents' },
  { label: 'Corner Castings', value: 'ISO 1161 standard 8-corner fittings' },
  { label: 'Exterior Paint', value: 'Marine-grade enamel (factory applied)' },
  { label: 'Corrosion Protection', value: 'Anti-corrosive primer undercoat' },
  { label: 'Weather Sealing', value: 'Neoprene rubber door gaskets — wind & watertight' },
];

export const CONDITION_INFO = {
  'New': {
    grade: 'Grade A — One Trip',
    desc: 'Brand new container shipped directly from the factory with a single cargo trip. No dents, no rust, pristine condition with original factory paint and CSC plate intact.',
  },
  'Like New': {
    grade: 'Grade A',
    desc: 'Minimal wear from a single trip. Nearly identical to new condition. May have minor cosmetic marks but structurally perfect and fully wind & watertight.',
  },
  'Refurbished': {
    grade: 'Grade A−',
    desc: 'Used container restored to near-new condition. Professionally repaired, repainted, and re-certified. Fully wind & watertight with all structural issues addressed.',
  },
  'Used': {
    grade: 'Grade B — Cargo Worthy',
    desc: 'Cargo-worthy and certified wind & watertight. May show surface rust, dents, or cosmetic wear from years of service — fully functional and structurally sound.',
  },
};

export const getContainerSpecs = (product) => {
  const baseDims = SIZE_DIMENSIONS[product.size] || SIZE_DIMENSIONS['20FT'];
  const dims = { ...baseDims };
  const isHighCube = (product.container_type || '').toLowerCase().includes('high cube') ||
                     (product.container_type || '').toLowerCase().includes('hc');

  if (isHighCube && dims.external_height === "8'6\"") {
    dims.external_height = "9'6\"";
    dims.internal_height = "8'10\"";
    dims.door_height = "8'5\"";
  }

  const conditionInfo = CONDITION_INFO[product.condition] || CONDITION_INFO['Used'];

  return { dimensions: dims, isHighCube, conditionInfo };
};