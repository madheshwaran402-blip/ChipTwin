import fs from 'fs'

export function parseDRC(content) {
  const countMatch = content.match(/COUNT:\s*(\d+)/)
  return {
    violation_count: countMatch ? parseInt(countMatch[1], 10) : null,
    raw: content,
  }
}

export function parseLVS(content) {
  const errorsMatch = content.match(/Total errors\s*=\s*(\d+)/)
  const clean = /no net, device, pin, or property mismatches/i.test(content)
  return {
    total_errors: errorsMatch ? parseInt(errorsMatch[1], 10) : null,
    clean,
    raw: content,
  }
}

export function parsePower(content) {
  const totalLine = content.match(
    /Total\s+([\d.e+-]+)\s+([\d.e+-]+)\s+([\d.e+-]+)\s+([\d.e+-]+)/
  )
  if (!totalLine) return { raw: content }
  return {
    internal_w: parseFloat(totalLine[1]),
    switching_w: parseFloat(totalLine[2]),
    leakage_w: parseFloat(totalLine[3]),
    total_w: parseFloat(totalLine[4]),
    raw: content,
  }
}

export function parseMetrics(content) {
  const lines = content.trim().split('\n')
  if (lines.length < 2) return null
  const headers = lines[0].split(',')
  const values = lines[1].split(',')
  const row = {}
  headers.forEach((h, i) => {
    row[h] = values[i]
  })

  return {
    cell_count: row['synth_cell_count'],
    die_area_mm2: row['DIEAREA_mm^2'],
    core_util_pct: row['Final_Util'],
    wns_ns: row['wns'],
    tns_ns: row['tns'],
    critical_path_ns: row['critical_path_ns'],
    clock_period_ns: row['CLOCK_PERIOD'],
        power_typical_total_w:
      parseFloat(row['power_typical_internal_uW'] || 0) +
      parseFloat(row['power_typical_switching_uW'] || 0) +
      parseFloat(row['power_typical_leakage_uW'] || 0),
    wire_length: row['wire_length'],
    vias: row['vias'],
    raw: row,
  }
}