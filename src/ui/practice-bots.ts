import './practice-bots.css';
import type { PracticeKind } from '../modules/sparring';

type PracticeActions = {
  pause(): void;
  resume(): void;
  add(kind: PracticeKind, count: number): number;
  clear(): void;
};

const roster = {
  charger: { name: 'Húc Giáp', hint: 'Lao thẳng khi đã khóa hướng.' },
  shooter: { name: 'Gai Nhãn', hint: 'Ngắm rồi bắn loạt đạn từ xa.' },
  scythe: { name: 'Liềm Gác', hint: 'Áp sát và quét liềm.' },
  reaper: { name: 'Liềm Tốc', hint: 'Di chuyển nhanh, áp sát để chém.' },
  shield: { name: 'Khiên Thép', hint: 'Tiến tới sau lớp khiên phía trước.' },
  spore: { name: 'Bào Tử', hint: 'Tạo vùng nguy hiểm từ xa.' },
  miner: { name: 'Phóng Mìn', hint: 'Đặt mìn nổ chậm trên sân.' },
  warden: { name: 'Hộ Vệ Khe Nứt', hint: 'Tạo vành tấn công quanh mình.' },
  varkha: { name: 'Varkha', hint: 'Phun axit, gây độc và bảo vệ ổ trứng.' },
  kharvex: { name: 'Kharvex', hint: 'Dùng hai rìu và đòn lao.' },
  target: { name: 'Hình nhân', hint: 'Đứng yên để thử đòn và đo sát thương.' },
} satisfies Record<PracticeKind, { name: string; hint: string }>;

const groups: { label: string; kinds: PracticeKind[] }[] = [
  { label: 'Quái', kinds: ['charger', 'shooter', 'scythe', 'reaper', 'shield', 'spore', 'miner', 'warden'] },
  { label: 'Trùm', kinds: ['varkha', 'kharvex'] },
  { label: 'Đích tập', kinds: ['target'] },
];

const botIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4V2m-4 4h8l2 2v7l-2 2H6l-2-2V8l2-2Zm1 5h1m4 0h1"/></svg>';
const clearIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5h12M8 5V3h4v2M6 5l1 11h6l1-11M9 8v5m2-5v5"/></svg>';
const closeIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8"/></svg>';

