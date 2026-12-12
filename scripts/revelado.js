const motion = matchMedia('(prefers-reduced-motion: reduce)');

// Cada bloque se revela una sola vez cuando entra en pantalla.
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('in-view');
      observer.unobserve(target);
    });
  }, { threshold: .22 });
  document.querySelectorAll('.marked-heading, .project-poster, .record-list, .contact h2').forEach(element => observer.observe(element));
}
