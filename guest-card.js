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

  window.guestReferenceFor = referenceFor;

  window.makeGuestCard = function (override) {
    const name = override && override.name ? String(override.name).trim() : form.elements.name.value.trim();
    const id = override && override.id ? String(override.id) : referenceFor(name);
    const adults = override && override.adults != null ? String(override.adults) : document.getElementById('adults').value;
    const children = override && override.children != null ? String(override.children) : document.getElementById('children').value;
    const qr = qrcode(0, 'M');
    qr.addData(id);
    qr.make();

    const context = canvas.getContext('2d');
    const bg = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    bg.addColorStop(0, '#0c232b');
    bg.addColorStop(0.55, '#13323c');
    bg.addColorStop(1, '#1c424c');
    context.fillStyle = bg;
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Double cadre doré raffiné
    context.strokeStyle = 'rgba(200, 171, 124, 0.78)';
    context.lineWidth = 2;
    context.strokeRect(30, 30, 940, 1240);
    context.strokeStyle = 'rgba(200, 171, 124, 0.32)';
    context.lineWidth = 1;
    context.strokeRect(42, 42, 916, 1216);

    context.textAlign = 'center';
    context.fillStyle = '#c8ab7c';
    context.font = '500 20px "DM Sans", Arial, sans-serif';
    context.fillText('MARIAGE COUTUMIER & CIVIL', 500, 102);

    context.fillStyle = '#f4d6d2';
    context.font = 'italic 64px "Cormorant Garamond", Georgia, serif';
    context.fillText('Arnaud & Léonie', 500, 176);

    // Filet doré décoratif
    context.strokeStyle = 'rgba(200, 171, 124, 0.65)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(350, 206);
    context.lineTo(650, 206);
    context.stroke();

    context.fillStyle = '#fffcf7';
    context.font = '26px "DM Sans", Arial, sans-serif';
    context.fillText('Samedi 26 décembre 2026 · Libreville', 500, 250);

    context.fillStyle = '#c8ab7c';
    context.font = '600 18px "DM Sans", Arial, sans-serif';
    context.fillText('CARTE INVITÉ NOMINATIVE', 500, 310);

    let nameSize = 44;
    context.fillStyle = '#fffcf7';
    context.font = '500 ' + nameSize + 'px "Cormorant Garamond", Georgia, serif';
    while (context.measureText(name).width > 820 && nameSize > 16) {
      nameSize -= 1;
      context.font = '500 ' + nameSize + 'px "Cormorant Garamond", Georgia, serif';
    }
    context.fillText(name, 500, 372, 840);

    context.fillStyle = '#e5ecec';
    context.font = '24px "DM Sans", Arial, sans-serif';
    context.fillText(adults + ' adulte(s) · ' + children + ' enfant(s)', 500, 422);

    const cells = qr.getModuleCount();
    const unit = Math.floor(460 / (cells + 8));
    const total = (cells + 8) * unit;
    const left = Math.floor((1000 - total) / 2);
    const top = 468;

    // Cadre doré autour du QR code
    context.strokeStyle = 'rgba(200, 171, 124, 0.55)';
    context.lineWidth = 1.5;
    context.strokeRect(left - 10, top - 10, total + 20, total + 20);

    context.fillStyle = '#ffffff';
    context.fillRect(left, top, total, total);
    context.fillStyle = '#0f2932';
    for (let row = 0; row < cells; row++) {
      for (let col = 0; col < cells; col++) {
        if (qr.isDark(row, col)) context.fillRect(left + (col + 4) * unit, top + (row + 4) * unit, unit, unit);
      }
    }

    context.fillStyle = 'rgba(255, 252, 247, 0.78)';
    context.font = '19px "DM Sans", Arial, sans-serif';
    context.fillText(id, 500, top + total + 52);

    context.fillStyle = '#f4d6d2';
    context.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
    context.fillText('À présenter à l’accueil', 500, 1112);

    context.fillStyle = '#fffcf7';
    context.font = '22px "DM Sans", Arial, sans-serif';
    context.fillText('Soirée à 21 h · Salle Mez Événement', 500, 1162);
    context.fillStyle = 'rgba(255, 252, 247, 0.75)';
    context.fillText('PK8 au Chocho · Libreville, Gabon', 500, 1198);
    document.getElementById('download-card').href = canvas.toDataURL('image/png');
    section.hidden = false;
    return id;
  };
  form.addEventListener('input', () => { section.hidden = true; });
})();
