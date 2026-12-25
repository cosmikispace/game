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
    viewport.content = 'width=device-width, initial-scale=1';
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
    return () => {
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
