/*
 * WATER ACCESS & RESOURCE MONITOR — EAST AFRICA
 * JRC Global Surface Water · CHIRPS · MODIS · Google Earth Engine
 * ─────────────────────────────────────────────────────────────────
 * Monitors surface water availability, seasonal water dynamics and
 * population proximity to water sources. Supports water security
 * planning, WASH programme targeting and climate adaptation for
 * communities dependent on surface water across East Africa.
 *
 * SDG Alignment:
 *   SDG 6  — Clean Water & Sanitation (water access, water body coverage)
 *   SDG 1  — No Poverty               (water-insecure communities)
 *   SDG 2  — Zero Hunger              (irrigation water availability)
 *   SDG 13 — Climate Action           (climate-driven water stress)
 *   SDG 11 — Sustainable Cities       (urban water security)
 *   SDG 3  — Good Health              (waterborne disease proximity risk)
 *
 * ESG Themes: Water Security · WASH · Climate Resilience ·
 *             Community Empowerment · Environmental Stewardship ·
 *             Digital Inclusion (targeting underserved communities)
 *
 * Key Indicators:
 *   - Permanent water coverage (% area, ha)   — JRC occurrence ≥ 90%
 *   - Seasonal water coverage (% area, ha)    — JRC occurrence 25–89%
 *   - Water body trend (gaining/losing)       — JRC transitions
 *   - Population within 2 km of water (%)    — GHSL + JRC proximity
 *   - Annual rainfall trend                   — CHIRPS 2001–present
 *   - Water stress index                      — LST / rainfall composite
 *
 * Water Stress Classification:
 *   Low stress    — rainfall ≥ 600 mm/yr AND water coverage > 2%
 *   Moderate      — rainfall 400–600 mm/yr OR water coverage 1–2%
 *   High stress   — rainfall 200–400 mm/yr AND water coverage < 1%
 *   Extreme       — rainfall < 200 mm/yr OR aridity index > 0.8
 *
 * Datasets: JRC GSW MonthlyHistory · JRC GSW Transitions ·
 *           CHIRPS Daily · MODIS MOD11A2 (LST) · GHSL POP 2015 ·
 *           FAO GAUL Level-0/2
 */

// ═══════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════

var S = {
  panel:   { width: '360px', padding: '0px' },
  section: { margin: '0px', padding: '10px 16px' },
  divider: { fontSize: '11px', fontWeight: 'bold', color: '#1e40af', margin: '0px 0px 8px 0px' },
  title:   { fontSize: '15px', fontWeight: 'bold', color: '#1e40af', margin: '0px 0px 1px 0px' },
  sub:     { fontSize: '11px', color: '#6b7280', margin: '0px' },
  label:   { fontSize: '11px', color: '#6b7280', margin: '5px 0px 2px 0px' },
  value:   { fontSize: '19px', fontWeight: 'bold', color: '#111827', margin: '0px' },
  unit:    { fontSize: '10px', color: '#9ca3af', margin: '0px 0px 5px 0px' },
  note:    { fontSize: '10px', color: '#9ca3af', margin: '4px 0px 0px 0px' },
  status:  { fontSize: '11px', color: '#d97706', margin: '3px 0px', fontStyle: 'italic' },
  error:   { fontSize: '11px', color: '#dc2626', margin: '3px 0px' },
  select:  { fontSize: '12px', color: '#111827', backgroundColor: 'white' },
  cb:      { fontSize: '11px', color: '#374151' },
  stress_low:  { fontSize: '13px', fontWeight: 'bold', color: '#15803d', margin: '0px' },
  stress_mid:  { fontSize: '13px', fontWeight: 'bold', color: '#d97706', margin: '0px' },
  stress_high: { fontSize: '13px', fontWeight: 'bold', color: '#ea580c', margin: '0px' },
  stress_ext:  { fontSize: '13px', fontWeight: 'bold', color: '#dc2626', margin: '0px' }
};

// ═══════════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════════

