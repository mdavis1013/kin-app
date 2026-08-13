// Kin design system — matches the locked design from the HTML mockups.
// Deep navy + coral + lime palette, asymmetric corners, hole-punch details.

export const colors = {
  navyDeep: '#1E293D',
  navyMid: '#283A54',
  card: '#283A54',
  coral: '#FF5C7A',
  coralText: '#D93A5C',
  lime: '#C6FF3D',
  blue: '#5B6BFF',
  white: '#FFFFFF',
  textMuted: '#8F9BB5',
  border: '#3A4A66',
};

export const fonts = {
  // Load these via expo-font before use — see App.js
  body: 'SpaceGrotesk-Regular',
  bodyBold: 'SpaceGrotesk-Bold',
  mono: 'SpaceMono-Regular',
  avatar: 'LilitaOne-Regular',
  wordmark: 'DancingScript-Regular',
};

// The signature "one sharp corner" shape used on every card/avatar/button.
export const shapes = {
  asymmetric: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4,
  },
  asymmetricSmall: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 3,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};
