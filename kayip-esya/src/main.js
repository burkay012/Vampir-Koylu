import { start } from './ui.js';

// localStorage'a erişimin kendisi hata atabilir; save.js bunu yakalar.
start(document.getElementById('app'), {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
});