var EA_COUNTRIES = [
  'Kenya','Uganda','Tanzania','Ethiopia','Somalia',
  'Rwanda','Burundi','South Sudan','Eritrea','Djibouti'
];
var GAUL_MAP = {
  'Kenya':'Kenya','Uganda':'Uganda','Tanzania':'United Republic of Tanzania',
  'Ethiopia':'Ethiopia','Somalia':'Somalia','Rwanda':'Rwanda',
  'Burundi':'Burundi','South Sudan':'South Sudan','Eritrea':'Eritrea','Djibouti':'Djibouti'
};
var COUNTIES_KE = [
  'Baringo','Bomet','Bungoma','Busia','Elgeyo-Marakwet','Embu','Garissa',
  'Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi',
  'Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos',
  'Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang\'a',
  'Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri',
  'Samburu','Siaya','Taita-Taveta','Tana River','Tharaka-Nithi',
  'Trans-Nzoia','Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot'
];
var YEARS = [];
for (var y = 2015; y <= 2023; y++) { YEARS.push(String(y)); }

// ═══════════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════════

var state = { country: 'Kenya', county: 'Turkana', level: 'county', year: '2022' };
var computed = {};

// ═══════════════════════════════════════════════════════════════════
// MAP
// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// MAP  — clear root FIRST so ui.Map() is not auto-added
// ═══════════════════════════════════════════════════════════════════

ui.root.clear();

var mapPanel = ui.Map();
mapPanel.setOptions('HYBRID');
mapPanel.setControlVisibility({ layerList: true, zoomControl: true, mapTypeControl: false });

function spacer(h) { return ui.Label({ style: { height: h || '6px', margin: '0px' } }); }
function makeLRow(color, text) {
  return ui.Panel({
    widgets: [
      ui.Label({ style: { backgroundColor: color, padding: '7px', margin: '0 8px 0 0' } }),
      ui.Label(text, { fontSize: '11px', color: '#374151', margin: '0px' })
    ],
    layout: ui.Panel.Layout.Flow('horizontal'), style: { margin: '0 0 3px 0' }
  });
}

// ═══════════════════════════════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════════════════════════════

var headerPanel = ui.Panel({
  widgets: [
    ui.Label('Water Access & Resource Monitor', S.title),
    ui.Label('East Africa · JRC Surface Water · Population Proximity · CHIRPS', S.sub),
    ui.Label('', { height: '2px', backgroundColor: '#3b82f6', margin: '10px 0px 0px 0px', stretch: 'horizontal' })
  ],
  style: { padding: '14px 16px 12px 16px' }
});

var sdgPanel = ui.Panel({
  widgets: [
    ui.Label('SDG 6 Clean Water · SDG 1 No Poverty · SDG 2 Zero Hunger', {
      fontSize: '10px', color: '#6b7280', margin: '0px'
    }),
    ui.Label('SDG 13 Climate Action · SDG 11 Sustainable Cities · SDG 3 Good Health', {
      fontSize: '10px', color: '#6b7280', margin: '0px'
    })
  ],
  style: { padding: '4px 16px 8px 16px' }
});

var countryCb = ui.Checkbox({ label: 'Country level', value: false, style: S.cb,
  onChange: function(v) { if(v){ state.level='country'; countyCb.setValue(false); countyRow.style().set({shown:false}); }}
});
var countyCb  = ui.Checkbox({ label: 'Kenya county', value: true, style: S.cb,
  onChange: function(v) { if(v){ state.level='county'; countryCb.setValue(false); countyRow.style().set({shown:true}); }}
});
var countrySelect = ui.Select({ items: EA_COUNTRIES, value: state.country, style: S.select,
  onChange: function(v) { state.country = v; }
});
var countySelect = ui.Select({ items: COUNTIES_KE, value: state.county, style: S.select,
  onChange: function(v) { state.county = v; }
});
var countyRow = ui.Panel({
  widgets: [ui.Label('County', S.label), countySelect], style: { margin: '0px' }
});
var yearSelect = ui.Select({ items: YEARS, value: state.year, style: S.select,
  onChange: function(v) { state.year = v; }
});

var controlPanel = ui.Panel({
  widgets: [
    ui.Label('STUDY AREA', S.divider),
    ui.Panel({ widgets: [countryCb, countyCb], layout: ui.Panel.Layout.Flow('horizontal'), style: { margin: '0px 0px 4px 0px' } }),
    ui.Label('Country', S.label), countrySelect,
    countyRow,
    ui.Label('Reference year', S.label), yearSelect,
    ui.Label('JRC water history covers 1984–2021. Rainfall: 2001–present.', S.note)
  ],
  style: S.section
});

