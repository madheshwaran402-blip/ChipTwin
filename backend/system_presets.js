// Ready-made systems for the System Builder. Each carries test vectors that are known to pass,
// and selftest.js runs every preset, so a preset can never silently break.

export const PRESETS = [
  {
    id: 'counter_display',
    label: 'Counter + 7-segment display',
    blocks: [
      { id: 'b1', template: 'counter', params: { width: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.count', to: 'b2.digit' }],
    settle_cycles: 3,
    // The display lags the counter by one clock: after 3 clocks it shows glyph 2, after 6 glyph 5
    vectors: [
      { inputs: { b1_enable: '1' }, expected: { b2_seg: '0b1011011' } },
      { inputs: {}, expected: { b2_seg: '0b1101101' } },
    ],
  },
  {
    id: 'alarm_uart',
    label: 'Sensor alarm sends a byte over UART',
    blocks: [
      { id: 'b1', template: 'threshold_alarm', params: { width: 8, threshold: 40 } },
      { id: 'b2', template: 'uart_tx', params: { clocks_per_bit: 8 } },
    ],
    connections: [{ from: 'b1.alarm', to: 'b2.start' }],
    settle_cycles: 3,
    // Below the threshold the line idles high; above it a frame starts (start bit low, busy high)
    vectors: [
      { inputs: { b1_sensor_value: '10', b2_data: '65' }, expected: { b2_tx: '1', b2_busy: '0' } },
      { inputs: { b1_sensor_value: '100' }, expected: { b2_tx: '0', b2_busy: '1' } },
    ],
  },
  {
    id: 'button_counter',
    label: 'Button counter with display',
    blocks: [
      { id: 'b1', template: 'debouncer', params: { stable: 3 } },
      { id: 'b2', template: 'edge_detector', params: { rising: 1 } },
      { id: 'b3', template: 'counter', params: { width: 4 } },
      { id: 'b4', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [
      { from: 'b1.clean_out', to: 'b2.signal_in' },
      { from: 'b2.pulse', to: 'b3.enable' },
      { from: 'b3.count', to: 'b4.digit' },
    ],
    settle_cycles: 10,
    // Holding the button counts once, releasing counts nothing, a second press makes 2
    vectors: [
      { inputs: { b1_noisy_in: '1' }, expected: { b4_seg: '0b0000110' } },
      { inputs: { b1_noisy_in: '0' }, expected: { b4_seg: '0b0000110' } },
      { inputs: { b1_noisy_in: '1' }, expected: { b4_seg: '0b1011011' } },
    ],
  },
]