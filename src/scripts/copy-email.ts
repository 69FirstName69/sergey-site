const EMAIL = 'sereoenely777@gmail.com';

function showToast(message: string): void {
  window.dispatchEvent(new CustomEvent('toast', { detail: { message } }));
}

async function tryClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand
  }
  return false;
}

function tryExecCommand(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.left = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function copyEmailToClipboard(): Promise<boolean> {
  if (await tryClipboard(EMAIL)) {
    showToast('Email скопирован');
    return true;
  }
  if (tryExecCommand(EMAIL)) {
    showToast('Email скопирован');
    return true;
  }
  showToast('Не удалось скопировать');
  return false;
}

export function initCopyEmailButtons(): void {
  if (typeof document === 'undefined') return;

  const buttons = document.querySelectorAll<HTMLElement>('[data-copy-email]');

  buttons.forEach((btn) => {
    if (btn.hasAttribute('data-copy-email-init')) return;
    btn.setAttribute('data-copy-email-init', '');

    const textEl = btn.querySelector<HTMLElement>('[data-copy-email-text]');
    const defaultLabel = textEl?.textContent ?? 'Скопировать email';
    let resetTimer = 0;

    const onClick = async (e: Event): Promise<void> => {
      e.preventDefault();
      const ok = await copyEmailToClipboard();
      if (!ok || !textEl) return;

      textEl.textContent = 'Скопировано';
      btn.setAttribute('data-copied', '');

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (textEl) textEl.textContent = defaultLabel;
        btn.removeAttribute('data-copied');
      }, 2000);
    };

    btn.addEventListener('click', onClick);
  });
}