var statusLabel = ui.Label('Select area and click Run Analysis.', S.status);
var errorLabel  = ui.Label('', S.error);
var runBtn = ui.Button({
  label: '▶  Run Analysis',
  style: { fontSize: '13px', fontWeight: 'bold', color: '#1e40af', stretch: 'horizontal', margin: '0px' },
  onClick: runAnalysis
});
var resetBtn = ui.Button({
  label: '↺  Reset',
  style: { fontSize: '11px', color: '#6b7280', stretch: 'horizontal', margin: '0px' },
  onClick: resetAll
});
var btnPanel = ui.Panel({
  widgets: [
    ui.Panel({ widgets: [runBtn],   style: { backgroundColor: '#dbeafe', margin: '8px 0px 3px 0px', padding: '2px' } }),
    ui.Panel({ widgets: [resetBtn], style: { backgroundColor: '#f3f4f6', margin: '0px 0px 4px 0px', padding: '2px' } }),
    statusLabel, errorLabel
  ],
  style: { padding: '8px 16px 10px 16px' }
});

// Results
var resPermWaterHa  = ui.Label('—', S.value);
var resSeasonalHa   = ui.Label('—', S.value);
var resWaterPct     = ui.Label('—', S.value);
var resPopNearWater = ui.Label('—', S.value);
var resAnnualRain   = ui.Label('—', S.value);
var resStress       = ui.Label('—', S.stress_low);

function statCard(lbl, valW, unitTxt) {
  return ui.Panel({
    widgets: [ui.Label(lbl, S.label), valW, ui.Label(unitTxt, S.unit)],
    style: { margin: '0px 6px 0px 0px', stretch: 'horizontal' }
  });
}

var resultsPanel = ui.Panel({
  widgets: [
    ui.Label('WATER RESOURCE INDICATORS', S.divider),
    ui.Panel({
      widgets: [
        statCard('Permanent water', resPermWaterHa, 'ha'),
        statCard('Seasonal water',  resSeasonalHa,  'ha')
      ],
      layout: ui.Panel.Layout.Flow('horizontal'), style: { margin: '0px 0px 4px 0px' }
    }),
    ui.Panel({
      widgets: [
        statCard('Water coverage',   resWaterPct,     '% of area'),
        statCard('Annual rainfall',  resAnnualRain,   'mm/yr')
      ],
      layout: ui.Panel.Layout.Flow('horizontal'), style: { margin: '0px 0px 4px 0px' }
    }),
    ui.Label('Population within 2 km of water', S.label),
    resPopNearWater, ui.Label('people (GHSL 2015)', S.unit),
    ui.Label('Water stress classification', S.label), resStress, spacer('4px')
  ],
  style: S.section
});

var chartContainer = ui.Panel({
  widgets: [ui.Label('Charts appear after running analysis.', S.note)],
  style: { margin: '0px' }
});
var chartsSection = ui.Panel({
  widgets: [ui.Label('CHARTS', S.divider), chartContainer], style: S.section
});

// Layers
var LAYER_DEFS = [
  { key: 'occurrence', label: 'Water occurrence (JRC)',     default: true  },
  { key: 'seasonal',   label: 'Seasonal water (25–89%)',   default: false },
  { key: 'permanent',  label: 'Permanent water (≥90%)',    default: false },
  { key: 'pop_near',   label: 'Population near water',     default: true  },
  { key: 'rain',       label: 'Annual rainfall (CHIRPS)',  default: false },
  { key: 'boundary',   label: 'Area boundary',             default: true  }
];
var layerCheckboxes = {};
var lwArr = [ui.Label('LAYER VISIBILITY', S.divider)];
LAYER_DEFS.forEach(function(def) {
  var cb = ui.Checkbox({ label: def.label, value: def.default, style: S.cb });
  layerCheckboxes[def.key] = cb; lwArr.push(cb); cb.onChange(applyLayerVis);
});
var layersPanel = ui.Panel({ widgets: lwArr, style: S.section });

var legendPanel = ui.Panel({
  widgets: [
    ui.Label('LEGEND', S.divider),
    makeLRow('#08306b', 'Permanent water (occurrence ≥ 90%)'),
    makeLRow('#2171b5', 'Seasonal water (occurrence 25–89%)'),
    makeLRow('#bdd7e7', 'Occasional water (< 25%)'),
    makeLRow('#fbbf24', 'Population near water (density)'),
    spacer('4px'),
    ui.Label('Water stress: Low · Moderate · High · Extreme', S.note)
  ],
  style: S.section
});

