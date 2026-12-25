/*
 * Гра «Чистка» на сторінці сайту Wix. Елемент <cosmiki-game> відкриває її на весь екран
 * поверх сторінки, тому його місце й розмір у редакторі не важливі.
 *
 * Редактор Wix: користувацький елемент (Custom Element), Server URL — адреса цього файлу,
 * Tag Name — cosmiki-game.
 */
(() => {
  const TAG = 'cosmiki-game';
  const GAME = 'https://cosmikispace.github.io/game/';
  const DEVICE_WIDTH = 'width=device-width, initial-scale=1';
  if (customElements.get(TAG)) return;

  /** Відкриває гру; повертає функцію, що прибирає її та повертає сторінку, як була. */
  function open(src) {
    const frame = document.createElement('iframe');
    // Перевірка гри на сайті — «?test»: на «?debug» Wix показує ще й свою службову плашку, вона закриває кнопки.
    frame.src = src + (new URLSearchParams(location.search).has('test') ? '?debug' : '');
    frame.title = 'Гра «Чистка»';
    // Без цих дозволів на чужій сторінці не працюють меню «Поділитися» і копіювання посилання.
    frame.allow = 'web-share; clipboard-write';
    // На один шар нижче за плашку cookies сайту (у неї 2147483647): її видно поверх гри й можна закрити.
    frame.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483646;background:#f5e9e3';

    // Мобільна версія Wix завширшки 320 px і розтягнута на екран: гра була б розмита. Тег саме свій:
    // коли сторінка завантажилась, скрипт Wix повертає 320 у свій (шукає його за id).
    const wixViewport = document.querySelector('meta[name="viewport"]');
    const viewport = document.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = DEVICE_WIDTH;
    wixViewport?.remove();

    // Звук у беззвучному режимі iPhone: із фрейма Safari цього не приймає, лише від самої сторінки.
    const audio = navigator.audioSession;
    const audioBefore = audio?.type;
    if (audio) audio.type = 'playback';

    // Сторінка під грою не гортається; фон — той самий, що у грі.
    const style = document.createElement('style');
    style.textContent = 'html,body{overflow:hidden!important;background:#f5e9e3!important}';

    document.head.append(viewport, style);
    document.body.append(frame);

    // Комп'ютерна версія Wix не вужча за 980 px, тож на iPad у портреті Safari ще до гри зменшує всю сторінку,
    // а з нею і гру. device-width цього вже не скасовує, а ширина вікна числом — так. Вікно змінилося
    // (повернули iPad) — знову device-width.
    let fixed = 0;
    const fit = () => {
      const scale = window.visualViewport?.scale ?? 1;
      const width = Math.round(innerWidth * scale);
      if (scale < 1) {
        fixed = width;
        viewport.content = `width=${width}`;
      } else if (fixed && width !== fixed) {
        fixed = 0;
        viewport.content = DEVICE_WIDTH;
      }
    };
    fit();
    window.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);

    return () => {
      window.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('resize', fit);
      frame.remove();
      style.remove();
      viewport.remove();
      if (wixViewport) document.head.append(wixViewport);
      if (audio) audio.type = audioBefore;
    };
  }

  let close;
  customElements.define(
    TAG,
    class extends HTMLElement {
      connectedCallback() {
        // Атрибут src — лише для перевірки на своєму комп'ютері.
        close ??= open(this.getAttribute('src') ?? GAME);
      }

      // Wix переходить між сторінками без перезавантаження, тож гру прибираємо самі.
      // Не одразу: елемент могли лише пересунути.
      disconnectedCallback() {
        setTimeout(() => {
          if (!close || document.querySelector(TAG)) return;
          close();
          close = undefined;
        });
      }
    },
  );
})();
