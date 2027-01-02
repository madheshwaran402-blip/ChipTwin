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
   {
    id: 'alu_display',
    label: 'ALU calculator with 7-segment display',
    blocks: [
      { id: 'b1', template: 'alu', params: { width: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.result', to: 'b2.digit' }],
    pin_names: { b1_a: 'a', b1_b: 'b', b1_op: 'op', b1_carry: 'carry', b1_zero: 'zero', b2_seg: 'display' },
    settle_cycles: 3,
    // The ALU is combinational, the display is registered (lags one clock), so after 3 clocks the display shows the result
    vectors: [
      { inputs: { a: '5', b: '3', op: '0' }, expected: { display: '0b1111111', carry: '0', zero: '0' } },
      { inputs: { a: '7', b: '2', op: '1' }, expected: { display: '0b1101101', carry: '0', zero: '0' } },
      { inputs: { a: '6', b: '3', op: '2' }, expected: { display: '0b1011011', carry: '0', zero: '0' } },
      { inputs: { a: '5', b: '5', op: '1' }, expected: { display: '0b0111111', carry: '0', zero: '1' } },
    ],
  },
   {
    id: 'mux_display',
    label: 'Mux selects one of three inputs to display',
    blocks: [
      { id: 'b1', template: 'mux', params: { width: 4, num_inputs: 3 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.out', to: 'b2.digit' }],
    pin_names: { b1_in0: 'in0', b1_in1: 'in1', b1_in2: 'in2', b1_sel: 'sel', b2_seg: 'display' },
    settle_cycles: 3,
    // 3 inputs, not 4: a 4-bit mux with 4 inputs is rejected by generateDesign, because the mux's own test values (5, 10, 15, 20) only fit up to 15 in 4 bits. sel=3 is out of range for a 3-input mux (3 is not a power of two), so it gives 0.
    vectors: [
      { inputs: { in0: '3', in1: '7', in2: '1', sel: '0' }, expected: { display: '0b1001111' } },
      { inputs: { sel: '1' }, expected: { display: '0b0000111' } },
      { inputs: { sel: '2' }, expected: { display: '0b0000110' } },
      { inputs: { sel: '3' }, expected: { display: '0b0111111' } },
    ],
  },
  {
    id: 'decoder_display',
    label: 'Decoder output shown on a 7-segment display',
    blocks: [
      { id: 'b1', template: 'decoder', params: { addr_width: 2 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.out', to: 'b2.digit' }],
    pin_names: { b1_addr: 'addr', b1_enable: 'enable', b2_seg: 'display' },
    settle_cycles: 3,
    // addr picks the one-hot bit (1, 2, 4, 8); enable low blanks the display to 0
    vectors: [
      { inputs: { addr: '0', enable: '1' }, expected: { display: '0b0000110' } },
      { inputs: { addr: '1', enable: '1' }, expected: { display: '0b1011011' } },
      { inputs: { addr: '2', enable: '1' }, expected: { display: '0b1100110' } },
      { inputs: { addr: '3', enable: '1' }, expected: { display: '0b1111111' } },
      { inputs: { addr: '1', enable: '0' }, expected: { display: '0b0111111' } },
    ],
  },
  {
    id: 'register_display',
    label: 'Register file with a 7-segment display',
    blocks: [
      { id: 'b1', template: 'register_file', params: { width: 4, depth: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.read_data', to: 'b2.digit' }],
    pin_names: { b1_write_en: 'write_en', b1_write_addr: 'write_addr', b1_write_data: 'write_data', b1_read_addr: 'read_addr', b2_seg: 'display' },
    settle_cycles: 3,
    // Write a value, then read it back on the display; the write lands on the first clock, the display catches up one clock later
    vectors: [
      { inputs: { write_en: '1', write_addr: '0', write_data: '5', read_addr: '0' }, expected: { display: '0b1101101' } },
      { inputs: { write_en: '1', write_addr: '1', write_data: '9', read_addr: '1' }, expected: { display: '0b1101111' } },
      { inputs: { write_en: '0', read_addr: '0' }, expected: { display: '0b1101101' } },
    ],
  },
  {
    id: 'divider_check',
    label: 'Division calculator',
    blocks: [
      { id: 'b1', template: 'divider', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_a: 'a', b1_b: 'b', b1_quotient: 'quotient', b1_remainder: 'remainder', b1_div_by_zero: 'div_by_zero' },
    settle_cycles: 3,
    // Purely combinational — the quotient, remainder and divide-by-zero flag follow the inputs at once
    vectors: [
      { inputs: { a: '20', b: '4' }, expected: { quotient: '5', remainder: '0', div_by_zero: '0' } },
      { inputs: { a: '20', b: '3' }, expected: { quotient: '6', remainder: '2', div_by_zero: '0' } },
      { inputs: { a: '7', b: '0' }, expected: { quotient: '0', remainder: '0', div_by_zero: '1' } },
      { inputs: { a: '255', b: '16' }, expected: { quotient: '15', remainder: '15', div_by_zero: '0' } },
    ],
  },
   {
    id: 'multiplier_display',
    label: 'Multiplier with 7-segment display',
    blocks: [
      { id: 'b1', template: 'multiplier', params: { width: 2 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.product', to: 'b2.digit' }],
    pin_names: { b1_a: 'a', b1_b: 'b', b2_seg: 'display' },
    settle_cycles: 3,
    // Width 2, so the product is 4 bits and fits the display digit; the multiplier is combinational, the display is registered
    vectors: [
      { inputs: { a: '2', b: '3' }, expected: { display: '0b1111101' } },
      { inputs: { a: '3', b: '3' }, expected: { display: '0b1101111' } },
      { inputs: { a: '1', b: '2' }, expected: { display: '0b1011011' } },
      { inputs: { a: '0', b: '3' }, expected: { display: '0b0111111' } },
    ],
  },
  {
    id: 'barrel_shifter_check',
    label: 'Barrel shifter',
    blocks: [
      { id: 'b1', template: 'barrel_shifter', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_data_in: 'data_in', b1_shift_amt: 'shift_amt', b1_direction: 'direction', b1_data_out: 'data_out' },
    settle_cycles: 3,
    // Purely combinational — direction 0 shifts left, 1 shifts right, by shift_amt in one step
    vectors: [
      { inputs: { data_in: '1', shift_amt: '1', direction: '0' }, expected: { data_out: '2' } },
      { inputs: { data_in: '128', shift_amt: '1', direction: '1' }, expected: { data_out: '64' } },
      { inputs: { data_in: '15', shift_amt: '4', direction: '0' }, expected: { data_out: '240' } },
      { inputs: { data_in: '240', shift_amt: '4', direction: '1' }, expected: { data_out: '15' } },
    ],
  },
  {
    id: 'encoder_check',
    label: 'Encoder',
    blocks: [
      { id: 'b1', template: 'encoder', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_data_in: 'data_in', b1_addr: 'addr', b1_valid: 'valid' },
    settle_cycles: 3,
    // One-hot in, binary address out; valid is 1 only when exactly one bit is high.
    // When valid is 0 the address is not checked (it has no meaning there).
    vectors: [
      { inputs: { data_in: '1' }, expected: { addr: '0', valid: '1' } },
      { inputs: { data_in: '4' }, expected: { addr: '2', valid: '1' } },
      { inputs: { data_in: '128' }, expected: { addr: '7', valid: '1' } },
      { inputs: { data_in: '0' }, expected: { valid: '0' } },
      { inputs: { data_in: '3' }, expected: { valid: '0' } },
    ],
  },
  {
    id: 'stack_check',
    label: 'Stack (LIFO)',
    blocks: [
      { id: 'b1', template: 'stack', params: { width: 4, depth: 4 } },
    ],
    connections: [],
    pin_names: { b1_push: 'push', b1_pop: 'pop', b1_data_in: 'data_in', b1_data_out: 'data_out', b1_full: 'full', b1_empty: 'empty', b1_level: 'level' },
    settle_cycles: 1,
    // settle is 1 because each vector is ONE operation: holding push or pop high
    // for more clocks would push or pop several times. Push 5, push 10, pop (10),
    // pop (5) — last pushed is first popped.
    vectors: [
      { inputs: { push: '1', pop: '0', data_in: '5' }, expected: { data_out: '0', full: '0', empty: '0', level: '1' } },
      { inputs: { push: '1', pop: '0', data_in: '10' }, expected: { data_out: '0', full: '0', empty: '0', level: '2' } },
      { inputs: { push: '0', pop: '1' }, expected: { data_out: '10', full: '0', empty: '0', level: '1' } },
      { inputs: { push: '0', pop: '1' }, expected: { data_out: '5', full: '0', empty: '1', level: '0' } },
    ],
  },
  {
    id: 'parity_check',
    label: 'Parity checker',
    blocks: [
      { id: 'b1', template: 'parity', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_data_in: 'data_in', b1_odd: 'odd', b1_even: 'even' },
    settle_cycles: 3,
    // Purely combinational — odd is 1 when the data has an odd number of 1 bits, even is its opposite
    vectors: [
      { inputs: { data_in: '0' }, expected: { odd: '0', even: '1' } },
      { inputs: { data_in: '1' }, expected: { odd: '1', even: '0' } },
      { inputs: { data_in: '7' }, expected: { odd: '1', even: '0' } },
      { inputs: { data_in: '170' }, expected: { odd: '0', even: '1' } },
      { inputs: { data_in: '255' }, expected: { odd: '0', even: '1' } },
    ],
  },
   {
    id: 'priority_encoder_check',
    label: 'Priority encoder',
    blocks: [
      { id: 'b1', template: 'priority_encoder', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_data_in: 'data_in', b1_addr: 'addr', b1_valid: 'valid' },
    settle_cycles: 3,
    // Highest set bit wins — when several bits are high, the address is the highest one.
    // When valid is 0 the address is not checked (it has no meaning there).
    vectors: [
      { inputs: { data_in: '3' }, expected: { addr: '1', valid: '1' } },
      { inputs: { data_in: '129' }, expected: { addr: '7', valid: '1' } },
      { inputs: { data_in: '64' }, expected: { addr: '6', valid: '1' } },
      { inputs: { data_in: '0' }, expected: { valid: '0' } },
      { inputs: { data_in: '255' }, expected: { addr: '7', valid: '1' } },
    ],
  },
  {
    id: 'crc_check',
    label: 'CRC checker',
    blocks: [
      { id: 'b1', template: 'crc', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_data_in: 'data_in', b1_crc: 'crc' },
    settle_cycles: 3,
    // Purely combinational — the CRC check value for the data, polynomial x^8 + x^2 + x + 1.
    // The expected values come from the same bit-by-bit algorithm the CRC test uses.
    vectors: [
      { inputs: { data_in: '0' }, expected: { crc: '0' } },
      { inputs: { data_in: '1' }, expected: { crc: '7' } },
      { inputs: { data_in: '165' }, expected: { crc: '114' } },
      { inputs: { data_in: '60' }, expected: { crc: '180' } },
      { inputs: { data_in: '255' }, expected: { crc: '243' } },
    ],
  },
  {
    id: 'demux_check',
    label: 'Demultiplexer',
    blocks: [
      { id: 'b1', template: 'demux', params: { width: 4, num_outputs: 4 } },
    ],
    connections: [],
    pin_names: { b1_data_in: 'data_in', b1_sel: 'sel', b1_out0: 'out0', b1_out1: 'out1', b1_out2: 'out2', b1_out3: 'out3' },
    settle_cycles: 3,
    // Purely combinational — sel picks which output gets data_in, all others are 0.
    vectors: [
      { inputs: { data_in: '5', sel: '0' }, expected: { out0: '5', out1: '0', out2: '0', out3: '0' } },
      { inputs: { data_in: '5', sel: '1' }, expected: { out0: '0', out1: '5', out2: '0', out3: '0' } },
      { inputs: { data_in: '9', sel: '3' }, expected: { out0: '0', out1: '0', out2: '0', out3: '9' } },
      { inputs: { data_in: '7', sel: '2' }, expected: { out0: '0', out1: '0', out2: '7', out3: '0' } },
    ],
  },
  {
    id: 'ram_check',
    label: 'RAM',
    blocks: [
      { id: 'b1', template: 'ram', params: { width: 4, depth: 4 } },
    ],
    connections: [],
    pin_names: { b1_write_en: 'write_en', b1_addr: 'addr', b1_write_data: 'write_data', b1_read_data: 'read_data' },
    settle_cycles: 1,
    // Single-port: one address, write when write_en is 1, read when it is 0.
    // settle is 1 because each vector is ONE operation. Write 5 to addr 0,
    // write 10 to addr 1, then read both back.
    vectors: [
      { inputs: { write_en: '1', addr: '0', write_data: '5' }, expected: { read_data: '5' } },
      { inputs: { write_en: '1', addr: '1', write_data: '10' }, expected: { read_data: '10' } },
      { inputs: { write_en: '0', addr: '0' }, expected: { read_data: '5' } },
      { inputs: { write_en: '0', addr: '1' }, expected: { read_data: '10' } },
    ],
  },
  {
    id: 'digital_clock_check',
    label: 'Digital clock',
    blocks: [
      { id: 'b1', template: 'digital_clock', params: { clocks_per_second: 1 } },
    ],
    connections: [],
    pin_names: { b1_hours: 'hours', b1_minutes: 'minutes', b1_seconds: 'seconds' },
    settle_cycles: 1,
    // One clock is one second (clocks_per_second=1), so each vector ticks the clock once.
    // No data inputs — the clock just runs. Hours and minutes stay 0 here; the minute
    // rollover is exercised by the template's own test (125 clocks), not by this preset.
    vectors: [
      { inputs: {}, expected: { hours: '0', minutes: '0', seconds: '1' } },
      { inputs: {}, expected: { hours: '0', minutes: '0', seconds: '2' } },
      { inputs: {}, expected: { hours: '0', minutes: '0', seconds: '3' } },
      { inputs: {}, expected: { hours: '0', minutes: '0', seconds: '4' } },
      { inputs: {}, expected: { hours: '0', minutes: '0', seconds: '5' } },
    ],
  },
  {
    id: 'adder_display',
    label: 'Adder with 7-segment display',
    blocks: [
      { id: 'b1', template: 'adder', params: { width: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.sum', to: 'b2.digit' }],
    pin_names: { b1_a: 'a', b1_b: 'b', b1_carry: 'carry', b2_seg: 'display' },
    settle_cycles: 3,
    // The adder is combinational, the display is registered. 9+9 overflows 4 bits,
    // so the sum wraps to 2 and carry goes high — the carry flag is the proof.
    vectors: [
      { inputs: { a: '5', b: '3' }, expected: { display: '0b1111111', carry: '0' } },
      { inputs: { a: '9', b: '9' }, expected: { display: '0b1011011', carry: '1' } },
      { inputs: { a: '7', b: '2' }, expected: { display: '0b1101111', carry: '0' } },
      { inputs: { a: '0', b: '0' }, expected: { display: '0b0111111', carry: '0' } },
    ],
  },
  {
    id: 'subtractor_display',
    label: 'Subtractor with 7-segment display',
    blocks: [
      { id: 'b1', template: 'subtractor', params: { width: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.diff', to: 'b2.digit' }],
    pin_names: { b1_a: 'a', b1_b: 'b', b1_borrow: 'borrow', b2_seg: 'display' },
    settle_cycles: 3,
    // The subtractor is combinational, the display is registered. 2-5 borrows,
    // so the difference wraps to 13 (hex d) and borrow goes high — the borrow
    // flag is the proof. The display shows hex digits, so d has its own glyph.
    vectors: [
      { inputs: { a: '7', b: '2' }, expected: { display: '0b1101101', borrow: '0' } },
      { inputs: { a: '8', b: '1' }, expected: { display: '0b0000111', borrow: '0' } },
      { inputs: { a: '9', b: '9' }, expected: { display: '0b0111111', borrow: '0' } },
      { inputs: { a: '2', b: '5' }, expected: { display: '0b1011110', borrow: '1' } },
    ],
  },
  {
    id: 'dual_port_ram_check',
    label: 'Dual-port RAM',
    blocks: [
      { id: 'b1', template: 'dual_port_ram', params: { width: 4, depth: 4 } },
    ],
    connections: [],
    pin_names: { b1_write_en: 'write_en', b1_write_addr: 'write_addr', b1_write_data: 'write_data', b1_read_addr: 'read_addr', b1_read_data: 'read_data' },
    settle_cycles: 1,
    // Two ports: write to one address and read from another in the same cycle.
    // settle is 1 because each vector is ONE operation. The second vector proves
    // the ports are independent — writing to addr 1 while reading addr 0 still
    // shows the old value 5, not the value being written.
    vectors: [
      { inputs: { write_en: '1', write_addr: '0', write_data: '5', read_addr: '0' }, expected: { read_data: '5' } },
      { inputs: { write_en: '1', write_addr: '1', write_data: '10', read_addr: '0' }, expected: { read_data: '5' } },
      { inputs: { write_en: '0', read_addr: '1' }, expected: { read_data: '10' } },
      { inputs: { write_en: '0', read_addr: '0' }, expected: { read_data: '5' } },
    ],
  },
  {
    id: 'rom_check',
    label: 'ROM',
    blocks: [
      { id: 'b1', template: 'rom', params: { width: 8, depth: 4 } },
    ],
    connections: [],
    pin_names: { b1_addr: 'addr', b1_data: 'data' },
    settle_cycles: 3,
    // Read-only — address i holds i times 17. Purely combinational, no clock, no write.
    vectors: [
      { inputs: { addr: '0' }, expected: { data: '0' } },
      { inputs: { addr: '1' }, expected: { data: '17' } },
      { inputs: { addr: '2' }, expected: { data: '34' } },
      { inputs: { addr: '3' }, expected: { data: '51' } },
    ],
  },
  {
    id: 'timer_check',
    label: 'Timer',
    blocks: [
      { id: 'b1', template: 'timer', params: { width: 8, period: 10 } },
    ],
    connections: [],
    pin_names: { b1_enable: 'enable', b1_count: 'count', b1_timeout: 'timeout' },
    settle_cycles: 5,
    // Counts up while enabled; every 10 clocks the timeout pulses for one clock
    // and the count wraps to 0. Each vector runs 5 clocks, so the timeout shows
    // up on every second vector — after 10 clocks, then after 20.
    vectors: [
      { inputs: { enable: '1' }, expected: { count: '5', timeout: '0' } },
      { inputs: {}, expected: { count: '0', timeout: '1' } },
      { inputs: {}, expected: { count: '5', timeout: '0' } },
      { inputs: {}, expected: { count: '0', timeout: '1' } },
    ],
  },
  {
    id: 'watchdog_check',
    label: 'Watchdog',
    blocks: [
      { id: 'b1', template: 'watchdog', params: { width: 8, timeout_cycles: 20 } },
    ],
    connections: [],
    pin_names: { b1_kick: 'kick', b1_count: 'count', b1_reset_out: 'reset_out' },
    settle_cycles: 5,
    // Counts up while not kicked; after 20 clocks without a kick, reset_out pulses
    // for one clock and the count wraps to 0. Each vector runs 5 clocks, so the
    // reset shows up on the fourth vector — after 20 clocks. Kick stays 0 throughout.
    vectors: [
      { inputs: { kick: '0' }, expected: { count: '5', reset_out: '0' } },
      { inputs: {}, expected: { count: '10', reset_out: '0' } },
      { inputs: {}, expected: { count: '15', reset_out: '0' } },
      { inputs: {}, expected: { count: '0', reset_out: '1' } },
      { inputs: {}, expected: { count: '5', reset_out: '0' } },
    ],
  },
  {
    id: 'freq_divider_check',
    label: 'Frequency divider',
    blocks: [
      { id: 'b1', template: 'freq_divider', params: { divide: 4 } },
    ],
    connections: [],
    pin_names: { b1_clk_out: 'clk_out', b1_count: 'count' },
    settle_cycles: 1,
    // A real slower clock at input divided by 4 — a square wave, 50% duty cycle.
    // No data inputs, the divider just runs. Each vector is one clock.
    vectors: [
      { inputs: {}, expected: { count: '1', clk_out: '1' } },
      { inputs: {}, expected: { count: '2', clk_out: '0' } },
      { inputs: {}, expected: { count: '3', clk_out: '0' } },
      { inputs: {}, expected: { count: '0', clk_out: '1' } },
      { inputs: {}, expected: { count: '1', clk_out: '1' } },
    ],
  },
  {
    id: 'pulse_generator_check',
    label: 'Pulse generator',
    blocks: [
      { id: 'b1', template: 'pulse_generator', params: { pulse_width: 4 } },
    ],
    connections: [],
    pin_names: { b1_trigger: 'trigger', b1_pulse: 'pulse' },
    settle_cycles: 1,
    // A one-shot — a rising edge on trigger starts a pulse that lasts exactly
    // 4 clocks, then goes low. Holding trigger high does not retrigger it.
    // Each vector is one clock.
    vectors: [
      { inputs: { trigger: '1' }, expected: { pulse: '1' } },
      { inputs: {}, expected: { pulse: '1' } },
      { inputs: {}, expected: { pulse: '1' } },
      { inputs: {}, expected: { pulse: '1' } },
      { inputs: {}, expected: { pulse: '0' } },
    ],
  },
  {
    id: 'led_driver_check',
    label: 'LED chaser',
    blocks: [
      { id: 'b1', template: 'led_driver', params: { num_leds: 8, clocks_per_step: 4 } },
    ],
    connections: [],
    pin_names: { b1_leds: 'leds' },
    settle_cycles: 4,
    // A chasing running light — one LED lit at a time, walking across the bank.
    // No data inputs, the chaser just runs. Each vector runs 4 clocks, so the
    // lit LED moves one step per vector: 2, 4, 8, 16.
    vectors: [
      { inputs: {}, expected: { leds: '2' } },
      { inputs: {}, expected: { leds: '4' } },
      { inputs: {}, expected: { leds: '8' } },
      { inputs: {}, expected: { leds: '16' } },
    ],
  },
  {
    id: 'seven_seg_mux_check',
    label: 'Seven-segment multiplexing',
    blocks: [
      { id: 'b1', template: 'seven_seg_mux', params: { num_digits: 4, clocks_per_digit: 4 } },
    ],
    connections: [],
    pin_names: { b1_digits_in: 'digits_in', b1_seg: 'seg', b1_digit_sel: 'digit_sel' },
    settle_cycles: 4,
    // Four digits sharing one set of segment drivers, cycling through them —
    // digit 0 is 2, digit 1 is 5, digit 2 is 1, digit 3 is 0, packed lowest
    // digit first (0x0152). Each vector runs 4 clocks, so the shown digit
    // moves one step per vector: 5, 1, 0, then back to 2.
    vectors: [
      { inputs: { digits_in: '0x0152' }, expected: { digit_sel: '2', seg: '0b1101101' } },
      { inputs: {}, expected: { digit_sel: '4', seg: '0b0000110' } },
      { inputs: {}, expected: { digit_sel: '8', seg: '0b0111111' } },
      { inputs: {}, expected: { digit_sel: '1', seg: '0b1011011' } },
    ],
  },
  {
    id: 'traffic_light_check',
    label: 'Traffic light',
    blocks: [
      { id: 'b1', template: 'traffic_light', params: { red: 4, green: 4, yellow: 2 } },
    ],
    connections: [],
    pin_names: { b1_light: 'light' },
    settle_cycles: 2,
    // light is a 2-bit code: 0 is red, 1 is green, 2 is yellow. The cycle is
    // red 4, green 4, yellow 2, then back to red. Each vector runs 2 clocks.
    // Note: the first red after reset is only 3 clocks (the counter starts at 0),
    // so the first vector (2 clocks) is still red and the second (4 clocks) is green.
    vectors: [
      { inputs: {}, expected: { light: '0' } },
      { inputs: {}, expected: { light: '1' } },
      { inputs: {}, expected: { light: '1' } },
      { inputs: {}, expected: { light: '2' } },
      { inputs: {}, expected: { light: '0' } },
    ],
  },
  {
    id: 'shift_register_check',
    label: 'Shift register',
    blocks: [
      { id: 'b1', template: 'shift_register', params: { width: 8 } },
    ],
    connections: [],
    pin_names: { b1_shift_en: 'shift_en', b1_serial_in: 'serial_in', b1_data: 'data' },
    settle_cycles: 1,
    // Shifts left, bringing serial_in in at the lowest bit. settle is 1 because
    // each vector is ONE shift. Pattern 1,1,0,1,0 gives data 1, 3, 6, 13, 26.
    vectors: [
      { inputs: { shift_en: '1', serial_in: '1' }, expected: { data: '1' } },
      { inputs: { serial_in: '1' }, expected: { data: '3' } },
      { inputs: { serial_in: '0' }, expected: { data: '6' } },
      { inputs: { serial_in: '1' }, expected: { data: '13' } },
      { inputs: { serial_in: '0' }, expected: { data: '26' } },
    ],
  },
  {
    id: 'pwm_check',
    label: 'PWM',
    blocks: [
      { id: 'b1', template: 'pwm', params: { width: 4 } },
    ],
    connections: [],
    pin_names: { b1_duty: 'duty', b1_pwm_out: 'pwm_out' },
    settle_cycles: 4,
    // A free-running 4-bit counter is compared against duty (8 here): pwm_out is
    // high while the counter is below duty, so it is high for 8 clocks and low
    // for 8 clocks. Each vector runs 4 clocks.
    vectors: [
      { inputs: { duty: '8' }, expected: { pwm_out: '1' } },
      { inputs: {}, expected: { pwm_out: '1' } },
      { inputs: {}, expected: { pwm_out: '0' } },
      { inputs: {}, expected: { pwm_out: '0' } },
      { inputs: {}, expected: { pwm_out: '1' } },
    ],
  },
  {
    id: 'pwm_deadtime_check',
    label: 'PWM with dead-time',
    blocks: [
      { id: 'b1', template: 'pwm_deadtime', params: { width: 4, dead_time: 2 } },
    ],
    connections: [],
    pin_names: { b1_duty: 'duty', b1_pwm_h: 'pwm_h', b1_pwm_l: 'pwm_l' },
    settle_cycles: 2,
    // Two complementary outputs for a half-bridge. When one turns off, the other
    // waits 2 clocks before turning on, so they are never 1 at the same time.
    // The first and fifth vectors are the dead-time gaps — neither output is on.
    // Each vector runs 2 clocks.
    vectors: [
      { inputs: { duty: '8' }, expected: { pwm_h: '0', pwm_l: '0' } },
      { inputs: {}, expected: { pwm_h: '1', pwm_l: '0' } },
      { inputs: {}, expected: { pwm_h: '1', pwm_l: '0' } },
      { inputs: {}, expected: { pwm_h: '1', pwm_l: '0' } },
      { inputs: {}, expected: { pwm_h: '0', pwm_l: '0' } },
      { inputs: {}, expected: { pwm_h: '0', pwm_l: '1' } },
    ],
  },
  {
    id: 'divider_display',
    label: 'Divider with 7-segment display',
    blocks: [
      { id: 'b1', template: 'divider', params: { width: 4 } },
      { id: 'b2', template: 'seven_seg', params: { hex: 1 } },
    ],
    connections: [{ from: 'b1.quotient', to: 'b2.digit' }],
    pin_names: { b1_a: 'a', b1_b: 'b', b1_remainder: 'remainder', b1_div_by_zero: 'div_by_zero', b2_seg: 'display' },
    settle_cycles: 3,
    // Width 4, so a and b are 0-15. The divider is combinational, the display is
    // registered. The quotient goes to the display; the remainder and the
    // divide-by-zero flag are checked alongside it.
    vectors: [
      { inputs: { a: '12', b: '3' }, expected: { display: '0b1100110', remainder: '0', div_by_zero: '0' } },
      { inputs: { a: '14', b: '3' }, expected: { display: '0b1100110', remainder: '2', div_by_zero: '0' } },
      { inputs: { a: '15', b: '4' }, expected: { display: '0b1001111', remainder: '3', div_by_zero: '0' } },
      { inputs: { a: '10', b: '2' }, expected: { display: '0b1101101', remainder: '0', div_by_zero: '0' } },
    ],
  },
]