// Shared registry: each month file calls LoveLetters.register(...)
window.LoveLetters = {
  monthOrder: [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ],
  months: {},

  register(key, month) {
    this.months[key] = month;
  },
};
