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