
export interface HeadshotStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  imageUrl: string;
  type: 'headshot' | 'restoration';
}

export const HEADSHOT_STYLES: HeadshotStyle[] = [
  {
    id: 'corporate-grey',
    name: 'Corporate Grey',
    description: 'A clean, classic look with a neutral grey backdrop.',
    prompt: 'Generate a professional corporate headshot of the person in the image. They should be wearing a dark business suit against a solid, soft grey studio backdrop. The lighting should be professional and flattering.',
    imageUrl: 'https://picsum.photos/seed/corporategrey/300/200',
    type: 'headshot',
  },
  {
    id: 'tech-office',
    name: 'Modern Tech Office',
    description: 'A contemporary headshot with a blurred office background.',
    prompt: 'Generate a professional headshot of the person from the image, placing them in a modern, brightly-lit tech office setting. The background should be tastefully blurred (bokeh effect). They should be dressed in smart-casual attire.',
    imageUrl: 'https://picsum.photos/seed/techoffice/300/200',
    type: 'headshot',
  },
  {
    id: 'outdoor-natural',
    name: 'Outdoor Natural',
    description: 'A warm and approachable look with natural outdoor lighting.',
    prompt: 'Create a professional headshot of the person from the image with an outdoor, natural setting. The background should be soft-focused greenery, and the lighting should appear like natural sunlight. The person should have a friendly, approachable expression.',
    imageUrl: 'https://picsum.photos/seed/outdoornatural/300/200',
    type: 'headshot',
  },
    {
    id: 'black-white',
    name: 'Classic Black & White',
    description: 'A timeless, dramatic, and artistic monochrome style.',
    prompt: 'Convert the image of the person into a dramatic, high-contrast black and white professional headshot. The lighting should be sharp, creating depth and character, against a dark, plain background.',
    imageUrl: 'https://picsum.photos/seed/blackwhite/300/200',
    type: 'headshot',
  },
  {
    id: 'vibrant-color',
    name: 'Vibrant Color Pop',
    description: 'A modern and energetic look with a solid, colorful background.',
    prompt: 'Generate a vibrant, modern professional headshot of the person from the image. Place them against a solid, bold color background like teal or magenta. Their expression should be confident and energetic.',
    imageUrl: 'https://picsum.photos/seed/vibrantcolor/300/200',
    type: 'headshot',
  },
  {
    id: 'academic',
    name: 'Academic Bookshelf',
    description: 'An intellectual and scholarly look in front of a library.',
    prompt: 'Create a professional, academic-style headshot of the person from the image. They should be positioned in front of a warm, wooden bookshelf filled with books, suggesting a library or study. They should be dressed in academic or business-casual attire.',
    imageUrl: 'https://picsum.photos/seed/academic/300/200',
    type: 'headshot',
  },
  {
    id: 'photo-restoration',
    name: 'Photo Restoration',
    description: 'Bring old black-and-white photos to life with realistic color.',
    prompt: `Ultra-realistic IMAX cinematic full-scene colorization of a black-and-white photo.

Subject: Use the attached black-and-white image as exact reference for face, hairstyle, clothing, and body details. Restore skin tones, hair color, and clothing with natural, lifelike colors.

Scene: Transform the entire environment from monochrome into realistic color. Apply natural tones to buildings, plants, sky, and background objects so the whole scene looks like a true color photograph.

Light & Color: Use balanced daylight with a slightly warm tone. Enhance vibrancy without oversaturation. Ensure harmony between subject and environment—every detail from the foreground to background should carry natural, vivid colors.

Lens & Camera: Keep the original composition, perspective, and depth. Emphasize cinematic clarity with crisp focus and smooth background transitions.

Output & Quality: IMAX 8K cinematic realism. Ultra-detailed textures of skin, fabrics, and environment. Seamless integration so the entire image feels as though it was originally captured in color, not artificially recolored.`,
    imageUrl: 'https://picsum.photos/seed/restoration/300/200',
    type: 'restoration',
  },
];