var dlWaterRaster = ui.Button({
  label: '⬇  Water Occurrence Raster (GeoTIFF → Drive)',
  style: { fontSize: '11px', color: '#1e40af', stretch: 'horizontal', margin: '0px 0px 3px 0px' },
  onClick: exportWaterRaster
});
var dlCSV = ui.Button({
  label: '⬇  Water Statistics (CSV → Drive)',
  style: { fontSize: '11px', color: '#1e40af', stretch: 'horizontal', margin: '0px' },
  onClick: exportCSV
});
var exportPanel = ui.Panel({
  widgets: [
    ui.Label('EXPORT', S.divider),
    ui.Panel({ widgets: [dlWaterRaster], style: { backgroundColor: '#dbeafe', margin: '0px 0px 3px 0px', padding: '2px' } }),
    ui.Panel({ widgets: [dlCSV],         style: { backgroundColor: '#dbeafe', margin: '0px', padding: '2px' } }),
    ui.Label('Exports queue in Tasks tab (top-right).', S.note)
  ],
  style: S.section
});

var disclaimerPanel = ui.Panel({
  widgets: [
    ui.Label(
      'Surface water from JRC GSW (Landsat, 30 m, 1984–2021). ' +
      'Population within 2 km is a spatial proximity estimate — not a measure of water quality or access infrastructure. ' +
      'Datasets: JRC GSW · CHIRPS · GHSL POP 2015 · FAO GAUL.',
      { fontSize: '10px', color: '#9ca3af', margin: '0px' }
    )
  ],
  style: { padding: '8px 16px 14px 16px' }
});

var sidebar = ui.Panel({
  widgets: [
    headerPanel, sdgPanel,
    ui.Panel({
      widgets: [controlPanel, btnPanel, resultsPanel, chartsSection, layersPanel, legendPanel, exportPanel, disclaimerPanel],
      style: { padding: '0px' }
    })
  ],
  style: { width: S.panel.width, padding: '0px' },
  layout: ui.Panel.Layout.Flow('vertical')
});

ui.root.clear();
ui.root.add(ui.SplitPanel({ firstPanel: sidebar, secondPanel: mapPanel,
  orientation: 'horizontal', wipe: false, style: { stretch: 'both' } }));
mapPanel.setCenter(36.3, -0.5, 7);

var mapLayers = {};
function setLayer(key, image, vis, name) {
  if (mapLayers[key]) mapPanel.remove(mapLayers[key]);
  var layer = ui.Map.Layer(image, vis, name, true);
  mapLayers[key] = layer; mapPanel.add(layer);
}
function applyLayerVis() {
  LAYER_DEFS.forEach(function(def) {
    if (mapLayers[def.key]) mapLayers[def.key].setShown(layerCheckboxes[def.key].getValue());
  });
}

// ═══════════════════════════════════════════════════════════════════
// CORE
// ═══════════════════════════════════════════════════════════════════

// ── Population (GHSL R2023A, 2020 epoch) ─────────────────────────────
// Native values are people per 100 m equal-area cell. They are converted to
// people/km² so popSum() can multiply by pixelArea, which stays correct at any
// reduction scale (summing raw cell counts at a coarser scale under-counts,
// because coarser pixels average the counts).
function ghslPopDensity() {
  return ee.Image('JRC/GHSL/P2023A/GHS_POP/2020')
    .multiply(100)                    // per 0.01 km² cell → per km²
    .rename('population_count');
}

function popSum(densityImg, geom, scale) {
  return densityImg.multiply(ee.Image.pixelArea()).divide(1e6)
    .reduceRegion({ reducer: ee.Reducer.sum(), geometry: geom, scale: scale,
                    bestEffort: true, maxPixels: 1e13 })
    .getNumber('population_count');
}

