// Each tool has a link that the visitor can save or revisit with Back.
const get = id => document.getElementById(id);
const panels = document.querySelectorAll('[data-tool]');
const toolLinks = document.querySelectorAll('[data-link]');

function showTool() {
  const hash = location.hash.slice(1);
  // Using the skip link should not change the selected calculator.
  if (hash === 'main' && document.querySelector('[data-link][aria-current]')) return;
  const active = ['ohm', 'vectors', 'bases'].includes(hash) ? hash : 'ohm';
  for (const panel of panels) panel.hidden = panel.dataset.tool !== active;
  for (const link of toolLinks) {
    if (link.dataset.link === active) {
      link.setAttribute('aria-current', 'true');
      document.title = link.textContent.trim() + ' | Harold Darku';
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

window.addEventListener('hashchange', showTool);
showTool();

// Use ordinary decimals for revision examples and scientific notation for extremes.
function format(value) {
  if (value === 0) return '0';
  if (Math.abs(value) < 0.01 || Math.abs(value) >= 1e8) return value.toExponential(3);
  return String(Number(value.toFixed(2)));
}

function equals(value) {
  return Number(format(value)) === value ? '=' : '≈';
}

function bindForm(name, update) {
  const form = get(name + '-form');
  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  // Reset values are restored after the reset event has fired.
  form.addEventListener('reset', () => requestAnimationFrame(update));
  update();
}

function clearError(name) {
  const form = get(name + '-form');
  for (const input of form.querySelectorAll('[aria-invalid]')) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
  }
  get(name + '-error').textContent = '';
  get(name + '-result').classList.remove('invalid');
}

function showError(name, input, message) {
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-errormessage', name + '-error');
  get(name + '-error').textContent = message;
  get(name + '-result').classList.add('invalid');
}

function firstInvalid(name) {
  const fields = get(name + '-form').querySelectorAll('input:not(:disabled)');
  for (const input of fields) {
    if (!input.validity.valid) {
      const range = input.id === 'angle' ? '−360 to 360 degrees' : '0 to 1,000,000,000';
      showError(name, input, 'Enter a number from ' + range + '.');
      return true;
    }
  }
  return false;
}

// Ohm’s law for a single resistor. Each solution starts with V = IR.
const quantities = {
  current: { title: 'Current', unit: 'A', formula: 'I = V ÷ R',
    note: 'At a fixed voltage, doubling the resistance halves the current.' },
  voltage: { title: 'Voltage', unit: 'V', formula: 'V = I × R',
    note: 'At a fixed resistance, doubling the current doubles the voltage.' },
  resistance: { title: 'Resistance', unit: 'Ω', formula: 'R = V ÷ I',
    note: 'At a fixed voltage, a larger current means a smaller resistance.' }
};

function solveOhm(target, voltage, current, resistance) {
  if (target === 'current') return voltage / resistance;
  if (target === 'voltage') return current * resistance;
  return voltage / current;
}

function updateOhm() {
  clearError('ohm');
  const target = get('unknown').value;
  for (const key of Object.keys(quantities)) {
    const field = get(key);
    field.disabled = key === target;
    field.closest('.field').hidden = field.disabled;
  }
  if (firstInvalid('ohm')) return;
  const v = get('voltage').valueAsNumber;
  const i = get('current').valueAsNumber;
  const r = get('resistance').valueAsNumber;
  if (target === 'current' && r === 0) {
    return showError('ohm', get('resistance'), 'Use a resistance above zero. Current cannot be found by dividing by zero.');
  }
  if (target === 'resistance' && i === 0) {
    return showError('ohm', get('current'), 'Use a current above zero. Resistance cannot be found by dividing by zero.');
  }
  const answer = solveOhm(target, v, i, r);
  if (!Number.isFinite(answer)) {
    return showError('ohm', get(target === 'current' ? 'resistance' : 'current'), 'This result is too large. Enter a larger divisor.');
  }
  // Carry the result forward if the visitor changes which value to solve for.
  if (answer <= Number(get(target).max)) get(target).value = String(Number(answer.toPrecision(14)));
  const info = quantities[target];
  const steps = { current: v + ' ÷ ' + r, voltage: i + ' × ' + r, resistance: v + ' ÷ ' + i };
  const known = Object.keys(quantities).filter(key => key !== target);
  get('ohm-answer').setAttribute('for', known.join(' '));
  get('solved-name').textContent = info.title;
  get('ohm-answer').value = format(answer) + ' ' + info.unit;
  get('ohm-equation').textContent = info.formula + ' = ' + steps[target] +
    ' ' + equals(answer) + ' ' + format(answer) + ' ' + info.unit;
  get('ohm-explanation').textContent = info.note;
}
bindForm('ohm', updateOhm);

// Convert the entered angle to the usual anticlockwise angle from +x.
// Sine and cosine are swapped when measuring clockwise from +y.
function resolveForce(magnitude, angle, reference) {
  const degrees = reference === 'x' ? angle : 90 - angle;
  const radians = degrees * Math.PI / 180;
  const clean = n => Math.abs(n) < 1e-14 ? 0 : Number(n.toPrecision(15));
  return { x: magnitude * clean(Math.cos(radians)),
    y: magnitude * clean(Math.sin(radians)), degrees };
}

function drawVector(force, angle, reference, components) {
  const originX = 160, originY = 112, length = 88;
  const dx = force ? length * components.x / force : 0;
  // On an SVG screen the vertical coordinate increases downwards.
  const dy = force ? -length * components.y / force : 0;
  const tipX = originX + dx, tipY = originY + dy;
  get('arrow').setAttribute('transform', 'translate(160 112) rotate(' + (-components.degrees) + ')');
  get('arrow').setAttribute('visibility', force ? 'visible' : 'hidden');
  get('triangle').setAttribute('d', 'M160 ' + tipY + ' H' + tipX + ' V112');
  get('x-line').setAttribute('d', 'M160 112 H' + tipX);
  get('y-line').setAttribute('d', 'M160 112 V' + tipY);

  // The shaded sector follows the chosen reference axis and rotation.
  const start = reference === 'x' ? 'M188 112' : 'M160 84';
  const large = Math.abs(angle) > 180 ? 1 : 0;
  const sweep = (reference === 'x' ? angle < 0 : angle > 0) ? 1 : 0;
  const end = (originX + dx * 28 / length) + ' ' + (originY + dy * 28 / length);
  let sector = start + ' A28 28 0 ' + large + ' ' + sweep + ' ' + end + ' L160 112Z';
  if (Math.abs(angle) === 360) sector = 'M188 112a28 28 0 1 0 -56 0a28 28 0 1 0 56 0Z';
  get('arc').setAttribute('d', force && angle ? sector : '');
  get('diagram').setAttribute('aria-label', force ?
    'Force diagram with x component ' + format(components.x) + ' N and y component ' +
    format(components.y) + ' N.' : 'Zero force at the origin.');
}

function updateVectors() {
  clearError('vectors');
  if (firstInvalid('vectors')) return;
  const force = get('force').valueAsNumber;
  const angle = get('angle').valueAsNumber;
  const ref = get('reference').value;
  const result = resolveForce(force, angle, ref);
  const fromX = ref === 'x';
  function working(label, trig, value) {
    return label + ' = ' + force + ' × ' + trig + '(' + angle + '°) ' + equals(value) + ' ' + format(value) + ' N';
  }
  get('x-answer').textContent = format(result.x) + ' N';
  get('y-answer').textContent = format(result.y) + ' N';
  get('x-work').textContent = working('Fₓ', fromX ? 'cos' : 'sin', result.x);
  get('y-work').textContent = working('Fᵧ', fromX ? 'sin' : 'cos', result.y);
  get('vector-note').textContent = !force ? 'With zero force both components are zero.' :
    (fromX ? 'The angle starts at +x, so cosine gives the horizontal component.' :
    'The angle starts at +y, so cosine gives the vertical component.');
  drawVector(force, angle, ref, result);
}
bindForm('vectors', updateVectors);

// The converter is limited to one unsigned byte. Check all characters
// before parsing so inputs such as 1012 in base 2 cannot be silently trimmed.
const baseRules = {
  2: { pattern: /^[01]{1,8}$/, hint: 'Use up to eight binary digits, each 0 or 1.' },
  10: { pattern: /^[0-9]{1,3}$/, hint: 'Use a whole number from 0 to 255.' },
  16: { pattern: /^[0-9a-f]{1,2}$/i, hint: 'Use one or two hexadecimal digits, 0–9 or A–F.' }
};
const bitButtons = document.querySelectorAll('[data-weight]');
let previousBase = 10;

function readByte(digits, base) {
  if (!baseRules[base].pattern.test(digits)) return null;
  const value = parseInt(digits, base);
  return value <= 255 ? value : null;
}

function updateBases() {
  clearError('bases');
  const base = Number(get('base').value);
  const input = get('digits');
  const rule = baseRules[base];
  if (base !== previousBase) {
    // Keep the represented number when changing how it is written.
    const oldValue = readByte(input.value.trim(), previousBase);
    if (oldValue !== null) input.value = oldValue.toString(base).toUpperCase();
    previousBase = base;
  }
  input.inputMode = base === 16 ? 'text' : 'numeric';
  get('digits-hint').textContent = rule.hint;
  const value = readByte(input.value.trim(), base);
  if (value === null) return showError('bases', input, 'Invalid number. ' + rule.hint);
  get('binary').textContent = value.toString(2).padStart(8, '0');
  get('decimal').textContent = value;
  get('hex').textContent = value.toString(16).toUpperCase().padStart(2, '0');
  const terms = [];
  for (const button of bitButtons) {
    const weight = Number(button.dataset.weight);
    const on = Boolean(value & weight);
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('span').textContent = on ? '1' : '0';
    if (on) terms.push(weight);
  }
  get('expansion').textContent = (terms.join(' + ') || '0') + ' = ' + value;
}

for (const button of bitButtons) {
  button.addEventListener('click', () => {
    const base = Number(get('base').value);
    const value = readByte(get('digits').value.trim(), base);
    if (value === null) return;
    const flipped = value ^ Number(button.dataset.weight);
    get('digits').value = flipped.toString(base).toUpperCase();
    updateBases();
  });
}
get('bases-form').addEventListener('reset', () => { previousBase = 10; });
bindForm('bases', updateBases);
