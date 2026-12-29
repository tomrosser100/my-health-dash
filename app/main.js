import { TIME_ZONE } from './config.js';

document.querySelector('#date').textContent = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  dateStyle: 'full',
}).format(new Date());
