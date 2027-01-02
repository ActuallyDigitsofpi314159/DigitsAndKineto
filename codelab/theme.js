// the theme (dark or light) before anything shows: a file, so the page's script rule allows it
try { document.documentElement.setAttribute('data-theme', localStorage.getItem('dk-codelab-theme') === 'light' ? 'light' : 'dark'); } catch (e) {}
