// Let Decap own uploads and draft paths, including nested album fields.
(() => {
  const zone = '#nc-root span:has(> button[class*="-FileWidgetButton-"])';
  let busy = false;
  function clear() {
    document.querySelector('[data-dragging]')?.removeAttribute('data-dragging');
  }
  document.addEventListener('dragover', event => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    const target = event.target.closest(zone);
    if (!target || busy) return clear();
    event.dataTransfer.dropEffect = 'copy';
    if (!target.hasAttribute('data-dragging')) {
      clear();
      target.setAttribute('data-dragging', '');
    }
  });
  document.addEventListener('dragleave', event => {
    if (!event.relatedTarget?.closest?.(zone)) clear();
  });

  // The pinned Decap library mounts its file input only after opening the picker.
  function waitFor(find) {
    return new Promise((resolve, reject) => {
      const observer = new MutationObserver(check);
      const timer = setTimeout(() => { observer.disconnect(); reject(); }, 12000);
      function check() {
        const result = find();
        if (!result) return;
        clearTimeout(timer);
        observer.disconnect();
        resolve(result);
      }
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
      check();
    });
  }

  document.addEventListener('drop', async event => {
    clear();
    const files = event.dataTransfer.files;
    if (!files.length) return;
    const target = event.target.closest(zone);
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    if (files.length !== 1 || !files[0].type.startsWith('image/')) {
      alert('每个图片框只能拖入一张图片。');
      return;
    }
    busy = true;
    const file = files[0];
    const transfer = new DataTransfer();
    transfer.items.add(file);
    try {
      target.querySelector('button[class*="-FileWidgetButton-"]').click();
      const input = await waitFor(() => document.querySelector('input[type=file]'));
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      const choose = await waitFor(() => {
        if (!input.isConnected || !target.isConnected) return;
        const button = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === '选用已选中项目');
        if (button && !button.disabled && document.body.textContent.includes(file.name)) return button;
      });
      choose.click();
    } catch {
      if (target.isConnected && document.querySelector('input[type=file]')) alert('未能自动填入图片，请在媒体库中确认选择。');
    } finally {
      busy = false;
    }
  });
})();
