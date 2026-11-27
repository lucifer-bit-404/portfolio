(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // Scroll-triggered reveal animations
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$('.rv').forEach((el) => revealObserver.observe(el));

  // Navigation active-section spy
  const navLinks = $$('nav a');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.removeAttribute('aria-current'));
        const activeLink = navLinks.find(
          (link) => link.getAttribute('href') === `#${entry.target.id}`
        );
        if (activeLink) {
          activeLink.setAttribute('aria-current', 'true');
          const nav = activeLink.parentElement;
          nav.scrollLeft =
            activeLink.offsetLeft -
            nav.offsetLeft -
            (nav.clientWidth - activeLink.offsetWidth) / 2;
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );

  navLinks.forEach((link) => {
    const section = $(link.getAttribute('href'));
    if (section) sectionObserver.observe(section);
  });

  // Top scroll progress bar
  let maxScroll = 1;
  const progressBar = $('.progress');

  const measureScroll = () => {
    maxScroll = Math.max(1, root.scrollHeight - innerHeight);
  };

  const updateProgress = () => {
    if (!progressBar) return;
    progressBar.style.transform = `scaleX(${Math.min(1, scrollY / maxScroll)})`;
  };

  addEventListener('scroll', updateProgress, { passive: true });
  addEventListener('resize', measureScroll);
  addEventListener('load', measureScroll);
  try {
    new ResizeObserver(measureScroll).observe(document.body);
  } catch (_) {}
  measureScroll();
  updateProgress();

  // Smooth anchor scrolling with sticky header offset
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      const target = href.length > 1 && $(href);
      if (!target) return;
      event.preventDefault();
      const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 76;
      const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY - offset;
      scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  });

  // Card hover spotlight coordinates
  $$('.card, .group, .tile, .ch').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  // Light / Dark theme toggle
  const isDarkTheme = () =>
    (root.dataset.theme ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';

  const themeToggle = $('#tg');
  if (themeToggle) {
    themeToggle.onclick = () => {
      const nextTheme = isDarkTheme() ? 'light' : 'dark';
      root.dataset.theme = nextTheme;
      dispatchEvent(new CustomEvent('themechange', { detail: { theme: nextTheme } }));
    };
  }

  // Copy-to-clipboard buttons
  $$('[data-copy]').forEach((button) => {
    button.onclick = async () => {
      const value = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = value;
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
        } catch (_) {}
        temp.remove();
      }
      button.textContent = 'Copied';
      const status = $('#st');
      if (status) status.textContent = 'Email address copied';
      setTimeout(() => {
        button.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 1800);
    };
  });

  // Mailto link composer
  const updateMailLink = () => {
    const sendLink = $('#send');
    const name = $('#cn')?.value || '';
    const subject = $('#cs')?.value || '';
    const message = $('#cm')?.value || '';
    if (!sendLink) return;
    const body = message + (name ? `\n\nRegards,\n${name}` : '');
    sendLink.href =
      'mailto:swarajpradhan514@gmail.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body);
  };

  ['#cn', '#cs', '#cm'].forEach((selector) => {
    const field = $(selector);
    if (field) field.addEventListener('input', updateMailLink);
  });
})();