function runAnalysis() {
  errorLabel.setValue(''); statusLabel.setValue('⏳ Loading JRC water data…');
  [resPermWaterHa, resSeasonalHa, resWaterPct, resPopNearWater, resAnnualRain].forEach(function(w){ w.setValue('…'); });
  resStress.setValue('Computing…');
  chartContainer.clear(); chartContainer.add(ui.Label('⏳ Computing…', S.status));

  var aoi;
  if (state.level === 'county') {
    aoi = kenyaCountyGeometry(state.county);
  } else {
    aoi = ee.FeatureCollection('FAO/GAUL/2015/level0')
      .filter(ee.Filter.eq('ADM0_NAME', GAUL_MAP[state.country] || state.country)).geometry();
  }
  computed.aoi = aoi;
  mapPanel.centerObject(aoi, state.level === 'county' ? 9 : 6);

  var outline = ee.Image().paint({ featureCollection: ee.FeatureCollection(ee.Feature(aoi)), width: 2 });
  setLayer('boundary', outline, { palette: ['#1e40af'] }, 'Boundary');

  // JRC Surface Water
  var gsw        = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').clip(aoi);
  var occurrence = gsw.select('occurrence');
  var permanent  = occurrence.gte(90).rename('permanent');
  var seasonal   = occurrence.gte(25).and(occurrence.lt(90)).rename('seasonal');
  computed.occurrence = occurrence;

  // Rainfall
  var rain = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
    .filterDate(state.year + '-01-01', state.year + '-12-31')
    .filterBounds(aoi).select('precipitation').sum().clip(aoi);

  // Population within 2 km of surface water. occurrence has no data where
  // water was never seen, so unmask to 0 first — otherwise every land pixel
  // is masked and nothing outside the water itself counts as "near".
  var nearWater = occurrence.unmask(0).gte(25)
    .focal_max({ radius: 2000, units: 'meters' });
  var pop       = ghslPopDensity().clip(aoi);   // people/km²
  var popNear   = pop.updateMask(nearWater).updateMask(pop);

  setLayer('occurrence', occurrence, { min: 0, max: 100, palette: ['#f5f5f5','#bdd7e7','#2171b5','#08306b'] }, 'Water occurrence (%)');
  setLayer('seasonal',   seasonal,   { min: 0, max: 1, palette: ['white','#60a5fa'] }, 'Seasonal water');
  setLayer('permanent',  permanent,  { min: 0, max: 1, palette: ['white','#1d4ed8'] }, 'Permanent water');
  setLayer('pop_near',   popNear,    { min: 0, max: 1000, palette: ['#fef9c3','#fbbf24','#f97316','#dc2626'] }, 'Population near water');
  setLayer('rain',       rain,       { min: 0, max: 1200, palette: ['#f5f5f5','#bdd7e7','#2171b5','#08306b'] }, 'Annual rainfall');
  applyLayerVis();

  var pixHa = ee.Image.pixelArea().divide(10000);
  var opts  = { geometry: aoi, scale: 500, bestEffort: true, maxPixels: 1e10 };
  var aoiHa = ee.Number(aoi.area(1000)).divide(10000);

  ee.Dictionary({
    permHa:   permanent.multiply(pixHa).reduceRegion({ reducer: ee.Reducer.sum(), geometry: aoi, scale: 500, bestEffort: true, maxPixels: 1e10 }).getNumber('permanent'),
    seasHa:   seasonal.multiply(pixHa).reduceRegion({  reducer: ee.Reducer.sum(), geometry: aoi, scale: 500, bestEffort: true, maxPixels: 1e10 }).getNumber('seasonal'),
    rain:     rain.reduceRegion({ reducer: ee.Reducer.mean(), geometry: aoi, scale: 5000, bestEffort: true, maxPixels: 1e10 }).getNumber('precipitation'),
    popNear:  popSum(popNear, aoi, 500),
    aoiHa:    aoiHa
  }).evaluate(function(res) {
    if (!res) { errorLabel.setValue('✗ Failed.'); statusLabel.setValue(''); return; }

    var pHa   = Math.round(res.permHa || 0);
    var sHa   = Math.round(res.seasHa || 0);
    var aHa   = Math.round(res.aoiHa  || 1);
    var wPct  = Math.round((pHa + sHa) / aHa * 1000) / 10;
    var r     = Math.round(res.rain || 0);
    var pop   = Math.round(res.popNear || 0);

    resPermWaterHa.setValue(pHa.toLocaleString());
    resSeasonalHa.setValue(sHa.toLocaleString());
    resWaterPct.setValue(wPct.toString());
    resAnnualRain.setValue(r.toLocaleString());
    resPopNearWater.setValue(pop.toLocaleString());

    // Water stress
    var stress, stressStyle;
    if (r >= 600 && wPct > 2) {
      stress = 'Low stress — adequate rainfall and surface water.';
      stressStyle = { color: '#15803d' };
    } else if (r >= 400 || wPct >= 1) {
      stress = 'Moderate stress — limited water seasonally.';
      stressStyle = { color: '#d97706' };
    } else if (r >= 200) {
      stress = 'High stress — rainfall deficit, sparse surface water.';
      stressStyle = { color: '#ea580c' };
    } else {
      stress = 'Extreme stress — severe aridity, water access critical.';
      stressStyle = { color: '#dc2626' };
    }
    resStress.setValue(stress);
    resStress.style().set(stressStyle);

    computed.stats = {
      areaName: state.level === 'county' ? state.county : state.country,
      year: state.year,
      permanentWaterHa: pHa, seasonalWaterHa: sHa,
      waterCoveragePct: wPct, annualRainMm: r,
      popWithin2kmWater: pop, stressLevel: stress.split('—')[0].trim()
    };
    statusLabel.setValue('✓ Done — building charts…');
    buildCharts(pHa, sHa, r, pop, wPct, aoi);
  });
}

