import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base design: iPhone 14 Pro (390×844)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

export const scale = (size: number): number =>
  Math.round((SCREEN_WIDTH / BASE_WIDTH) * size);

export const verticalScale = (size: number): number =>
  Math.round((SCREEN_HEIGHT / BASE_HEIGHT) * size);

export const moderateScale = (size: number, factor = 0.5): number =>
  Math.round(size + (scale(size) - size) * factor);

export const fontScale = (size: number): number =>
  Math.round(PixelRatio.getFontScale() > 1.1 ? size : moderateScale(size, 0.3));

const Metrics = {
  scale,
  verticalScale,
  moderateScale,
  fontScale,
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  isSmallDevice: SCREEN_HEIGHT < 700,
  isNarrowDevice: SCREEN_WIDTH < 380,
};

export default Metrics;
