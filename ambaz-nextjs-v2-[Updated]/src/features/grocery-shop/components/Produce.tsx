import { FieldIcon } from './FieldIcon';

const drawings: Record<string, [string, string, string]> = {
  'mangosteen-green-food': [
    '#ae7184',
    'M25 43C10 58 22 89 50 88S91 52 74 42Q50 28 25 43Z',
    'M50 42Q23 45 22 30Q38 26 50 37Q57 20 79 28Q75 44 50 42ZM50 38Q46 26 54 15M34 51Q26 60 33 69',
  ],
  'fresh-green-kale-leaves': [
    '#80ac63',
    'M42 77Q18 73 23 60Q8 54 20 42Q10 28 29 26Q27 10 42 17Q54 2 61 19Q79 11 77 30Q93 36 80 49Q90 62 71 65Q70 79 42 77Z',
    'M39 90L53 26M47 59L69 40M44 68L27 48M50 42L39 30',
  ],
  'bunch-bananas-fruits': [
    '#f6c849',
    'M19 26L28 22Q34 69 86 52L89 58Q62 97 26 73Q12 63 19 26Z',
    'M20 28L14 15L24 12L28 23M24 32Q28 78 84 57M20 40Q22 85 74 68M85 52L89 48',
  ],
  'tomato-sauce-jar': [
    '#e56e47',
    'M30 23H70V31Q78 36 77 43V80Q77 88 69 88H31Q23 88 23 80V43Q22 36 30 31Z',
    'M27 14H73V23H27ZM23 44H77M23 75H77M50 52C32 47 34 72 50 69C66 72 68 47 50 52ZM44 49L50 54L56 49',
  ],
  'recron-seeds-guava': [
    '#c2d369',
    'M47 26C41 46 15 39 17 66C20 95 77 95 81 64C83 41 57 45 54 26Z',
    'M49 30Q27 31 25 14Q44 11 49 30L57 15M33 63Q46 50 66 63Q52 88 33 63ZM46 64H47M56 65H57',
  ],
  'organic-seedless-grapes': [
    '#a89bcc',
    'M32 37a11 11 0 1 0 .1 0M54 36a11 11 0 1 0 .1 0M75 34a11 11 0 1 0 .1 0M44 55a11 11 0 1 0 .1 0M65 54a11 11 0 1 0 .1 0M55 73a9 9 0 1 0 .1 0',
    'M54 36Q49 22 66 10M53 33Q28 34 23 15Q46 12 53 33Z',
  ],
  'halved-sapodilla-fruit': [
    '#d69d60',
    'M22 43C39 4 86 17 84 55S42 99 24 76Q13 60 22 43Z',
    'M31 44C46 17 77 25 75 56S34 90 28 63Q26 53 31 44ZM55 42Q66 64 42 68Q39 51 55 42Z',
  ],
  'red-bell-peppers': [
    '#ed7250',
    'M47 33C3 18 19 83 33 85Q41 90 49 83Q69 94 77 73Q96 17 47 33Z',
    'M45 31L39 15L49 12L55 31M33 34Q47 48 67 33M41 42Q34 66 46 81M59 42Q66 67 56 82',
  ],
};
export function Produce({ slug }: { slug: string }) {
  const drawing = drawings[slug];
  return (
    <div className="produce" aria-hidden="true">
      {drawing ? (
        <svg
          viewBox="0 0 100 100"
          fill="none"
          stroke="#163e2d"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path fill={drawing[0]} d={drawing[1]} />
          <path d={drawing[2]} />
        </svg>
      ) : (
        <FieldIcon name="basket" />
      )}
    </div>
  );
}
export function isTemplateImage(src?: string) {
  return !src || src.startsWith('/grocery-shop/products/products');
}
