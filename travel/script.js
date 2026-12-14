const form = document.querySelector('#trip-form');
const interest = document.querySelector('#interest');
const fallback = document.querySelector('#whatsapp-fallback');
const fallbackLink = document.querySelector('#whatsapp-fallback-link');
const isEnglish = document.documentElement.lang === 'en';
const copy = isEnglish ? {
  greeting: 'Hello! I would like to make an inquiry with Thai Tov.',
  name: 'Name', service: 'Service', model: 'Preferred model', start: 'Rental pickup date', end: 'Rental return date',
  dates: 'Travel date', people: 'Passengers', pickup: 'Pickup / drop-off notes', generalDates: 'Travel plans', details: 'Additional details', summary: 'Selected request',
  chooseFare: 'Choose a travel date and transport type to see the fare',
  busFare: 'Ask us to check the bus route, availability and price. No bus fare is quoted here.',
  vehicleFare: 'One-way fare per vehicle',
  busInquiry: date => `Bus inquiry to Pai on ${date}. Please confirm the route, availability and price.`,
  vehicleInquiry: (vehicle, fare) => `${vehicle}: ฿${fare.toLocaleString('en-US')} one way, per vehicle. Please confirm availability, pickup details and the final price.`,
  rentalInquiry: model => `Requested model: ${model}. Please confirm the current daily rate, availability and rental terms.`,
  otherInquiry: subject => `Inquiry: ${subject}`,
  panelDateError: 'Choose a valid travel date to continue.',
  startError: 'Choose a pickup date.', endError: 'Choose a return date.', rangeError: 'Return date must be on or after the pickup date.',
  travelError: 'Choose a travel date.', count: number => `${number} models shown`,
  draftRestored: 'Your inquiry draft was kept when you changed languages.',
  draftUnavailable: 'Your browser could not keep this draft. Select the language again to switch and clear it, or stay here to finish your inquiry.'
} : {
  greeting: 'שלום! אשמח לברר פרטים עם Thai Tov.',
  name: 'שם', service: 'שירות', model: 'דגם מועדף', start: 'תאריך תחילת ההשכרה', end: 'תאריך החזרת האופנוע',
  dates: 'תאריך נסיעה', people: 'מספר נוסעים', pickup: 'הערות לאיסוף וליעד', generalDates: 'תוכניות נסיעה', details: 'פרטים נוספים', summary: 'הבקשה שנבחרה',
  chooseFare: 'בחרו תאריך וסוג נסיעה להצגת התעריף',
  busFare: 'פנו אלינו לבירור מסלול האוטובוס, הזמינות והמחיר. כאן לא מוצג תעריף לאוטובוס.',
  vehicleFare: 'תעריף לרכב, לכיוון אחד',
  busInquiry: date => `בירור על אוטובוס לפאי בתאריך ${date}. נא לאשר מסלול, זמינות ומחיר.`,
  vehicleInquiry: (vehicle, fare) => `${vehicle}: ฿${fare.toLocaleString('en-US')} לרכב, לכיוון אחד. נא לאשר זמינות, פרטי איסוף ומחיר סופי.`,
  rentalInquiry: model => `דגם מבוקש: ${model}. נא לאשר מחיר יומי עדכני, זמינות ותנאי השכרה.`,
  otherInquiry: subject => `פנייה בנושא: ${subject}`,
  panelDateError: 'יש לבחור תאריך נסיעה תקין כדי להמשיך.',
  startError: 'יש לבחור תאריך לתחילת ההשכרה.', endError: 'יש לבחור תאריך להחזרת האופנוע.', rangeError: 'תאריך ההחזרה חייב להיות ביום תחילת ההשכרה או אחריו.',
  travelError: 'יש לבחור תאריך נסיעה.', count: number => `מוצגים ${number} דגמים`,
  draftRestored: 'פרטי הפנייה נשמרו במעבר לשפה זו.',
  draftUnavailable: 'הדפדפן לא הצליח לשמור את הטיוטה. בחירה נוספת בשפה תמחק אותה ותעביר לשפה שנבחרה. אפשר להישאר כאן ולהשלים את הפנייה.'
};

