export const TEMPLATES = [
  {
    id: 'counter',
    name: 'Up Counter',
    description: 'Counts up on every clock while enabled. Reset returns it to zero.',
    params: [{ key: 'width', label: 'Counter width (bits)', min: 2, max: 16, default: 4 }],
  },
  {
    id: 'threshold_alarm',
    name: 'Sensor Threshold Alarm',
    description: 'Raises an alarm output whenever a sensor value goes above a threshold.',
    params: [
      { key: 'width', label: 'Sensor value width (bits)', min: 2, max: 16, default: 8 },
      { key: 'threshold', label: 'Alarm threshold (decimal)', min: 0, max: 65534, default: 40 },
    ],
  },
  {
    id: 'pwm',
    name: 'PWM Generator',
    description: 'Produces a pulse-width-modulated output whose duty cycle is set by an input.',
    params: [{ key: 'width', label: 'PWM resolution (bits)', min: 2, max: 8, default: 4 }],
  },
  {
    id: 'traffic_light',
    name: 'Traffic Light Controller',
    description: 'Cycles RED, GREEN, YELLOW with a configurable duration for each.',
    params: [
      { key: 'red', label: 'Red duration (clock cycles)', min: 1, max: 100, default: 4 },
      { key: 'green', label: 'Green duration (clock cycles)', min: 1, max: 100, default: 4 },
      { key: 'yellow', label: 'Yellow duration (clock cycles)', min: 1, max: 100, default: 2 },
    ],
  },
  {
    id: 'shift_register',
    name: 'Shift Register',
    description: 'Serial-in, parallel-out register. Each enabled clock shifts one new bit in.',
    params: [{ key: 'width', label: 'Register width (bits)', min: 2, max: 16, default: 8 }],
  },
  {
    id: 'debouncer',
    name: 'Button Debouncer',
    description: 'Cleans up a noisy input (like a mechanical button) by requiring it to stay stable.',
    params: [{ key: 'stable', label: 'Stable cycles required', min: 2, max: 100, default: 4 }],
  },
    {
    id: 'seven_seg',
    name: '7-Segment Display Driver',
    description: 'Turns a 4-bit digit into the 7 segment signals that light a 7-segment display.',
    params: [
      { key: 'hex', label: 'Show hex digits A-F (1 = yes, 0 = leave blank)', min: 0, max: 1, default: 1 },
    ],
  },
    {
    id: 'uart_tx',
    name: 'UART Transmitter',
    description: 'Sends bytes as a real serial signal (start bit, 8 data bits, stop bit).',
    params: [
      { key: 'clocks_per_bit', label: 'Clock cycles per serial bit', min: 2, max: 50, default: 8 },
    ],
  },
    {
    id: 'edge_detector',
    name: 'Edge Detector',
    description: 'Produces a one-clock pulse each time its input rises (or falls). Turns a held button into a single event.',
    params: [
      { key: 'rising', label: 'Detect rising edge (1) or falling edge (0)', min: 0, max: 1, default: 1 },
    ],
  },
    {
    id: 'clock_divider',
    name: 'Clock Divider',
    description: 'Produces a one-clock tick every N clock cycles. Use it as an enable to make other blocks run slower.',
    params: [
      { key: 'divide', label: 'Divide clock by (clocks between ticks)', min: 2, max: 100, default: 4 },
    ],
  },
  {
    id: 'updown_counter',
    name: 'Up/Down Counter',
    description: 'Counts up when the up input is 1 and down when it is 0, wrapping at both ends.',
    params: [{ key: 'width', label: 'Counter width (bits)', min: 2, max: 16, default: 4 }],
  },
  {
    id: 'comparator',
    name: 'Comparator',
    description: 'Compares two values and reports equal, greater or less on the next clock.',
    params: [{ key: 'width', label: 'Value width (bits)', min: 2, max: 16, default: 4 }],
  },
    {
    id: 'fifo',
    name: 'FIFO Buffer',
    description: 'A queue: values written in come out in the same order. Has full, empty and level outputs.',
    params: [
      { key: 'width', label: 'Entry width (bits)', min: 2, max: 16, default: 8 },
      { key: 'depth', label: 'Depth (number of entries)', min: 2, max: 16, default: 4 },
    ],
  },
  {
    id: 'spi_master',
    name: 'SPI Master',
    description: 'Sends bytes over SPI (Mode 0, 8 bits, MSB first). Clock idles low, data changes while the clock is low.',
    params: [
      { key: 'clocks_per_half', label: 'System clocks per half period of SCLK', min: 1, max: 50, default: 2 },
    ],
  },
  {
    id: 'adder',
    name: 'Adder',
    description: 'Adds two numbers. Gives the sum and a carry out when the result overflows.',
    params: [{ key: 'width', label: 'Operand width (bits)', min: 2, max: 16, default: 8 }],
  },
  {
    id: 'subtractor',
    name: 'Subtractor',
    description: 'Subtracts one number from another. Gives the difference and a borrow out when the first number is smaller.',
    params: [{ key: 'width', label: 'Operand width (bits)', min: 2, max: 16, default: 8 }],
  },
  {
    id: 'alu',
    name: 'ALU 8-bit',
    description: 'Arithmetic Logic Unit: add, subtract, AND, OR, XOR, NOT, shift left and shift right, selected by a 3-bit operation code.',
    params: [{ key: 'width', label: 'Operand width (bits)', min: 2, max: 16, default: 8 }],
  },
  {
    id: 'multiplier',
    name: 'Multiplier',
    description: 'Multiplies two numbers. The product is twice as wide as the inputs, so it never overflows.',
    params: [{ key: 'width', label: 'Operand width (bits)', min: 2, max: 8, default: 8 }],
  },
  {
    id: 'divider',
    name: 'Divider',
    description: 'Divides one number by another. Gives the quotient, the remainder, and a divide-by-zero flag.',
    params: [{ key: 'width', label: 'Operand width (bits)', min: 2, max: 8, default: 8 }],
  },
  {
    id: 'barrel_shifter',
    name: 'Barrel Shifter',
    description: 'Shifts a number left or right by any amount in a single step, selected by a direction input.',
    params: [{ key: 'width', label: 'Data width (bits)', min: 2, max: 8, default: 8 }],
  },
   {
    id: 'register_file',
    name: 'Register File',
    description: 'A small set of registers. Write one address and read a different address at the same time.',
    params: [
      { key: 'width', label: 'Register width (bits)', min: 2, max: 16, default: 8 },
      { key: 'depth', label: 'Number of registers', min: 2, max: 16, default: 4 },
    ],
  },
  {
    id: 'ram',
    name: 'RAM',
    description: 'Single-port memory. Write when write_en is 1, read when it is 0, one address at a time.',
    params: [
      { key: 'width', label: 'Word width (bits)', min: 2, max: 16, default: 8 },
      { key: 'depth', label: 'Number of words', min: 2, max: 16, default: 4 },
    ],
  },
  {
    id: 'rom',
    name: 'ROM',
    description: 'Read-only memory with fixed contents. Address i holds i times 17. No clock, no write.',
    params: [
      { key: 'width', label: 'Word width (bits)', min: 2, max: 16, default: 8 },
      { key: 'depth', label: 'Number of words', min: 2, max: 16, default: 4 },
    ],
  },
   {
    id: 'uart_rx',
    name: 'UART Receiver',
    description: 'Receives one byte as a serial frame: start bit, 8 data bits least-significant first, stop bit. The other half of UART TX.',
    params: [{ key: 'clocks_per_bit', label: 'Clock cycles per serial bit', min: 2, max: 50, default: 8 }],
  },
  {
    id: 'spi_slave',
    name: 'SPI Slave',
    description: 'Receives a byte over SPI (Mode 0) and sends a reply byte back on MISO at the same time. Selectable bit order.',
    params: [{ key: 'lsb_first', label: 'LSB first (0 = MSB first, 1 = LSB first)', min: 0, max: 1, default: 0 }],
  },
  {
    id: 'i2c_master',
    name: 'I2C Master',
    description: 'Writes one byte to a 7-bit I2C address: START, address + write bit, ACK, data byte, ACK, STOP.',
    params: [{ key: 'clocks_per_half', label: 'Clock cycles per SCL half-period', min: 1, max: 50, default: 4 }],
  },
  {
    id: 'i2c_slave',
    name: 'I2C Slave',
    description: 'Answers at one 7-bit address: receives a byte on a write, sends a byte on a read, with ACK after each byte.',
    params: [{ key: 'address', label: '7-bit slave address', min: 0, max: 127, default: 80 }],
  },
  {
    id: 'timer',
    name: 'Timer',
    description: 'Counts up while enabled. timeout pulses for one clock every period clocks, then the count wraps to zero.',
    params: [
      { key: 'width', label: 'Counter width (bits)', min: 2, max: 16, default: 8 },
      { key: 'period', label: 'Clocks per timeout pulse', min: 1, max: 255, default: 10 },
    ],
  },
  {
    id: 'watchdog',
    name: 'Watchdog',
    description: 'Counts up every clock. kick resets the count to zero. If the count reaches the timeout without a kick, reset_out pulses for one clock.',
    params: [
      { key: 'width', label: 'Counter width (bits)', min: 2, max: 16, default: 8 },
      { key: 'timeout_cycles', label: 'Clocks without a kick before reset_out', min: 2, max: 255, default: 20 },
    ],
  },
  {
    id: 'mux',
    name: 'Multiplexer',
    description: 'Selects one of several inputs and sends it to the output. sel picks the input; an out-of-range sel gives 0.',
    params: [
      { key: 'width', label: 'Data width (bits)', min: 2, max: 16, default: 8 },
      { key: 'num_inputs', label: 'Number of inputs', min: 2, max: 8, default: 4 },
    ],
  },
  {
    id: 'demux',
    name: 'Demultiplexer',
    description: 'Sends one input to one of several outputs. sel picks the output; all other outputs are 0.',
    params: [
      { key: 'width', label: 'Data width (bits)', min: 2, max: 16, default: 8 },
      { key: 'num_outputs', label: 'Number of outputs', min: 2, max: 8, default: 4 },
    ],
  },
  {
    id: 'decoder',
    name: 'Decoder',
    description: 'Turns an address into a one-hot output. Only the output matching addr is 1, and only while enable is high.',
    params: [{ key: 'addr_width', label: 'Address width (bits)', min: 1, max: 4, default: 2 }],
  },
   {
    id: 'encoder',
    name: 'Encoder',
    description: 'Turns a one-hot input into a binary address. Exactly one input bit must be high; valid is 1 only then.',
    params: [
      { key: 'width', label: 'Input width (bits)', min: 2, max: 16, default: 8 },
    ],
  },
  {
    id: 'priority_encoder',
    name: 'Priority Encoder',
    description: 'Turns a set bit into a binary address. When several bits are high, the highest bit wins.',
    params: [
      { key: 'width', label: 'Input width (bits)', min: 2, max: 16, default: 8 },
    ],
  },
  {
    id: 'parity',
    name: 'Parity Generator',
    description: 'Adds a parity check bit: odd is 1 when the data has an odd number of 1 bits, even is its opposite.',
    params: [
      { key: 'width', label: 'Data width (bits)', min: 2, max: 16, default: 8 },
    ],
  },
  {
    id: 'stack',
    name: 'Stack (LIFO)',
    description: 'A last-in-first-out stack. Push writes to the top, pop reads the top back. Full and empty flags included.',
    params: [
      { key: 'width', label: 'Data width (bits)', min: 2, max: 16, default: 8 },
      { key: 'depth', label: 'Depth (words)', min: 2, max: 16, default: 4 },
    ],
  },
  {
    id: 'dual_port_ram',
    name: 'Dual-Port RAM',
    description: 'A RAM with separate read and write ports — write one address and read another at the same time.',
    params: [
      { key: 'width', label: 'Data width (bits)', min: 2, max: 16, default: 8 },
      { key: 'depth', label: 'Depth (words)', min: 2, max: 16, default: 4 },
    ],
  },
  {
    id: 'crc',
    name: 'CRC Generator',
    description: 'A CRC check value for a data word. Catches a flipped bit in transmission or storage.',
    params: [
      { key: 'width', label: 'Data width (bits)', min: 2, max: 16, default: 8 },
    ],
  },
   {
    id: 'freq_divider',
    name: 'Frequency Divider',
    description: 'Divides the input clock down to a slower square-wave clock. The output is a 50% duty-cycle clock at the input frequency divided by N.',
    params: [
      { key: 'divide', label: 'Divide by', min: 2, max: 64, default: 4 },
    ],
  },
  {
    id: 'pulse_generator',
    name: 'Pulse Generator',
    description: 'A one-shot pulse generator. A rising edge on trigger starts a pulse that lasts a set number of clocks.',
    params: [
      { key: 'pulse_width', label: 'Pulse width (clocks)', min: 1, max: 32, default: 4 },
    ],
  },
  {
    id: 'digital_clock',
    name: 'Digital Clock',
    description: 'A 24-hour digital clock. Counts hours, minutes and seconds from a clock input, with a settable number of clocks per second.',
    params: [
      { key: 'clocks_per_second', label: 'Clocks per second', min: 1, max: 1000, default: 1 },
    ],
  },
  {
    id: 'pwm_deadtime',
    name: 'PWM with Dead-Time',
    description: 'A PWM generator with dead-time for a half-bridge. Two complementary outputs — when one turns off, the other waits a set number of clocks before turning on, so the two are never on at the same time.',
    params: [
      { key: 'width', label: 'Counter width (bits)', min: 2, max: 8, default: 4 },
      { key: 'dead_time', label: 'Dead-time (clocks)', min: 1, max: 8, default: 2 },
    ],
  },
  {
    id: 'seven_seg_mux',
    name: 'Seven-Seg Multiplexing',
    description: 'A multiplexed 7-segment display driver. Cycles through N digits, showing one at a time on a single set of segments.',
    params: [
      { key: 'num_digits', label: 'Number of digits', min: 2, max: 8, default: 4 },
      { key: 'clocks_per_digit', label: 'Clocks per digit', min: 1, max: 100, default: 4 },
    ],
  },
  {
    id: 'led_driver',
    name: 'LED Driver',
    description: 'A chasing LED driver. One LED lit at a time, walking across the bank and back again.',
    params: [
      { key: 'num_leds', label: 'Number of LEDs', min: 2, max: 16, default: 8 },
      { key: 'clocks_per_step', label: 'Clocks per step', min: 1, max: 100, default: 4 },
    ],
  },
]

// NOTE: comments inside generated Verilog must never contain the word "module",
// because other parts of ChipTwin find the top module name by searching for it.
function header(lines) {
  return lines.map((l) => `// ${l}`).join('\n') + '\n\n'
}

function genCounter(p) {
  const W = p.width
  const top = 'counter_nbit'
  const N = Math.min(2 ** W + 3, 24)

  const spec = {
    title: `${W}-bit Up Counter`,
    summary: `A ${W}-bit counter that increments on each rising clock edge while enable is high. Reset (asynchronous, active high) clears it to zero. It wraps around after ${2 ** W - 1}.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'enable', width: 1, description: 'Counting enable' },
    ],
    outputs: [{ name: 'count', width: W, description: 'Current count value' }],
    behavior: [
      'On reset, count becomes 0.',
      'On each rising clock edge with enable = 1, count increases by 1.',
      `After ${2 ** W - 1}, the next increment wraps back to 0.`,
      'With enable = 0, count holds its value.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Reset: asynchronous, active high',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  enable,
    output reg [${W - 1}:0] count
);
    always @(posedge clk or posedge reset) begin
        if (reset)
            count <= ${W}'d0;
        else if (enable)
            count <= count + 1'b1;
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset, enable;
    wire [${W - 1}:0] count;

    ${top} uut (.clk(clk), .reset(reset), .enable(enable), .count(count));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; enable = 0;
        #12 reset = 0;
        @(posedge clk); #1 enable = 1;
        repeat (${N}) begin
            @(posedge clk); #1;
            $display("count=%d", count);
        end
        enable = 0;
        repeat (3) @(posedge clk);
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genThresholdAlarm(p) {
  const W = p.width
  const T = p.threshold
  const top = 'threshold_alarm'
  const maxVal = 2 ** W - 1

  const candidates = [0, T - 1, T, T + 1, maxVal].filter((v) => v >= 0 && v <= maxVal)
  const values = [...new Set(candidates)].sort((a, b) => a - b)

  const spec = {
    title: `Sensor Threshold Alarm (${W}-bit, threshold ${T})`,
    summary: `Compares a ${W}-bit sensor value against a fixed threshold of ${T}. The alarm output goes high on the next clock edge whenever the sensor value is strictly greater than ${T}, and low otherwise.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'sensor_value', width: W, description: 'Sensor reading (unsigned)' },
    ],
    outputs: [{ name: 'alarm', width: 1, description: '1 when sensor_value > threshold' }],
    behavior: [
      'On reset, alarm becomes 0.',
      `If sensor_value > ${T} at a clock edge, alarm becomes 1.`,
      `If sensor_value <= ${T} at a clock edge, alarm becomes 0.`,
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      `Alarm when sensor_value > ${T}`,
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  [${W - 1}:0] sensor_value,
    output reg alarm
);
    parameter [${W - 1}:0] THRESHOLD = ${W}'d${T};

    always @(posedge clk or posedge reset) begin
        if (reset)
            alarm <= 1'b0;
        else if (sensor_value > THRESHOLD)
            alarm <= 1'b1;
        else
            alarm <= 1'b0;
    end