export function mountPracticeBots(viewport: HTMLElement, actions: PracticeActions) {
  const document = viewport.ownerDocument;
  const canvas = viewport.querySelector('canvas');
  const root = document.createElement('div');
  root.className = 'practice-bots';
  root.hidden = true;
  root.innerHTML = `
    <div class="practice-bot-tools" role="group" aria-label="Bot luyện tập">
      <button id="add-bot" type="button" aria-haspopup="dialog" aria-controls="practice-bot-dialog" aria-expanded="false">
        ${botIcon} Thêm bot
      </button>
      <button id="clear-bot" type="button" aria-label="Dọn bot trên sân">
        ${clearIcon} Dọn bot
      </button>
      <output id="practice-bot-status" role="status"></output>
    </div>
    <div class="practice-bot-layer" hidden>
      <form id="practice-bot-dialog" role="dialog" aria-modal="true" aria-labelledby="practice-bot-title" novalidate>
        <header class="practice-bot-heading">
          <span class="practice-bot-emblem">${botIcon}</span>
          <h2 id="practice-bot-title">Thêm bot</h2>
          <button id="practice-bot-close" type="button" aria-label="Hủy thêm bot">${closeIcon}</button>
        </header>
        <label class="practice-bot-field practice-bot-type">
          <span>Loại bot</span>
          <select id="practice-bot-kind"></select>
        </label>
        <label for="practice-bot-count" class="practice-bot-count-label">Số lượng</label>
        <div class="practice-bot-stepper">
          <button id="practice-bot-minus" type="button" aria-label="Giảm số lượng">−</button>
          <input id="practice-bot-count" type="number" inputmode="numeric" value="1" min="1" step="1"
            required aria-describedby="practice-bot-error">
          <button id="practice-bot-plus" type="button" aria-label="Tăng số lượng">+</button>
        </div>
        <p class="practice-bot-hint"></p>
        <p id="practice-bot-error" role="alert"></p>
        <footer class="practice-bot-actions">
          <button id="practice-bot-submit" type="submit">Thêm vào sân</button>
        </footer>
      </form>
    </div>`;

  const addButton = root.querySelector<HTMLButtonElement>('#add-bot')!;
  const clearButton = root.querySelector<HTMLButtonElement>('#clear-bot')!;
  const status = root.querySelector<HTMLOutputElement>('#practice-bot-status')!;
  const layer = root.querySelector<HTMLElement>('.practice-bot-layer')!;
  const form = root.querySelector<HTMLFormElement>('#practice-bot-dialog')!;
  const closeButton = root.querySelector<HTMLButtonElement>('#practice-bot-close')!;
  const kind = root.querySelector<HTMLSelectElement>('#practice-bot-kind')!;
  const count = root.querySelector<HTMLInputElement>('#practice-bot-count')!;
  const minus = root.querySelector<HTMLButtonElement>('#practice-bot-minus')!;
  const plus = root.querySelector<HTMLButtonElement>('#practice-bot-plus')!;
  const hint = root.querySelector<HTMLParagraphElement>('.practice-bot-hint')!;
  const error = root.querySelector<HTMLParagraphElement>('#practice-bot-error')!;
  for (const { label, kinds } of groups) {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const value of kinds) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = roster[value].name;
      group.append(option);
    }
    kind.append(group);
  }
  viewport.append(root);

  let noticeTimer: ReturnType<typeof setTimeout> | undefined;
  function notice(message: string) {
    clearTimeout(noticeTimer);
    status.textContent = message;
    if (message) noticeTimer = setTimeout(() => { status.textContent = ''; }, 5000);
  }

  function feedback(message = '', invalidCount = false) {
    error.textContent = message;
    if (invalidCount) count.setAttribute('aria-invalid', 'true');
    else count.removeAttribute('aria-invalid');
  }

  function updateCount() {
    minus.disabled = count.valueAsNumber === 1;
    feedback();
  }

  function stepCount(step: number) {
    const value = count.valueAsNumber;
    if (!Number.isSafeInteger(value) || value < 1) count.value = '1';
    else if (Number.isSafeInteger(value + step)) count.value = String(Math.max(1, value + step));
    if (count.valueAsNumber === 1 && document.activeElement === minus) plus.focus({ preventScroll: true });
    updateCount();
  }

  function updateKind() {
    hint.textContent = roster[kind.value as PracticeKind].hint;
    feedback();
  }

  function hidePanel() {
    layer.hidden = true;
    addButton.setAttribute('aria-expanded', 'false');
  }

  function dismiss() {
    if (layer.hidden) return;
    hidePanel();
    actions.resume();
    if (!root.hidden) canvas?.focus({ preventScroll: true });
  }

  addButton.addEventListener('click', () => {
    if (root.hidden || !layer.hidden) return;
    count.value = '1';
    updateCount();
    updateKind();
    notice('');
    layer.hidden = false;
    addButton.setAttribute('aria-expanded', 'true');
    actions.pause();
    if (!layer.hidden) {
      form.scrollTop = 0;
      kind.focus({ preventScroll: true });
    }
  });

  clearButton.addEventListener('click', () => {
    if (root.hidden || !layer.hidden) return;
    actions.clear();
    notice('Đã dọn bot trên sân.');
    canvas?.focus({ preventScroll: true });
  });

  closeButton.addEventListener('click', dismiss);
  layer.addEventListener('click', event => {
    if (event.target === layer) dismiss();
  });
  layer.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === 'Tab') {
      const controls = form.querySelectorAll<HTMLElement>('button:not(:disabled), input, select');
      const first = controls[0], last = controls[controls.length - 1];
      if (document.activeElement !== (event.shiftKey ? first : last)) return;
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  kind.addEventListener('change', updateKind);
  count.addEventListener('input', updateCount);
  minus.addEventListener('click', () => stepCount(-1));
  plus.addEventListener('click', () => stepCount(1));

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (layer.hidden) return;
    const amount = count.valueAsNumber;
    if (!Number.isSafeInteger(amount) || amount < 1) {
      feedback('Nhập số nguyên từ 1 trở lên.', true);
      count.focus();
      return;
    }
    const selection = kind.value as PracticeKind;
    const added = actions.add(selection, amount);
    if (added === 0) {
      feedback('Sân không còn chỗ cho loại bot này.');
      return;
    }
    if (layer.hidden) return;
    dismiss();
    if (!root.hidden) {
      const name = roster[selection].name;
      const message = added < amount
        ? `Đã thêm ${added}/${amount} ${name}. Sân không đủ chỗ.`
        : `Đã thêm ${added} ${name}.`;
      notice(message);
    }
  });

  return {
    setActive(active: boolean) {
      root.hidden = !active;
      if (!active) {
        hidePanel();
        notice('');
      }
    },
    get open() { return !layer.hidden; },
  };
}
