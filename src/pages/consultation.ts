import demo from '../../content/demo.json' with { type: 'json' }
import { phone, mail, icon } from '../components/ui.ts'
import { esc } from '../utils/html.ts'
export const consultation = {
  title: 'Free consultation',
  description:
    'Plan a custom storage consultation with Juan and Ranay Toledo. Explore the scheduling request using sample data only.',
  script: 'consultation',
  body: `<section class="wrap block consult"><div><div class="label">Queen Creek &amp; Phoenix metro</div>
 <h1>Free consultation</h1>
 <p>Show us the space you’d like to change. A designer will visit, take measurements and talk through your storage needs with you. There’s no obligation.</p>
 <div class="contact">${phone}${mail}</div></div>
 <div class="panel"><h2>Try a sample request</h2>
 <p>Demo only. Contact details are fixed examples. No appointment will be booked and no email will be sent.</p>
 <form id="consult" method="post" action="/api/consultation" autocomplete="off">
 ${(['name', 'email', 'phone'] as const).map((key) => `<label>${key[0].toUpperCase() + key.slice(1)}<input readonly type="${key === 'phone' ? 'tel' : key === 'name' ? 'text' : 'email'}" value="${esc(demo[key])}" id="${key}"></label>`).join('')}
 <label>Which space needs help? (required)<select required id="space"><option value="">Choose a space</option>${demo.spaces.map((item) => `<option>${esc(item)}</option>`).join('')}</select></label>
 <button type="submit" class="btn" disabled>Send sample request ${icon('arrow')}</button>
 <span role="status" aria-live="polite"></span>
 <noscript>JavaScript is required for this demo.</noscript>
 </form><a class="text-link" href="/privacy">How the demo handles data</a></div></section>`,
}
