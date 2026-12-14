(() => {
  const english = document.documentElement.lang === 'en';
  const form = document.getElementById('activity-form');
  const choice = document.getElementById('activity-choice');
  const date = document.getElementById('activity-date');
  const people = document.getElementById('activity-people');
  const notes = document.getElementById('activity-notes');
  const preview = document.getElementById('activity-preview');
  const ready = document.getElementById('activity-ready');
  const draftStatus = document.getElementById('activity-draft-status');
  const context = document.getElementById('activity-context');
  const key = 'thaitov-activity-inquiry-v1';
  const copy = english ? {
    dateError: 'Choose a valid preferred date.',
    pastDate: 'Choose today or a future date.',
    peopleError: 'Enter a whole number of people greater than zero, or leave this blank.',
    ready: 'Your inquiry is ready to review below. Nothing has been sent.',
    restored: 'Your activity inquiry details were kept when you changed languages.',
    storage: 'Your browser could not keep these details. Changing language will clear them; select the language again to continue.',
    greeting: 'Hello Thai Tov! I would like to ask about an activity.',
    activity: 'Activity', date: 'Preferred date', people: 'Number of people', notes: 'Questions / details',
    confirmation: 'Please clarify whether you can help arrange this activity, and confirm availability, final price, inclusions and terms. This is an inquiry, not a booking.'
  } : {
    dateError: 'יש לבחור תאריך מועדף תקין.',
    pastDate: 'יש לבחור היום או תאריך עתידי.',
    peopleError: 'יש להזין מספר שלם של משתתפים הגדול מאפס, או להשאיר את השדה ריק.',
    ready: 'הפנייה מוכנה לבדיקה בהמשך. דבר לא נשלח.',
    restored: 'פרטי הפנייה לפעילות נשמרו במעבר לשפה זו.',
    storage: 'הדפדפן לא הצליח לשמור את הפרטים. מעבר שפה ימחק אותם; בחרו שוב בשפה כדי להמשיך.',
    greeting: 'שלום Thai Tov! אשמח לברר על פעילות.',
    activity: 'פעילות', date: 'תאריך מועדף', people: 'מספר משתתפים', notes: 'שאלות / פרטים',
    confirmation: 'נא להבהיר האם תוכלו לסייע בארגון הפעילות, ולאשר זמינות, מחיר סופי, מה כלול ותנאים. זו פנייה לבירור, לא הזמנה.'
  };
  form.hidden = false;
  form.noValidate = true;
  const activityHints = english ? {
    'flying-tiger': ['Doi Saket, outside Chiang Mai. Ask which course and pickup area fit your plans.', 'For example: preferred package, pickup area or participant requirements'],
    phoenix: ['Mae Rim, outside Chiang Mai. Specify ziplining or the high-rope course; requirements differ.', 'For example: zipline or high-rope course, participant ages or pickup area'],
    'pai-adventures': ['Soppong, outside Pai town. Confirm the meeting point, full journey time and conditions for your date.', 'For example: rafting, trekking or caving, travel arrangements or physical demands'],
    bebe: ['In Pai. Ask about the class menu, market visit and dietary requirements.', 'For example: menu, allergies, dietary requirements or teaching language']
  } : {
    'flying-tiger': ['דוי סאקט, מחוץ לצ׳יאנג מאי. בררו איזה מסלול ואזור איסוף מתאימים לתוכנית שלכם.', 'למשל: חבילה מועדפת, אזור איסוף או תנאי השתתפות'],
    phoenix: ['מאה רים, מחוץ לצ׳יאנג מאי. ציינו אומגות או מסלול חבלים; תנאי ההשתתפות שונים.', 'למשל: אומגות או מסלול חבלים, גיל המשתתפים או אזור איסוף'],
    'pai-adventures': ['סופונג, מחוץ לעיירה פאי. אשרו נקודת מפגש, זמן נסיעה כולל ותנאים לתאריך שלכם.', 'למשל: רפטינג, טרקים או מערות, הגעה או מאמץ גופני'],
    bebe: ['בפאי. בררו על התפריט, הביקור בשוק וצרכים תזונתיים.', 'למשל: תפריט, אלרגיות, צרכים תזונתיים או שפת הדרכה']
  };
  function updateActivityContext() {
    const [hint, placeholder] = activityHints[choice.value];
    context.textContent = hint;
    notes.placeholder = placeholder;
  }
  function today() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
  date.min = today();
  const validDate = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  };
  const error = (field, message) => {
    const output = document.getElementById(`${field.id}-error`);
    output.textContent = message;
    output.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  };
  function invalidatePreview() {
    preview.hidden = true;
    ready.textContent = '';
    document.getElementById('activity-whatsapp').href = 'https://wa.me/66929894495';
  }
  form.addEventListener('input', () => {
    invalidatePreview();
    error(date, '');
    error(people, '');
  });
  form.addEventListener('change', invalidatePreview);
  choice.addEventListener('change', updateActivityContext);
  document.querySelectorAll('[data-activity]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    choice.value = link.dataset.activity;
    updateActivityContext();
    invalidatePreview();
    history.replaceState(null, '', '#activity-inquiry');
    document.getElementById('activity-inquiry').scrollIntoView({ block: 'start', behavior: 'auto' });
    choice.focus({ preventScroll: true });
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    error(date, '');
    error(people, '');
    if (!validDate(date.value)) {
      error(date, copy.dateError);
      date.focus();
      return;
    }
    date.min = today();
    if (date.value < date.min) {
      error(date, copy.pastDate);
      date.focus();
      return;
    }
    if (people.validity.badInput || (people.value && (!Number.isSafeInteger(Number(people.value)) || Number(people.value) < 1))) {
      error(people, copy.peopleError);
      people.focus();
      return;
    }
    const text = [copy.greeting, `${copy.activity}: ${choice.selectedOptions[0].textContent}`, `${copy.date}: ${date.value}`];
    if (people.value) text.push(`${copy.people}: ${people.value}`);
    if (notes.value.trim()) text.push(`${copy.notes}: ${notes.value.trim()}`);
    text.push(copy.confirmation);
    const message = text.join('\n');
    document.getElementById('activity-preview-text').textContent = message;
    document.getElementById('activity-whatsapp').href = `https://wa.me/66929894495?text=${encodeURIComponent(message)}`;
    preview.hidden = false;
    ready.textContent = copy.ready;
    preview.focus({ preventScroll: true });
    preview.scrollIntoView({ block: 'center', behavior: 'auto' });
  });
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    sessionStorage.removeItem(key);
    if (saved && Date.now() - saved.at < 7200000 && [...choice.options].some(option => option.value === saved.activity)) {
      choice.value = saved.activity;
      date.value = typeof saved.date === 'string' ? saved.date : '';
      people.value = typeof saved.people === 'string' ? saved.people : '';
      notes.value = typeof saved.notes === 'string' ? saved.notes : '';
      draftStatus.textContent = copy.restored;
      draftStatus.hidden = false;
    }
  } catch { /* A blocked store must not prevent a fresh inquiry. */ }
  updateActivityContext();
  document.querySelector('.activity-edit').addEventListener('click', event => {
    event.preventDefault();
    document.getElementById('activity-inquiry').scrollIntoView({ block: 'start', behavior: 'auto' });
    choice.focus({ preventScroll: true });
  });
  let warnedHref = '';
  document.querySelectorAll('.language-switch a').forEach(link => link.addEventListener('click', event => {
    if (link.lang === document.documentElement.lang || (!date.value && !people.value && !notes.value && choice.selectedIndex === 0)) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), activity: choice.value, date: date.value, people: people.value, notes: notes.value }));
      link.hash = 'activity-inquiry';
    } catch {
      if (warnedHref === link.href) return;
      event.preventDefault();
      warnedHref = link.href;
      draftStatus.textContent = copy.storage;
      draftStatus.hidden = false;
      draftStatus.scrollIntoView({ block: 'center' });
    }
  }));
  const menu = document.querySelector('.mobile-nav');
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
})();
