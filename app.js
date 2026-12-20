const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
menu.addEventListener('click', () => { const opened = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(opened)); nav.classList.toggle('open', opened); });
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }));
document.addEventListener('keydown', e => { if(e.key === 'Escape'){ menu.setAttribute('aria-expanded','false'); nav.classList.remove('open'); } });
const wedding = Date.parse('2026-12-26T07:30:00+01:00');
function updateCountdown(){const remaining=Math.max(0, Math.floor((wedding-Date.now())/1000));const values=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];['days','hours','minutes','seconds'].forEach((id,i)=>document.getElementById(id).textContent=String(values[i]).padStart(2,'0'));if(remaining===0){document.querySelector('#countdown-title').textContent='Le début de notre pour toujours';document.querySelector('.countdown-after').hidden=false;document.querySelector('.countdown-after').textContent=Date.now()<Date.parse('2026-12-27T00:00:00+01:00')?'Le grand jour est arrivé !':'Un oui, pour la vie. Merci d’avoir partagé notre bonheur.';document.querySelector('.countdown').hidden=true;}}
updateCountdown();setInterval(updateCountdown,1000);
const dialog=document.getElementById('photo-dialog');
document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{dialog.querySelector('img').src=button.dataset.photo;dialog.querySelector('img').alt=button.querySelector('img').alt;dialog.showModal();document.body.style.overflow='hidden';}));
dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>document.body.style.overflow='');

const form=document.getElementById('rsvp-form');
form.querySelectorAll('[name="attendance"]').forEach(r=>r.addEventListener('change',()=>{const attending=form.elements.attendance.value==='yes';document.querySelector('.guest-counts').hidden=!attending;document.getElementById('adults').disabled=!attending;document.getElementById('children').disabled=!attending;}));
function responseText(){const name=form.elements.name.value.trim();const attending=form.elements.attendance.value==='yes';let text=`Bonjour Arnaud et Léonie !\nJe m’appelle ${name}.\n`;text+=attending?`Je confirme ma présence à votre mariage le 26 décembre 2026.\nAdultes (moi inclus) : ${document.getElementById('adults').value}\nEnfants : ${document.getElementById('children').value}`:'Je suis désolé(e), je ne pourrai pas être présent(e) à votre mariage le 26 décembre 2026.';if(attending && window.guestReferenceFor) text+='\nRéférence de la carte : '+window.guestReferenceFor(name);const message=document.getElementById('guest-message').value.trim();if(message)text+='\n\n'+message;return text;}
function validResponse(){const input=form.elements.name;input.setCustomValidity(input.value.trim()?'':'Veuillez indiquer votre nom.');return form.reportValidity();}
form.elements.name.addEventListener('input',()=>form.elements.name.setCustomValidity(''));
const responseActions = document.getElementById('response-actions');
const responseStatus = document.getElementById('rsvp-status');

let savingResponse = false;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (savingResponse || !validResponse()) return;
  const attending = form.elements.attendance.value === 'yes';
  const details = {
    name: form.elements.name.value.trim(),
    attendance: attending ? 'yes' : 'no',
    adults: attending ? Number(document.getElementById('adults').value) : 0,
    children: attending ? Number(document.getElementById('children').value) : 0,
    message: document.getElementById('guest-message').value.trim()
  };
  if (details.adults + details.children > 250) {
    responseStatus.textContent = 'Le nombre total de personnes doit être inférieur ou égal à 250.';
    return;
  }
  savingResponse = true;
  responseActions.hidden = true;
  document.getElementById('guest-card').hidden = true;
  const controls = Array.from(form.querySelectorAll('input, textarea, button'));
  const previousDisabled = controls.map(control => control.disabled);
  controls.forEach(control => { control.disabled = true; });
  form.setAttribute('aria-busy', 'true');
  responseStatus.textContent = 'Enregistrement de votre réponse…';
  let saved = false;
  try {
    await window.saveGuestResponse(details);
    saved = true;
    if (attending) {
      window.makeGuestCard();
      responseStatus.textContent = 'Votre présence est enregistrée. Votre invitation avec QR code est prête à être téléchargée.';
      window.dispatchEvent(new CustomEvent('rsvp:confirmed'));
      document.getElementById('download-card').click();
      document.getElementById('guest-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      responseStatus.textContent = 'Votre absence a bien été enregistrée. Merci de nous avoir répondu.';
    }
    responseActions.hidden = false;
  } catch (error) {
    responseStatus.textContent = saved
      ? 'Votre présence est enregistrée, mais la carte n’a pas pu être créée. Validez à nouveau pour réessayer.'
      : (error instanceof TypeError || error.name === 'AbortError' || error instanceof SyntaxError)
        ? 'Nous ne pouvons pas vérifier l’enregistrement. Vérifiez votre connexion et réessayez avec le même nom.'
        : error.message;
  } finally {
    controls.forEach((control, index) => { control.disabled = previousDisabled[index]; });
    savingResponse = false;
    form.setAttribute('aria-busy', 'false');
  }
});

