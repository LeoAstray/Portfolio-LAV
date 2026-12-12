const picker = document.querySelector('.language-picker');

document.addEventListener('pointerdown', event => {
  if (picker.open && !picker.contains(event.target)) picker.open = false;
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !picker.open) return;
  picker.open = false;
  picker.querySelector('summary').focus();
});
