const pageFadeDirection = {
  old: {
    name: 'page-fade-out',
    duration: '0.17s',
    easing: 'ease-in',
    fillMode: 'both',
  },
  new: {
    name: 'page-fade-in',
    duration: '0.2s',
    delay: '0.21s',
    easing: 'cubic-bezier(.33, 1, .68, 1)',
    fillMode: 'both',
  },
};

export const pageFade = {
  forwards: pageFadeDirection,
  backwards: pageFadeDirection,
};