form.addEventListener('input', () => {
  responseActions.hidden = true;
  responseStatus.textContent = '';
});

document.getElementById('whatsapp-rsvp').addEventListener('click', () => {
  if (!validResponse()) return;
  window.open('https://wa.me/24162696373?text=' + encodeURIComponent(responseText()), '_blank', 'noopener,noreferrer');
  responseStatus.textContent = 'Envoyez le message dans WhatsApp pour transmettre votre réponse aux mariés.';
});

document.getElementById('email-rsvp').addEventListener('click', () => {
  if (!validResponse()) return;
  window.location.href = 'mailto:irokanemo6@gmail.com?subject=' + encodeURIComponent('RSVP — Mariage Arnaud & Léonie') + '&body=' + encodeURIComponent(responseText());
  responseStatus.textContent = 'Envoyez le message depuis votre messagerie pour transmettre votre réponse aux mariés.';
});

/* Barre de progression & état du header au défilement */
(() => {
  const headerEl = document.querySelector('header');
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) + '%' : '0%';
    if (headerEl) headerEl.classList.toggle('scrolled', scrollTop > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* Lecteur musical du mariage (démarrage immédiat à l'ouverture + bouton Play/Pause) */
(() => {
  const audio = document.getElementById('wedding-music');
  const toggle = document.getElementById('music-toggle');
  if (!audio || !toggle) return;

  const label = toggle.querySelector('.music-label');
  let userMuted = false;
  let starting = false;

  function setUi(playing) {
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? 'Mettre la musique en pause' : 'Lancer la musique du mariage');
    if (label) label.textContent = playing ? 'Pause' : 'Musique';
  }

  function startMusic() {
    if (userMuted) return Promise.resolve(false);
    if (!audio.paused) {
      setUi(true);
      return Promise.resolve(true);
    }
    if (starting) return Promise.resolve(false);
    starting = true;
    audio.volume = 0.75;
    const playPromise = audio.play();
    if (!playPromise || typeof playPromise.then !== 'function') {
      starting = false;
      setUi(!audio.paused);
      return Promise.resolve(!audio.paused);
    }
    return playPromise.then(() => {
      starting = false;
      setUi(true);
      return true;
    }).catch(() => {
      starting = false;
      setUi(false);
      return false;
    });
  }

  window.startWeddingMusic = startMusic;

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio.paused) {
      userMuted = false;
      startMusic();
    } else {
      userMuted = true;
      audio.pause();
      setUi(false);
    }
  });

  audio.addEventListener('pause', () => setUi(false));
  audio.addEventListener('play', () => setUi(true));

  function unlockOnFirstInteraction(e) {
    if (userMuted || !audio.paused) return;
    if (e.target && toggle.contains(e.target)) return;
    startMusic().then((ok) => {
      if (ok) {
        window.removeEventListener('pointerdown', unlockOnFirstInteraction);
        window.removeEventListener('click', unlockOnFirstInteraction);
        window.removeEventListener('keydown', unlockOnFirstInteraction);
      }
    });
  }

  window.addEventListener('pointerdown', unlockOnFirstInteraction, { passive: true });
  window.addEventListener('click', unlockOnFirstInteraction, { passive: true });
  window.addEventListener('keydown', unlockOnFirstInteraction, { passive: true });

  // Tentative d'autoplay immédiat si le navigateur l'autorise
  startMusic();
})();
