import { readFile } from 'node:fs/promises';
import path from 'node:path';

export async function loadPageDates(root, key) {
  const dates = JSON.parse(await readFile(path.join(root, 'content/page-dates.json'), 'utf8'))[key];
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const valid = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date && date <= today;
  if (!dates || !valid(dates.datePublished) || !valid(dates.dateModified) || dates.dateModified < dates.datePublished) {
    throw new Error(`Invalid publication or modification date for ${key}`);
  }
  return { datePublished: dates.datePublished, dateModified: dates.dateModified };
}

export function renderPageDates(dates, locale) {
  const en = locale === 'en';
  const format = new Intl.DateTimeFormat(en ? 'en-US' : 'ko-KR', {
    timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric',
  });
  const time = date => `<time datetime="${date}">${format.format(new Date(date))}</time>`;
  const published = `${en ? 'Published:' : '공개일:'} ${time(dates.datePublished)}`;
  const modified = dates.datePublished === dates.dateModified ? '' :
    ` <span>${en ? 'Last updated:' : '최종 수정일:'} ${time(dates.dateModified)}</span>`;
  return `<p class="page-dates"><span>${published}</span>${modified}</p>`;
}
