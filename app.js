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
function responseText(){const name=form.elements.name.value.trim();const attending=form.elements.attendance.value==='yes';let text=`Bonjour Arnaud et Léonie !\nJe m’appelle ${name}.\n`;text+=attending?`Je confirme ma présence à votre mariage le 26 décembre 2026.\nAdultes (moi inclus) : ${document.getElementById('adults').value}\nEnfants : ${document.getElementById('children').value}`:'Je suis désolé(e), je ne pourrai pas être présent(e) à votre mariage le 26 décembre 2026.';if(attending && window.makeGuestCard) text+='\nRéférence de la carte : '+window.makeGuestCard();const message=document.getElementById('guest-message').value.trim();if(message)text+='\n\n'+message;return text;}
function validResponse(){const input=form.elements.name;input.setCustomValidity(input.value.trim()?'':'Veuillez indiquer votre nom.');return form.reportValidity();}
form.elements.name.addEventListener('input',()=>form.elements.name.setCustomValidity(''));
const responseActions = document.getElementById('response-actions');
const responseStatus = document.getElementById('rsvp-status');

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!validResponse()) return;
  const attending = form.elements.attendance.value === 'yes';
  responseActions.hidden = false;
  if (attending) {
    window.makeGuestCard();
    responseStatus.textContent = 'Votre invitation est prête. Le téléchargement est lancé. Pensez à transmettre votre réponse aux mariés ci-dessous.';
    document.getElementById('download-card').click();
    document.getElementById('guest-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    document.getElementById('guest-card').hidden = true;
    responseStatus.textContent = 'Votre réponse est prête à être transmise aux mariés.';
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

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll('.invitation, .timeline article, .quote-band, .gallery-item, .dresscode, .location-list article, .practical, .rsvp, .closing');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => {
    el.classList.add('reveal');
    observer.observe(el);
  });
})();
