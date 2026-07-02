// script.js - lógica do gerador de senhas e entropia
document.addEventListener('DOMContentLoaded', () => {
  const lengthInput = document.getElementById('length');
  const useUpper = document.getElementById('useUpper');
  const useLower = document.getElementById('useLower');
  const useNumbers = document.getElementById('useNumbers');
  const useSymbols = document.getElementById('useSymbols');
  const generateBtn = document.getElementById('generateBtn');
  const passwordOutput = document.getElementById('passwordOutput');
  const entropyValue = document.getElementById('entropyValue');
  const copyBtn = document.getElementById('copyBtn');

  // Conjuntos de caracteres
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const NUMBERS = '0123456789';
  const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?/';

  // Função para gerar senha baseado nas opções
  function generatePassword() {
    let charset = '';
    if (useUpper.checked) charset += UPPER;
    if (useLower.checked) charset += LOWER;
    if (useNumbers.checked) charset += NUMBERS;
    if (useSymbols.checked) charset += SYMBOLS;

    // Validação: ao menos uma opção marcada
    if (charset === '') {
      alert('Selecione pelo menos um tipo de caractere!');
      return '';
    }

    const length = parseInt(lengthInput.value, 10);
    if (isNaN(length) || length < 6) {
      alert('O comprimento deve ser no mínimo 6 caracteres.');
      return '';
    }
    if (length > 32) {
      alert('O comprimento máximo é 32 caracteres.');
      return '';
    }

    let password = '';
    const charsetArray = charset.split('');
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charsetArray.length);
      password += charsetArray[randomIndex];
    }
    return password;
  }

  // Calcular entropia (bits) = log2(C^L) = L * log2(C)
  function calculateEntropy(password, charsetSize) {
    if (!password || password.length === 0 || charsetSize === 0) return 0;
    const length = password.length;
    // log2(C^L) = L * log2(C)
    return length * Math.log2(charsetSize);
  }

  // Obter tamanho do conjunto de caracteres com base nas opções
  function getCharsetSize() {
    let size = 0;
    if (useUpper.checked) size += UPPER.length;
    if (useLower.checked) size += LOWER.length;
    if (useNumbers.checked) size += NUMBERS.length;
    if (useSymbols.checked) size += SYMBOLS.length;
    return size;
  }

  // Atualizar interface com nova senha
  function updatePassword() {
    const password = generatePassword();
    if (password === '') return;

    passwordOutput.value = password;
    const charsetSize = getCharsetSize();
    const entropy = calculateEntropy(password, charsetSize);
    entropyValue.textContent = entropy.toFixed(1);
  }

  // Evento do botão gerar
  generateBtn.addEventListener('click', updatePassword);

  // Copiar senha
  copyBtn.addEventListener('click', () => {
    const password = passwordOutput.value;
    if (!password) {
      alert('Gere uma senha primeiro.');
      return;
    }
    navigator.clipboard.writeText(password).then(() => {
      // feedback visual rápido
      copyBtn.textContent = '✅';
      setTimeout(() => {
        copyBtn.textContent = '📋';
      }, 1200);
    }).catch(() => {
      // fallback
      passwordOutput.select();
      document.execCommand('copy');
      copyBtn.textContent = '✅';
      setTimeout(() => {
        copyBtn.textContent = '📋';
      }, 1200);
    });
  });

  // Atualizar entropia quando mudar opções ou comprimento (sem gerar nova senha, só exibe se já houver)
  function refreshEntropyDisplay() {
    const currentPassword = passwordOutput.value;
    if (currentPassword && currentPassword.length > 0) {
      const charsetSize = getCharsetSize();
      if (charsetSize === 0) {
        entropyValue.textContent = '0.0';
        return;
      }
      const entropy = calculateEntropy(currentPassword, charsetSize);
      entropyValue.textContent = entropy.toFixed(1);
    } else {
      entropyValue.textContent = '—';
    }
  }

  // Listeners para atualizar entropia quando opções mudarem (sem regenerar)
  useUpper.addEventListener('change', refreshEntropyDisplay);
  useLower.addEventListener('change', refreshEntropyDisplay);
  useNumbers.addEventListener('change', refreshEntropyDisplay);
  useSymbols.addEventListener('change', refreshEntropyDisplay);
  lengthInput.addEventListener('change', refreshEntropyDisplay);
  lengthInput.addEventListener('input', refreshEntropyDisplay);

  // Inicializar com uma senha aleatória ao carregar
  updatePassword();

  // Atualiza entropia se a senha for modificada manualmente (não deve acontecer, mas por segurança)
  passwordOutput.addEventListener('input', refreshEntropyDisplay);
});
