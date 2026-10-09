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

const GENERATORS = {
  counter: genCounter,
  threshold_alarm: genThresholdAlarm,
  pwm: genPwm,
  traffic_light: genTrafficLight,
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

  return GENERATORS[templateId](params)
}