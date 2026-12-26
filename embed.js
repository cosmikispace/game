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
  // Браузер усередині застосунку на iPhone та iPad (Threads, Instagram): у Safari й Chrome в цьому рядку є «Safari/».
  const IN_APP = /AppleWebKit/.test(navigator.userAgent) && !/Safari\//.test(navigator.userAgent);
  // cover — прокручена сторінка (нижче) займає вікно до самого низу, і гра має знати про смужку внизу екрана.
  const DEVICE_WIDTH = `width=device-width, initial-scale=1${IN_APP ? ', viewport-fit=cover' : ''}`;
  if (customElements.get(TAG)) return;

  /** Відкриває гру; повертає функцію, що прибирає її та повертає сторінку, як була. */
  function open(src) {
    const frame = document.createElement('iframe');
    // Перевірка гри на сайті — «?test»: на «?debug» Wix показує ще й свою службову плашку, вона закриває кнопки.
    const test = new URLSearchParams(location.search).has('test') ? '?debug' : '';
    // Звідки прийшли — для лічильника гри (src/platform/stats.ts): у фреймі цього не видно.
    // Лише назва сайту чи застосунку (l.threads.com), без решти адреси.
    const from = document.referrer && new URL(document.referrer).hostname;
    frame.src = src + test + (from && `#from=${from}`);
    frame.title = 'Гра «Чистка»';
    // Без цих дозволів на чужій сторінці не працюють меню «Поділитися» і копіювання посилання.
    frame.allow = 'web-share; clipboard-write';
    // Поверх усього, що є на сторінці.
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
    // Застосунок відкриває посилання у шторці й згортає її рухом униз, коли сторінка стоїть на самому верху.
    // Тому під грою вона довша за екран і прокручена: видно лише гру, а шторка лишається на місці.
    if (IN_APP) style.textContent += 'html{height:calc(100% + 200px)!important}';

    document.head.append(viewport, style);
    document.body.append(frame);
    if (IN_APP) scrollTo(0, 100);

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