function buildCharts(pHa, sHa, r, pop, wPct, aoi) {
  chartContainer.clear();

  // 1. Water composition
  var waterData = [
    ['Category', 'Hectares'],
    ['Permanent water (≥90%)', pHa],
    ['Seasonal water (25–89%)', sHa]
  ];
  var waterChart = ui.Chart(waterData, 'ColumnChart')
    .setOptions({
      title:  'Surface Water Composition (ha)',
      titleTextStyle: { color: '#374151', fontSize: 11, bold: true },
      backgroundColor: 'white', legend: { position: 'none' },
      hAxis:  { textStyle: { color: '#374151' } },
      vAxis:  { title: 'Hectares', textStyle: { color: '#374151' }, gridlines: { color: '#e5e7eb' } },
      colors: ['#1d4ed8', '#60a5fa'], bar: { groupWidth: '50%' }
    });
  chartContainer.add(waterChart);
  chartContainer.add(spacer('10px'));

  // 2. Annual rainfall 2001–year trend
  var years = ee.List.sequence(2001, parseInt(state.year, 10));
  var rainTs = ee.FeatureCollection(years.map(function(yr) {
    var r_ = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
      .filterDate(ee.Number(yr).format('%d').cat('-01-01'), ee.Number(yr).format('%d').cat('-12-31'))
      .filterBounds(aoi).select('precipitation').sum()
      .reduceRegion({ reducer: ee.Reducer.mean(), geometry: aoi, scale: 5000, bestEffort: true, maxPixels: 1e10 })
      .getNumber('precipitation');
    return ee.Feature(null, { year: yr, rain: r_ });
  }));

  rainTs.evaluate(function(fc) {
    if (!fc || !fc.features) return;
    var tsRow = [['Year', 'Rainfall (mm)']];
    fc.features.forEach(function(f) {
      tsRow.push([String(f.properties.year), Math.round(f.properties.rain || 0)]);
    });
    var tsChart = ui.Chart(tsRow, 'LineChart')
      .setOptions({
        title:  'Annual Rainfall Trend — ' + (state.level === 'county' ? state.county : state.country),
        titleTextStyle: { color: '#374151', fontSize: 11 },
        backgroundColor: 'white', legend: { position: 'none' },
        hAxis:  { title: 'Year', textStyle: { color: '#374151' }, gridlines: { color: '#e5e7eb' } },
        vAxis:  { title: 'mm/yr', textStyle: { color: '#374151' }, gridlines: { color: '#e5e7eb' }, minValue: 0 },
        colors: ['#2563eb'], lineWidth: 2, pointSize: 4
      });
    chartContainer.add(tsChart);
    chartContainer.add(spacer('10px'));
  });

  // 3. Access summary
  var accessData = [
    ['Metric', 'Value'],
    ['Water coverage (%)', wPct],
    ['Rainfall (mm÷10)', Math.round(r / 10)],
    ['Pop near water (thousands)', Math.round(pop / 1000)]
  ];
  var accessChart = ui.Chart(accessData, 'ColumnChart')
    .setOptions({
      title:  'Water Access Summary Indicators',
      titleTextStyle: { color: '#374151', fontSize: 11 },
      backgroundColor: 'white', legend: { position: 'none' },
      hAxis:  { textStyle: { color: '#374151' } },
      vAxis:  { textStyle: { color: '#374151' }, gridlines: { color: '#e5e7eb' } },
      colors: ['#2563eb'], bar: { groupWidth: '65%' }
    });
  chartContainer.add(accessChart);
  chartContainer.add(ui.Label('Download each chart as PNG or CSV via the ⬇ icon.',
    { fontSize: '10px', color: '#9ca3af', margin: '8px 0px 0px 0px' }));
}

