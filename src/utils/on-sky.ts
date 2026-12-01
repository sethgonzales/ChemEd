// Writing on a game's sky: black on the pale blue, with a light halo to keep
// it clear of clouds. Buttons and fields have their own backgrounds, so no
// halo; and the "correct" green and the problems' red darken, as the light
// ones wash out on the sky
export const ON_SKY =
  'text-black [text-shadow:0_0_3px_rgb(255_255_255/0.9),0_0_8px_rgb(255_255_255/0.6)] [&_.text-green-300]:text-green-800 [&_.text-red-100]:text-red-800 [&_button,&_input]:[text-shadow:none]';
