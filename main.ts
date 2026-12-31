const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputFiles = fs.readdirSync(inputDir).filter((name) => name.endsWith('.in'));
if (inputFiles.length !== 1) {
  throw new Error('Expected exactly one .in file');
}

const inputName = inputFiles[0];
const input = fs.readFileSync(path.join(inputDir, inputName));
const size = input.length;
const hasFinalLF = size > 0 && input[size - 1] === 0x0a;
const outputSize = size + Number(size > 0 && !hasFinalLF);
const output = Buffer.alloc(outputSize);
let written = 0;

if (size > 0) {
  // A terminal LF ends the last line; it does not start another empty line.
  let lineEnd = size - Number(hasFinalLF);
  for (let i = lineEnd - 1; i >= 0; i--) {
    if (input[i] !== 0x0a) continue;

    const lineStart = i + 1;
    const lineLength = lineEnd - lineStart;
    // Empty lines need only their LF, not a Buffer.copy call.
    if (lineLength > 0) input.copy(output, written, lineStart, lineEnd);
    written += lineLength;
    output[written++] = 0x0a;
    lineEnd = i;
  }

  // The first input line is the last output line, even when it is empty.
  if (lineEnd > 0) input.copy(output, written, 0, lineEnd);
  written += lineEnd;
  output[written++] = 0x0a;
}

fs.mkdirSync(outputDir, { recursive: true });
// Synchronous writing also creates the required file for empty input.
fs.writeFileSync(path.join(outputDir, inputName.slice(0, -3) + '.out'), output);
