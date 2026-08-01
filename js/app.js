'use strict';

const contact = {
  firstName: 'Racha',
  lastName: 'Daou',
  fullName: 'Racha Daou',
  title: 'Senior relationship manager',
  company: 'SequalFX',
  phone: '+96877337512',
  phoneDisplay: '+968 7733 7512',
  website: 'https://sequalfx.com',
  instagram: 'https://www.instagram.com/sequalfx/',
  linkedin: 'https://www.linkedin.com/in/racha-daou-485008346?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
  whatsapp: 'https://api.whatsapp.com/send?phone=96877337512'
};

const toast = document.getElementById('toast');
const modals = [...document.querySelectorAll('.choice-modal')];
let toastTimer;
let activeModal = null;
let lastFocusedElement = null;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function getShareData() {
  return {
    title: `${contact.fullName} | ${contact.company}`,
    text: `${contact.fullName}\n${contact.title} at ${contact.company}\nPhone: ${contact.phoneDisplay}\nInstagram: @sequalfx\nWebsite: ${contact.website}`,
    url: window.location.href
  };
}

async function copyText(value) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textArea = document.createElement('textarea');
  textArea.value = value;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand('copy');
  textArea.remove();
}

async function shareCard() {
  const data = getShareData();

  try {
    if (navigator.share && window.isSecureContext) {
      await navigator.share(data);
      return;
    }
    await copyText(`${data.text}\n${data.url}`);
    showToast('Card details copied');
  } catch (error) {
    if (error?.name !== 'AbortError') showToast('Sharing is not available on this browser');
  }
}

function escapeVCard(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function downloadVCard() {
  const vCard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(contact.lastName)};${escapeVCard(contact.firstName)};;;`,
    `FN:${escapeVCard(contact.fullName)}`,
    `ORG:${escapeVCard(contact.company)}`,
    `TITLE:${escapeVCard(contact.title)}`,
    `TEL;TYPE=CELL,WORK,VOICE:${contact.phone}`,
    `URL;TYPE=WORK:${contact.website}`,
    `X-SOCIALPROFILE;TYPE=instagram:${contact.instagram}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${contact.linkedin}`,
    `IMPP:${contact.whatsapp}`,
    'NOTE:Senior relationship manager at SequalFX.',
    'END:VCARD'
  ].join('\r\n');

  const blob = new Blob([vCard], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Racha-Daou.vcf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Contact file is ready');
}

function openModal(modalId, trigger) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  if (activeModal) closeModal(activeModal, false);
  activeModal = modal;
  lastFocusedElement = trigger || document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  requestAnimationFrame(() => {
    modal.querySelector('.choice-sheet')?.focus({ preventScroll: true });
  });
}

function closeModal(modal = activeModal, restoreFocus = true) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (activeModal === modal) activeModal = null;

  if (restoreFocus && lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus({ preventScroll: true });
  }
}

function trapModalFocus(event) {
  if (!activeModal || event.key !== 'Tab') return;
  const focusable = [...activeModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function enableSubtleParallax() {
  if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const backdrop = document.querySelector('.market-backdrop');
  window.addEventListener('pointermove', (event) => {
    const x = (event.clientX / window.innerWidth - .5) * 2;
    const y = (event.clientY / window.innerHeight - .5) * 2;
    backdrop.style.transform = `translate3d(${x * -4}px, ${y * -4}px, 0)`;
  }, { passive: true });
}

document.getElementById('shareButton')?.addEventListener('click', shareCard);
document.getElementById('saveContactButton')?.addEventListener('click', downloadVCard);

const selectedWhatsAppLink = document.getElementById('selectedWhatsAppLink');
const selectedCallLink = document.getElementById('selectedCallLink');
const selectedWhatsAppNumber = document.getElementById('selectedWhatsAppNumber');
const selectedCallNumber = document.getElementById('selectedCallNumber');
const whatsappButton = document.getElementById('whatsappButton');

function applyPrimaryContactData() {
  if (selectedWhatsAppLink) selectedWhatsAppLink.href = contact.whatsapp;
  if (selectedCallLink) selectedCallLink.href = `tel:${contact.phone}`;
  if (selectedWhatsAppNumber) selectedWhatsAppNumber.textContent = contact.phoneDisplay;
  if (selectedCallNumber) selectedCallNumber.textContent = contact.phoneDisplay;
}

whatsappButton?.addEventListener('click', (event) => {
  applyPrimaryContactData();
  openModal('numberActionModal', event.currentTarget);
});

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', () => closeModal());
});

document.querySelector('.modal-back-to-numbers')?.addEventListener('click', () => {
  closeModal();
});

document.querySelectorAll('[data-direct-action]').forEach((link) => {
  link.addEventListener('click', () => closeModal(activeModal, false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeModal) closeModal();
  trapModalFocus(event);
});

window.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => document.body.classList.add('is-ready'));
  window.setTimeout(() => document.body.classList.add('intro-complete'), 1300);
  applyPrimaryContactData();
  enableSubtleParallax();
});