endmodule
`

  const steps = values
    .map(
      (v) => `        sensor_value = ${W}'d${v};
        repeat (2) @(posedge clk);
        #1 $display("sensor=%d alarm=%b", sensor_value, alarm);`
    )
    .join('\n\n')

  const testbench_code = `module testbench;
    reg clk, reset;
    reg [${W - 1}:0] sensor_value;
    wire alarm;

    ${top} uut (.clk(clk), .reset(reset), .sensor_value(sensor_value), .alarm(alarm));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; sensor_value = ${W}'d0;
        #12 reset = 0;

${steps}

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genPwm(p) {
  const W = p.width
  const top = 'pwm_generator'
  const P = 2 ** W
  const d1 = Math.max(1, Math.floor(P / 4))
  const d2 = Math.floor((P * 3) / 4)

  const spec = {
    title: `${W}-bit PWM Generator`,
    summary: `A free-running ${W}-bit counter is compared against the duty input. pwm_out is high while the counter is below duty, giving a duty cycle of duty / ${P}. One PWM period is ${P} clock cycles.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'duty', width: W, description: `Duty setting, 0 to ${P - 1}` },
    ],
    outputs: [{ name: 'pwm_out', width: 1, description: 'PWM output' }],
    behavior: [
      'On reset, the counter and pwm_out clear to 0.',
      `The counter increments every clock and wraps every ${P} cycles.`,
      'pwm_out is 1 while counter < duty, otherwise 0.',
    ],
  }

  const verilog_code =
    header(['ChipTwin generated design', `Design: ${spec.title}`, `Period: ${P} clock cycles`]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  [${W - 1}:0] duty,
    output reg pwm_out
);
    reg [${W - 1}:0] counter;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            counter <= ${W}'d0;
            pwm_out <= 1'b0;
        end else begin
            counter <= counter + 1'b1;
            pwm_out <= (counter < duty);
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset;
    reg [${W - 1}:0] duty;
    wire pwm_out;

    ${top} uut (.clk(clk), .reset(reset), .duty(duty), .pwm_out(pwm_out));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; duty = ${W}'d0;
        #12 reset = 0;

        duty = ${W}'d${d1};
        repeat (${2 * P}) @(posedge clk);
        $display("duty=%d done", duty);

        duty = ${W}'d${d2};
        repeat (${2 * P}) @(posedge clk);
        $display("duty=%d done", duty);

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genTrafficLight(p) {
  const R = p.red
  const G = p.green
  const Y = p.yellow
  const top = 'traffic_light_ctrl'
  const total = R + G + Y

  const spec = {
    title: `Traffic Light Controller (R${R} / G${G} / Y${Y})`,
    summary: `A state machine that cycles RED for ${R} clock cycles, GREEN for ${G}, then YELLOW for ${Y}, and repeats. Reset returns it to RED.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
    ],
    outputs: [{ name: 'light', width: 2, description: '00 = RED, 01 = GREEN, 10 = YELLOW' }],
    behavior: [
      'On reset, light = RED and the timer clears.',
      `RED lasts ${R} cycles, then GREEN.`,
      `GREEN lasts ${G} cycles, then YELLOW.`,
      `YELLOW lasts ${Y} cycles, then back to RED.`,
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Encoding: 00 = RED, 01 = GREEN, 10 = YELLOW',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    output reg [1:0] light
);
    parameter RED_T = ${R};
    parameter GREEN_T = ${G};
    parameter YELLOW_T = ${Y};

    parameter S_RED = 2'b00;
    parameter S_GREEN = 2'b01;
    parameter S_YELLOW = 2'b10;

    reg [7:0] counter;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            light <= S_RED;
            counter <= 8'd0;
        end else begin
            case (light)
                S_RED: begin
                    if (counter == RED_T - 1) begin
                        light <= S_GREEN;
                        counter <= 8'd0;
                    end else begin
                        counter <= counter + 1'b1;
                    end
                end
                S_GREEN: begin
                    if (counter == GREEN_T - 1) begin
                        light <= S_YELLOW;
                        counter <= 8'd0;
                    end else begin
                        counter <= counter + 1'b1;
                    end
                end
                S_YELLOW: begin
                    if (counter == YELLOW_T - 1) begin
                        light <= S_RED;
                        counter <= 8'd0;
                    end else begin
                        counter <= counter + 1'b1;
                    end
                end
                default: begin
                    light <= S_RED;
                    counter <= 8'd0;
                end
            endcase
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset;
    wire [1:0] light;

    ${top} uut (.clk(clk), .reset(reset), .light(light));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1;
        #12 reset = 0;

        repeat (${total * 2 + 2}) begin
            @(posedge clk); #1;
            case (light)
                2'b00: $display("RED");
                2'b01: $display("GREEN");
                2'b10: $display("YELLOW");
            endcase
        end
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genShiftRegister(p) {
  const W = p.width
  const top = 'shift_register'
  const pattern = '10110010'
  const bits = Array.from({ length: W }, (_, i) => pattern[i % pattern.length])

  const spec = {
    title: `${W}-bit Shift Register`,
    summary: `A ${W}-bit serial-in, parallel-out shift register. On each rising clock edge with shift_en high, every bit moves one place toward the most significant end and serial_in enters at bit 0.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'shift_en', width: 1, description: 'Shift enable' },
      { name: 'serial_in', width: 1, description: 'Serial data input' },
    ],
    outputs: [{ name: 'data', width: W, description: 'Parallel contents of the register' }],
    behavior: [
      'On reset, data becomes all zeros.',
      'On each rising clock edge with shift_en = 1, data shifts left by one and serial_in enters at bit 0.',
      'With shift_en = 0, data holds its value.',
      `After ${W} shifts, the first bit shifted in has reached the top bit.`,
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Newest bit enters at bit 0',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  shift_en,
    input  serial_in,
    output reg [${W - 1}:0] data
);
    always @(posedge clk or posedge reset) begin
        if (reset)
            data <= ${W}'d0;
        else if (shift_en)
            data <= {data[${W - 2}:0], serial_in};
    end
endmodule
`

  const shiftSteps = bits
    .map(
      (b) => `        serial_in = 1'b${b};
        @(posedge clk); #1;
        $display("data=%b", data);`
    )
    .join('\n')

  const testbench_code = `module testbench;
    reg clk, reset, shift_en, serial_in;
    wire [${W - 1}:0] data;

    ${top} uut (.clk(clk), .reset(reset), .shift_en(shift_en), .serial_in(serial_in), .data(data));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; shift_en = 0; serial_in = 1'b0;
        #12 reset = 0;
        @(posedge clk); #1;
        shift_en = 1;

${shiftSteps}

        shift_en = 0;
        repeat (3) @(posedge clk);
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genDebouncer(p) {
  const N = p.stable
  const top = 'button_debouncer'

  const spec = {
    title: `Button Debouncer (${N}-cycle filter)`,
    summary: `Filters a noisy input such as a mechanical button. The output only changes after the input has held the same value for ${N} consecutive clock cycles, so short bounces are ignored.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'noisy_in', width: 1, description: 'Raw, possibly bouncing input' },
    ],
    outputs: [{ name: 'clean_out', width: 1, description: 'Debounced version of noisy_in' }],
    behavior: [
      'On reset, clean_out becomes 0.',
      'Whenever noisy_in changes, the stability timer restarts.',
      `Once noisy_in has stayed unchanged for ${N} clock cycles, clean_out takes its value.`,
      'Bounces shorter than that are ignored.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      `Stable cycles required: ${N}`,
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  noisy_in,
    output reg clean_out
);
    parameter STABLE_CYCLES = ${N};

    reg [7:0] counter;
    reg last_in;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            counter <= 8'd0;
            last_in <= 1'b0;
            clean_out <= 1'b0;
        end else begin
            last_in <= noisy_in;
            if (noisy_in != last_in) begin
                counter <= 8'd0;
            end else if (counter == STABLE_CYCLES - 1) begin
                clean_out <= noisy_in;
            end else begin
                counter <= counter + 1'b1;
            end
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset, noisy_in;
    wire clean_out;

    ${top} uut (.clk(clk), .reset(reset), .noisy_in(noisy_in), .clean_out(clean_out));

    initial clk = 0;
    always #5 clk = ~clk;

    task tick;
        begin
            @(posedge clk);
            #1;
            $display("noisy=%b clean=%b", noisy_in, clean_out);
        end
    endtask

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; noisy_in = 0;
        #12 reset = 0;

        repeat (${N + 2}) tick;

        // press: a few bounces, then it settles high
        noisy_in = 1; tick;
        noisy_in = 0; tick;
        noisy_in = 1; tick;
        noisy_in = 0; tick;
        noisy_in = 1;
        repeat (${N + 4}) tick;

        // release: bounce, then it settles low
        noisy_in = 0; tick;
        noisy_in = 1; tick;
        noisy_in = 0;
        repeat (${N + 4}) tick;

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genSevenSeg(p) {
  const hex = p.hex === 1
  const top = 'seven_seg_driver'
  const maxDigit = hex ? 15 : 9

  // Segment order is gfedcba, 1 = segment lit
  const codes = [
    '0111111', // 0
    '0000110', // 1
    '1011011', // 2
    '1001111', // 3
    '1100110', // 4
    '1101101', // 5
    '1111101', // 6
    '0000111', // 7
    '1111111', // 8
    '1101111', // 9
    '1110111', // A
    '1111100', // b
    '0111001', // C
    '1011110', // d
    '1111001', // E
    '1110001', // F
  ]

  const spec = {
    title: `7-Segment Display Driver (${hex ? 'hex 0-F' : 'decimal 0-9'})`,
    summary: `Converts a 4-bit digit into the 7 segment signals for a common 7-segment display. The segments are registered, so they update on the clock edge after digit changes. ${hex ? 'Digits 0 to 15 show as 0-9 and A-F.' : 'Digits 10 to 15 leave the display blank.'}`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'digit', width: 4, description: 'Digit to display' },
    ],
    outputs: [
      { name: 'seg', width: 7, description: 'Segments in order g f e d c b a (1 = lit)' },
    ],
    behavior: [
      'On reset, all segments turn off.',
      'On each rising clock edge, seg is set from the current digit value.',
      `Digits 0 to ${maxDigit} light the matching glyph.`,
      hex ? 'All 16 values have a glyph.' : 'Digits above 9 show a blank display.',
    ],
  }

  const caseLines = codes
    .slice(0, maxDigit + 1)
    .map((c, d) => `                4'd${d}: seg <= 7'b${c};`)
    .join('\n')

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Segment order: g f e d c b a (1 = lit)',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  [3:0] digit,
    output reg [6:0] seg
);
    always @(posedge clk or posedge reset) begin
        if (reset)
            seg <= 7'b0000000;
        else begin
            case (digit)
${caseLines}
                default: seg <= 7'b0000000;
            endcase
        end
    end
endmodule
`

  const steps = Array.from({ length: 16 }, (_, d) => d)
    .map(
      (d) => `        digit = 4'd${d};
        repeat (2) @(posedge clk);
        #1 $display("digit=%d seg=%b", digit, seg);`
    )
    .join('\n')

  const testbench_code = `module testbench;
    reg clk, reset;
    reg [3:0] digit;
    wire [6:0] seg;

    ${top} uut (.clk(clk), .reset(reset), .digit(digit), .seg(seg));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; digit = 4'd0;
        #12 reset = 0;

${steps}

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genUartTx(p) {
  const CPB = p.clocks_per_bit
  const top = 'uart_tx'
  const frameCycles = CPB * 10 + 6

  const spec = {
    title: `UART Transmitter (${CPB} clocks per bit, 8N1)`,
    summary: `Sends one byte at a time as a serial frame: a start bit (0), eight data bits least-significant first, and a stop bit (1). The line idles high. Every bit lasts ${CPB} clock cycles. Pulse start for one clock with data valid to send a byte; busy stays high while the frame is going out.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'start', width: 1, description: 'Pulse high for one clock to send data' },
      { name: 'data', width: 8, description: 'Byte to send (sampled when start is high)' },
    ],
    outputs: [
      { name: 'tx', width: 1, description: 'Serial output line (idles high)' },
      { name: 'busy', width: 1, description: 'High while a frame is being sent' },
    ],
    behavior: [
      'On reset, tx idles high and busy is low.',
      'When start is seen high while idle, data is captured and busy goes high.',
      `tx then goes low for ${CPB} clocks (start bit), sends data bit 0 first through bit 7 (${CPB} clocks each), then high for ${CPB} clocks (stop bit).`,
      'After the stop bit the transmitter returns to idle and busy goes low.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Frame: start bit (0), 8 data bits LSB first, stop bit (1)',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  start,
    input  [7:0] data,
    output reg tx,
    output reg busy
);
    parameter CLKS_PER_BIT = ${CPB};

    parameter S_IDLE  = 2'd0;
    parameter S_START = 2'd1;
    parameter S_DATA  = 2'd2;
    parameter S_STOP  = 2'd3;

    reg [1:0] state;
    reg [15:0] clk_count;
    reg [2:0] bit_index;
    reg [7:0] shift;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            state <= S_IDLE;
            tx <= 1'b1;
            busy <= 1'b0;
            clk_count <= 16'd0;
            bit_index <= 3'd0;
            shift <= 8'd0;
        end else begin
            case (state)
                S_IDLE: begin
                    tx <= 1'b1;
                    busy <= 1'b0;
                    clk_count <= 16'd0;
                    bit_index <= 3'd0;
                    if (start) begin
                        shift <= data;
                        busy <= 1'b1;
                        state <= S_START;
                    end
                end
                S_START: begin
                    tx <= 1'b0;
                    if (clk_count == CLKS_PER_BIT - 1) begin
                        clk_count <= 16'd0;
                        state <= S_DATA;
                    end else begin
                        clk_count <= clk_count + 1'b1;
                    end
                end
                S_DATA: begin
                    tx <= shift[bit_index];
                    if (clk_count == CLKS_PER_BIT - 1) begin
                        clk_count <= 16'd0;
                        if (bit_index == 3'd7)
                            state <= S_STOP;
                        else
                            bit_index <= bit_index + 1'b1;
                    end else begin
                        clk_count <= clk_count + 1'b1;
                    end
                end
                S_STOP: begin
                    tx <= 1'b1;
                    if (clk_count == CLKS_PER_BIT - 1) begin
                        clk_count <= 16'd0;
                        state <= S_IDLE;
                    end else begin
                        clk_count <= clk_count + 1'b1;
                    end
                end
                default: state <= S_IDLE;
            endcase
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset, start;
    reg [7:0] data;
    wire tx, busy;

    ${top} uut (.clk(clk), .reset(reset), .start(start), .data(data), .tx(tx), .busy(busy));

    initial clk = 0;
    always #5 clk = ~clk;

    task send_byte;
        input [7:0] value;
        begin
            @(posedge clk); #1;
            data = value;
            start = 1'b1;
            @(posedge clk); #1;
            start = 1'b0;
            $display("sent byte %d", value);
            repeat (${frameCycles}) @(posedge clk);
        end
    endtask

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; start = 1'b0; data = 8'd0;
        #12 reset = 0;
        repeat (4) @(posedge clk);

        send_byte(8'h48);
        send_byte(8'h69);

        repeat (4) @(posedge clk);
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}
function genEdgeDetector(p) {
  const rising = p.rising === 1
  const top = 'edge_detector'
  const word = rising ? 'rising' : 'falling'

  const spec = {
    title: `${rising ? 'Rising' : 'Falling'}-Edge Detector`,
    summary: `Watches signal_in and raises pulse for exactly one clock cycle each time the input ${
      rising ? 'goes from 0 to 1' : 'goes from 1 to 0'
    }. A held input produces just one pulse, which turns a pressed button into a single event.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'signal_in', width: 1, description: 'Signal to watch' },
    ],
    outputs: [
      { name: 'pulse', width: 1, description: `One-clock pulse after each ${word} edge of signal_in` },
    ],
    behavior: [
      'On reset, pulse is 0 and the remembered previous value is 0.',
      `On each clock, pulse becomes 1 if signal_in ${
        rising ? 'is 1 and was 0' : 'is 0 and was 1'
      } on the previous clock, otherwise 0.`,
      'A steady input never produces more than one pulse.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'The output is registered, so the pulse appears one clock after the edge',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  signal_in,
    output reg pulse
);
    reg previous;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            previous <= 1'b0;
            pulse <= 1'b0;
        end else begin
            previous <= signal_in;
            pulse <= ${rising ? 'signal_in & ~previous' : '~signal_in & previous'};
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset, signal_in;
    wire pulse;

    ${top} uut (.clk(clk), .reset(reset), .signal_in(signal_in), .pulse(pulse));

    initial clk = 0;
    always #5 clk = ~clk;

    task tick;
        begin
            @(posedge clk);
            #1;
            $display("in=%b pulse=%b", signal_in, pulse);
        end
    endtask

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; signal_in = 0;
        #12 reset = 0;

        repeat (3) tick;
        signal_in = 1; repeat (4) tick;
        signal_in = 0; repeat (3) tick;
        signal_in = 1; repeat (2) tick;
        signal_in = 0; repeat (3) tick;

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}
function genClockDivider(p) {
  const N = p.divide
  const top = 'clock_divider'
  const total = 4 * N + 2

  const spec = {
    title: `Clock Divider (tick every ${N} clocks)`,
    summary: `Counts clock cycles and raises tick for exactly one clock cycle every ${N} cycles. It is a clock enable, not a slower clock: connect tick to the enable of other blocks to make them run ${N} times slower.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
    ],
    outputs: [{ name: 'tick', width: 1, description: `One-clock pulse every ${N} clock cycles` }],
    behavior: [
      'On reset, the count and tick clear to 0.',
      `tick goes high for one clock after every ${N}th clock edge.`,
      `Between ticks, tick stays low for ${N - 1} clocks.`,
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'tick is a one-clock enable pulse, not a divided clock',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    output reg tick
);
    parameter DIVIDE_BY = ${N};

    reg [15:0] count;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            count <= 16'd0;
            tick <= 1'b0;
        end else if (count == DIVIDE_BY - 1) begin
            count <= 16'd0;
            tick <= 1'b1;
        end else begin
            count <= count + 1'b1;
            tick <= 1'b0;
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset;
    wire tick;

    ${top} uut (.clk(clk), .reset(reset), .tick(tick));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1;
        #12 reset = 0;

        repeat (${total}) begin
            @(posedge clk); #1;
            $display("tick=%b", tick);
        end
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genUpDownCounter(p) {
  const W = p.width
  const top = 'updown_counter'

  const spec = {
    title: `${W}-bit Up/Down Counter`,
    summary: `A ${W}-bit counter. While enable is 1 it counts up on each clock when up is 1 and down when up is 0. It wraps around at both ends: after ${2 ** W - 1} comes 0, and below 0 comes ${2 ** W - 1}.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'enable', width: 1, description: 'Counting enable' },
      { name: 'up', width: 1, description: '1 = count up, 0 = count down' },
    ],
    outputs: [{ name: 'count', width: W, description: 'Current count value' }],
    behavior: [
      'On reset, count becomes 0.',
      'With enable = 1 and up = 1, count increases by 1 on each clock.',
      'With enable = 1 and up = 0, count decreases by 1 on each clock.',
      'The count wraps around at both ends. With enable = 0 it holds its value.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Reset: asynchronous, active high',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  enable,
    input  up,
    output reg [${W - 1}:0] count
);
    always @(posedge clk or posedge reset) begin
        if (reset)
            count <= ${W}'d0;
        else if (enable) begin
            if (up)
                count <= count + 1'b1;
            else
                count <= count - 1'b1;
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset, enable, up;
    wire [${W - 1}:0] count;

    ${top} uut (.clk(clk), .reset(reset), .enable(enable), .up(up), .count(count));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; enable = 0; up = 1;
        #12 reset = 0;
        @(posedge clk); #1 enable = 1;

        repeat (5) begin
            @(posedge clk); #1;
            $display("count=%d", count);
        end

        up = 0;
        repeat (8) begin
            @(posedge clk); #1;
            $display("count=%d", count);
        end
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genComparator(p) {
  const W = p.width
  const top = 'comparator'
  const m = 2 ** W - 1
  const pairs = [
    [0, 0],
    [1, 2],
    [2, 1],
    [m, m],
    [m, 0],
    [0, m],
  ]

  const spec = {
    title: `${W}-bit Comparator`,
    summary: `Compares two ${W}-bit unsigned values. On each clock edge it records whether a equals b, is greater than b, or is less than b. The results appear one clock later.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'a', width: W, description: 'First value (unsigned)' },
      { name: 'b', width: W, description: 'Second value (unsigned)' },
    ],
    outputs: [
      { name: 'equal', width: 1, description: '1 when a == b' },
      { name: 'greater', width: 1, description: '1 when a > b' },
      { name: 'less', width: 1, description: '1 when a < b' },
    ],
    behavior: [
      'On reset, all three outputs become 0.',
      'On each clock edge, equal, greater and less are set from the current a and b.',
      'Exactly one of the three outputs is 1 once the comparison has been registered.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Outputs are registered, so they follow a and b by one clock',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  [${W - 1}:0] a,
    input  [${W - 1}:0] b,
    output reg equal,
    output reg greater,
    output reg less
);
    always @(posedge clk or posedge reset) begin
        if (reset) begin
            equal <= 1'b0;
            greater <= 1'b0;
            less <= 1'b0;
        end else begin
            equal <= (a == b);
            greater <= (a > b);
            less <= (a < b);
        end
    end
endmodule
`

  const steps = pairs
    .map(
      ([a, b]) => `        a = ${W}'d${a}; b = ${W}'d${b};
        repeat (2) @(posedge clk);
        #1 $display("a=%d b=%d eq=%b gt=%b lt=%b", a, b, equal, greater, less);`
    )
    .join('\n\n')

  const testbench_code = `module testbench;
    reg clk, reset;
    reg [${W - 1}:0] a, b;
    wire equal, greater, less;

    ${top} uut (.clk(clk), .reset(reset), .a(a), .b(b), .equal(equal), .greater(greater), .less(less));

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; a = ${W}'d0; b = ${W}'d0;
        #12 reset = 0;

${steps}

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}
function genFifo(p) {
  const W = p.width
  const D = p.depth
  const top = 'fifo_buffer'
  const M = 2 ** W

  // L bits count 0..D entries; P bits address D entries
  let L = 1
  while (2 ** L <= D) L++
  let P = 1
  while (2 ** P < D) P++

  // Non-zero values 1, 2, 3, ... (wrapping before they would reach 0)
  const val = (i) => (i % (M - 1)) + 1

  const spec = {
    title: `${W}-bit x ${D}-entry FIFO`,
    summary: `A first-in, first-out queue holding up to ${D} values of ${W} bits. A value is stored when write_en is 1 and the queue is not full; the oldest value is removed and shown on data_out when read_en is 1 and the queue is not empty. level counts the stored values.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'write_en', width: 1, description: 'Store data_in (ignored when full)' },
      { name: 'data_in', width: W, description: 'Value to store' },
      { name: 'read_en', width: 1, description: 'Remove the oldest value (ignored when empty)' },
    ],
    outputs: [
      { name: 'data_out', width: W, description: 'The value removed by the latest read (0 after reset)' },
      { name: 'full', width: 1, description: `1 when ${D} values are stored` },
      { name: 'empty', width: 1, description: '1 when nothing is stored' },
      { name: 'level', width: L, description: 'Number of values stored' },
    ],
    behavior: [
      'On reset, the queue is empty and data_out is 0.',
      'A write is ignored while full; a read is ignored while empty.',
      'Values come out in the same order they went in.',
      'A read and a write in the same clock both happen, unless the queue is full or empty.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'data_out is registered: it shows the value taken by the latest read',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  write_en,
    input  [${W - 1}:0] data_in,
    input  read_en,
    output reg [${W - 1}:0] data_out,
    output full,
    output empty,
    output reg [${L - 1}:0] level
);
    parameter DEPTH = ${D};

    reg [${W - 1}:0] mem [0:DEPTH-1];
    reg [${P - 1}:0] wr_ptr;
    reg [${P - 1}:0] rd_ptr;

    assign full = (level == DEPTH);
    assign empty = (level == 0);

    wire do_write = write_en && !full;
    wire do_read = read_en && !empty;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            wr_ptr <= ${P}'d0;
            rd_ptr <= ${P}'d0;
            level <= ${L}'d0;
            data_out <= ${W}'d0;
        end else begin
            if (do_write) begin
                mem[wr_ptr] <= data_in;
                if (wr_ptr == DEPTH - 1)
                    wr_ptr <= ${P}'d0;
                else
                    wr_ptr <= wr_ptr + 1'b1;
            end

            if (do_read) begin
                data_out <= mem[rd_ptr];
                if (rd_ptr == DEPTH - 1)
                    rd_ptr <= ${P}'d0;
                else
                    rd_ptr <= rd_ptr + 1'b1;
            end

            if (do_write && !do_read)
                level <= level + 1'b1;
            else if (do_read && !do_write)
                level <= level - 1'b1;
        end
    end
