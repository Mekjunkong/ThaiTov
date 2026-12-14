function routeTravel(){
  if(location.pathname==='/' && ['top', 'rentals', 'transfers', 'transfer-date', 'transfer-date-error', 'transfer-vehicle', 'transfer-fare', 'transfer-period-note', 'transfer-inquiry', 'plan', 'trip-form', 'name', 'interest', 'preferred-model', 'rental-start', 'rental-end', 'rental-date-error', 'dates', 'people', 'travel-date-error', 'pickup-notes', 'general-dates', 'selected-inquiry', 'inquiry-summary', 'details', 'whatsapp-fallback', 'whatsapp-fallback-link', 'draft-status', 'how', 'destinations', 'day-guides', 'experiences'].includes(location.hash.slice(1)))
    location.replace('/travel/'+location.search+location.hash);
}
routeTravel();
addEventListener('hashchange',routeTravel);
