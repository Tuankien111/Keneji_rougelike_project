import { forms } from '../game/elements';
import { elementIcon, upcoming } from './element-icons';
import type { DialElement } from './element-icons';

export const order = ['fire', 'wind', 'grass', 'ice', 'earth', 'storm'] as const satisfies readonly DialElement[];

function around(n: number, render: (index: number) => string) {
  return Array.from({ length: n }, (_, i) =>
    `<g transform="rotate(${i * 360 / n})">${render(i)}</g>`).join('');
}

export function elementList() {
  return `<h2>Nguyên tố</h2><dl class="element-list">${order.map(key => {
    const future = key === 'grass' || key === 'earth';
    return `<dt data-form-icon="${key}">${elementIcon(key)}${future ? upcoming[key] : forms[key].name}</dt>
      <dd>${future ? 'Chưa mở' : forms[key].weapon}</dd>`;
  }).join('')}</dl><p>Rê chuột lên huy hiệu để xem chỉ số. Bạn có thể đổi hệ trước khi nhấn Sẵn sàng.</p>`;
}

const lock = `<svg class="seal" viewBox="0 0 20 20" aria-hidden="true">
  <path d="M6 9V6a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2" fill="none"/>
  <rect x="3" y="8" width="14" height="10" rx="2" fill="currentColor"/>
  <path d="M10 11v4" stroke="#161b24" stroke-width="2.2"/></svg>`;

function badge(key: DialElement, i: number) {
  const future = key === 'grass' || key === 'earth';
  const name = future ? upcoming[key] : forms[key].name;
  const angle = i * 2 * Math.PI / order.length;
  return `<button type="button" class="sector" data-form="${key}"
      style="left:${50 + 36 * Math.sin(angle)}%;top:${50 - 36 * Math.cos(angle)}%"
      aria-label="${name}${future ? ' · Chưa mở' : ''}" ${future ? 'aria-disabled="true"' : 'aria-pressed="false"'}>
      <span class="crest">${elementIcon(key)}</span>${future ? lock : ''}
    </button>`;
}

export function watchFace() {
  return `<div class="dial" role="group" aria-label="Chọn nguyên tố">
    <svg class="bezel" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <circle r="197" opacity=".28"/><circle r="190" opacity=".38" stroke-dasharray="1 4"/>
      <circle r="178" opacity=".34"/>
      ${around(120, i => `<path d="M0 -177V${i % 5 ? -174 : -168}" stroke-width="${i % 5 ? 1 : 2}" opacity="${i % 5 ? .35 : .76}"/>`)}
      <circle r="154" stroke-width="2" opacity=".54"/>
      <circle r="144" stroke-width="11" stroke="#0a1220"/>
      <circle r="144" stroke-width="6" opacity=".43"/>
      <circle r="144" stroke-width="1.5" stroke="#ffdda4"/>
      <circle r="134" stroke-dasharray="1 3" stroke-width="2" opacity=".7"/>
      <circle r="112" opacity=".27"/>
      ${around(6, () => `<g transform="rotate(30)">
        <path d="M-5 -195L0 -200L5 -195L0 -190Z" fill="#152531"/>
        <path d="M0 -190V-161M-9 -144L0 -153L9 -144L0 -135Z" stroke-width="1.2" fill="#222330"/>
        <path d="M0 -149L4 -144L0 -139L-4 -144Z" fill="#ffe9ab" stroke="none"/>
        <path d="M-23 -116Q0 -108 23 -116M0 -130V-115" opacity=".55"/>
        <circle r="2" cy="-104" fill="currentColor"/>
      </g>`)}
    </svg>
    <div class="dial-heart" aria-hidden="true">
      <svg class="compass" viewBox="-100 -100 200 200" fill="none" stroke="currentColor">
        <circle r="84" opacity=".45"/><circle r="74" stroke-dasharray="1 6"/>
        ${around(12, i => `<path d="M0 -${i % 3 ? 60 : 90}L8 -38L0 -28L-8 -38Z" opacity="${i % 3 ? .36 : .8}"/>`)}
        <path d="M0 -32L22 0L0 32L-22 0Z" stroke-width="2"/>
        <path d="M0 -21L13 0L0 21L-13 0Z" fill="currentColor"/>
      </svg>
      <div class="insignia"></div>
    </div>
    ${order.map(badge).join('')}
  </div>`;
}
