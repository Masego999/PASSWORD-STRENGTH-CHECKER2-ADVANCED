const COMMON = [
  'password', '123456', 'qwerty', 'abc123', 'letmein',
  'welcome', 'admin', 'monkey', 'dragon', 'master',
  'sunshine', 'princess', 'football', 'shadow', 'superman',
  'michael', 'password1', 'iloveyou'
];

function toggleVis() {
  const input  = document.getElementById('pwd');
  const button = document.getElementById('tog');
  if (input.type === 'password') {
    input.type      = 'text';
    button.textContent = 'hide';
  } else {
    input.type      = 'password';
    button.textContent = 'show';
  }
}

function crackTime(entropy) {
  const guessesPerSec = 1e10;
  const secs = Math.pow(2, entropy) / guessesPerSec;
  if (secs < 60)           return 'instant';
  if (secs < 3600)         return Math.round(secs / 60) + ' mins';
  if (secs < 86400)        return Math.round(secs / 3600) + ' hours';
  if (secs < 31536000)     return Math.round(secs / 86400) + ' days';
  if (secs < 3153600000)   return Math.round(secs / 31536000) + ' years';
  return 'centuries';
}

function analyse() {
  const pwd = document.getElementById('pwd').value;

  if (!pwd) {
    document.getElementById('meter-fill').style.width = '0%';
    document.getElementById('score-label').textContent = '—';
    document.getElementById('score-sub').textContent   = 'Enter a password above';
    document.getElementById('checks').innerHTML        = '';
    document.getElementById('tips-box').style.display  = 'none';
    document.getElementById('entropy-row').style.display = 'none';
    return;
  }

  const hasLower  = /[a-z]/.test(pwd);
  const hasUpper  = /[A-Z]/.test(pwd);
  const hasDigit  = /[0-9]/.test(pwd);
  const hasSymbol = /[^a-zA-Z0-9]/.test(pwd);
  const len       = pwd.length;
  const isCommon  = COMMON.includes(pwd.toLowerCase());
  const noRepeat  = !/(.)\1{2,}/.test(pwd);
  const longEnough = len >= 12;
  const veryLong   = len >= 16;

  let pool = 0;
  if (hasLower)  pool += 26;
  if (hasUpper)  pool += 26;
  if (hasDigit)  pool += 10;
  if (hasSymbol) pool += 32;

  const entropy = pool > 0 ? Math.round(len * Math.log2(pool)) : 0;

  let score = 0;
  if (len >= 8)    score++;
  if (len >= 12)   score++;
  if (len >= 16)   score++;
  if (hasLower)    score++;
  if (hasUpper)    score++;
  if (hasDigit)    score++;
  if (hasSymbol)   score++;
  if (noRepeat)    score++;
  if (!isCommon)   score++;

  if (isCommon) score = Math.min(score, 1);

  const pct = Math.round(Math.min((score / 9) * 100, 100));

  let label, color, sub;
  if (score <= 2) {
    label = 'Very weak'; color = '#E24B4A'; sub = 'This password is easily cracked';
  } else if (score <= 4) {
    label = 'Weak';      color = '#EF9F27'; sub = 'Needs significant improvement';
  } else if (score <= 6) {
    label = 'Moderate';  color = '#FAC775'; sub = 'Getting better, keep going';
  } else if (score <= 7) {
    label = 'Strong';    color = '#97C459'; sub = 'Good password';
  } else {
    label = 'Very strong'; color = '#639922'; sub = 'Excellent password';
  }

  document.getElementById('meter-fill').style.width      = pct + '%';
  document.getElementById('meter-fill').style.background = color;
  document.getElementById('score-label').textContent     = label;
  document.getElementById('score-label').style.color     = color;
  document.getElementById('score-sub').textContent       = sub;

  const checkList = [
    { label: 'Lowercase letters',      pass: hasLower },
    { label: 'Uppercase letters',      pass: hasUpper },
    { label: 'Numbers',                pass: hasDigit },
    { label: 'Special characters',     pass: hasSymbol },
    { label: '12+ characters',         pass: longEnough },
    { label: 'No repeated chars',      pass: noRepeat },
    { label: 'Not a common password',  pass: !isCommon },
    { label: '16+ characters',         pass: veryLong },
  ];

  document.getElementById('checks').innerHTML = checkList.map(c => `
    <div class="check">
      <div class="dot ${c.pass ? 'dot-pass' : 'dot-fail'}"></div>
      <span style="color:${c.pass ? '#222' : '#999'}">${c.label}</span>
    </div>
  `).join('');

  const tipsList = [];
  if (!hasLower)    tipsList.push('Add lowercase letters (a–z)');
  if (!hasUpper)    tipsList.push('Add uppercase letters (A–Z)');
  if (!hasDigit)    tipsList.push('Include at least one number');
  if (!hasSymbol)   tipsList.push('Use special characters like @, #, !, $');
  if (!longEnough)  tipsList.push('Make it at least 12 characters long');
  if (!noRepeat)    tipsList.push('Avoid repeating characters (e.g. "aaa")');
  if (isCommon)     tipsList.push('Avoid common passwords — this one is well known');
  if (!veryLong && score > 5) tipsList.push('Extend to 16+ characters for maximum security');

  if (tipsList.length) {
    document.getElementById('tips').innerHTML      = tipsList.map(t => `<div class="tip">· ${t}</div>`).join('');
    document.getElementById('tips-box').style.display = 'block';
  } else {
    document.getElementById('tips-box').style.display = 'none';
  }

  document.getElementById('e-entropy').textContent = entropy + ' bits';
  document.getElementById('e-crack').textContent   = crackTime(entropy);
  document.getElementById('e-pool').textContent    = pool + ' chars';
  document.getElementById('entropy-row').style.display = 'grid';
}