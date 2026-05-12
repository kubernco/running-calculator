// Simple calculator
const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Usage: node index.js <expression>');
  console.log('Example: node index.js "5 + 3"');
  process.exit(1);
}

const expression = args.join(' ');
// Simple parser: expects "number operator number" with spaces
const parts = expression.split(' ');
if (parts.length !== 3) {
  console.log('Invalid expression. Please use format: <number> <operator> <number>');
  process.exit(1);
}

const [leftStr, op, rightStr] = parts;
const left = parseFloat(leftStr);
const right = parseFloat(rightStr);

if (isNaN(left) || isNaN(right)) {
  console.log('Both operands must be numbers');
  process.exit(1);
}

let result;
switch (op) {
  case '+':
    result = left + right;
    break;
  case '-':
    result = left - right;
    break;
  case '*':
    result = left * right;
    break;
  case '/':
    if (right === 0) {
      console.log('Error: Division by zero');
      process.exit(1);
    }
    result = left / right;
    break;
  default:
    console.log('Unsupported operator. Use +, -, *, or /');
    process.exit(1);
}

console.log(`${left} ${op} ${right} = ${result}`);

