let nextId = 0;
let closeCurrent: (() => void) | undefined;

function enhanceSelect(select: HTMLSelectElement) {
  if (select.multiple || select.size > 1 || select.dataset.kitSelect === 'true') return;
  select.dataset.kitSelect = 'true';
  const id = `kit-select-${++nextId}`;
  const originalMargin = getComputedStyle(select);
  const wrapper = document.createElement('div');
  wrapper.className = 'kit-select';
  wrapper.style.marginTop = originalMargin.marginTop;
  wrapper.style.marginBottom = originalMargin.marginBottom;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'kit-select-trigger';
  button.id = `${id}-trigger`;
  button.setAttribute('role', 'combobox');
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', `${id}-list`);
  if (select.required) button.setAttribute('aria-required', 'true');
  for (const name of ['aria-describedby', 'aria-labelledby']) {
    const value = select.getAttribute(name);
    if (value) button.setAttribute(name, value);
  }
  const label = select.labels?.[0]?.cloneNode(true) as HTMLElement | undefined;
  label?.querySelectorAll('select, input, button').forEach(child => child.remove());
  button.setAttribute('aria-label', select.getAttribute('aria-label') || label?.textContent?.trim() || select.name.replace(/[_-]/g, ' ') || 'Selecciona una opción');
  const value = document.createElement('span');
  value.className = 'kit-select-value';
  value.setAttribute('aria-hidden', 'true');
  button.append(value);
  const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chevron.classList.add('kit-select-chevron');
  chevron.setAttribute('viewBox', '0 0 20 20');
  chevron.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'm6 8 4 4 4-4');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  chevron.append(path);
  button.append(chevron);
  const list = document.createElement('div');
  list.id = `${id}-list`;
  list.className = 'kit-select-menu';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', button.getAttribute('aria-label')!);
  list.hidden = true;
  document.body.append(list);
  select.before(wrapper);
  wrapper.append(select, button);
  select.classList.add('kit-select-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  let active = -1;
  let items: HTMLElement[] = [];
  let search = '';
  let searchTime = 0;
  let open = false;

  const syncValue = () => {
    value.textContent = select.selectedOptions[0]?.textContent || 'Selecciona una opción';
    button.disabled = select.disabled;
    button.classList.toggle('kit-select-placeholder', !select.value);
    items.forEach((item, index) => item.setAttribute('aria-selected', String(index === select.selectedIndex)));
  };
  const position = () => {
    if (!open) return;
    const rect = button.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportTop = viewport?.offsetTop || 0;
    const viewportBottom = viewportTop + (viewport?.height || innerHeight);
    const below = viewportBottom - rect.bottom - 12;
    const above = rect.top - viewportTop - 12;
    const upward = below < 180 && above > below;
    list.style.width = `${Math.min(rect.width, innerWidth - 16)}px`;
    list.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - rect.width - 8))}px`;
    list.style.maxHeight = `${Math.max(60, Math.min(300, upward ? above : below))}px`;
    list.style.top = `${upward ? Math.max(viewportTop + 8, rect.top - list.offsetHeight - 6) : rect.bottom + 6}px`;
  };
  const close = () => {
    open = false;
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
    if (closeCurrent === close) closeCurrent = undefined;
  };
  const activate = (index: number) => {
    active = index;
    items.forEach((item, i) => item.classList.toggle('is-active', i === active));
    if (items[active]) {
      button.setAttribute('aria-activedescendant', items[active].id);
      items[active].scrollIntoView({ block: 'nearest' });
    }
  };
  const choose = (index: number) => {
    if (select.options[index]?.disabled || items[index]?.getAttribute('aria-disabled') === 'true') return;
    select.selectedIndex = index;
    button.removeAttribute('aria-invalid');
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    syncValue();
    close();
    button.focus({ preventScroll: true });
  };
  const renderOptions = () => {
    list.replaceChildren();
    items = [];
    let group: Element | null = null;
    Array.from(select.options).forEach((option, index) => {
      const parent = option.parentElement;
      if (parent instanceof HTMLOptGroupElement && parent !== group) {
        const heading = document.createElement('div');
        heading.className = 'kit-select-group';
        heading.textContent = parent.label;
        heading.setAttribute('role', 'presentation');
        list.append(heading);
      }
      group = parent;
      const item = document.createElement('div');
      item.className = 'kit-select-option';
      item.id = `${id}-option-${index}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === select.selectedIndex));
      item.setAttribute('aria-disabled', String(option.disabled || (parent instanceof HTMLOptGroupElement && parent.disabled)));
      const check = document.createElement('span');
      check.className = 'kit-select-check';
      check.textContent = '✓';
      check.setAttribute('aria-hidden', 'true');
      const copy = document.createElement('span');
      copy.className = 'kit-select-option-copy';
      const title = document.createElement('span');
      title.textContent = option.label;
      copy.append(title);
      if (option.dataset.description) {
        const description = document.createElement('span');
        description.className = 'kit-select-description';
        description.textContent = option.dataset.description;
        copy.append(description);
      }
      item.append(check, copy);
      item.addEventListener('pointerdown', event => event.preventDefault());
      item.addEventListener('click', () => choose(index));
      if (option.hidden) item.hidden = true;
      list.append(item);
      items.push(item);
    });
  };
  const enabled = () => items.map((item, index) => ({ item, index })).filter(({ item }) => !item.hidden && item.getAttribute('aria-disabled') !== 'true').map(({ index }) => index);
  const show = () => {
    if (select.disabled || open) return;
    closeCurrent?.();
    closeCurrent = close;
    renderOptions();
    open = true;
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    position();
    activate(enabled().includes(select.selectedIndex) ? select.selectedIndex : (enabled()[0] ?? -1));
  };
  button.addEventListener('click', () => open ? close() : show());
  button.addEventListener('keydown', event => {
    if (event.key === 'Tab') { close(); return; }
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const wasOpen = open;
      show();
      const available = enabled();
      if (!available.length) return;
      if (event.key === 'Home') activate(available[0]);
      else if (event.key === 'End') activate(available[available.length - 1]);
      else if (wasOpen) activate(available[(available.indexOf(active) + (event.key === 'ArrowDown' ? 1 : -1) + available.length) % available.length]);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open && active >= 0) choose(active); else show();
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      show();
      search = Date.now() - searchTime > 650 ? event.key : search + event.key;
      searchTime = Date.now();
      const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const match = enabled().find(index => normalize(select.options[index].label).startsWith(normalize(search)));
      if (match !== undefined) activate(match);
    }
  });
  select.addEventListener('change', syncValue);
  select.addEventListener('focus', () => button.focus());
  select.addEventListener('invalid', event => {
    event.preventDefault();
    button.setAttribute('aria-invalid', 'true');
    // Only focus the first invalid field in the form's validation sequence.
    if (!select.form || select.form.querySelector(':invalid') === select) button.focus();
  });
  select.form?.addEventListener('reset', () => { close(); setTimeout(() => { syncValue(); button.removeAttribute('aria-invalid'); }, 0); });
  document.addEventListener('pointerdown', event => { if (!wrapper.contains(event.target as Node) && !list.contains(event.target as Node)) close(); });
  document.addEventListener('focusin', event => { if (!wrapper.contains(event.target as Node) && !list.contains(event.target as Node)) close(); });
  window.addEventListener('scroll', position, { capture: true, passive: true });
  window.addEventListener('resize', position, { passive: true });
  window.visualViewport?.addEventListener('resize', position);
  new MutationObserver(() => { syncValue(); if (open) { renderOptions(); position(); } }).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected', 'label', 'hidden'] });
  syncValue();
}

function initSelects() {
  document.querySelectorAll<HTMLSelectElement>('select').forEach(enhanceSelect);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSelects);
else initSelects();
document.addEventListener('astro:page-load', initSelects);