const fields = Object.fromEntries(['name', 'preferred-model', 'rental-start', 'rental-end', 'dates', 'people', 'pickup-notes', 'general-dates', 'inquiry-summary', 'details'].map(id => [id, document.getElementById(id)]));
const transferDate = document.querySelector('#transfer-date');
const transferVehicle = document.querySelector('#transfer-vehicle');
const transferFare = document.querySelector('#transfer-fare');
const transferInquiry = document.querySelector('#transfer-inquiry');
const paiTransferPrices = { car: 2500, suv: 3000, van: 3500 };
const vehicleNames = isEnglish ? { car: 'Car', suv: 'SUV', van: 'Van' } : { car: 'רכב', suv: 'SUV', van: 'וואן' };
let transferSelection = null;
let lastGeneratedSummary = '';
let currentService = interest?.value || '';

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function calculateTransferFare(date, vehicle) {
  if (!validDate(date)) return null;
  const month = Number(date.slice(5, 7));
  const highPeriod = month === 11 || month === 12 || month === 1;
  if (vehicle === 'bus') return { bus: true, highPeriod };
  const base = paiTransferPrices[vehicle];
  if (!base) return null;
  return { fare: base + (highPeriod ? 500 : 0), highPeriod };
}

function fieldError(id, field, message = '') {
  const output = document.getElementById(id);
  if (output) {
    output.textContent = message;
    output.hidden = !message;
  }
  if (field) {
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
}

function showSummary(text) {
  if (!fields['inquiry-summary']) return;
  fields['inquiry-summary'].value = text;
  lastGeneratedSummary = text;
  document.querySelector('#selected-inquiry').hidden = !text;
}

function refreshSummary() {
  if (!interest) return;
  if (interest.value === 'rental') {
    const model = fields['preferred-model'].value;
    showSummary(model ? copy.rentalInquiry(model) : '');
  } else if (interest.value === 'bus' && validDate(fields.dates.value)) {
    showSummary(copy.busInquiry(fields.dates.value));
  } else if (interest.value === 'transfer' && transferSelection && validDate(fields.dates.value)) {
    const result = calculateTransferFare(fields.dates.value, transferSelection.vehicle);
    showSummary(result && !result.bus ? copy.vehicleInquiry(vehicleNames[transferSelection.vehicle], result.fare) : '');
  } else if (interest.value !== 'other') showSummary('');
}

function syncService(clearDerived = false) {
  if (!form || !interest) return;
  const service = interest.value;
  if (clearDerived && currentService !== service) {
    transferSelection = null;
    showSummary('');
  }
  currentService = service;
  form.querySelectorAll('[data-service-field]').forEach(group => {
    const active = group.dataset.serviceField.split(' ').includes(service);
    group.hidden = !active;
    group.querySelectorAll('input, select, textarea').forEach(field => { field.disabled = !active; });
  });
  fields['rental-start'].required = service === 'rental';
  fields['rental-end'].required = service === 'rental';
  fields.dates.required = service === 'transfer' || service === 'bus';
  document.querySelectorAll('[data-service-hint]').forEach(hint => { hint.hidden = hint.dataset.serviceHint !== service; });
  fieldError('rental-date-error', fields['rental-start']);
  fieldError('rental-date-error', fields['rental-end']);
  fieldError('travel-date-error', fields.dates);
  fallback.hidden = true;
}

function updateTransferFare() {
  if (!transferDate || !transferVehicle || !transferFare) return;
  const result = calculateTransferFare(transferDate.value, transferVehicle.value);
  transferFare.replaceChildren();
  const label = document.createElement('span');
  label.textContent = !result ? copy.chooseFare : result.bus ? copy.busFare : copy.vehicleFare;
  transferFare.append(label);
  if (result && !result.bus) {
    const price = document.createElement('strong');
    price.textContent = `฿${result.fare.toLocaleString('en-US')}`;
    transferFare.append(price);
  }
  if (validDate(transferDate.value)) fieldError('transfer-date-error', transferDate);
}

function validateServiceDates() {
  if (!interest) return true;
  if (interest.value === 'rental') {
    const start = fields['rental-start'];
    const end = fields['rental-end'];
    fieldError('rental-date-error', start);
    fieldError('rental-date-error', end);
    const invalid = !validDate(start.value) ? [start, copy.startError]
      : !validDate(end.value) ? [end, copy.endError]
        : end.value < start.value ? [end, copy.rangeError] : null;
    if (invalid) {
      fieldError('rental-date-error', invalid[0], invalid[1]);
      invalid[0].focus();
      return false;
    }
  } else if (['transfer', 'bus'].includes(interest.value)) {
    fieldError('travel-date-error', fields.dates);
    if (!validDate(fields.dates.value)) {
      fieldError('travel-date-error', fields.dates, copy.travelError);
      fields.dates.focus();
      return false;
    }
  }
  return true;
}

function inquiryUrl() {
  const lines = [copy.greeting, `${copy.name}: ${fields.name.value.trim()}`, `${copy.service}: ${interest.selectedOptions[0].text}`];
  const service = interest.value;
  if (service === 'rental') {
    if (fields['preferred-model'].value) lines.push(`${copy.model}: ${fields['preferred-model'].value}`);
    lines.push(`${copy.start}: ${fields['rental-start'].value}`, `${copy.end}: ${fields['rental-end'].value}`);
  } else if (['transfer', 'bus'].includes(service)) {
    lines.push(`${copy.dates}: ${fields.dates.value}`);
    if (fields.people.value) lines.push(`${copy.people}: ${fields.people.value}`);
    if (fields['pickup-notes'].value.trim()) lines.push(`${copy.pickup}: ${fields['pickup-notes'].value.trim()}`);
  } else if (fields['general-dates'].value.trim()) lines.push(`${copy.generalDates}: ${fields['general-dates'].value.trim()}`);
  const summary = fields['inquiry-summary'].value.trim();
  if (summary && !(service === 'rental' && summary === copy.rentalInquiry(fields['preferred-model'].value))) lines.push(`${copy.summary}: ${summary}`);
  if (fields.details.value.trim()) lines.push(`${copy.details}: ${fields.details.value.trim()}`);
  return `https://wa.me/66929894495?text=${encodeURIComponent(lines.join('\n'))}`;
}

if (form && interest) {
  syncService();
  interest.addEventListener('change', () => { syncService(true); refreshSummary(); });
  fields['preferred-model'].addEventListener('change', refreshSummary);
  fields.dates.addEventListener('change', refreshSummary);
  for (const id of ['rental-start', 'rental-end', 'dates']) fields[id].addEventListener('input', () => {
    if (id === 'dates') fieldError('travel-date-error', fields.dates);
    else {
      fieldError('rental-date-error', fields['rental-start']);
      fieldError('rental-date-error', fields['rental-end']);
    }
  });
  // Let the inline date errors run before native required-field validation.
  form.noValidate = true;
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateServiceDates() || !form.reportValidity()) return;
    const url = inquiryUrl();
    fallbackLink.href = url;
    fallback.hidden = true;
    const popup = window.open(url, '_blank');
    if (popup) popup.opener = null;
    else {
      fallback.hidden = false;
      fallback.focus();
    }
  });
  document.querySelectorAll('[data-choice]:not(#transfer-inquiry)').forEach(link => link.addEventListener('click', () => {
    const value = link.dataset.choice;
    interest.value = ['rental', 'transfer', 'bus', 'other'].includes(value) ? value : 'other';
    syncService(true);
    if (interest.value === 'other') showSummary(copy.otherInquiry(value));
  }));
  document.querySelectorAll('[data-rental-model]').forEach(link => link.addEventListener('click', () => {
    interest.value = 'rental';
    syncService(true);
    fields['preferred-model'].value = link.dataset.rentalModel;
    refreshSummary();
  }));
}

