export const randomBetween = (min: number, max: number): number =>
  Math.random() * (max - min) + min;

export const randomInt = (min: number, max: number): number =>
  Math.floor(randomBetween(min, max + 1));

export const pickRandom = <T>(items: readonly T[]): T =>
  items[randomInt(0, items.length - 1)];

export const randomColor = (): number => {
  const hue = randomInt(0, 359);
  const saturation = randomInt(65, 85);
  const lightness = randomInt(48, 62);

  return hslToHex(hue, saturation, lightness);
};

const hslToHex = (hue: number, saturation: number, lightness: number): number => {
  const s = saturation / 100;
  const l = lightness / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const segment = hue / 60;
  const secondary = chroma * (1 - Math.abs((segment % 2) - 1));
  const match = l - chroma / 2;

  let red = 0;
  let green = 0;
  let blue = 0;

  if (segment >= 0 && segment < 1) {
    red = chroma;
    green = secondary;
  } else if (segment < 2) {
    red = secondary;
    green = chroma;
  } else if (segment < 3) {
    green = chroma;
    blue = secondary;
  } else if (segment < 4) {
    green = secondary;
    blue = chroma;
  } else if (segment < 5) {
    red = secondary;
    blue = chroma;
  } else {
    red = chroma;
    blue = secondary;
  }

  const toChannel = (value: number): number => Math.round((value + match) * 255);

  return (toChannel(red) << 16) + (toChannel(green) << 8) + toChannel(blue);
};
