(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbzS36Mbw4K6IL482pr8MHEAMKXFk7u2Fq0_31C14ymrc5Y22nIBawdidmi9o9IJKjL5/exec';
  const memoryTokens = new Map();

  function editTokenFor(id) {
    if (memoryTokens.has(id)) return memoryTokens.get(id);
    const key = 'al-edit:' + id;
    let token;
    try { token = localStorage.getItem(key); } catch {}
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token || '')) {
      token = crypto.randomUUID();
    }
    memoryTokens.set(id, token);
    try { localStorage.setItem(key, token); } catch {}
    return token;
  }

  window.getLastGuestId = function () {
    try {
      const id = localStorage.getItem('al-last-rsvp-id') || '';
      return /^AL26-[0-9a-f-]{36}$/i.test(id) ? id : '';
    } catch {
      return '';
    }
  };

  window.saveGuestResponse = async function (details) {
    const id = window.guestReferenceFor(details.name);
    const payload = { ...details, id, editToken: editTokenFor(id) };
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        credentials: 'omit',
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Le service de confirmation est indisponible. Réessayez dans quelques instants.');
      const result = await response.json();
      if (!result.ok) throw new Error(result.error || 'Votre réponse n’a pas pu être enregistrée.');
      if (result.id !== id || result.attendance !== details.attendance || result.adults !== details.adults || result.children !== details.children) {
        throw new Error('L’enregistrement n’a pas pu être vérifié. Réessayez avec le même nom.');
      }
      try { localStorage.setItem('al-last-rsvp-id', id); } catch {}
      return result;
    } finally {
      clearTimeout(timeout);
    }
  };

  window.checkGuestStatus = async function (id) {
    const targetId = id || window.getLastGuestId();
    if (!targetId) return { ok: false, error: 'Aucune demande trouvée sur cet appareil.' };
    const token = editTokenFor(targetId);
    const url = endpoint + '?action=status&id=' + encodeURIComponent(targetId) + '&token=' + encodeURIComponent(token);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'omit',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Vérification temporairement indisponible.');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  };
})();
