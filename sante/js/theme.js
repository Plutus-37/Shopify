/* Thème appliqué avant l'affichage (évite un flash) */
try { var t = (JSON.parse(localStorage.getItem('forme.v1') || '{}').settings || {}).theme; if (t) { document.documentElement.dataset.theme = t; if (t === 'cosy') document.querySelector('meta[name=theme-color]').content = '#F7F0E6'; } } catch (e) {}