if (transferDate) transferDate.addEventListener('change', updateTransferFare);
if (transferVehicle) transferVehicle.addEventListener('change', updateTransferFare);
if (transferInquiry) transferInquiry.addEventListener('click', event => {
  const result = calculateTransferFare(transferDate.value, transferVehicle.value);
  if (!result) {
    event.preventDefault();
    fieldError('transfer-date-error', transferDate, copy.panelDateError);
    transferDate.focus();
    return;
  }
  updateTransferFare();
  if (!form || !interest) return;
  interest.value = result.bus ? 'bus' : 'transfer';
  syncService(true);
  transferSelection = result.bus ? null : { vehicle: transferVehicle.value };
  fields.dates.value = transferDate.value;
  refreshSummary();
});

const mobileMenu = document.querySelector('.mobile-nav');
if (mobileMenu) mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { mobileMenu.open = false; }));

const budget = document.querySelector('#budget-filter');
const rentalCards = [...document.querySelectorAll('.rental-card[data-daily-rate]')];
function filterRentals() {
  if (!budget) return;
  const limit = budget.value === 'all' ? Infinity : Number(budget.value);
  let shown = 0;
  rentalCards.forEach(card => {
    card.hidden = Number(card.dataset.dailyRate) > limit;
    if (!card.hidden) shown += 1;
  });
  document.querySelector('#rental-count').textContent = copy.count(shown);
  document.querySelector('#rental-empty').hidden = shown !== 0;
}
if (budget) {
  document.querySelector('#rental-filters').hidden = false;
  budget.addEventListener('change', filterRentals);
  for (const id of ['budget-reset', 'empty-reset']) document.getElementById(id).addEventListener('click', () => {
    budget.value = 'all';
    filterRentals();
    budget.focus();
  });
  filterRentals();
}