function resetAll() {
  Object.keys(mapLayers).forEach(function(k) { mapPanel.remove(mapLayers[k]); delete mapLayers[k]; });
  computed = {};
  [resPermWaterHa, resSeasonalHa, resWaterPct, resPopNearWater, resAnnualRain].forEach(function(w){ w.setValue('—'); });
  resStress.setValue('—');
  chartContainer.clear(); chartContainer.add(ui.Label('Charts appear after running analysis.', S.note));
  statusLabel.setValue('Map reset.'); errorLabel.setValue('');
  mapPanel.setCenter(36.3, -0.5, 7);
}

function exportWaterRaster() {
  if (!computed.occurrence) { errorLabel.setValue('Run analysis first.'); return; }
  var name = (state.level === 'county' ? state.county : state.country).replace(/[^a-zA-Z0-9]/g,'_');
  Export.image.toDrive({
    image: computed.occurrence,
    description: 'WaterOccurrence_' + name,
    fileNamePrefix: 'water_occurrence_' + name + '_' + state.year,
    region: computed.aoi, scale: 500, maxPixels: 1e10, fileFormat: 'GeoTIFF'
  });
  statusLabel.setValue('✓ Water raster queued → Tasks');
}

function exportCSV() {
  if (!computed.stats) { errorLabel.setValue('Run analysis first.'); return; }
  var s = computed.stats;
  var feat = ee.Feature(null, s);
  var name = s.areaName.replace(/[^a-zA-Z0-9]/g,'_');
  Export.table.toDrive({
    collection: ee.FeatureCollection([feat]),
    description: 'WaterStats_' + name + '_' + s.year,
    fileNamePrefix: 'water_stats_' + name + '_' + s.year,
    fileFormat: 'CSV',
    selectors: ['areaName','year','permanentWaterHa','seasonalWaterHa',
                'waterCoveragePct','annualRainMm','popWithin2kmWater','stressLevel']
  });
  statusLabel.setValue('✓ CSV queued → Tasks');
}


// ═══════════════════════════════════════════════════════════════════
// KENYA COUNTY BOUNDARIES (FAO GAUL 2015)
// ═══════════════════════════════════════════════════════════════════
// GAUL spellings differ from the official county names (spaces vs hyphens,
// apostrophes), and the county level may be GAUL level 1 or level 2 — so
// match name variants at level 1 first, then level 2. If neither matches,
// the geometry is empty and the error label says so instead of the app
// silently returning zeros.
function kenyaCountyGeometry(name) {
  var variants = ee.List([
    name, name.replace(/-/g, ' '), name.replace(/-/g, ''),
    name.replace(/'/g, ''), name.replace(/['-]/g, ' ')
  ]).distinct();
  var l1 = ee.FeatureCollection('FAO/GAUL/2015/level1')
    .filter(ee.Filter.eq('ADM0_NAME', 'Kenya'))
    .filter(ee.Filter.inList('ADM1_NAME', variants));
  var l2 = ee.FeatureCollection('FAO/GAUL/2015/level2')
    .filter(ee.Filter.eq('ADM0_NAME', 'Kenya'))
    .filter(ee.Filter.inList('ADM2_NAME', variants));

  l1.size().add(l2.size()).evaluate(function(n) {
    if (n === 0 && typeof errorLabel !== 'undefined' && errorLabel) {
      errorLabel.setValue('✗ County "' + name + '" not found in FAO GAUL 2015 — boundary is empty.');
    }
  });

  return ee.Geometry(ee.Algorithms.If(l1.size().gt(0), l1.geometry(), l2.geometry()));
}
