import { controls, forms, upgrades } from '../game/elements';
import type { Form, Playable, Stat } from '../game/elements';
import type { RunSnapshot } from '../game/run';
import { attunementScene } from '../view/attunement';
import type { WebGLRenderer } from 'three';

const symbols = {
  storm: 'M22 3 6 21h11l-4 16 21-23H22l4-11Z',
  ice: 'M20 2v36M5 11l30 18M5 29l30-18M15 6l5 5 5-5M15 34l5-5 5 5M6 17l6-2-1-6M29 31l-1-6 6-2M6 23l6 2-1 6M29 9l-1 6 6 2',
  wind: 'M3 15h19a6 6 0 1 0-6-6M5 21h26a5 5 0 1 0-4-8M9 27h13a5 5 0 1 1-5 5',
  fire: 'M20 3c3 12-10 12-8 21-3-2-4-5-4-7C-1 40 36 44 33 21c-1-5-5-12-13-18Zm1 18c0 6-8 6-4 13 4 5 13-3 4-13Z',
};

export function mountWatch(viewport: HTMLElement, transform: (form: Playable) => void) {
  const draw = attunementScene();
  const layer = document.createElement('section');
  layer.className = 'attune';
  layer.setAttribute('aria-label', 'Đồng hồ nguyên tố');
  const previewStats = document.createElement('section');
  previewStats.className = 'preview-stats';
  document.querySelector('.panel')!.prepend(previewStats);
  const order: (Form | null)[] = ['storm', 'fire', null, 'ice', null, 'wind'];
  layer.innerHTML = `
    <header><small>KENEJI &nbsp; / &nbsp; 03 A</small><h2>Chọn nguyên tố</h2></header>
    <div class="dial">${order.map((key,index) => `
      <button class="sector" style="--angle:${index * 60}deg" data-form="${key ?? 'mystery'}"
        aria-label="${key ? forms[key].name : 'Hệ bí ẩn'}">
        <span>${key ? '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + symbols[key] + '"/></svg>' : '?'}</span>
      </button>`).join('')}<i aria-hidden="true"></i></div>
    <div class="form-copy"><strong></strong><span></span></div>
    <p role="status"></p>
    <button type="button" id="ready-form" disabled>Sẵn sàng</button>`;
  viewport.append(layer);
  const message = layer.querySelector('p')!;
  const name = layer.querySelector('.form-copy strong')!;
  const info = layer.querySelector('.form-copy span')!;
  const buttons = [...layer.querySelectorAll<HTMLButtonElement>('.sector')];
  const ready = layer.querySelector<HTMLButtonElement>('#ready-form')!;
  let selected: Playable | undefined;
  let since = performance.now();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function preview(key: Form) {
    const form = forms[key];
    previewStats.innerHTML = `<h2>${form.name} · ${form.weapon}</h2>
      <dl>${(Object.keys(controls) as Stat[]).map(stat => `
        <dt>${controls[stat][0]}</dt><dd>${stat === 'mana' && !form.mana ? 'Không dùng' :
          form[stat].toLocaleString('vi-VN') + controls[stat][4]}</dd>`).join('')}</dl>
      <p>${key === 'wind' ? 'Bắn xuyên quái, thu lông để hất nhẹ kẻ địch.' :
         key === 'storm' ? 'Quật búa cận chiến, ném búa và lao theo sét.' : key === 'ice'
           ? 'Móc bằng găng băng, dựng dãy băng. Giữ trái 3 giây để vào cuồng nộ.'
           : 'Gọi hai đợt mưa tên. Giữ vòng lửa tối đa 4 giây, thả để quét toàn sân.'}</p>`;
    name.textContent = form.name + ' · ' + form.role;
    info.textContent = form.hp + ' HP   /   ' + (form.mana ? form.mana + ' Mana' : '6 lông vũ') + '   /   ' + form.dmg + '% DMG';
  }
  for (const [i, button] of buttons.entries()) {
    const key = order[i];
    if (!key) {
      button.onclick = () => { message.textContent = 'Hệ bí ẩn chưa thức tỉnh.'; };
      continue;
    }
    button.onmouseenter = button.onfocus = () => { if (!selected) preview(key); };
    button.onclick = () => {
      if (key !== selected) since = performance.now();
      selected = key;
      preview(key);
      for (const sector of buttons) sector.setAttribute('aria-pressed', String(sector === button));
      ready.disabled = false;
      ready.textContent = 'Sẵn sàng · ' + forms[key].name;
      message.textContent = '';
    };
  }
  ready.onclick = () => {
    if (!selected || layer.hidden) return;
    layer.hidden = true;
    previewStats.hidden = true;
    transform(selected);
  };
  function open() {
    selected = undefined;
    since = performance.now();
    layer.hidden = false;
    previewStats.hidden = false;
    for (const sector of buttons) sector.setAttribute('aria-pressed', 'false');
    ready.disabled = true;
    ready.textContent = 'Sẵn sàng';
    message.textContent = 'Chọn một hệ để biến thân';
    preview('wind');
  }
  open();
  return {
    open, get active() { return !layer.hidden; },
    draw(renderer: WebGLRenderer) {
      const time = performance.now() / 1000;
      const elapsed = time - since / 1000;
      draw(renderer, selected, reduced.matches ? 1 : elapsed, reduced.matches ? 0 : time);
    },
  };
}

export function mountTesting(edit: (key: Stat, value: number) => void, clear: () => void) {
  const panel = document.querySelector<HTMLElement>('.panel')!;
  const testing = document.createElement('details');
  testing.className = 'test-stats';
  testing.open = true;
  testing.innerHTML = `<summary>Bảng test <span></span></summary><div class="stat-list"></div>
    <button type="button" id="clear-room">Dọn quái <span>9 999 DMG</span></button><p></p>`;
  panel.prepend(testing);
  const clearButton = testing.querySelector('button')!;
  clearButton.onclick = clear;
  const list = testing.querySelector('div')!;
  const sliders = (Object.keys(controls) as Stat[]).map(key => {
    const [name, min, max, step, unit] = controls[key];
    const row = document.createElement('label');
    row.innerHTML = `<span>${name}</span><output></output><input id="stat-${key}" type="range" aria-label="${name}"
      min="${min}" max="${max}" step="${step}">`;
    const input = row.querySelector('input')!;
    input.oninput = () => edit(key, input.valueAsNumber);
    input.addEventListener('pointerup', () => {
      if (last?.phase === 'fighting' && !wasPaused) document.getElementById('arena')?.focus({ preventScroll: true });
    });
    list.append(row);
    return { key, max, row, input, unit, output: row.querySelector('output')! };
  });
  const actions = panel.querySelector('.actions')!;
  testing.after(actions);
  const hints = [...panel.querySelectorAll('.controls dd')];
  const original = hints.map(hint => hint.textContent);
  const wind = ['Bắn một lông', 'Bắn quạt · Tối đa 2 giây', 'Thu tất cả lông', 'Lướt né'];
  const ice = ['Móc trái, phải luân phiên', 'Băng vực · Giữ 3 giây', 'Dãy băng · 13 m · Rộng ×1,5 khi cuồng nộ', 'Lướt + chạm trái để đập đất'];
  const fire = ['Cầu lửa · Đốt và hồi Mana', 'Vòng lửa · Thả quét sân · 30 Mana', 'Mưa tên ×2 · 15 Mana', 'Lướt né'];
  const history = testing.querySelector('p')!;
  let last: RunSnapshot | undefined;
  let wasPaused = false;
  return (snapshot: RunSnapshot, paused: boolean) => {
    if (last === snapshot && paused === wasPaused) return;
    last = snapshot;
    wasPaused = paused;
    const hero = snapshot.hero;
    testing.hidden = !hero;
    actions.toggleAttribute('hidden', !hero);
    panel.querySelector<HTMLElement>('#run-tip')!.hidden = !hero;
    panel.querySelector<HTMLElement>('.controls')!.hidden = !hero;
    panel.querySelector<HTMLElement>('#controls-heading')!.hidden = !hero;
    if (!hero) return;
    const air = hero.form === 'wind';
    for (let i = 2; i <= 5; i++) hints[i].textContent = hero.form === 'storm' ? original[i] : ({ wind, ice, fire })[hero.form][i - 2];
    testing.querySelector('summary span')!.textContent = forms[hero.form].name;
    clearButton.disabled = paused || snapshot.phase !== 'fighting';
    for (const { key, max, input, row, output, unit } of sliders) {
      row.hidden = key === 'mana' && air;
      input.disabled = snapshot.phase !== 'fighting' && snapshot.phase !== 'intro';
      input.max = String(Math.max(max, hero[key]));
      input.value = String(hero[key]);
      output.value = String(hero[key]).replace('.', ',') + unit;
    }
    history.textContent = snapshot.collected?.length
      ? 'Đã nhận · ' + snapshot.collected.map(k => upgrades[k][1]).join(' · ')
      : 'Chỉnh trực tiếp trong lượt. Nhấn R để chọn lại hệ.';
  };
}
