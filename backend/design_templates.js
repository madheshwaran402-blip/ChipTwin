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

    const design = GENERATORS[templateId](params)
  design.spec.template = templateId
  design.spec.params = params
  design.spec.top_module = design.top_module
  return design
}