endmodule
`

  // [write, read, data]: fill it, write into a full queue, drain it, read from an empty queue, then mix
  const steps = []
  steps.push([0, 0, 0])
  for (let i = 1; i <= D; i++) steps.push([1, 0, val(i)])
  steps.push([1, 0, val(D + 1)])
  steps.push([0, 0, 0])
  for (let i = 0; i < D; i++) steps.push([0, 1, 0])
  steps.push([0, 1, 0])
  steps.push([1, 0, val(1)])
  steps.push([1, 1, val(2)])
  steps.push([0, 1, 0])
  steps.push([0, 1, 0])

  const calls = steps
    .map(([w, r, d]) => `        step(1'b${w}, 1'b${r}, ${W}'d${d});`)
    .join('\n')

  const testbench_code = `module testbench;
    reg clk, reset, write_en, read_en;
    reg [${W - 1}:0] data_in;
    wire [${W - 1}:0] data_out;
    wire full, empty;
    wire [${L - 1}:0] level;

    ${top} uut (.clk(clk), .reset(reset), .write_en(write_en), .data_in(data_in), .read_en(read_en),
                .data_out(data_out), .full(full), .empty(empty), .level(level));

    initial clk = 0;
    always #5 clk = ~clk;

    task step;
        input w;
        input r;
        input [${W - 1}:0] d;
        begin
            write_en = w;
            read_en = r;
            data_in = d;
            @(posedge clk);
            #1;
            $display("w=%b r=%b din=%d dout=%d full=%b empty=%b level=%d", write_en, read_en, data_in, data_out, full, empty, level);
        end
    endtask

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; write_en = 0; read_en = 0; data_in = 0;
        #12 reset = 0;

${calls}

        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}

function genSpiMaster(p) {
  const CPH = p.clocks_per_half
  const top = 'spi_master'

  const spec = {
    title: `SPI Master (Mode 0, ${CPH} clocks per half period)`,
    summary: `Sends one byte at a time over SPI in Mode 0: SCLK idles low, MOSI changes only while SCLK is low, and the receiver samples MOSI on the rising edge of SCLK. Each transfer is 8 bits, most-significant bit first. Pulse start for one clock with data_in valid to send a byte; busy stays high while the transfer is going out, and CS_N is low for the whole transfer.`,
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'start', width: 1, description: 'Pulse high for one clock to send data_in' },
      { name: 'data_in', width: 8, description: 'Byte to send (sampled when start is high)' },
    ],
    outputs: [
      { name: 'sclk', width: 1, description: 'SPI clock (idles low)' },
      { name: 'mosi', width: 1, description: 'SPI data out (MSB first)' },
      { name: 'cs_n', width: 1, description: 'Chip select, active low' },
      { name: 'busy', width: 1, description: 'High while a transfer is in progress' },
    ],
    behavior: [
      'On reset, sclk = 0, cs_n = 1, busy = 0.',
      'When start is seen high while idle, data_in is captured, cs_n goes low, busy goes high, and the top bit (bit 7) is put on mosi.',
      `SCLK then toggles every ${CPH} system clocks. MOSI changes only on a falling edge of SCLK.`,
      'After the eighth falling edge of SCLK, one more half period passes with SCLK low, then cs_n goes high and busy goes low.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      `Design: ${spec.title}`,
      'Mode 0: clock idles low, data changes while clock is low, sampled on rising edge',
    ]) +
    `module ${top} (
    input  clk,
    input  reset,
    input  start,
    input  [7:0] data_in,
    output reg sclk,
    output reg mosi,
    output reg cs_n,
    output reg busy
);
    parameter CLKS_PER_HALF = ${CPH};

    parameter S_IDLE = 1'b0;
    parameter S_ACTIVE = 1'b1;

    reg state;
    reg [15:0] clk_count;
    reg [2:0] bit_index;
    reg [7:0] shift;
    reg ending;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            state <= S_IDLE;
            sclk <= 1'b0;
            mosi <= 1'b0;
            cs_n <= 1'b1;
            busy <= 1'b0;
            clk_count <= 16'd0;
            bit_index <= 3'd0;
            shift <= 8'd0;
            ending <= 1'b0;
        end else begin
            case (state)
                S_IDLE: begin
                    sclk <= 1'b0;
                    cs_n <= 1'b1;
                    busy <= 1'b0;
                    clk_count <= 16'd0;
                    bit_index <= 3'd0;
                    ending <= 1'b0;
                    if (start) begin
                        shift <= data_in;
                        mosi <= data_in[7];
                        cs_n <= 1'b0;
                        busy <= 1'b1;
                        state <= S_ACTIVE;
                    end
                end
                S_ACTIVE: begin
                    if (clk_count == CLKS_PER_HALF - 1) begin
                        clk_count <= 16'd0;
                        if (ending) begin
                            cs_n <= 1'b1;
                            busy <= 1'b0;
                            sclk <= 1'b0;
                            ending <= 1'b0;
                            state <= S_IDLE;
                        end else if (sclk == 1'b0) begin
                            sclk <= 1'b1;
                        end else begin
                            sclk <= 1'b0;
                            if (bit_index == 3'd7) begin
                                ending <= 1'b1;
                            end else begin
                                bit_index <= bit_index + 1'b1;
                                mosi <= shift[6 - bit_index];
                            end
                        end
                    end else begin
                        clk_count <= clk_count + 1'b1;
                    end
                end
                default: state <= S_IDLE;
            endcase
        end
    end
endmodule
`

  const testbench_code = `module testbench;
    reg clk, reset, start;
    reg [7:0] data_in;
    wire sclk, mosi, cs_n, busy;

    ${top} uut (.clk(clk), .reset(reset), .start(start), .data_in(data_in), .sclk(sclk), .mosi(mosi), .cs_n(cs_n), .busy(busy));

    initial clk = 0;
    always #5 clk = ~clk;

    task send_byte;
        input [7:0] value;
        begin
            @(posedge clk); #1;
            data_in = value;
            start = 1'b1;
            @(posedge clk); #1;
            start = 1'b0;
            $display("sent byte 0x%h", value);
            repeat (60) @(posedge clk);
        end
    endtask

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, testbench);

        reset = 1; start = 1'b0; data_in = 8'd0;
        #12 reset = 0;
        repeat (4) @(posedge clk);

        send_byte(8'hA5);
        send_byte(8'h3C);

        repeat (4) @(posedge clk);
        $finish;
    end
endmodule
`
  return { top_module: top, spec, verilog_code, testbench_code }
}
function genAdder(p) {
  const W = p.width
  const top = 'adder_nbit'

  const spec = {
    title: W + '-bit Adder',
    summary: 'A ' + W + '-bit adder. It adds a and b and gives the sum, plus a carry out when the result does not fit in ' + W + ' bits.',
    inputs: [
      { name: 'a', width: W, description: 'First operand' },
      { name: 'b', width: W, description: 'Second operand' },
    ],
    outputs: [
      { name: 'sum', width: W, description: 'a + b, low ' + W + ' bits' },
      { name: 'carry', width: 1, description: '1 when a + b overflows ' + W + ' bits' },
    ],
    behavior: [
      'sum is (a + b) modulo 2^' + W + '.',
      'carry is 1 when a + b is 2^' + W + ' or more, otherwise 0.',
      'The result is combinational — it changes as soon as a or b changes, with no clock.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] a,\n' +
    '    input  [' + (W - 1) + ':0] b,\n' +
    '    output [' + (W - 1) + ':0] sum,\n' +
    '    output carry\n' +
    ');\n' +
    '    assign {carry, sum} = a + b;\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] a, b;\n' +
    '    wire [' + (W - 1) + ':0] sum;\n' +
    '    wire carry;\n' +
    '\n' +
    '    ' + top + ' uut (.a(a), .b(b), .sum(sum), .carry(carry));\n' +
    '\n' +
    '    initial begin\n' +
    '        a = 0; b = 0; #10 $display("a=%d b=%d sum=%d carry=%d", a, b, sum, carry);\n' +
    '        a = 1; b = 2; #10 $display("a=%d b=%d sum=%d carry=%d", a, b, sum, carry);\n' +
    '        a = 100; b = 50; #10 $display("a=%d b=%d sum=%d carry=%d", a, b, sum, carry);\n' +
    '        a = 200; b = 100; #10 $display("a=%d b=%d sum=%d carry=%d", a, b, sum, carry);\n' +
    '        a = 255; b = 1; #10 $display("a=%d b=%d sum=%d carry=%d", a, b, sum, carry);\n' +
    '        a = 255; b = 255; #10 $display("a=%d b=%d sum=%d carry=%d", a, b, sum, carry);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genSubtractor(p) {
  const W = p.width
  const top = 'subtractor_nbit'

  const spec = {
    title: W + '-bit Subtractor',
    summary: 'A ' + W + '-bit subtractor. It subtracts b from a and gives the difference, plus a borrow out when a is smaller than b.',
    inputs: [
      { name: 'a', width: W, description: 'Number to subtract from' },
      { name: 'b', width: W, description: 'Number to subtract' },
    ],
    outputs: [
      { name: 'diff', width: W, description: 'a - b, low ' + W + ' bits' },
      { name: 'borrow', width: 1, description: '1 when a is smaller than b' },
    ],
    behavior: [
      'diff is (a - b) modulo 2^' + W + '.',
      'borrow is 1 when a is smaller than b, otherwise 0.',
      'The result is combinational — it changes as soon as a or b changes, with no clock.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] a,\n' +
    '    input  [' + (W - 1) + ':0] b,\n' +
    '    output [' + (W - 1) + ':0] diff,\n' +
    '    output borrow\n' +
    ');\n' +
    '    assign {borrow, diff} = a - b;\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] a, b;\n' +
    '    wire [' + (W - 1) + ':0] diff;\n' +
    '    wire borrow;\n' +
    '\n' +
    '    ' + top + ' uut (.a(a), .b(b), .diff(diff), .borrow(borrow));\n' +
    '\n' +
    '    initial begin\n' +
    '        a = 5; b = 3; #10 $display("a=%d b=%d diff=%d borrow=%d", a, b, diff, borrow);\n' +
    '        a = 3; b = 5; #10 $display("a=%d b=%d diff=%d borrow=%d", a, b, diff, borrow);\n' +
    '        a = 0; b = 0; #10 $display("a=%d b=%d diff=%d borrow=%d", a, b, diff, borrow);\n' +
    '        a = 100; b = 50; #10 $display("a=%d b=%d diff=%d borrow=%d", a, b, diff, borrow);\n' +
    '        a = 50; b = 100; #10 $display("a=%d b=%d diff=%d borrow=%d", a, b, diff, borrow);\n' +
    '        a = 255; b = 255; #10 $display("a=%d b=%d diff=%d borrow=%d", a, b, diff, borrow);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genAlu(p) {
  const W = p.width
  const top = 'alu_nbit'

  const spec = {
    title: W + '-bit ALU',
    summary: 'An arithmetic logic unit. A 3-bit operation code selects add, subtract, AND, OR, XOR, NOT, shift left or shift right.',
    inputs: [
      { name: 'a', width: W, description: 'First operand' },
      { name: 'b', width: W, description: 'Second operand (ignored by NOT and the shifts)' },
      { name: 'op', width: 3, description: 'Operation: 000 add, 001 subtract, 010 AND, 011 OR, 100 XOR, 101 NOT, 110 shift left, 111 shift right' },
    ],
    outputs: [
      { name: 'result', width: W, description: 'Result of the selected operation' },
      { name: 'carry', width: 1, description: 'Overflow for add, borrow for subtract, bit shifted out for the shifts, 0 otherwise' },
      { name: 'zero', width: 1, description: '1 when the result is zero' },
    ],
    behavior: [
      'op 000: result is a + b, carry is the overflow.',
      'op 001: result is a - b, carry is 1 when a is smaller than b.',
      'op 010, 011, 100: result is a AND b, a OR b, a XOR b. Carry is 0.',
      'op 101: result is NOT a. Carry is 0.',
      'op 110: result is a shifted left by 1, carry is the bit shifted out.',
      'op 111: result is a shifted right by 1, carry is the bit shifted out.',
      'zero is 1 when the result is zero, otherwise 0.',
      'The result is combinational — it changes as soon as a, b or op changes, with no clock.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] a,\n' +
    '    input  [' + (W - 1) + ':0] b,\n' +
    '    input  [2:0] op,\n' +
    '    output reg [' + (W - 1) + ':0] result,\n' +
    '    output reg carry,\n' +
    '    output zero\n' +
    ');\n' +
    '    assign zero = (result == ' + W + "'d0);\n" +
    '    always @* begin\n' +
    '        case (op)\n' +
    "            3'b000: {carry, result} = a + b;\n" +
    "            3'b001: {carry, result} = a - b;\n" +
    "            3'b010: begin result = a & b; carry = 1'b0; end\n" +
    "            3'b011: begin result = a | b; carry = 1'b0; end\n" +
    "            3'b100: begin result = a ^ b; carry = 1'b0; end\n" +
    "            3'b101: begin result = ~a; carry = 1'b0; end\n" +
    "            3'b110: begin result = {a[" + (W - 2) + ":0], 1'b0}; carry = a[" + (W - 1) + ']; end\n' +
    "            3'b111: begin result = {1'b0, a[" + (W - 1) + ':1]}; carry = a[0]; end\n' +
    '            default: begin result = ' + W + "'d0; carry = 1'b0; end\n" +
    '        endcase\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] a, b;\n' +
    '    reg [2:0] op;\n' +
    '    wire [' + (W - 1) + ':0] result;\n' +
    '    wire carry, zero;\n' +
    '\n' +
    '    ' + top + ' uut (.a(a), .b(b), .op(op), .result(result), .carry(carry), .zero(zero));\n' +
    '\n' +
    '    initial begin\n' +
    '        a = 100; b = 50; op = 3\'b000; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 50; b = 100; op = 3\'b001; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 170; b = 204; op = 3\'b010; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 170; b = 204; op = 3\'b011; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 170; b = 204; op = 3\'b100; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 170; b = 0; op = 3\'b101; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 129; b = 0; op = 3\'b110; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        a = 129; b = 0; op = 3\'b111; #10 $display("op=%d a=%d b=%d result=%d carry=%d zero=%d", op, a, b, result, carry, zero);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genMultiplier(p) {
  const W = p.width
  const top = 'multiplier_nbit'

  const spec = {
    title: W + '-bit Multiplier',
    summary: 'A ' + W + '-bit multiplier. It multiplies a and b and gives a ' + (2 * W) + '-bit product, so the result never overflows.',
    inputs: [
      { name: 'a', width: W, description: 'First operand' },
      { name: 'b', width: W, description: 'Second operand' },
    ],
    outputs: [
      { name: 'product', width: 2 * W, description: 'a * b' },
    ],
    behavior: [
      'product is a * b.',
      'The product is ' + (2 * W) + ' bits wide, so it always fits.',
      'The result is combinational — it changes as soon as a or b changes, with no clock.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] a,\n' +
    '    input  [' + (W - 1) + ':0] b,\n' +
    '    output [' + (2 * W - 1) + ':0] product\n' +
    ');\n' +
    '    assign product = a * b;\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] a, b;\n' +
    '    wire [' + (2 * W - 1) + ':0] product;\n' +
    '\n' +
    '    ' + top + ' uut (.a(a), .b(b), .product(product));\n' +
    '\n' +
    '    initial begin\n' +
    '        a = 0; b = 0; #10 $display("a=%d b=%d product=%d", a, b, product);\n' +
    '        a = 1; b = 2; #10 $display("a=%d b=%d product=%d", a, b, product);\n' +
    '        a = 3; b = 4; #10 $display("a=%d b=%d product=%d", a, b, product);\n' +
    '        a = 10; b = 10; #10 $display("a=%d b=%d product=%d", a, b, product);\n' +
    '        a = 15; b = 15; #10 $display("a=%d b=%d product=%d", a, b, product);\n' +
    '        a = 255; b = 2; #10 $display("a=%d b=%d product=%d", a, b, product);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genDivider(p) {
  const W = p.width
  const top = 'divider_nbit'

  const spec = {
    title: W + '-bit Divider',
    summary: 'A ' + W + '-bit divider. It divides a by b and gives the quotient and the remainder. Dividing by zero gives quotient 0, remainder 0, and div_by_zero 1 — never an unknown value.',
    inputs: [
      { name: 'a', width: W, description: 'Dividend (number to divide)' },
      { name: 'b', width: W, description: 'Divisor (number to divide by)' },
    ],
    outputs: [
      { name: 'quotient', width: W, description: 'a divided by b, rounded down' },
      { name: 'remainder', width: W, description: 'What is left over after the division' },
      { name: 'div_by_zero', width: 1, description: '1 when b is zero' },
    ],
    behavior: [
      'quotient is a / b rounded down, remainder is a % b.',
      'When b is 0, quotient is 0, remainder is 0, and div_by_zero is 1.',
      'The result is combinational — it changes as soon as a or b changes, with no clock.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] a,\n' +
    '    input  [' + (W - 1) + ':0] b,\n' +
    '    output [' + (W - 1) + ':0] quotient,\n' +
    '    output [' + (W - 1) + ':0] remainder,\n' +
    '    output div_by_zero\n' +
    ');\n' +
    '    assign div_by_zero = (b == ' + W + "'d0);\n" +
    '    assign quotient = div_by_zero ? ' + W + "'d0 : a / b;\n" +
    '    assign remainder = div_by_zero ? ' + W + "'d0 : a % b;\n" +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] a, b;\n' +
    '    wire [' + (W - 1) + ':0] quotient, remainder;\n' +
    '    wire div_by_zero;\n' +
    '\n' +
    '    ' + top + ' uut (.a(a), .b(b), .quotient(quotient), .remainder(remainder), .div_by_zero(div_by_zero));\n' +
    '\n' +
    '    initial begin\n' +
    '        a = 10; b = 2; #10 $display("a=%d b=%d quotient=%d remainder=%d div_by_zero=%d", a, b, quotient, remainder, div_by_zero);\n' +
    '        a = 10; b = 3; #10 $display("a=%d b=%d quotient=%d remainder=%d div_by_zero=%d", a, b, quotient, remainder, div_by_zero);\n' +
    '        a = 0; b = 5; #10 $display("a=%d b=%d quotient=%d remainder=%d div_by_zero=%d", a, b, quotient, remainder, div_by_zero);\n' +
    '        a = 255; b = 16; #10 $display("a=%d b=%d quotient=%d remainder=%d div_by_zero=%d", a, b, quotient, remainder, div_by_zero);\n' +
    '        a = 7; b = 7; #10 $display("a=%d b=%d quotient=%d remainder=%d div_by_zero=%d", a, b, quotient, remainder, div_by_zero);\n' +
    '        a = 100; b = 0; #10 $display("a=%d b=%d quotient=%d remainder=%d div_by_zero=%d", a, b, quotient, remainder, div_by_zero);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genBarrelShifter(p) {
  const W = p.width
  const S = Math.ceil(Math.log2(W))
  const top = 'barrel_shifter'

  const spec = {
    title: W + '-bit Barrel Shifter',
    summary: 'A ' + W + '-bit barrel shifter. It shifts data_in left or right by shift_amt in a single step, with no clock.',
    inputs: [
      { name: 'data_in', width: W, description: 'Number to shift' },
      { name: 'shift_amt', width: S, description: 'How many places to shift (0 to ' + (W - 1) + ')' },
      { name: 'direction', width: 1, description: '0 = shift left, 1 = shift right' },
    ],
    outputs: [
      { name: 'data_out', width: W, description: 'Shifted result' },
    ],
    behavior: [
      'direction 0: data_out is data_in shifted left by shift_amt, bits shifted out are lost.',
      'direction 1: data_out is data_in shifted right by shift_amt, bits shifted out are lost.',
      'The result is combinational — it changes as soon as an input changes, with no clock.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] data_in,\n' +
    '    input  [' + (S - 1) + ':0] shift_amt,\n' +
    '    input  direction,\n' +
    '    output reg [' + (W - 1) + ':0] data_out\n' +
    ');\n' +
    '    always @* begin\n' +
    '        if (direction == 1\'b0)\n' +
    '            data_out = data_in << shift_amt;\n' +
    '        else\n' +
    '            data_out = data_in >> shift_amt;\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    reg [' + (S - 1) + ':0] shift_amt;\n' +
    '    reg direction;\n' +
    '    wire [' + (W - 1) + ':0] data_out;\n' +
    '\n' +
    '    ' + top + ' uut (.data_in(data_in), .shift_amt(shift_amt), .direction(direction), .data_out(data_out));\n' +
    '\n' +
    '    initial begin\n' +
    '        data_in = 178; shift_amt = 1; direction = 0; #10 $display("data=%d shift=%d dir=%d out=%d", data_in, shift_amt, direction, data_out);\n' +
    '        data_in = 178; shift_amt = 1; direction = 1; #10 $display("data=%d shift=%d dir=%d out=%d", data_in, shift_amt, direction, data_out);\n' +
    '        data_in = 178; shift_amt = 3; direction = 0; #10 $display("data=%d shift=%d dir=%d out=%d", data_in, shift_amt, direction, data_out);\n' +
    '        data_in = 178; shift_amt = 3; direction = 1; #10 $display("data=%d shift=%d dir=%d out=%d", data_in, shift_amt, direction, data_out);\n' +
    '        data_in = 255; shift_amt = 2; direction = 0; #10 $display("data=%d shift=%d dir=%d out=%d", data_in, shift_amt, direction, data_out);\n' +
    '        data_in = 1; shift_amt = 7; direction = 0; #10 $display("data=%d shift=%d dir=%d out=%d", data_in, shift_amt, direction, data_out);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genRegisterFile(p) {
  const W = p.width
  const D = p.depth
  const A = Math.ceil(Math.log2(D))
  const top = 'register_file'

  const spec = {
    title: W + '-bit Register File (' + D + ' registers)',
    summary: 'A register file with ' + D + ' registers of ' + W + ' bits. Write one address and read a different address at the same time. Reset clears all registers to zero.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high — clears all registers' },
      { name: 'write_en', width: 1, description: 'Write enable' },
      { name: 'write_addr', width: A, description: 'Address to write to' },
      { name: 'write_data', width: W, description: 'Data to write' },
      { name: 'read_addr', width: A, description: 'Address to read from' },
    ],
    outputs: [
      { name: 'read_data', width: W, description: 'Contents of the register at read_addr' },
    ],
    behavior: [
      'On reset, every register becomes 0.',
      'On each rising clock edge with write_en = 1, the register at write_addr takes write_data.',
      'read_data is the contents of the register at read_addr, with no clock edge needed.',
      'Write and read can use different addresses at the same time.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Reset: asynchronous, active high',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  write_en,\n' +
    '    input  [' + (A - 1) + ':0] write_addr,\n' +
    '    input  [' + (W - 1) + ':0] write_data,\n' +
    '    input  [' + (A - 1) + ':0] read_addr,\n' +
    '    output [' + (W - 1) + ':0] read_data\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] regs [0:' + (D - 1) + '];\n' +
    '    integer i;\n' +
    '    assign read_data = regs[read_addr];\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            for (i = 0; i < ' + D + '; i = i + 1) regs[i] <= ' + W + "'d0;\n" +
    '        end else if (write_en) begin\n' +
    '            regs[write_addr] <= write_data;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, write_en;\n' +
    '    reg [' + (A - 1) + ':0] write_addr, read_addr;\n' +
    '    reg [' + (W - 1) + ':0] write_data;\n' +
    '    wire [' + (W - 1) + ':0] read_data;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .write_en(write_en), .write_addr(write_addr), .write_data(write_data), .read_addr(read_addr), .read_data(read_data));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; write_en = 0; write_addr = 0; write_data = 0; read_addr = 0;\n' +
    '        #12 reset = 0;\n' +
    '        read_addr = 0; #1 $display("addr=%d data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 0; write_data = 170; @(posedge clk); #1 write_en = 0;\n' +
    '        read_addr = 0; #1 $display("addr=%d data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 1; write_data = 85; @(posedge clk); #1 write_en = 0;\n' +
    '        read_addr = 1; #1 $display("addr=%d data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 2; write_data = 51; @(posedge clk); #1 write_en = 0;\n' +
    '        read_addr = 2; #1 $display("addr=%d data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 0; write_data = 0; @(posedge clk); #1 write_en = 0;\n' +
    '        read_addr = 0; #1 $display("addr=%d data=%d", read_addr, read_data);\n' +
    '        read_addr = 3; #1 $display("addr=%d data=%d", read_addr, read_data);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genRam(p) {
  const W = p.width
  const D = p.depth
  const A = Math.ceil(Math.log2(D))
  const top = 'ram_nbit'

  const spec = {
    title: W + '-bit RAM (' + D + ' words)',
    summary: 'A single-port RAM with ' + D + ' words of ' + W + ' bits. One address at a time: write when write_en is 1, read when it is 0. Reset clears all words to zero.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high — clears all words' },
      { name: 'write_en', width: 1, description: '1 = write, 0 = read' },
      { name: 'addr', width: A, description: 'Address to write to or read from' },
      { name: 'write_data', width: W, description: 'Data to write' },
    ],
    outputs: [
      { name: 'read_data', width: W, description: 'Contents of the word at addr' },
    ],
    behavior: [
      'On reset, every word becomes 0.',
      'On each rising clock edge with write_en = 1, the word at addr takes write_data.',
      'read_data is the contents of the word at addr, with no clock edge needed.',
      'Only one address is used at a time — write or read, not both.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Reset: asynchronous, active high',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  write_en,\n' +
    '    input  [' + (A - 1) + ':0] addr,\n' +
    '    input  [' + (W - 1) + ':0] write_data,\n' +
    '    output [' + (W - 1) + ':0] read_data\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] mem [0:' + (D - 1) + '];\n' +
    '    integer i;\n' +
    '    assign read_data = mem[addr];\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            for (i = 0; i < ' + D + '; i = i + 1) mem[i] <= ' + W + "'d0;\n" +
    '        end else if (write_en) begin\n' +
    '            mem[addr] <= write_data;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, write_en;\n' +
    '    reg [' + (A - 1) + ':0] addr;\n' +
    '    reg [' + (W - 1) + ':0] write_data;\n' +
    '    wire [' + (W - 1) + ':0] read_data;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .write_en(write_en), .addr(addr), .write_data(write_data), .read_data(read_data));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; write_en = 0; addr = 0; write_data = 0;\n' +
    '        #12 reset = 0;\n' +
    '        write_en = 1; addr = 0; write_data = 170; @(posedge clk); #1 write_en = 0;\n' +
    '        #1 $display("addr=%d data=%d", addr, read_data);\n' +
    '        write_en = 1; addr = 1; write_data = 85; @(posedge clk); #1 write_en = 0;\n' +
    '        #1 $display("addr=%d data=%d", addr, read_data);\n' +
    '        write_en = 1; addr = 0; write_data = 0; @(posedge clk); #1 write_en = 0;\n' +
    '        #1 $display("addr=%d data=%d", addr, read_data);\n' +
    '        addr = 2; #1 $display("addr=%d data=%d", addr, read_data);\n' +
    '        write_en = 1; addr = 3; write_data = 255; @(posedge clk); #1 write_en = 0;\n' +
    '        #1 $display("addr=%d data=%d", addr, read_data);\n' +
    '        addr = 1; #1 $display("addr=%d data=%d", addr, read_data);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genRom(p) {
  const W = p.width
  const D = p.depth
  const A = Math.ceil(Math.log2(D))
  const top = 'rom_nbit'

  const spec = {
    title: W + '-bit ROM (' + D + ' words)',
    summary: 'A read-only memory with ' + D + ' words of ' + W + ' bits. Address i holds i times 17. There is no write and no clock — read any address and get its fixed value.',
    inputs: [
      { name: 'addr', width: A, description: 'Address to read from' },
    ],
    outputs: [
      { name: 'data', width: W, description: 'Fixed contents at addr (addr times 17)' },
    ],
    behavior: [
      'data is the fixed contents at addr: addr 0 holds 0, addr 1 holds 17, addr 2 holds 34, and so on.',
      'There is no write port and no clock — the data appears as soon as the address changes.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational, no clock, no write',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (A - 1) + ':0] addr,\n' +
    '    output [' + (W - 1) + ':0] data\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] rom [0:' + (D - 1) + '];\n' +
    '    integer i;\n' +
    '    initial begin\n' +
    '        for (i = 0; i < ' + D + '; i = i + 1) rom[i] = i * 17;\n' +
    '    end\n' +
    '    assign data = rom[addr];\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (A - 1) + ':0] addr;\n' +
    '    wire [' + (W - 1) + ':0] data;\n' +
    '\n' +
    '    ' + top + ' uut (.addr(addr), .data(data));\n' +
    '\n' +
    '    initial begin\n' +
    '        addr = 0; #10 $display("addr=%d data=%d", addr, data);\n' +
    '        addr = 1; #10 $display("addr=%d data=%d", addr, data);\n' +
    '        addr = 2; #10 $display("addr=%d data=%d", addr, data);\n' +
    '        addr = 3; #10 $display("addr=%d data=%d", addr, data);\n' +
    '        addr = 4; #10 $display("addr=%d data=%d", addr, data);\n' +
    '        addr = 5; #10 $display("addr=%d data=%d", addr, data);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genUartRx(p) {
  const CPB = p.clocks_per_bit
  const top = 'uart_rx'

  const spec = {
    title: 'UART Receiver (' + CPB + ' clocks per bit, 8N1)',
    summary: 'Receives one byte at a time as a serial frame: a start bit (0), eight data bits least-significant first, and a stop bit (1). It samples each bit in the middle of the bit. data_valid stays high until the next byte starts. A bad stop bit sets framing_error and does not overwrite the last good byte.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'rx', width: 1, description: 'Serial input line (idles high)' },
    ],
    outputs: [
      { name: 'data_out', width: 8, description: 'Last byte received correctly' },
      { name: 'data_valid', width: 1, description: 'High after a byte is received, until the next byte starts' },
      { name: 'framing_error', width: 1, description: 'High when a frame ends with a bad stop bit' },
    ],
    behavior: [
      'On reset, data_valid is 0 and framing_error is 0.',
      'When rx goes low, the receiver waits half a bit, checks rx is still low, then samples 8 data bits, least-significant first, in the middle of each bit.',
      'If the stop bit is high, data_out takes the byte, data_valid goes high and framing_error is cleared.',
      'If the stop bit is low, framing_error goes high, data_valid goes low, and data_out keeps the last good byte.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Frame: start bit (0), 8 data bits LSB first, stop bit (1)',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  rx,\n' +
    '    output reg [7:0] data_out,\n' +
    '    output reg data_valid,\n' +
    '    output reg framing_error\n' +
    ');\n' +
    '    parameter CLKS_PER_BIT = ' + CPB + ';\n' +
    '\n' +
    '    parameter S_IDLE  = 2\'d0;\n' +
    '    parameter S_START = 2\'d1;\n' +
    '    parameter S_DATA  = 2\'d2;\n' +
    '    parameter S_STOP  = 2\'d3;\n' +
    '\n' +
    '    reg [1:0] state;\n' +
    '    reg [15:0] clk_count;\n' +
    '    reg [2:0] bit_index;\n' +
    '    reg [7:0] shift;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            state <= S_IDLE;\n' +
    '            data_out <= 8\'d0;\n' +
    '            data_valid <= 1\'b0;\n' +
    '            framing_error <= 1\'b0;\n' +
    '            clk_count <= 16\'d0;\n' +
    '            bit_index <= 3\'d0;\n' +
    '            shift <= 8\'d0;\n' +
    '        end else begin\n' +
    '            case (state)\n' +
    '                S_IDLE: begin\n' +
    '                    if (rx == 1\'b0) begin\n' +
    '                        state <= S_START;\n' +
    '                        clk_count <= 16\'d0;\n' +
    '                        bit_index <= 3\'d0;\n' +
    '                        data_valid <= 1\'b0;\n' +
    '                    end\n' +
    '                end\n' +
    '                S_START: begin\n' +
    '                    if (clk_count == CLKS_PER_BIT / 2 - 1) begin\n' +
    '                        clk_count <= 16\'d0;\n' +
    '                        if (rx == 1\'b0) state <= S_DATA;\n' +
    '                        else state <= S_IDLE;\n' +
    '                    end else begin\n' +
    '                        clk_count <= clk_count + 1\'b1;\n' +
    '                    end\n' +
    '                end\n' +
    '                S_DATA: begin\n' +
    '                    if (clk_count == CLKS_PER_BIT - 1) begin\n' +
    '                        clk_count <= 16\'d0;\n' +
    '                        shift[bit_index] <= rx;\n' +
    '                        if (bit_index == 3\'d7) state <= S_STOP;\n' +
    '                        else bit_index <= bit_index + 1\'b1;\n' +
    '                    end else begin\n' +
    '                        clk_count <= clk_count + 1\'b1;\n' +
    '                    end\n' +
    '                end\n' +
    '                S_STOP: begin\n' +
    '                    if (clk_count == CLKS_PER_BIT - 1) begin\n' +
    '                        clk_count <= 16\'d0;\n' +
    '                        if (rx == 1\'b1) begin\n' +
    '                            data_out <= shift;\n' +
    '                            data_valid <= 1\'b1;\n' +
    '                            framing_error <= 1\'b0;\n' +
    '                        end else begin\n' +
    '                            framing_error <= 1\'b1;\n' +
    '                            data_valid <= 1\'b0;\n' +
    '                        end\n' +
    '                        state <= S_IDLE;\n' +
    '                    end else begin\n' +
    '                        clk_count <= clk_count + 1\'b1;\n' +
    '                    end\n' +
    '                end\n' +
    '                default: state <= S_IDLE;\n' +
    '            endcase\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, rx;\n' +
    '    wire [7:0] data_out;\n' +
    '    wire data_valid, framing_error;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .rx(rx), .data_out(data_out), .data_valid(data_valid), .framing_error(framing_error));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    task send_byte;\n' +
    '        input [7:0] value;\n' +
    '        begin\n' +
    '            @(negedge clk); rx = 1\'b0;\n' +
    '            repeat (' + CPB + ') @(posedge clk);\n' +
    '            for (i = 0; i < 8; i = i + 1) begin\n' +
    '                @(negedge clk); rx = value[i];\n' +
    '                repeat (' + CPB + ') @(posedge clk);\n' +
    '            end\n' +
    '            @(negedge clk); rx = 1\'b1;\n' +
    '            repeat (' + CPB + ') @(posedge clk);\n' +
    '            wait (data_valid == 1\'b1);\n' +
    '            #1 $display("received byte %d valid=%d error=%d", data_out, data_valid, framing_error);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task send_bad_byte;\n' +
    '        input [7:0] value;\n' +
    '        begin\n' +
    '            @(negedge clk); rx = 1\'b0;\n' +
    '            repeat (' + CPB + ') @(posedge clk);\n' +
    '            for (i = 0; i < 8; i = i + 1) begin\n' +
    '                @(negedge clk); rx = value[i];\n' +
    '                repeat (' + CPB + ') @(posedge clk);\n' +
    '            end\n' +
    '            @(negedge clk); rx = 1\'b0;\n' +
    '            repeat (' + CPB + ') @(posedge clk);\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            $display("received byte %d valid=%d error=%d", data_out, data_valid, framing_error);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; rx = 1;\n' +
    '        #12 reset = 0;\n' +
    '        send_byte(150);\n' +
    '        send_byte(45);\n' +
    '        send_bad_byte(150);\n' +
    '        $finish;\n' +
    '    end\n' +
    '    initial begin\n' +
    '        #100000 $display("TIMEOUT"); $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genSpiSlave(p) {
  const LSB = p.lsb_first ? 1 : 0
  const top = 'spi_slave'
  const idx = LSB ? 'i' : '7 - i'

  const spec = {
    title: 'SPI Slave (Mode 0, 8 bits, ' + (LSB ? 'LSB first' : 'MSB first') + ')',
    summary: 'A SPI slave. While chip select is low it samples MOSI on the rising edge of SCLK and sends the reply byte on MISO, changing MISO on the falling edge of SCLK. After 8 bits data_out holds the received byte and data_valid goes high. The slave watches SCLK with the system clock, so the system clock must run faster than SCLK.',
    inputs: [
      { name: 'clk', width: 1, description: 'System clock (must be faster than SCLK)' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'sclk', width: 1, description: 'Serial clock from the master (idles low)' },
      { name: 'mosi', width: 1, description: 'Data from the master' },
      { name: 'cs_n', width: 1, description: 'Chip select, active low' },
      { name: 'data_in', width: 8, description: 'Reply byte to send on MISO (loaded when chip select goes low)' },
    ],
    outputs: [
      { name: 'miso', width: 1, description: 'Data to the master' },
      { name: 'data_out', width: 8, description: 'Byte received on MOSI' },
      { name: 'data_valid', width: 1, description: 'High after a full byte is received, until the next byte starts' },
    ],
    behavior: [
      'On reset, miso is 0, data_out is 0 and data_valid is 0.',
      'When chip select goes low, the reply byte is loaded and miso shows its first bit.',
      'MOSI is sampled on each rising edge of SCLK; MISO changes to the next reply bit on each falling edge.',
      'After the 8th bit, data_out holds the received byte and data_valid goes high.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'SPI Mode 0: CPOL=0, CPHA=0',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  sclk,\n' +
    '    input  mosi,\n' +
    '    input  cs_n,\n' +
    '    input  [7:0] data_in,\n' +
    '    output reg miso,\n' +
    '    output reg [7:0] data_out,\n' +
    '    output reg data_valid\n' +
    ');\n' +
    '    parameter LSB_FIRST = ' + LSB + ';\n' +
    '\n' +
    '    reg sclk_prev, cs_prev;\n' +
    '    reg [3:0] bit_count;\n' +
    '    reg [7:0] shift_in, shift_out;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            sclk_prev <= 1\'b0;\n' +
    '            cs_prev <= 1\'b1;\n' +
    '            bit_count <= 4\'d0;\n' +
    '            shift_in <= 8\'d0;\n' +
    '            shift_out <= 8\'d0;\n' +
    '            miso <= 1\'b0;\n' +
    '            data_out <= 8\'d0;\n' +
    '            data_valid <= 1\'b0;\n' +
    '        end else begin\n' +
    '            sclk_prev <= sclk;\n' +
    '            cs_prev <= cs_n;\n' +
    '            if (cs_n == 1\'b0 && cs_prev == 1\'b1) begin\n' +
    '                shift_out <= data_in;\n' +
    '                miso <= LSB_FIRST ? data_in[0] : data_in[7];\n' +
    '                bit_count <= 4\'d0;\n' +
    '                data_valid <= 1\'b0;\n' +
    '                shift_in <= 8\'d0;\n' +
    '            end else if (cs_n == 1\'b0 && sclk == 1\'b1 && sclk_prev == 1\'b0) begin\n' +
    '                if (LSB_FIRST) shift_in <= {mosi, shift_in[7:1]};\n' +
    '                else shift_in <= {shift_in[6:0], mosi};\n' +
    '                if (bit_count == 4\'d7) begin\n' +
    '                    if (LSB_FIRST) data_out <= {mosi, shift_in[7:1]};\n' +
    '                    else data_out <= {shift_in[6:0], mosi};\n' +
    '                    data_valid <= 1\'b1;\n' +
    '                    bit_count <= 4\'d0;\n' +
    '                end else begin\n' +
    '                    bit_count <= bit_count + 1\'b1;\n' +
    '                end\n' +
    '            end else if (cs_n == 1\'b0 && sclk == 1\'b0 && sclk_prev == 1\'b1) begin\n' +
    '                if (LSB_FIRST) begin\n' +
    '                    miso <= shift_out[1];\n' +
    '                    shift_out <= {1\'b0, shift_out[7:1]};\n' +
    '                end else begin\n' +
    '                    miso <= shift_out[6];\n' +
    '                    shift_out <= {shift_out[6:0], 1\'b0};\n' +
    '                end\n' +
    '            end\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, sclk, mosi, cs_n;\n' +
    '    reg [7:0] data_in;\n' +
    '    wire miso;\n' +
    '    wire [7:0] data_out;\n' +
    '    wire data_valid;\n' +
    '    reg [7:0] miso_rx;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .sclk(sclk), .mosi(mosi), .cs_n(cs_n), .data_in(data_in), .miso(miso), .data_out(data_out), .data_valid(data_valid));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    task send_byte;\n' +
    '        input [7:0] value;\n' +
    '        input [7:0] reply;\n' +
    '        begin\n' +
    '            data_in = reply;\n' +
    '            miso_rx = 0;\n' +
    '            @(negedge clk); cs_n = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            for (i = 0; i < 8; i = i + 1) begin\n' +
     '                @(negedge clk); mosi = value[' + idx + ']; sclk = 0;\n' +
    '                repeat (2) @(posedge clk);\n' +
    '                miso_rx[' + idx + '] = miso;\n' +
    '                @(negedge clk); sclk = 1;\n' +
    '                repeat (4) @(posedge clk);\n' +
    '            end\n' +
    '            @(negedge clk); cs_n = 1; sclk = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            $display("received byte %d valid=%d miso=%d", data_out, data_valid, miso_rx);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; sclk = 0; mosi = 0; cs_n = 1; data_in = 0;\n' +
    '        #12 reset = 0;\n' +
    '        send_byte(150, 90);\n' +
    '        send_byte(45, 195);\n' +
    '        $finish;\n' +
    '    end\n' +
    '    initial begin\n' +
    '        #100000 $display("TIMEOUT"); $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genI2cMaster(p) {
  const CPH = p.clocks_per_half
  const top = 'i2c_master'

  const spec = {
    title: 'I2C Master (' + CPH + ' clocks per SCL half-period)',
    summary: 'An I2C master that writes one byte to a 7-bit address: START, address plus write bit, ACK, data byte, ACK, STOP. busy is high during the transfer, done goes high when it finishes, ack_error goes high when the slave does not acknowledge. SDA is split into two ports because ChipTwin checks ports against the spec: sda is the open-drain drive (0 pulls the line low, 1 releases it) and sda_in is the line level read back. In a real chip they join into one SDA pin through a pullup.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'start', width: 1, description: 'Pulse high for one clock to start a transfer' },
      { name: 'addr', width: 7, description: '7-bit slave address' },
      { name: 'data', width: 8, description: 'Byte to write' },
      { name: 'sda_in', width: 1, description: 'SDA line level, read back (wired to the SDA line through a pullup)' },
    ],
    outputs: [
      { name: 'scl', width: 1, description: 'Serial clock, driven by the master (idles high)' },
      { name: 'sda', width: 1, description: 'SDA open-drain drive: 0 pulls the line low, 1 releases it' },
      { name: 'busy', width: 1, description: 'High while a transfer is running' },
      { name: 'done', width: 1, description: 'High when a transfer finishes, until the next one starts' },
      { name: 'ack_error', width: 1, description: 'High when the slave did not acknowledge' },
    ],
    behavior: [
      'On reset, SCL and SDA are released (high), busy is 0, done is 0 and ack_error is 0.',
      'When start is seen, SDA falls while SCL is high (START), then the address byte (7 address bits plus a 0 write bit) is sent, most-significant first, changing SDA while SCL is low.',
      'After each byte the master releases SDA and reads the ACK on sda_in while SCL is high: low means the slave acknowledged.',
      'If the address is not acknowledged, ack_error goes high and the transfer stops. If the data byte is acknowledged, the master sends STOP (SDA rises while SCL is high), done goes high and busy goes low.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Write transfer: START, address + write bit, ACK, data byte, ACK, STOP',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  start,\n' +
    '    input  [6:0] addr,\n' +
    '    input  [7:0] data,\n' +
    '    output reg scl,\n' +
    '    output reg sda,\n' +
    '    input  sda_in,\n' +
    '    output reg busy,\n' +
    '    output reg done,\n' +
    '    output reg ack_error\n' +
    ');\n' +
    '    parameter CLKS_PER_HALF = ' + CPH + ';\n' +
    '\n' +
    '    parameter S_IDLE  = 3\'d0;\n' +
    '    parameter S_START = 3\'d1;\n' +
    '    parameter S_SEND  = 3\'d2;\n' +
    '    parameter S_ACK   = 3\'d3;\n' +
    '    parameter S_STOP  = 3\'d4;\n' +
    '\n' +
    '    reg [2:0] state;\n' +
    '    reg [15:0] clk_count;\n' +
    '    reg phase;\n' +
    '    reg [3:0] bit_index;\n' +
    '    reg byte_sel;\n' +
    '    reg [7:0] shift;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            state <= S_IDLE;\n' +
    '            scl <= 1\'b1;\n' +
    '            sda <= 1\'b1;\n' +
    '            busy <= 1\'b0;\n' +
    '            done <= 1\'b0;\n' +
    '            ack_error <= 1\'b0;\n' +
    '            clk_count <= 16\'d0;\n' +
    '            phase <= 1\'b0;\n' +
    '            bit_index <= 4\'d0;\n' +
    '            byte_sel <= 1\'b0;\n' +
    '            shift <= 8\'d0;\n' +
    '        end else begin\n' +
    '            case (state)\n' +
    '                S_IDLE: begin\n' +
    '                    scl <= 1\'b1;\n' +
    '                    sda <= 1\'b1;\n' +
    '                    busy <= 1\'b0;\n' +
    '                    if (start) begin\n' +
    '                        shift <= {addr, 1\'b0};\n' +
    '                        byte_sel <= 1\'b0;\n' +
    '                        bit_index <= 4\'d0;\n' +
    '                        busy <= 1\'b1;\n' +
    '                        done <= 1\'b0;\n' +
    '                        ack_error <= 1\'b0;\n' +
    '                        scl <= 1\'b1;\n' +
    '                        sda <= 1\'b0;\n' +
    '                        clk_count <= 16\'d0;\n' +
    '                        state <= S_START;\n' +
    '                    end\n' +
    '                end\n' +
    '                S_START: begin\n' +
    '                    scl <= 1\'b1;\n' +
    '                    sda <= 1\'b0;\n' +
    '                    if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                        clk_count <= 16\'d0;\n' +
    '                        scl <= 1\'b0;\n' +
    '                        sda <= shift[7];\n' +
    '                        phase <= 1\'b0;\n' +
    '                        state <= S_SEND;\n' +
    '                    end else begin\n' +
    '                        clk_count <= clk_count + 1\'b1;\n' +
    '                    end\n' +
    '                end\n' +
    '                S_SEND: begin\n' +
    '                    if (phase == 1\'b0) begin\n' +
    '                        scl <= 1\'b0;\n' +
    '                        sda <= shift[7];\n' +
    '                        if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                            clk_count <= 16\'d0;\n' +
    '                            phase <= 1\'b1;\n' +
    '                            scl <= 1\'b1;\n' +
    '                        end else begin\n' +
    '                            clk_count <= clk_count + 1\'b1;\n' +
    '                        end\n' +
    '                    end else begin\n' +
    '                        scl <= 1\'b1;\n' +
    '                        if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                            clk_count <= 16\'d0;\n' +
    '                            phase <= 1\'b0;\n' +
    '                            scl <= 1\'b0;\n' +
    '                            shift <= {shift[6:0], 1\'b0};\n' +
    '                            if (bit_index == 4\'d7) begin\n' +
    '                                bit_index <= 4\'d0;\n' +
    '                                state <= S_ACK;\n' +
    '                            end else begin\n' +
    '                                bit_index <= bit_index + 1\'b1;\n' +
    '                            end\n' +
    '                        end else begin\n' +
    '                            clk_count <= clk_count + 1\'b1;\n' +
    '                        end\n' +
    '                    end\n' +
    '                end\n' +
    '                S_ACK: begin\n' +
    '                    if (phase == 1\'b0) begin\n' +
    '                        scl <= 1\'b0;\n' +
    '                        sda <= 1\'b1;\n' +
    '                        if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                            clk_count <= 16\'d0;\n' +
    '                            phase <= 1\'b1;\n' +
    '                            scl <= 1\'b1;\n' +
    '                        end else begin\n' +
    '                            clk_count <= clk_count + 1\'b1;\n' +
    '                        end\n' +
    '                    end else begin\n' +
    '                        scl <= 1\'b1;\n' +
    '                        if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                            clk_count <= 16\'d0;\n' +
    '                            phase <= 1\'b0;\n' +
    '                            scl <= 1\'b0;\n' +
    '                            if (sda_in == 1\'b0) begin\n' +
    '                                if (byte_sel == 1\'b0) begin\n' +
    '                                    byte_sel <= 1\'b1;\n' +
    '                                    shift <= data;\n' +
    '                                    bit_index <= 4\'d0;\n' +
    '                                    state <= S_SEND;\n' +
    '                                end else begin\n' +
    '                                    state <= S_STOP;\n' +
    '                                end\n' +
    '                            end else begin\n' +
    '                                ack_error <= 1\'b1;\n' +
    '                                state <= S_STOP;\n' +
    '                            end\n' +
    '                        end else begin\n' +
    '                            clk_count <= clk_count + 1\'b1;\n' +
    '                        end\n' +
    '                    end\n' +
    '                end\n' +
    '                S_STOP: begin\n' +
    '                    if (phase == 1\'b0) begin\n' +
    '                        scl <= 1\'b0;\n' +
    '                        sda <= 1\'b0;\n' +
    '                        if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                            clk_count <= 16\'d0;\n' +
    '                            phase <= 1\'b1;\n' +
    '                            scl <= 1\'b1;\n' +
    '                        end else begin\n' +
    '                            clk_count <= clk_count + 1\'b1;\n' +
    '                        end\n' +
    '                    end else begin\n' +
    '                        scl <= 1\'b1;\n' +
    '                        sda <= 1\'b1;\n' +
    '                        if (clk_count == CLKS_PER_HALF - 1) begin\n' +
    '                            clk_count <= 16\'d0;\n' +
    '                            done <= 1\'b1;\n' +
    '                            busy <= 1\'b0;\n' +
    '                            state <= S_IDLE;\n' +
    '                        end else begin\n' +
    '                            clk_count <= clk_count + 1\'b1;\n' +
    '                        end\n' +
    '                    end\n' +
    '                end\n' +
    '                default: state <= S_IDLE;\n' +
    '            endcase\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, start;\n' +
    '    reg [6:0] addr;\n' +
    '    reg [7:0] data;\n' +
    '    wire scl, sda_drv;\n' +
    '    wire busy, done, ack_error;\n' +
    '    wire sda_line;\n' +
    '    reg tb_ack, tb_ack_enable;\n' +
    '    integer scl_rises;\n' +
    '    reg [7:0] addr_rx, data_rx;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .start(start), .addr(addr), .data(data), .scl(scl), .sda(sda_drv), .sda_in(sda_line), .busy(busy), .done(done), .ack_error(ack_error));\n' +
    '\n' +
    '    assign sda_line = sda_drv ? 1\'bz : 1\'b0;\n' +
    '    assign sda_line = tb_ack ? 1\'b0 : 1\'bz;\n' +
    '    pullup(sda_line);\n' +
    '\n' +
    '    always @(posedge scl) begin\n' +
    '        scl_rises = scl_rises + 1;\n' +
    '        if (scl_rises >= 1 && scl_rises <= 8) addr_rx = {addr_rx[6:0], sda_line};\n' +
    '        if (scl_rises >= 10 && scl_rises <= 17) data_rx = {data_rx[6:0], sda_line};\n' +
    '    end\n' +
    '    always @(negedge scl) begin\n' +
    '        if (tb_ack_enable && (scl_rises == 8 || scl_rises == 17)) tb_ack = 1;\n' +
    '        else tb_ack = 0;\n' +
    '    end\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    task run_txn;\n' +
    '        input [6:0] a;\n' +
    '        input [7:0] d;\n' +
    '        begin\n' +
    '            scl_rises = 0; addr_rx = 0; data_rx = 0;\n' +
    '            addr = a; data = d;\n' +
    '            @(posedge clk); #1; start = 1;\n' +
    '            @(posedge clk); #1; start = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            wait (done == 1\'b1);\n' +
    '            #1 $display("addr_byte=%d data=%d ack_error=%d", addr_rx, data_rx, ack_error);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task run_nack_txn;\n' +
    '        input [6:0] a;\n' +
    '        input [7:0] d;\n' +
    '        begin\n' +
    '            scl_rises = 0; addr_rx = 0; data_rx = 0;\n' +
    '            addr = a; data = d;\n' +
    '            @(posedge clk); #1; start = 1;\n' +
    '            @(posedge clk); #1; start = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            wait (done == 1\'b1);\n' +
    '            #1 $display("nack addr_byte=%d ack_error=%d", addr_rx, ack_error);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; start = 0; addr = 0; data = 0; tb_ack = 0; tb_ack_enable = 1; scl_rises = 0; addr_rx = 0; data_rx = 0;\n' +
    '        #12 reset = 0;\n' +
    '        run_txn(80, 165);\n' +
    '        run_txn(40, 60);\n' +
    '        tb_ack_enable = 0;\n' +
    '        run_nack_txn(80, 165);\n' +
    '        $finish;\n' +
    '    end\n' +
    '    initial begin\n' +
    '        #200000 $display("TIMEOUT"); $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genI2cSlave(p) {
  const ADDR = p.address
  const top = 'i2c_slave'

  const spec = {
    title: 'I2C Slave (address ' + ADDR + ')',
    summary: 'An I2C slave that answers at 7-bit address ' + ADDR + '. On a write it receives one byte and acknowledges it; on a read it sends one byte (data_in) and acknowledges the master. Only one byte per transaction — multi-byte reads are not supported. SDA is split into two ports because ChipTwin checks ports against the spec: sda is the open-drain drive (0 pulls the line low, 1 releases it) and sda_in is the line level read back. The slave watches SCL with the system clock, so the system clock must run faster than SCL.',
    inputs: [
      { name: 'clk', width: 1, description: 'System clock (must be faster than SCL)' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high' },
      { name: 'scl', width: 1, description: 'Serial clock from the master (idles high)' },
      { name: 'sda_in', width: 1, description: 'SDA line level, read back (wired to the SDA line through a pullup)' },
      { name: 'data_in', width: 8, description: 'Byte to send on a read' },
    ],
    outputs: [
      { name: 'sda', width: 1, description: 'SDA open-drain drive: 0 pulls the line low, 1 releases it' },
      { name: 'data_out', width: 8, description: 'Last byte received on a write' },
      { name: 'data_valid', width: 1, description: 'High after a byte is received or sent, until the next transaction starts' },
    ],
    behavior: [
      'On reset, SDA is released, data_out is 0 and data_valid is 0.',
      'A START (SDA falls while SCL is high) begins a transaction and clears data_valid. A STOP (SDA rises while SCL is high) ends it.',
      'The slave samples 8 address bits on the rising edges of SCL. If the address does not match, it stays silent and ignores the rest of the transaction.',
      'If the address matches, it pulls SDA low for one ACK clock. On a write it then receives 8 data bits, acknowledges them, and data_out takes the byte with data_valid high. On a read it sends data_in, most-significant first, changing SDA while SCL is low.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Write: receive one byte. Read: send one byte. ACK after each byte.',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  scl,\n' +
    '    output reg sda,\n' +
    '    input  sda_in,\n' +
    '    input  [7:0] data_in,\n' +
    '    output reg [7:0] data_out,\n' +
    '    output reg data_valid\n' +
    ');\n' +
    '    parameter ADDRESS = ' + ADDR + ';\n' +
    '\n' +
    '    parameter S_IDLE     = 3\'d0;\n' +
    '    parameter S_ADDR     = 3\'d1;\n' +
    '    parameter S_ACK_ADDR = 3\'d2;\n' +
    '    parameter S_DATA_RX  = 3\'d3;\n' +
    '    parameter S_ACK_DATA = 3\'d4;\n' +
    '    parameter S_DATA_TX  = 3\'d5;\n' +
    '    parameter S_ACK_TX   = 3\'d6;\n' +
    '\n' +
    '    reg [2:0] state;\n' +
    '    reg scl_prev, sda_prev;\n' +
    '    reg [3:0] bit_count;\n' +
    '    reg [7:0] shift;\n' +
    '    reg rw;\n' +
    '    reg phase;\n' +
    '    wire [7:0] addr_byte = {shift[6:0], sda_in};\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            state <= S_IDLE;\n' +
    '            scl_prev <= 1\'b1;\n' +
    '            sda_prev <= 1\'b1;\n' +
    '            bit_count <= 4\'d0;\n' +
    '            shift <= 8\'d0;\n' +
    '            rw <= 1\'b0;\n' +
    '            phase <= 1\'b0;\n' +
    '            sda <= 1\'b1;\n' +
    '            data_out <= 8\'d0;\n' +
    '            data_valid <= 1\'b0;\n' +
    '        end else begin\n' +
    '            scl_prev <= scl;\n' +
    '            sda_prev <= sda_in;\n' +
    '            if (scl == 1\'b1 && sda_prev == 1\'b1 && sda_in == 1\'b0) begin\n' +
    '                state <= S_ADDR;\n' +
    '                bit_count <= 4\'d0;\n' +
    '                shift <= 8\'d0;\n' +
    '                data_valid <= 1\'b0;\n' +
    '                sda <= 1\'b1;\n' +
    '            end else if (scl == 1\'b1 && sda_prev == 1\'b0 && sda_in == 1\'b1) begin\n' +
    '                state <= S_IDLE;\n' +
    '                sda <= 1\'b1;\n' +
    '            end else begin\n' +
    '                case (state)\n' +
    '                    S_IDLE: begin\n' +
    '                        sda <= 1\'b1;\n' +
    '                    end\n' +
    '                    S_ADDR: begin\n' +
    '                        if (scl == 1\'b1 && scl_prev == 1\'b0) begin\n' +
    '                            shift <= addr_byte;\n' +
    '                            if (bit_count == 4\'d7) begin\n' +
    '                                bit_count <= 4\'d0;\n' +
    '                                phase <= 1\'b0;\n' +
    '                                if (addr_byte[7:1] == ADDRESS) begin\n' +
    '                                    rw <= addr_byte[0];\n' +
    '                                    state <= S_ACK_ADDR;\n' +
    '                                end else begin\n' +
    '                                    state <= S_IDLE;\n' +
    '                                end\n' +
    '                            end else begin\n' +
    '                                bit_count <= bit_count + 1\'b1;\n' +
    '                            end\n' +
    '                        end\n' +
    '                    end\n' +
    '                    S_ACK_ADDR: begin\n' +
    '                        if (phase == 1\'b0) begin\n' +
    '                            if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                                sda <= 1\'b0;\n' +
    '                                phase <= 1\'b1;\n' +
    '                            end\n' +
    '                        end else begin\n' +
    '                            if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                                sda <= 1\'b1;\n' +
    '                                phase <= 1\'b0;\n' +
    '                                bit_count <= 4\'d0;\n' +
    '                                shift <= 8\'d0;\n' +
    '                                if (rw == 1\'b0) begin\n' +
    '                                    state <= S_DATA_RX;\n' +
    '                                end else begin\n' +
    '                                    sda <= data_in[7];\n' +
    '                                    state <= S_DATA_TX;\n' +
    '                                end\n' +
    '                            end\n' +
    '                        end\n' +
    '                    end\n' +
    '                    S_DATA_RX: begin\n' +
    '                        if (scl == 1\'b1 && scl_prev == 1\'b0) begin\n' +
    '                            shift <= {shift[6:0], sda_in};\n' +
    '                            if (bit_count == 4\'d7) begin\n' +
    '                                bit_count <= 4\'d0;\n' +
    '                                phase <= 1\'b0;\n' +
    '                                state <= S_ACK_DATA;\n' +
    '                            end else begin\n' +
    '                                bit_count <= bit_count + 1\'b1;\n' +
    '                            end\n' +
    '                        end\n' +
    '                    end\n' +
    '                    S_ACK_DATA: begin\n' +
    '                        if (phase == 1\'b0) begin\n' +
    '                            if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                                sda <= 1\'b0;\n' +
    '                                phase <= 1\'b1;\n' +
    '                            end\n' +
    '                        end else begin\n' +
    '                            if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                                sda <= 1\'b1;\n' +
    '                                phase <= 1\'b0;\n' +
    '                                data_out <= shift;\n' +
    '                                data_valid <= 1\'b1;\n' +
    '                                state <= S_IDLE;\n' +
    '                            end\n' +
    '                        end\n' +
    '                    end\n' +
    '                    S_DATA_TX: begin\n' +
    '                        if (scl == 1\'b1 && scl_prev == 1\'b0) begin\n' +
    '                            if (bit_count == 4\'d7) begin\n' +
    '                                bit_count <= 4\'d0;\n' +
    '                                phase <= 1\'b0;\n' +
    '                                state <= S_ACK_TX;\n' +
    '                            end else begin\n' +
    '                                bit_count <= bit_count + 1\'b1;\n' +
    '                            end\n' +
    '                        end else if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                            sda <= data_in[7 - bit_count];\n' +
    '                        end\n' +
    '                    end\n' +
    '                    S_ACK_TX: begin\n' +
    '                        if (phase == 1\'b0) begin\n' +
    '                            if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                                sda <= 1\'b1;\n' +
    '                                phase <= 1\'b1;\n' +
    '                            end\n' +
    '                        end else begin\n' +
    '                            if (scl == 1\'b0 && scl_prev == 1\'b1) begin\n' +
    '                                phase <= 1\'b0;\n' +
    '                                data_valid <= 1\'b1;\n' +
    '                                state <= S_IDLE;\n' +
    '                            end\n' +
    '                        end\n' +
    '                    end\n' +
    '                    default: state <= S_IDLE;\n' +
    '                endcase\n' +
    '            end\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset;\n' +
    '    reg tb_scl, tb_sda;\n' +
    '    reg [7:0] data_in;\n' +
    '    wire sda_drv;\n' +
    '    wire [7:0] data_out;\n' +
    '    wire data_valid;\n' +
    '    wire sda_line;\n' +
    '    reg ack_flag;\n' +
    '    reg [7:0] read_byte;\n' +
    '    integer j;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .scl(tb_scl), .sda(sda_drv), .sda_in(sda_line), .data_in(data_in), .data_out(data_out), .data_valid(data_valid));\n' +
    '\n' +
    '    assign sda_line = sda_drv ? 1\'bz : 1\'b0;\n' +
    '    assign sda_line = tb_sda ? 1\'bz : 1\'b0;\n' +
    '    pullup(sda_line);\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    task start_cond;\n' +
    '        begin\n' +
    '            @(negedge clk); tb_sda = 1; tb_scl = 1;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_sda = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task stop_cond;\n' +
    '        begin\n' +
    '            @(negedge clk); tb_sda = 0; tb_scl = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 1;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_sda = 1;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task send_bit;\n' +
    '        input b;\n' +
    '        begin\n' +
    '            @(negedge clk); tb_sda = b; tb_scl = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 1;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task send_byte;\n' +
    '        input [7:0] value;\n' +
    '        output ack;\n' +
    '        integer k;\n' +
    '        begin\n' +
    '            for (k = 7; k >= 0; k = k - 1) send_bit(value[k]);\n' +
    '            @(negedge clk); tb_sda = 1; tb_scl = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 1;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            ack = (sda_line == 1\'b0);\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task read_bit;\n' +
    '        output b;\n' +
    '        begin\n' +
    '            @(negedge clk); tb_sda = 1; tb_scl = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 1;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            b = sda_line;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task read_byte_task;\n' +
    '        output [7:0] value;\n' +
    '        integer k;\n' +
    '        reg b;\n' +
    '        begin\n' +
    '            value = 0;\n' +
    '            for (k = 7; k >= 0; k = k - 1) begin read_bit(b); value[k] = b; end\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    task master_ack;\n' +
    '        input ack_bit;\n' +
    '        begin\n' +
    '            @(negedge clk); tb_sda = ack_bit; tb_scl = 0;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 1;\n' +
    '            repeat (4) @(posedge clk);\n' +
    '            @(negedge clk); tb_scl = 0;\n' +
    '            repeat (2) @(posedge clk);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; tb_scl = 1; tb_sda = 1; data_in = 60; ack_flag = 0; read_byte = 0;\n' +
    '        #12 reset = 0;\n' +
    '        start_cond;\n' +
    '        send_byte(160, ack_flag);\n' +
    '        send_byte(165, ack_flag);\n' +
    '        stop_cond;\n' +
    '        #1 $display("ack=%d byte=%d valid=%d", ack_flag, data_out, data_valid);\n' +
    '        start_cond;\n' +
    '        send_byte(80, ack_flag);\n' +
    '        stop_cond;\n' +
    '        #1 $display("ack=%d byte=%d valid=%d", ack_flag, data_out, data_valid);\n' +
    '        start_cond;\n' +
    '        send_byte(161, ack_flag);\n' +
    '        read_byte_task(read_byte);\n' +
    '        master_ack(0);\n' +
    '        stop_cond;\n' +
    '        #1 $display("ack=%d byte=%d valid=%d", ack_flag, read_byte, data_valid);\n' +
    '        $finish;\n' +
    '    end\n' +
    '    initial begin\n' +
    '        #200000 $display("TIMEOUT"); $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genTimer(p) {
  const W = p.width
  const P = p.period
  const top = 'timer_nbit'

  const spec = {
    title: W + '-bit Timer (period ' + P + ')',
    summary: 'A ' + W + '-bit timer. While enable is high it counts up once per clock. Every ' + P + ' clocks timeout pulses high for one clock and the count wraps to zero. While enable is low the count holds and timeout stays low.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high — count and timeout go to zero' },
      { name: 'enable', width: 1, description: 'Count enable' },
    ],
    outputs: [
      { name: 'count', width: W, description: 'Current count, 0 to period - 1' },
      { name: 'timeout', width: 1, description: 'Pulses high for one clock every period clocks' },
    ],
    behavior: [
      'On reset, count is 0 and timeout is 0.',
      'While enable is high, count goes up by one each clock. When count reaches period - 1, the next clock wraps it to 0 and timeout pulses high for that one clock.',
      'While enable is low, count holds its value and timeout stays low.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Reset: asynchronous, active high',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  enable,\n' +
    '    output reg [' + (W - 1) + ':0] count,\n' +
    '    output reg timeout\n' +
    ');\n' +
    '    parameter PERIOD = ' + P + ';\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            count <= ' + W + "'d0;\n" +
    '            timeout <= 1\'b0;\n' +
    '        end else if (enable) begin\n' +
    '            if (count == PERIOD - 1) begin\n' +
    '                count <= ' + W + "'d0;\n" +
    '                timeout <= 1\'b1;\n' +
    '            end else begin\n' +
    '                count <= count + 1\'b1;\n' +
    '                timeout <= 1\'b0;\n' +
    '            end\n' +
    '        end else begin\n' +
    '            timeout <= 1\'b0;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, enable;\n' +
    '    wire [' + (W - 1) + ':0] count;\n' +
    '    wire timeout;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .enable(enable), .count(count), .timeout(timeout));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; enable = 0;\n' +
    '        #12 reset = 0;\n' +
    '        enable = 1;\n' +
    '        repeat (25) begin @(posedge clk); #1 $display("count=%d timeout=%d", count, timeout); end\n' +
    '        enable = 0;\n' +
    '        repeat (3) begin @(posedge clk); #1 $display("count=%d timeout=%d", count, timeout); end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genWatchdog(p) {
  const W = p.width
  const T = p.timeout_cycles
  const top = 'watchdog'

  const spec = {
    title: W + '-bit Watchdog (timeout ' + T + ' clocks)',
     summary: 'A ' + W + '-bit watchdog timer. It counts up once per clock. A kick (one clock high) resets the count to zero. If ' + T + ' clocks pass without a kick, reset_out pulses high for one clock and the count wraps to zero. Use it to reset a chip whose software has stopped responding.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Asynchronous reset, active high — count and reset_out go to zero' },
      { name: 'kick', width: 1, description: 'Feed the watchdog: one clock high resets the count to zero' },
    ],
    outputs: [
      { name: 'count', width: W, description: 'Clocks since the last kick' },
      { name: 'reset_out', width: 1, description: 'Pulses high for one clock when the count reaches the timeout' },
    ],
    behavior: [
      'On reset, count is 0 and reset_out is 0.',
      'Each clock without a kick, count goes up by one.',
      'A kick resets count to 0 and clears reset_out. A kick wins over a timeout on the same clock.',
      'After TIMEOUT_CYCLES clocks without a kick, reset_out pulses high for one clock and count wraps to 0.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Reset: asynchronous, active high',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  kick,\n' +
    '    output reg [' + (W - 1) + ':0] count,\n' +
    '    output reg reset_out\n' +
    ');\n' +
    '    parameter TIMEOUT_CYCLES = ' + T + ';\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            count <= ' + W + "'d0;\n" +
    '            reset_out <= 1\'b0;\n' +
    '        end else if (kick) begin\n' +
    '            count <= ' + W + "'d0;\n" +
    '            reset_out <= 1\'b0;\n' +
 '        end else if (count == TIMEOUT_CYCLES - 1) begin\n' +
    '            count <= ' + W + "'d0;\n" +
    '            reset_out <= 1\'b1;\n' +
    '        end else begin\n' +
    '            count <= count + 1\'b1;\n' +
    '            reset_out <= 1\'b0;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, kick;\n' +
    '    wire [' + (W - 1) + ':0] count;\n' +
    '    wire reset_out;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .kick(kick), .count(count), .reset_out(reset_out));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    task tick;\n' +
    '        input k;\n' +
    '        begin\n' +
    '            kick = k;\n' +
    '            @(posedge clk); #1 $display("count=%d reset_out=%d", count, reset_out);\n' +
    '        end\n' +
    '    endtask\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; kick = 0;\n' +
    '        #12 reset = 0;\n' +
    '        tick(0); tick(0); tick(0); tick(0); tick(1);\n' +
    '        tick(0); tick(0); tick(0); tick(0); tick(1);\n' +
    '        tick(0); tick(0); tick(0); tick(0); tick(1);\n' +
    '        repeat (22) tick(0);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genMux(p) {
  const W = p.width
  const N = p.num_inputs
  const SELW = Math.ceil(Math.log2(N))
  const top = 'mux_nbit'

  const inputs = []
  for (let i = 0; i < N; i++) {
    inputs.push({ name: 'in' + i, width: W, description: 'Input ' + i + ' (test value ' + ((i + 1) * 5) + ')' })
  }
  inputs.push({ name: 'sel', width: SELW, description: 'Selects which input goes to out' })

  const spec = {
    title: W + '-bit ' + N + '-to-1 Multiplexer',
    summary: 'A ' + W + '-bit multiplexer with ' + N + ' inputs. sel picks which input appears at out. When sel is out of range (only possible when the number of inputs is not a power of two), out is 0.',
    inputs: inputs,
    outputs: [
      { name: 'out', width: W, description: 'The selected input' },
    ],
    behavior: [
      'The output follows the selected input straight away — there is no clock, so out changes as soon as sel or the inputs change.',
      'sel = 0 gives in0, sel = 1 gives in1, and so on up to sel = ' + (N - 1) + ' which gives in' + (N - 1) + '.',
      'If sel is out of range (only when the input count is not a power of two), out is 0.',
    ],
  }

  let portList = ''
  for (let i = 0; i < N; i++) {
    portList += '    input  [' + (W - 1) + ':0] in' + i + ',\n'
  }
  portList += '    input  [' + (SELW - 1) + ':0] sel,\n'
  portList += '    output reg [' + (W - 1) + ':0] out\n'

  let caseLines = ''
  for (let i = 0; i < N; i++) {
    caseLines += '            ' + SELW + '\'d' + i + ': out = in' + i + ';\n'
  }

  let tbDecls = ''
  let tbValues = ''
  let tbPorts = ''
  for (let i = 0; i < N; i++) {
    tbDecls += '    reg [' + (W - 1) + ':0] in' + i + ';\n'
    tbValues += 'in' + i + ' = ' + ((i + 1) * 5) + '; '
    tbPorts += '.in' + i + '(in' + i + '), '
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    portList +
    ');\n' +
    '    always @* begin\n' +
    '        case (sel)\n' +
    caseLines +
    '            default: out = ' + W + '\'d0;\n' +
    '        endcase\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    tbDecls +
    '    reg [' + (SELW - 1) + ':0] sel;\n' +
    '    wire [' + (W - 1) + ':0] out;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (' + tbPorts + '.sel(sel), .out(out));\n' +
    '\n' +
    '    initial begin\n' +
    '        ' + tbValues + 'sel = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < ' + N + '; i = i + 1) begin sel = i; #1 $display("sel=%d out=%d", sel, out); end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genDemux(p) {
  const W = p.width
  const N = p.num_outputs
  const SELW = Math.ceil(Math.log2(N))
  const TV = W >= 8 ? 100 : (2 ** W - 1)
  const top = 'demux_nbit'

  const outputs = []
  for (let i = 0; i < N; i++) {
    outputs.push({ name: 'out' + i, width: W, description: 'Output ' + i + ' — gets data_in when sel is ' + i + ', otherwise 0' })
  }

  const spec = {
    title: W + '-bit 1-to-' + N + ' Demultiplexer',
    summary: 'A ' + W + '-bit demultiplexer with ' + N + ' outputs. sel picks which output gets data_in; all other outputs are 0.',
    inputs: [
      { name: 'data_in', width: W, description: 'The data to send to one output' },
      { name: 'sel', width: SELW, description: 'Selects which output gets data_in' },
    ],
    outputs: outputs,
    behavior: [
      'The selected output follows data_in straight away — there is no clock, so the outputs change as soon as sel or data_in change.',
      'sel = 0 sends data_in to out0, sel = 1 to out1, and so on up to sel = ' + (N - 1) + ' which sends it to out' + (N - 1) + '.',
      'Every output that is not selected is 0.',
    ],
  }

  let portList = ''
  portList += '    input  [' + (W - 1) + ':0] data_in,\n'
  portList += '    input  [' + (SELW - 1) + ':0] sel,\n'
  for (let i = 0; i < N; i++) {
    portList += '    output reg [' + (W - 1) + ':0] out' + i + (i === N - 1 ? '\n' : ',\n')
  }

  let zeroLines = ''
  let caseLines = ''
  let tbDecls = ''
  let tbPorts = ''
  let tbFmt = ''
  let tbArgs = ''
  for (let i = 0; i < N; i++) {
    zeroLines += 'out' + i + ' = ' + W + '\'d0; '
    caseLines += '            ' + SELW + '\'d' + i + ': out' + i + ' = data_in;\n'
    tbDecls += '    wire [' + (W - 1) + ':0] out' + i + ';\n'
    tbPorts += '.out' + i + '(out' + i + '), '
    tbFmt += ' o' + i + '=%d'
    tbArgs += ', out' + i
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    portList +
    ');\n' +
    '    always @* begin\n' +
    '        ' + zeroLines + '\n' +
    '        case (sel)\n' +
    caseLines +
    '            default: begin end\n' +
    '        endcase\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    reg [' + (SELW - 1) + ':0] sel;\n' +
    tbDecls +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.data_in(data_in), .sel(sel), ' + tbPorts.slice(0, -2) + ');\n' +
    '\n' +
    '    initial begin\n' +
    '        data_in = ' + TV + '; sel = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < ' + N + '; i = i + 1) begin sel = i; #1 $display("sel=%d' + tbFmt + '", sel' + tbArgs + '); end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genDecoder(p) {
  const A = p.addr_width
  const M = 2 ** A
  const top = 'decoder_nbit'

  const spec = {
    title: A + '-bit Decoder (' + M + ' outputs)',
    summary: 'A ' + A + '-bit decoder with ' + M + ' one-hot outputs. Only the output matching addr is 1, and only while enable is high. With enable low, all outputs are 0.',
    inputs: [
      { name: 'addr', width: A, description: 'Address — picks which output goes high' },
      { name: 'enable', width: 1, description: 'When low, all outputs are 0' },
    ],
    outputs: [
      { name: 'out', width: M, description: 'One-hot output: only the bit matching addr is 1' },
    ],
    behavior: [
      'The output follows the address straight away — there is no clock, so out changes as soon as addr or enable change.',
      'With enable high, exactly one bit of out is 1 — the bit whose position matches addr (addr = 0 gives out = 1, addr = 1 gives out = 2, and so on).',
      'With enable low, out is 0 whatever addr is.',
    ],
  }

  let caseLines = ''
  for (let i = 0; i < M; i++) {
    caseLines += '                ' + A + '\'d' + i + ': out[' + i + '] = 1\'b1;\n'
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (A - 1) + ':0] addr,\n' +
    '    input  enable,\n' +
    '    output reg [' + (M - 1) + ':0] out\n' +
    ');\n' +
    '    always @* begin\n' +
    '        out = ' + M + '\'b' + '0'.repeat(M) + ';\n' +
    '        if (enable) begin\n' +
    '            case (addr)\n' +
    caseLines +
    '                default: begin end\n' +
    '            endcase\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (A - 1) + ':0] addr;\n' +
    '    reg enable;\n' +
    '    wire [' + (M - 1) + ':0] out;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.addr(addr), .enable(enable), .out(out));\n' +
    '\n' +
    '    initial begin\n' +
    '        enable = 1; addr = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < ' + M + '; i = i + 1) begin addr = i; #1 $display("addr=%d out=%d", addr, out); end\n' +
    '        enable = 0; addr = 1;\n' +
    '        #1 $display("addr=%d out=%d", addr, out);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genEncoder(p) {
  const W = p.width
  const SELW = Math.ceil(Math.log2(W))
  const top = 'encoder_nbit'

  const spec = {
    title: W + '-bit Encoder (' + W + ' inputs to ' + SELW + ' bits)',
    summary: 'A ' + W + '-bit encoder. It turns a one-hot input into a binary address: exactly one input bit must be high, and addr is that bit\'s position. valid is 1 only when exactly one bit is high; otherwise addr is 0 and valid is 0.',
    inputs: [
      { name: 'data_in', width: W, description: 'One-hot input — exactly one bit should be high' },
    ],
    outputs: [
      { name: 'addr', width: SELW, description: 'Binary address of the set bit' },
      { name: 'valid', width: 1, description: '1 when exactly one input bit is high, 0 otherwise' },
    ],
    behavior: [
      'The outputs follow the input straight away — there is no clock, so addr and valid change as soon as data_in changes.',
      'data_in = 1 gives addr = 0, data_in = 2 gives addr = 1, data_in = 4 gives addr = 2, and so on — addr is the position of the single high bit.',
      'If no bit is high, or more than one bit is high, valid is 0 and addr is 0.',
    ],
  }

  let caseLines = ''
  for (let i = 0; i < W; i++) {
    let bits = ''
    for (let b = W - 1; b >= 0; b--) bits += b === i ? '1' : '0'
    caseLines += '            ' + W + '\'b' + bits + ': addr = ' + SELW + '\'d' + i + ';\n'
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] data_in,\n' +
    '    output reg [' + (SELW - 1) + ':0] addr,\n' +
    '    output reg valid\n' +
    ');\n' +
    '    always @* begin\n' +
    '        valid = 1\'b1;\n' +
    '        case (data_in)\n' +
    caseLines +
    '            default: begin addr = ' + SELW + '\'d0; valid = 1\'b0; end\n' +
    '        endcase\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    wire [' + (SELW - 1) + ':0] addr;\n' +
    '    wire valid;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.data_in(data_in), .addr(addr), .valid(valid));\n' +
    '\n' +
    '    initial begin\n' +
    '        data_in = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < ' + W + '; i = i + 1) begin data_in = (1 << i); #1 $display("data_in=%d addr=%d valid=%d", data_in, addr, valid); end\n' +
    '        data_in = 0;\n' +
    '        #1 $display("data_in=%d addr=%d valid=%d", data_in, addr, valid);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genPriorityEncoder(p) {
  const W = p.width
  const SELW = Math.ceil(Math.log2(W))
  const top = 'priority_encoder'

  const spec = {
    title: W + '-bit Priority Encoder',
    summary: 'A ' + W + '-bit priority encoder. It turns a set bit into a binary address, and when several bits are high at once the highest bit wins. valid is 1 when any bit is high; with no bit high, addr is 0 and valid is 0.',
    inputs: [
      { name: 'data_in', width: W, description: 'Input bits — the highest set bit wins' },
    ],
    outputs: [
      { name: 'addr', width: SELW, description: 'Binary address of the highest set bit' },
      { name: 'valid', width: 1, description: '1 when any input bit is high, 0 otherwise' },
    ],
    behavior: [
      'The outputs follow the input straight away — there is no clock, so addr and valid change as soon as data_in changes.',
      'When several bits are high, the highest one wins: data_in = 3 (bits 0 and 1) gives addr = 1, data_in = 5 (bits 0 and 2) gives addr = 2.',
      'If no bit is high, valid is 0 and addr is 0.',
    ],
  }

  let ifLines = ''
  for (let i = W - 1; i >= 0; i--) {
    ifLines += (i === W - 1 ? '        if (data_in[' + i + ']) begin\n' : '        end else if (data_in[' + i + ']) begin\n')
    ifLines += '            addr = ' + SELW + '\'d' + i + '; valid = 1\'b1;\n'
  }
  ifLines += '        end else begin\n'
  ifLines += '            addr = ' + SELW + '\'d0; valid = 1\'b0;\n'
  ifLines += '        end\n'

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] data_in,\n' +
    '    output reg [' + (SELW - 1) + ':0] addr,\n' +
    '    output reg valid\n' +
    ');\n' +
    '    always @* begin\n' +
    ifLines +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    wire [' + (SELW - 1) + ':0] addr;\n' +
    '    wire valid;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.data_in(data_in), .addr(addr), .valid(valid));\n' +
    '\n' +
    '    initial begin\n' +
    '        data_in = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < ' + W + '; i = i + 1) begin data_in = (1 << i) | 1; #1 $display("data_in=%d addr=%d valid=%d", data_in, addr, valid); end\n' +
    '        data_in = 0;\n' +
    '        #1 $display("data_in=%d addr=%d valid=%d", data_in, addr, valid);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genParity(p) {
  const W = p.width
  const top = 'parity_nbit'

  const spec = {
    title: W + '-bit Parity Generator',
    summary: 'A ' + W + '-bit parity generator. odd is 1 when data_in has an odd number of 1 bits, and even is its opposite. It is the block that adds the check bit to a byte before it is sent, so the receiver can tell whether a bit flipped on the way.',
    inputs: [
      { name: 'data_in', width: W, description: 'The data to check' },
    ],
    outputs: [
      { name: 'odd', width: 1, description: '1 when data_in has an odd number of 1 bits' },
      { name: 'even', width: 1, description: '1 when data_in has an even number of 1 bits (the opposite of odd)' },
    ],
    behavior: [
      'The outputs follow the input straight away — there is no clock, so odd and even change as soon as data_in changes.',
      'odd is the XOR of all the input bits; even is its opposite, so odd and even are never 1 at the same time.',
      'data_in = 1 (one 1-bit) gives odd = 1, even = 0; data_in = 3 (two 1-bits) gives odd = 0, even = 1.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] data_in,\n' +
    '    output odd,\n' +
    '    output even\n' +
    ');\n' +
    '    assign odd = ^data_in;\n' +
    '    assign even = ~^data_in;\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    wire odd;\n' +
    '    wire even;\n' +
    '    integer i;\n' +
    '    reg [7:0] vals [0:7];\n' +
    '\n' +
    '    ' + top + ' uut (.data_in(data_in), .odd(odd), .even(even));\n' +
    '\n' +
    '    initial begin\n' +
    '        vals[0] = 0; vals[1] = 1; vals[2] = 2; vals[3] = 3;\n' +
    '        vals[4] = 7; vals[5] = 11; vals[6] = 85; vals[7] = 255;\n' +
    '        data_in = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < 8; i = i + 1) begin data_in = vals[i]; #1 $display("data_in=%d odd=%d even=%d", data_in, odd, even); end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genStack(p) {
  const W = p.width
  const D = p.depth
  const LW = Math.ceil(Math.log2(D + 1))
  const top = 'stack_nbit'

  const spec = {
    title: W + '-bit Stack (' + D + ' words, LIFO)',
    summary: 'A ' + W + '-bit last-in-first-out stack with ' + D + ' words. Push writes data_in on top, pop reads the top back. Full is 1 when the stack holds ' + D + ' words, empty is 1 when it holds none. Push and pop are never used at the same time in this block.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Clears the stack' },
      { name: 'push', width: 1, description: 'Write data_in on top (when not full)' },
      { name: 'pop', width: 1, description: 'Read the top back (when not empty)' },
      { name: 'data_in', width: W, description: 'Data to push' },
    ],
    outputs: [
      { name: 'data_out', width: W, description: 'Top of the stack after a pop' },
      { name: 'full', width: 1, description: '1 when the stack holds ' + D + ' words' },
      { name: 'empty', width: 1, description: '1 when the stack holds no words' },
      { name: 'level', width: LW, description: 'How many words the stack holds' },
    ],
    behavior: [
      'Push and pop happen on the rising clock edge. Push writes data_in at the top and level goes up by 1; pop reads the top into data_out and level goes down by 1.',
      'The last value pushed is the first value popped: push 5, 10, 15, 20, then pop gives 20, 15, 10, 5.',
      'Push when full does nothing; pop when empty does nothing. data_out keeps its last value until the next pop.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: push and pop on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  push,\n' +
    '    input  pop,\n' +
    '    input  [' + (W - 1) + ':0] data_in,\n' +
    '    output reg [' + (W - 1) + ':0] data_out,\n' +
    '    output full,\n' +
    '    output empty,\n' +
    '    output [' + (LW - 1) + ':0] level\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] mem [0:' + (D - 1) + '];\n' +
    '    reg [' + (LW - 1) + ':0] ptr;\n' +
    '    integer i;\n' +
    '\n' +
    '    assign full = (ptr == ' + D + ');\n' +
    '    assign empty = (ptr == 0);\n' +
    '    assign level = ptr;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            for (i = 0; i < ' + D + '; i = i + 1) mem[i] <= ' + W + '\'d0;\n' +
    '            ptr <= ' + LW + '\'d0;\n' +
    '            data_out <= ' + W + '\'d0;\n' +
    '        end else if (push && !full) begin\n' +
    '            mem[ptr] <= data_in;\n' +
    '            ptr <= ptr + 1;\n' +
    '        end else if (pop && !empty) begin\n' +
    '            ptr <= ptr - 1;\n' +
    '            data_out <= mem[ptr - 1];\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, push, pop;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    wire [' + (W - 1) + ':0] data_out;\n' +
    '    wire full, empty;\n' +
    '    wire [' + (LW - 1) + ':0] level;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .push(push), .pop(pop), .data_in(data_in), .data_out(data_out), .full(full), .empty(empty), .level(level));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; push = 0; pop = 0; data_in = 0;\n' +
    '        #12 reset = 0;\n' +
    '        data_in = 5; push = 1; @(posedge clk); #1 push = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        data_in = 10; push = 1; @(posedge clk); #1 push = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        data_in = 15; push = 1; @(posedge clk); #1 push = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        data_in = 20; push = 1; @(posedge clk); #1 push = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        pop = 1; @(posedge clk); #1 pop = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        pop = 1; @(posedge clk); #1 pop = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        pop = 1; @(posedge clk); #1 pop = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        pop = 1; @(posedge clk); #1 pop = 0;\n' +
    '        #1 $display("level=%d data_out=%d full=%d empty=%d", level, data_out, full, empty);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genDualPortRam(p) {
  const W = p.width
  const D = p.depth
  const A = Math.ceil(Math.log2(D))
  const top = 'dual_port_ram'

  const spec = {
    title: W + '-bit Dual-Port RAM (' + D + ' words)',
    summary: 'A ' + W + '-bit RAM with ' + D + ' words and two separate ports: a write port (write_en, write_addr, write_data) and a read port (read_addr, read_data). Write one address and read a different address at the same time — the read is combinational, the write happens on the rising clock edge.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Clears all words to 0' },
      { name: 'write_en', width: 1, description: 'Write when 1' },
      { name: 'write_addr', width: A, description: 'Address to write to' },
      { name: 'write_data', width: W, description: 'Data to write' },
      { name: 'read_addr', width: A, description: 'Address to read from' },
    ],
    outputs: [
      { name: 'read_data', width: W, description: 'Contents at read_addr' },
    ],
    behavior: [
      'Write is synchronous: on the rising clock edge, when write_en is 1, the word at write_addr becomes write_data.',
      'Read is combinational: read_data is the contents at read_addr straight away, with no clock.',
      'The two ports are independent — write to one address while reading another in the same cycle, and the read still shows the old value at its own address.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked write, combinational read',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  write_en,\n' +
    '    input  [' + (A - 1) + ':0] write_addr,\n' +
    '    input  [' + (W - 1) + ':0] write_data,\n' +
    '    input  [' + (A - 1) + ':0] read_addr,\n' +
    '    output [' + (W - 1) + ':0] read_data\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] mem [0:' + (D - 1) + '];\n' +
    '    integer i;\n' +
    '\n' +
    '    assign read_data = mem[read_addr];\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            for (i = 0; i < ' + D + '; i = i + 1) mem[i] <= ' + W + '\'d0;\n' +
    '        end else if (write_en) begin\n' +
    '            mem[write_addr] <= write_data;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, write_en;\n' +
    '    reg [' + (A - 1) + ':0] write_addr;\n' +
    '    reg [' + (W - 1) + ':0] write_data;\n' +
    '    reg [' + (A - 1) + ':0] read_addr;\n' +
    '    wire [' + (W - 1) + ':0] read_data;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .write_en(write_en), .write_addr(write_addr), .write_data(write_data), .read_addr(read_addr), .read_data(read_data));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; write_en = 0; write_addr = 0; write_data = 0; read_addr = 0;\n' +
    '        #12 reset = 0;\n' +
    '        write_en = 1; write_addr = 0; write_data = 5; @(posedge clk); #1 write_en = 0;\n' +
    '        #1 $display("read_addr=%d read_data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 1; write_data = 10; @(posedge clk); #1 write_en = 0;\n' +
    '        read_addr = 1; #1 $display("read_addr=%d read_data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 2; write_data = 15; @(posedge clk); #1 write_en = 0;\n' +
    '        read_addr = 2; #1 $display("read_addr=%d read_data=%d", read_addr, read_data);\n' +
    '        write_en = 1; write_addr = 3; write_data = 20; read_addr = 0; @(posedge clk); #1 write_en = 0;\n' +
    '        #1 $display("read_addr=%d read_data=%d", read_addr, read_data);\n' +
    '        read_addr = 3; #1 $display("read_addr=%d read_data=%d", read_addr, read_data);\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genCrc(p) {
  const W = p.width
  const POLY = 7 & ((1 << W) - 1)
  const top = 'crc_nbit'

  const spec = {
    title: W + '-bit CRC Generator',
    summary: 'A ' + W + '-bit CRC (cyclic redundancy check) generator. It works out a check value for data_in: feed the data and the check value out, and the receiver works out the same check value — if they differ, a bit flipped on the way. Polynomial x^' + W + ' + x^2 + x + 1 (low bits ' + POLY + '), starting value 0.',
    inputs: [
      { name: 'data_in', width: W, description: 'The data to check' },
    ],
    outputs: [
      { name: 'crc', width: W, description: 'Check value for data_in' },
    ],
    behavior: [
      'The check value follows the input straight away — there is no clock, so crc changes as soon as data_in changes.',
      'crc is worked out bit by bit, most significant bit first, with the polynomial x^' + W + ' + x^2 + x + 1.',
      'data_in = 0 gives crc = 0; data_in = 1 gives crc = 7. The same data always gives the same check value.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Combinational: no clock, no reset',
    ]) +
    'module ' + top + ' (\n' +
    '    input  [' + (W - 1) + ':0] data_in,\n' +
    '    output reg [' + (W - 1) + ':0] crc\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] crc_tmp;\n' +
    '    reg fb;\n' +
    '    integer i;\n' +
    '\n' +
    '    always @* begin\n' +
    '        crc_tmp = ' + W + '\'d0;\n' +
    '        for (i = 0; i < ' + W + '; i = i + 1) begin\n' +
    '            fb = crc_tmp[' + (W - 1) + '] ^ data_in[' + (W - 1) + ' - i];\n' +
    '            crc_tmp = {crc_tmp[' + (W - 2) + ':0], 1\'b0};\n' +
    '            if (fb) crc_tmp = crc_tmp ^ ' + W + '\'d' + POLY + ';\n' +
    '        end\n' +
    '        crc = crc_tmp;\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg [' + (W - 1) + ':0] data_in;\n' +
    '    wire [' + (W - 1) + ':0] crc;\n' +
    '    integer i;\n' +
    '    reg [7:0] vals [0:7];\n' +
    '\n' +
    '    ' + top + ' uut (.data_in(data_in), .crc(crc));\n' +
    '\n' +
    '    initial begin\n' +
    '        vals[0] = 0; vals[1] = 1; vals[2] = 2; vals[3] = 3;\n' +
    '        vals[4] = 165; vals[5] = 60; vals[6] = 255; vals[7] = 85;\n' +
    '        data_in = 0;\n' +
    '        #1;\n' +
    '        for (i = 0; i < 8; i = i + 1) begin data_in = vals[i]; #1 $display("data_in=%d crc=%d", data_in, crc); end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genFreqDivider(p) {
  const D = p.divide
  const CW = Math.ceil(Math.log2(D))
  const top = 'freq_divider'

  const spec = {
    title: 'Frequency Divider (divide by ' + D + ')',
    summary: 'A frequency divider that turns the input clock into a slower square-wave clock at the input frequency divided by ' + D + '. The output is a 50% duty-cycle clock (for even divide values): it is high for the first half of each count and low for the second half. Unlike the Clock Divider, which gives a 1-clock tick pulse, this gives a real clock you can feed to another block.',
    inputs: [
      { name: 'clk', width: 1, description: 'Input clock' },
      { name: 'reset', width: 1, description: 'Resets the counter to 0' },
    ],
    outputs: [
      { name: 'clk_out', width: 1, description: 'Divided clock, 50% duty cycle for even divide values' },
      { name: 'count', width: CW, description: 'Current count, 0 to ' + (D - 1) },
    ],
    behavior: [
      'count goes 0, 1, 2, ... up to ' + (D - 1) + ', then wraps back to 0, one step per input clock.',
      'clk_out is 1 while count is in the first half of the count (' + Math.floor(D / 2) + ' clocks) and 0 for the second half, so the output period is ' + D + ' input clocks.',
      'For odd divide values the duty cycle is not exactly 50% — the high half is ' + Math.floor(D / 2) + ' clocks out of ' + D + '.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: counter on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    output clk_out,\n' +
    '    output reg [' + (CW - 1) + ':0] count\n' +
    ');\n' +
    '    assign clk_out = (count < ' + D + ' / 2);\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            count <= ' + CW + '\'d0;\n' +
    '        end else if (count == ' + D + ' - 1) begin\n' +
    '            count <= ' + CW + '\'d0;\n' +
    '        end else begin\n' +
    '            count <= count + 1;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset;\n' +
    '    wire clk_out;\n' +
    '    wire [' + (CW - 1) + ':0] count;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .clk_out(clk_out), .count(count));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1;\n' +
    '        #12 reset = 0;\n' +
    '        for (i = 0; i < 16; i = i + 1) begin\n' +
    '            @(posedge clk); #1 $display("count=%d clk_out=%d", count, clk_out);\n' +
    '        end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genPulseGenerator(p) {
  const PW = p.pulse_width
  const CW = Math.max(1, Math.ceil(Math.log2(PW)))
  const top = 'pulse_generator'

  const spec = {
    title: 'Pulse Generator (' + PW + '-clock pulse)',
    summary: 'A one-shot pulse generator. A rising edge on trigger starts a pulse on the output that lasts exactly ' + PW + ' clocks, then goes low. Holding trigger high does not retrigger it — trigger must go low and high again for the next pulse.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Clears the pulse and the counter' },
      { name: 'trigger', width: 1, description: 'Rising edge starts a pulse' },
    ],
    outputs: [
      { name: 'pulse', width: 1, description: 'High for ' + PW + ' clocks after a trigger' },
    ],
    behavior: [
      'A rising edge on trigger starts the pulse: pulse goes high on the next clock edge and stays high for ' + PW + ' clocks.',
      'After ' + PW + ' clocks pulse goes low and the generator is idle again, ready for the next trigger.',
      'Holding trigger high does not start another pulse — only a new rising edge does.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: one-shot on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  trigger,\n' +
    '    output reg pulse\n' +
    ');\n' +
    '    reg active;\n' +
    '    reg trigger_prev;\n' +
    '    reg [' + (CW - 1) + ':0] counter;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            active <= 1\'b0;\n' +
    '            trigger_prev <= 1\'b0;\n' +
    '            counter <= ' + CW + '\'d0;\n' +
    '            pulse <= 1\'b0;\n' +
    '        end else begin\n' +
    '            trigger_prev <= trigger;\n' +
    '            if (trigger && !trigger_prev && !active) begin\n' +
    '                active <= 1\'b1;\n' +
    '                counter <= ' + CW + '\'d0;\n' +
    '                pulse <= 1\'b1;\n' +
    '            end else if (active) begin\n' +
    '                if (counter == ' + PW + ' - 1) begin\n' +
    '                    active <= 1\'b0;\n' +
    '                    pulse <= 1\'b0;\n' +
    '                end else begin\n' +
    '                    counter <= counter + 1;\n' +
    '                end\n' +
    '            end\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset, trigger;\n' +
    '    wire pulse;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .trigger(trigger), .pulse(pulse));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; trigger = 0;\n' +
    '        #12 reset = 0;\n' +
    '        for (i = 0; i < 2; i = i + 1) begin\n' +
    '            trigger = 1;\n' +
    '            repeat (6) begin @(posedge clk); #1 $display("pulse=%d", pulse); trigger = 0; end\n' +
    '        end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genDigitalClock(p) {
  const CPS = p.clocks_per_second
  const DW = Math.max(1, Math.ceil(Math.log2(CPS)))
  const top = 'digital_clock'

  const spec = {
    title: 'Digital Clock (' + CPS + ' clock' + (CPS === 1 ? '' : 's') + ' per second)',
    summary: 'A 24-hour digital clock. It counts hours, minutes and seconds from the clock input: every ' + CPS + ' clock' + (CPS === 1 ? '' : 's') + ' is one second. Seconds roll over at 59 into minutes, minutes roll over at 59 into hours, and hours roll over at 23 back to 0.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock — ' + CPS + ' clocks make one second' },
      { name: 'reset', width: 1, description: 'Resets the time to 00:00:00' },
    ],
    outputs: [
      { name: 'hours', width: 5, description: 'Hours, 0 to 23' },
      { name: 'minutes', width: 6, description: 'Minutes, 0 to 59' },
      { name: 'seconds', width: 6, description: 'Seconds, 0 to 59' },
    ],
    behavior: [
      'Every ' + CPS + ' clock' + (CPS === 1 ? '' : 's') + ' is one second: seconds goes up by 1.',
      'Seconds 59 rolls over to 0 and minutes goes up by 1; minutes 59 rolls over to 0 and hours goes up by 1; hours 23 rolls over to 0.',
      'Reset sets the time to 00:00:00.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: time advances on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    output reg [4:0] hours,\n' +
    '    output reg [5:0] minutes,\n' +
    '    output reg [5:0] seconds\n' +
    ');\n' +
    '    reg [' + (DW - 1) + ':0] div_count;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            div_count <= ' + DW + '\'d0;\n' +
    '            hours <= 5\'d0;\n' +
    '            minutes <= 6\'d0;\n' +
    '            seconds <= 6\'d0;\n' +
    '        end else if (div_count == ' + CPS + ' - 1) begin\n' +
    '            div_count <= ' + DW + '\'d0;\n' +
    '            if (seconds == 59) begin\n' +
    '                seconds <= 6\'d0;\n' +
    '                if (minutes == 59) begin\n' +
    '                    minutes <= 6\'d0;\n' +
    '                    if (hours == 23) hours <= 5\'d0;\n' +
    '                    else hours <= hours + 1;\n' +
    '                end else begin\n' +
    '                    minutes <= minutes + 1;\n' +
    '                end\n' +
    '            end else begin\n' +
    '                seconds <= seconds + 1;\n' +
    '            end\n' +
    '        end else begin\n' +
    '            div_count <= div_count + 1;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset;\n' +
    '    wire [4:0] hours;\n' +
    '    wire [5:0] minutes;\n' +
    '    wire [5:0] seconds;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .hours(hours), .minutes(minutes), .seconds(seconds));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1;\n' +
    '        #12 reset = 0;\n' +
    '        for (i = 0; i < 125; i = i + 1) begin\n' +
    '            @(posedge clk); #1 $display("hours=%d minutes=%d seconds=%d", hours, minutes, seconds);\n' +
    '        end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
function genPwmDeadtime(p) {
  const W = p.width
  const DT = p.dead_time
  const DTW = Math.ceil(Math.log2(DT + 1))
  const DUTY = 1 << (W - 1)
  const top = 'pwm_deadtime'

  const spec = {
    title: W + '-bit PWM with Dead-Time (' + DT + '-clock dead-time)',
    summary: 'A PWM generator with dead-time for driving a half-bridge (motor driver, power converter). It gives two complementary outputs, pwm_h and pwm_l: when one turns off, the other waits ' + DT + ' clocks before turning on, so the two are never on at the same time and the bridge never short-circuits. Unlike the plain PWM, which gives one output, this gives the pair a power stage needs.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Clears the counter and both outputs' },
      { name: 'duty', width: W, description: 'Compare value — pwm is high while the counter is below duty' },
    ],
    outputs: [
      { name: 'pwm_h', width: 1, description: 'High-side output' },
      { name: 'pwm_l', width: 1, description: 'Low-side output, the complement with dead-time' },
    ],
    behavior: [
      'A free-running counter goes 0, 1, 2, ... up to ' + ((1 << W) - 1) + ', then wraps. The ideal PWM is high while the counter is below duty.',
      'pwm_h turns on ' + DT + ' clocks after the ideal PWM rises, and turns off the moment it falls. pwm_l turns on ' + DT + ' clocks after the ideal PWM falls, and turns off the moment it rises.',
      'pwm_h and pwm_l are never 1 at the same time — that is the whole point of the dead-time.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: counter and dead-time on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  [' + (W - 1) + ':0] duty,\n' +
    '    output pwm_h,\n' +
    '    output pwm_l\n' +
    ');\n' +
    '    reg [' + (W - 1) + ':0] counter;\n' +
    '    reg pwm_h_r, pwm_l_r;\n' +
    '    reg [' + (DTW - 1) + ':0] dt_count;\n' +
    '    reg raw_prev;\n' +
    '    wire pwm_raw = (counter < duty);\n' +
    '\n' +
    '    assign pwm_h = pwm_h_r;\n' +
    '    assign pwm_l = pwm_l_r;\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            counter <= ' + W + '\'d0;\n' +
    '            pwm_h_r <= 1\'b0;\n' +
    '            pwm_l_r <= 1\'b0;\n' +
    '            dt_count <= ' + DTW + '\'d0;\n' +
    '            raw_prev <= 1\'b0;\n' +
    '        end else begin\n' +
    '            counter <= counter + 1;\n' +
    '            raw_prev <= pwm_raw;\n' +
    '            if (pwm_raw && !raw_prev) begin\n' +
    '                pwm_l_r <= 1\'b0;\n' +
    '                dt_count <= ' + DTW + '\'d1;\n' +
    '            end else if (!pwm_raw && raw_prev) begin\n' +
    '                pwm_h_r <= 1\'b0;\n' +
    '                dt_count <= ' + DTW + '\'d1;\n' +
    '            end else if (dt_count != 0) begin\n' +
    '                if (dt_count == ' + DT + ') begin\n' +
    '                    dt_count <= ' + DTW + '\'d0;\n' +
    '                    if (pwm_raw) pwm_h_r <= 1\'b1;\n' +
    '                    else pwm_l_r <= 1\'b1;\n' +
    '                end else begin\n' +
    '                    dt_count <= dt_count + 1;\n' +
    '                end\n' +
    '            end\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset;\n' +
    '    reg [' + (W - 1) + ':0] duty;\n' +
    '    wire pwm_h, pwm_l;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .duty(duty), .pwm_h(pwm_h), .pwm_l(pwm_l));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; duty = ' + DUTY + ';\n' +
    '        #12 reset = 0;\n' +
    '        for (i = 0; i < 32; i = i + 1) begin\n' +
    '            @(posedge clk); #1 $display("pwm_h=%d pwm_l=%d", pwm_h, pwm_l);\n' +
    '        end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genSevenSegMux(p) {
  const ND = p.num_digits
  const CPD = p.clocks_per_digit
  const DW = Math.max(1, Math.ceil(Math.log2(ND)))
  const CW = Math.max(1, Math.ceil(Math.log2(CPD)))
  const top = 'seven_seg_mux'

  const spec = {
    title: 'Seven-Segment Multiplexing (' + ND + ' digits)',
    summary: 'A multiplexed 7-segment display driver for ' + ND + ' digits. It shows one digit at a time, cycling through them fast enough that the eye sees all ' + ND + ' digits lit at once. Each digit is shown for ' + CPD + ' clocks, then the next digit. The digit values come in as one packed input, 4 bits per digit, lowest digit first.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Resets the digit counter to digit 0' },
      { name: 'digits_in', width: ND * 4, description: 'Packed digit values, 4 bits per digit, digit 0 in the lowest 4 bits' },
    ],
    outputs: [
      { name: 'seg', width: 7, description: 'Segment pattern for the currently shown digit' },
      { name: 'digit_sel', width: ND, description: 'One-hot — which digit is currently shown' },
    ],
    behavior: [
      'The driver cycles through the digits in order: digit 0, digit 1, ... digit ' + (ND - 1) + ', then back to digit 0.',
      'Each digit is shown for ' + CPD + ' clocks. seg is the 7-segment pattern for that digit\'s value, and digit_sel has one bit high — the bit for the digit being shown.',
      'Only one digit is ever selected at a time, so a real display would need only one set of segment drivers for all ' + ND + ' digits.',
    ],
  }

  const GLYPHS = [0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F, 0x77, 0x7C, 0x39, 0x5E, 0x79, 0x71]
  const DIGIT_VALS = [2, 5, 1, 0, 3, 7, 9, 4]
  const vals = DIGIT_VALS.slice(0, ND)
  let packed = 0
  for (let d = ND - 1; d >= 0; d--) packed = (packed << 4) | vals[d]
  const packedHex = packed.toString(16).toUpperCase()

  let digitValLines = ''
  for (let d = 0; d < ND; d++) {
    digitValLines += '            ' + DW + '\'d' + d + ': digit_val = digits_in[' + (d * 4 + 3) + ':' + (d * 4) + '];\n'
  }
  let glyphLines = ''
  for (let g = 0; g < 16; g++) {
    const bits = GLYPHS[g].toString(2).padStart(7, '0')
    glyphLines += '            4\'d' + g + ': seg = 7\'b' + bits + ';\n'
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: digit cycling on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    input  [' + (ND * 4 - 1) + ':0] digits_in,\n' +
    '    output reg [6:0] seg,\n' +
    '    output reg [' + (ND - 1) + ':0] digit_sel\n' +
    ');\n' +
    '    reg [' + (DW - 1) + ':0] digit_idx;\n' +
    '    reg [' + (CW - 1) + ':0] clk_count;\n' +
    '    reg [3:0] digit_val;\n' +
    '\n' +
    '    always @* begin\n' +
    '        digit_sel = ' + ND + '\'d0;\n' +
    '        digit_sel[digit_idx] = 1\'b1;\n' +
    '    end\n' +
    '\n' +
    '    always @* begin\n' +
    '        case (digit_idx)\n' +
    digitValLines +
    '            default: digit_val = digits_in[3:0];\n' +
    '        endcase\n' +
    '    end\n' +
    '\n' +
    '    always @* begin\n' +
    '        case (digit_val)\n' +
    glyphLines +
    '            default: seg = 7\'b0000000;\n' +
    '        endcase\n' +
    '    end\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            digit_idx <= ' + DW + '\'d0;\n' +
    '            clk_count <= ' + CW + '\'d0;\n' +
    '        end else if (clk_count == ' + CPD + ' - 1) begin\n' +
    '            clk_count <= ' + CW + '\'d0;\n' +
    '            if (digit_idx == ' + ND + ' - 1) digit_idx <= ' + DW + '\'d0;\n' +
    '            else digit_idx <= digit_idx + 1;\n' +
    '        end else begin\n' +
    '            clk_count <= clk_count + 1;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const cycles = ND * CPD * 2
  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset;\n' +
    '    reg [' + (ND * 4 - 1) + ':0] digits_in;\n' +
    '    wire [6:0] seg;\n' +
    '    wire [' + (ND - 1) + ':0] digit_sel;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .digits_in(digits_in), .seg(seg), .digit_sel(digit_sel));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1; digits_in = ' + (ND * 4) + '\'h' + packedHex + ';\n' +
    '        #12 reset = 0;\n' +
    '        for (i = 0; i < ' + cycles + '; i = i + 1) begin\n' +
    '            @(posedge clk); #1 $display("sel=%d seg=%d", digit_sel, seg);\n' +
    '        end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}

function genLedDriver(p) {
  const N = p.num_leds
  const CPS = p.clocks_per_step
  const PW = Math.max(1, Math.ceil(Math.log2(N)))
  const CW = Math.max(1, Math.ceil(Math.log2(CPS)))
  const top = 'led_driver'

  const spec = {
    title: 'LED Driver (' + N + ' LEDs, chaser)',
    summary: 'A chasing LED driver for ' + N + ' LEDs. One LED is lit at a time, and the lit LED walks across the bank and back again — 0, 1, 2, ... ' + (N - 1) + ', ' + (N - 2) + ', ... 1, 0, 1, ... — like a running light. Each position is shown for ' + CPS + ' clocks.',
    inputs: [
      { name: 'clk', width: 1, description: 'Clock' },
      { name: 'reset', width: 1, description: 'Resets the lit LED to position 0' },
    ],
    outputs: [
      { name: 'leds', width: N, description: 'One-hot — the currently lit LED' },
    ],
    behavior: [
      'The lit LED moves one position every ' + CPS + ' clocks.',
      'At the top end (LED ' + (N - 1) + ') it turns around and walks back down; at the bottom end (LED 0) it turns around and walks back up.',
      'Only one LED is ever lit at a time.',
    ],
  }

  const verilog_code =
    header([
      'ChipTwin generated design',
      'Design: ' + spec.title,
      'Clocked: position moves on the rising clock edge',
    ]) +
    'module ' + top + ' (\n' +
    '    input  clk,\n' +
    '    input  reset,\n' +
    '    output reg [' + (N - 1) + ':0] leds\n' +
    ');\n' +
    '    reg [' + (PW - 1) + ':0] pos;\n' +
    '    reg dir;\n' +
    '    reg [' + (CW - 1) + ':0] clk_count;\n' +
    '\n' +
    '    always @* begin\n' +
    '        leds = ' + N + '\'d0;\n' +
    '        leds[pos] = 1\'b1;\n' +
    '    end\n' +
    '\n' +
    '    always @(posedge clk or posedge reset) begin\n' +
    '        if (reset) begin\n' +
    '            pos <= ' + PW + '\'d0;\n' +
    '            dir <= 1\'b0;\n' +
    '            clk_count <= ' + CW + '\'d0;\n' +
    '        end else if (clk_count == ' + CPS + ' - 1) begin\n' +
    '            clk_count <= ' + CW + '\'d0;\n' +
    '            if (dir == 1\'b0) begin\n' +
    '                if (pos == ' + (N - 1) + ') begin dir <= 1\'b1; pos <= pos - 1; end\n' +
    '                else pos <= pos + 1;\n' +
    '            end else begin\n' +
    '                if (pos == 0) begin dir <= 1\'b0; pos <= pos + 1; end\n' +
    '                else pos <= pos - 1;\n' +
    '            end\n' +
    '        end else begin\n' +
    '            clk_count <= clk_count + 1;\n' +
    '        end\n' +
    '    end\n' +
    'endmodule\n'

  const cycles = (2 * (N - 1) + 1) * CPS
  const testbench_code = 'module testbench;\n' +
    '    reg clk, reset;\n' +
    '    wire [' + (N - 1) + ':0] leds;\n' +
    '    integer i;\n' +
    '\n' +
    '    ' + top + ' uut (.clk(clk), .reset(reset), .leds(leds));\n' +
    '\n' +
    '    initial clk = 0;\n' +
    '    always #5 clk = ~clk;\n' +
    '\n' +
    '    initial begin\n' +
    '        reset = 1;\n' +
    '        #12 reset = 0;\n' +
    '        for (i = 0; i < ' + cycles + '; i = i + 1) begin\n' +
    '            @(posedge clk); #1 $display("leds=%d", leds);\n' +
    '        end\n' +
    '        $finish;\n' +
    '    end\n' +
    'endmodule\n'

  return { top_module: top, spec, verilog_code, testbench_code }
}
const GENERATORS = {
  counter: genCounter,
  threshold_alarm: genThresholdAlarm,
  pwm: genPwm,
  traffic_light: genTrafficLight,
  shift_register: genShiftRegister,
  debouncer: genDebouncer,
    seven_seg: genSevenSeg,
      uart_tx: genUartTx,
        edge_detector: genEdgeDetector,
          clock_divider: genClockDivider,
  updown_counter: genUpDownCounter,
  comparator: genComparator,
    fifo: genFifo,
      fifo: genFifo,
  spi_master: genSpiMaster,
  adder: genAdder,
  subtractor: genSubtractor,
  alu: genAlu,
    multiplier: genMultiplier,
  divider: genDivider,
  barrel_shifter: genBarrelShifter,  
  register_file: genRegisterFile,
  ram: genRam,
  rom: genRom, 
  uart_rx: genUartRx,
  spi_slave: genSpiSlave,
  i2c_master: genI2cMaster, 
  i2c_slave: genI2cSlave,
  timer: genTimer,
  watchdog: genWatchdog, 
   mux: genMux,
  demux: genDemux,
  decoder: genDecoder,
   encoder: genEncoder,
  priority_encoder: genPriorityEncoder,
  parity: genParity,
  stack: genStack,
  dual_port_ram: genDualPortRam,
  crc: genCrc,
   freq_divider: genFreqDivider,
  pulse_generator: genPulseGenerator,
  digital_clock: genDigitalClock,
   pwm_deadtime: genPwmDeadtime,
  seven_seg_mux: genSevenSegMux,
  led_driver: genLedDriver,
}

export function generateDesign(templateId, rawParams) {
  const template = TEMPLATES.find((t) => t.id === templateId)
  if (!template) return { error: `Unknown template "${templateId}"` }

  const params = {}
  for (const def of template.params) {
    const raw = rawParams ? rawParams[def.key] : undefined
    const value = parseInt(raw === undefined || raw === '' ? def.default : raw, 10)
    if (isNaN(value) || value < def.min || value > def.max) {
      return { error: `${def.label} must be a whole number between ${def.min} and ${def.max}` }
    }
    params[def.key] = value
  }

  if (templateId === 'threshold_alarm') {
    const maxVal = 2 ** params.width - 1
    if (params.threshold > maxVal - 1) {
      return {
        error: `With ${params.width} bits the largest value is ${maxVal}, so the threshold must be at most ${maxVal - 1} (otherwise the alarm could never trigger).`,
      }
    }
  }
   if (templateId === 'timer') {
    if (params.period > 2 ** params.width) {
      return {
        error: `With ${params.width} bits the count can only reach ${2 ** params.width - 1}, so the period must be at most ${2 ** params.width} (otherwise the timer could never time out).`,
      }
    }
  }

  if (templateId === 'watchdog') {
    if (params.timeout_cycles >= 2 ** params.width) {
      return {
        error: `With ${params.width} bits the count can only reach ${2 ** params.width - 1}, so the timeout must be at most ${2 ** params.width - 1} (otherwise the watchdog could never fire).`,
      }
    }
  }
   if (templateId === 'mux') {
    if (params.num_inputs * 5 > 2 ** params.width - 1) {
      return {
        error: `With ${params.width} bits the test values (5, 10, 15...) only fit up to ${2 ** params.width - 1}, so ${params.num_inputs} inputs need a wider mux or fewer inputs.`,
      }
    }
  }

    const design = GENERATORS[templateId](params)
  design.spec.template = templateId
  design.spec.params = params
  design.spec.top_module = design.top_module
  return design
}