// Hand off a draft only when the visitor switches locale, within this browser tab.
const draftKey = 'thaitov-inquiry-locale-v1';
if (form && interest) {
  const status = document.getElementById('draft-status');
  const scope = form.dataset.draftScope;
  const fieldIds = Object.keys(fields);
  try {
    const raw = sessionStorage.getItem(draftKey);
    if (raw) {
      sessionStorage.removeItem(draftKey);
      const draft = JSON.parse(raw);
      if (draft.scope === scope && Date.now() - draft.createdAt < 2 * 60 * 60 * 1000 && ['rental', 'transfer', 'bus', 'other', ''].includes(draft.service)) {
        for (const id of fieldIds) if (typeof draft.values?.[id] === 'string') fields[id].value = draft.values[id];
        interest.value = draft.service;
        syncService();
        transferSelection = draft.quote && Object.hasOwn(paiTransferPrices, draft.quote.vehicle) ? draft.quote : null;
        if (!draft.summaryEdited) refreshSummary();
        else document.querySelector('#selected-inquiry').hidden = !fields['inquiry-summary'].value;
        if (budget && ['all', '300', '500', '1200'].includes(draft.budget)) { budget.value = draft.budget; filterRentals(); }
        if (transferDate && validDate(fields.dates.value)) transferDate.value = fields.dates.value;
        if (transferVehicle && (transferSelection || interest.value === 'bus')) transferVehicle.value = transferSelection?.vehicle || 'bus';
        updateTransferFare();
        status.textContent = copy.draftRestored;
        status.hidden = false;
      }
    }
  } catch { /* The form remains usable if tab storage is unavailable or malformed. */ }
  document.querySelectorAll('.language-switch a').forEach(link => link.addEventListener('click', event => {
    if (link.hreflang === document.documentElement.lang) return;
    const values = Object.fromEntries(fieldIds.map(id => [id, fields[id].value]));
    const hasDraft = Object.values(values).some(value => value.trim()) || transferSelection || (budget && budget.value !== 'all');
    if (!hasDraft) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ scope, createdAt: Date.now(), service: interest.value, values,
        quote: transferSelection, summaryEdited: fields['inquiry-summary'].value !== lastGeneratedSummary, budget: budget?.value }));
      if (location.hash && document.getElementById(location.hash.slice(1))) link.hash = location.hash;
    } catch {
      if (link.dataset.draftLossWarned === 'true') return;
      event.preventDefault();
      link.dataset.draftLossWarned = 'true';
      status.textContent = copy.draftUnavailable;
      status.hidden = false;
      status.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }));
}
