import { TIME_ZONE } from './config.js';
import { mountAnatomy } from './anatomy.js';
import { renderDiary, renderNutrition } from './view.js';

document.querySelector('#date').textContent = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  weekday: 'short', day: 'numeric', month: 'short',
}).format(new Date());

mountAnatomy(document.querySelector('#anatomy'));
renderNutrition();
renderDiary([]);
