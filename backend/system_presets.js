export const PRESETS = [
  {
    id: 'counter_display',
    label: 'Counter + 7-segment display',
    blocks: [
      { id: 'b1', template: 'counter', params: { width: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.count', to: 'b2.digit' }],
    pin_names: { b1_enable: 'count_enable', b2_seg: 'segments' },
    settle_cycles: 3,
    // The display lags the counter by one clock: after 3 clocks it shows glyph 2, after 6 glyph 5
    vectors: [
      { inputs: { count_enable: '1' }, expected: { segments: '0b1011011' } },
      { inputs: {}, expected: { segments: '0b1101101' } },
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
    pin_names: { b1_sensor_value: 'sensor', b2_data: 'tx_data', b2_tx: 'tx', b2_busy: 'busy' },
    settle_cycles: 3,
    // Below the threshold the line idles high; above it a frame starts (start bit low, busy high)
    vectors: [
      { inputs: { sensor: '10', tx_data: '65' }, expected: { tx: '1', busy: '0' } },
      { inputs: { sensor: '100' }, expected: { tx: '0', busy: '1' } },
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
    pin_names: { b1_noisy_in: 'button', b4_seg: 'display' },
    settle_cycles: 10,
    // Holding the button counts once, releasing counts nothing, a second press makes 2
    vectors: [
      { inputs: { button: '1' }, expected: { display: '0b0000110' } },
      { inputs: { button: '0' }, expected: { display: '0b0000110' } },
      { inputs: { button: '1' }, expected: { display: '0b1011011' } },
    ],
  },
  {
    id: 'slow_counter_display',
    label: 'Slow counter with display (clock divider)',
    blocks: [
      { id: 'b1', template: 'clock_divider', params: { divide: 4 } },
      { id: 'b2', template: 'counter', params: { width: 4 } },
      { id: 'b3', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [
      { from: 'b1.tick', to: 'b2.enable' },
      { from: 'b2.count', to: 'b3.digit' },
    ],
    pin_names: { b3_seg: 'display' },
    settle_cycles: 12,
    // Tick every 4 clocks, so the counter counts once per 4 clocks. After 12 clocks
    // it has counted twice (display shows 2), after 12 more it has counted 5 times.
    vectors: [
      { inputs: {}, expected: { display: '0b1011011' } },
      { inputs: {}, expected: { display: '0b1101101' } },
    ],
  },
  {
    id: 'comparator_check',
    label: 'Comparator: equal, greater and less',
    blocks: [
      { id: 'b1', template: 'comparator', params: { width: 4 } },
    ],
    connections: [],
    pin_names: { b1_a: 'a', b1_b: 'b', b1_equal: 'equal', b1_greater: 'greater', b1_less: 'less' },
    settle_cycles: 3,
    // Outputs are registered, so 3 settle clocks is enough for them to follow a and b.
    vectors: [
      { inputs: { a: '5', b: '5' }, expected: { equal: '1', greater: '0', less: '0' } },
      { inputs: { a: '7', b: '3' }, expected: { equal: '0', greater: '1', less: '0' } },
      { inputs: { a: '2', b: '9' }, expected: { equal: '0', greater: '0', less: '1' } },
    ],
  },
  {
    id: 'fifo_queue',
    label: 'FIFO queue: write three, read three',
    blocks: [
      { id: 'b1', template: 'fifo', params: { width: 4, depth: 4 } },
    ],
    connections: [],
    pin_names: { b1_write_en: 'write_en', b1_data_in: 'data_in', b1_read_en: 'read_en', b1_data_out: 'data_out', b1_full: 'full', b1_empty: 'empty', b1_level: 'level' },
    settle_cycles: 3,
    // Row 1: write_en held for 3 clocks writes 5 three times, level becomes 3.
    // Row 2: read_en held for 3 clocks drains all three, data_out is still 5, level 0, empty 1.
    vectors: [
      { inputs: { write_en: '1', data_in: '5', read_en: '0' }, expected: { data_out: '0', full: '0', empty: '0', level: '3' } },
      { inputs: { write_en: '0', data_in: '0', read_en: '1' }, expected: { data_out: '5', full: '0', empty: '1', level: '0' } },
    ],
  },
  {
    id: 'spi_alarm',
    label: 'Sensor alarm sends a byte over SPI',
    blocks: [
      { id: 'b1', template: 'threshold_alarm', params: { width: 8, threshold: 40 } },
      { id: 'b2', template: 'spi_master', params: { clocks_per_half: 2 } },
    ],
    connections: [{ from: 'b1.alarm', to: 'b2.start' }],
    pin_names: { b1_sensor_value: 'sensor', b2_data_in: 'spi_data', b2_mosi: 'mosi', b2_sclk: 'sclk', b2_cs_n: 'cs_n', b2_busy: 'busy' },
    settle_cycles: 3,
    // Below the threshold nothing happens (busy 0, cs_n 1). Above it the alarm starts
    // an SPI transfer (busy 1, cs_n 0). The transfer takes 34 clocks, so after 3
    // settle clocks it is still in progress.
    vectors: [
      { inputs: { sensor: '10', spi_data: '165' }, expected: { busy: '0', cs_n: '1', mosi: '0', sclk: '0' } },
      { inputs: { sensor: '100', spi_data: '165' }, expected: { busy: '1', cs_n: '0' } },
    ],
  },
]