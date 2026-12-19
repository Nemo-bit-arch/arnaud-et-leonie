(() => {
  const section = document.getElementById('guest-card');
  const canvas = document.getElementById('card-canvas');
  const form = document.getElementById('rsvp-form');
  let currentKey = '';
  let currentId = '';

  function referenceFor(name) {
    const key = name.trim().toLocaleLowerCase('fr').replace(/\s+/g, ' ');
    if (key === currentKey && currentId) return currentId;
    let records = {};
    try { records = JSON.parse(localStorage.getItem('al-guest-cards') || '{}'); } catch {}
    if (!records || typeof records !== 'object' || Array.isArray(records)) records = {};
    const saved = records[key];
    currentId = typeof saved === 'string' && /^AL26-[0-9a-f-]{36}$/.test(saved)
      ? saved : 'AL26-' + crypto.randomUUID();
    currentKey = key;
    records[key] = currentId;
    try { localStorage.setItem('al-guest-cards', JSON.stringify(records)); } catch {}
    return currentId;
  }

  window.makeGuestCard = function () {
    const name = form.elements.name.value.trim();
    const id = referenceFor(name);
    const adults = document.getElementById('adults').value;
    const children = document.getElementById('children').value;
    const qr = qrcode(0, 'M');
    qr.addData(id);
    qr.make();

    const context = canvas.getContext('2d');
    context.fillStyle = '#102b33';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#c3a780';
    context.lineWidth = 2;
    context.strokeRect(30, 30, 940, 1240);
    context.textAlign = 'center';
    context.fillStyle = '#f3d9d4';
    context.font = '58px Georgia';
    context.fillText('Arnaud & Léonie', 500, 140);
    context.fillStyle = '#fffbf6';
    context.font = '28px Arial';
    context.fillText('26 décembre 2026 · Libreville', 500, 205);
    context.font = '22px Arial';
    context.fillText('CARTE INVITÉ', 500, 275);
    let nameSize = 42;
    context.font = nameSize + 'px Arial';
    while (context.measureText(name).width > 860 && nameSize > 12) {
      nameSize -= 1;
      context.font = nameSize + 'px Arial';
    }
    context.fillText(name, 500, 350, 860);
    context.font = '26px Arial';
    context.fillText(adults + ' adulte(s) · ' + children + ' enfant(s)', 500, 407);

    const cells = qr.getModuleCount();
    const unit = Math.floor(480 / (cells + 8));
    const total = (cells + 8) * unit;
    const left = Math.floor((1000 - total) / 2);
    context.fillStyle = '#ffffff';
    context.fillRect(left, 470, total, total);
    context.fillStyle = '#000000';
    for (let row = 0; row < cells; row++) {
      for (let col = 0; col < cells; col++) {
        if (qr.isDark(row, col)) context.fillRect(left + (col + 4) * unit, 470 + (row + 4) * unit, unit, unit);
      }
    }
    context.fillStyle = '#fffbf6';
    context.font = '20px Arial';
    context.fillText(id, 500, 1000);
    context.font = '24px Arial';
    context.fillText('À présenter à l’accueil', 500, 1085);
    context.font = '22px Arial';
    context.fillText('Soirée à 21 h · Salle Mez Événement', 500, 1140);
    context.fillText('PK8 au Chocho · Libreville', 500, 1180);
    document.getElementById('download-card').href = canvas.toDataURL('image/png');
    section.hidden = false;
    return id;
  };
  form.addEventListener('input', () => { section.hidden = true; });
})();
