// Checks that apply to any system built in the System Builder (pure functions, no files).

import { commonChecks } from './template_checks.js'

function valueAt(signal, time) {
  let result = signal.values[0].value
  for (const v of signal.values) {
    if (v.time > time) break
    result = v.value
  }
  return result
}

// problems = something is wrong; warnings = something was not exercised
export function runSystemChecks({ verilogCode, spec, waveform }) {
  // Structure: right top module and the pins the specification promises
  const problems = [...commonChecks(verilogCode, spec)]
  const warnings = []

  if (!waveform) {
    warnings.push(
      'The testbench produced no waveform, so output behavior was not checked (it needs $dumpfile and $dumpvars).'
    )
    return { problems, warnings }
  }

  // Reset ends the last time reset falls from 1 to 0
  const reset = waveform.find((s) => s.name === 'reset')
  let releaseTime = 0
  if (reset) {
    for (let i = 1; i < reset.values.length; i++) {
      if (reset.values[i - 1].value === '1' && reset.values[i].value === '0') {
        releaseTime = reset.values[i].time
      }
    }
  }

  spec.outputs.forEach((out) => {
    const signal = waveform.find((s) => s.name === out.name)
    if (!signal || signal.values.length === 0) {
      warnings.push(`${out.name} is not in the waveform`)
      return
    }

    const states = [{ time: releaseTime, value: valueAt(signal, releaseTime) }]
    signal.values.forEach((v) => {
      if (v.time > releaseTime) states.push(v)
    })

    const unknown = states.find((s) => /[xz]/i.test(s.value))
    if (unknown) {
      problems.push(`${out.name} is unknown (x or z) at time ${unknown.time}, after reset has ended`)
    } else if (new Set(states.map((s) => s.value)).size < 2) {
      warnings.push(`${out.name} never changed after reset in the testbench, so it was not exercised`)
    }
  })

  return { problems, warnings }
}