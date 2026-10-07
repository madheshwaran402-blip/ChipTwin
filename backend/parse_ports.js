export function parsePorts(verilogCode, topModule) {
  // Find the target module's port list block
  const moduleRegex = new RegExp(`module\\s+${topModule}\\s*\\(([\\s\\S]*?)\\);`, 'm')
  const match = verilogCode.match(moduleRegex)
  if (!match) return []

  const portBlock = match[1]
  const ports = []

  // Matches lines like: input clk, input [7:0] a, output reg [3:0] count
  const portLineRegex = /(input|output|inout)\s+(reg\s+|wire\s+)?(\[\s*\d+\s*:\s*\d+\s*\])?\s*(\w+)/g
  let m
  while ((m = portLineRegex.exec(portBlock)) !== null) {
    const direction = m[1]
    const rangeStr = m[3]
    const name = m[4]

    let width = 1
    if (rangeStr) {
      const rangeMatch = rangeStr.match(/\[\s*(\d+)\s*:\s*(\d+)\s*\]/)
      if (rangeMatch) {
        width = Math.abs(parseInt(rangeMatch[1], 10) - parseInt(rangeMatch[2], 10)) + 1
      }
    }

    ports.push({ name, direction, width })
  }

  return ports
}