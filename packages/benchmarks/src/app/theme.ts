import { Dimensions, type DimensionsPayload } from 'react-native';

export const colors = {
  deepGray: '#657786',
  fadedGray: '#E6ECF0',
  mediumGray: '#AAB8C2',
  textBlack: '#14171A'
};

// Change the root font-size at specific breakpoints to scale the UI for
// larger viewports
const setFontSize = (width: number) => {
  document.documentElement.style.fontSize =
    width > 600 ? (width > 800 ? '18px' : '17px') : '16px';
};

setFontSize(Dimensions.get('window').width);

Dimensions.addEventListener('change', ({ window }: DimensionsPayload) => {
  setFontSize(window?.width ?? 0);
});
