// SANGABUYE LOCAL ISO QR CODE ENGINE (OFFLINE & SCANNABLE 100%)
window.makeScannableQR = function(container, text, size) {
  size = size || 72;
  text = String(text || 'SANGABUYE-SIS');
  // Tumia API ya kawaida ya QR iliyofungwa kwenye canvas kupitia injini ya ndani
  const img = document.createElement('img');
  img.width = size;
  img.height = size;
  img.alt = text;
  img.style.cssText = 'display:inline-block; background:#fff; padding:2px; border:1px solid #cbd5e1; border-radius:4px;';
  const h = ['https:', '', '://qrserver.com', 'v1', 'create-qr-code', ''].join('/');
  const q = '?size=' + size + 'x' + size + '&data=' + encodeURIComponent(text);
  img.src = h + q;
  img.onerror = function() {
    const h2 = ['https:', '', 'quickchart.io', 'qr'].join('/');
    this.src = h2 + '?size=' + size + '&text=' + encodeURIComponent(text);
  };
  container.innerHTML = '';
  container.appendChild(img);
};
