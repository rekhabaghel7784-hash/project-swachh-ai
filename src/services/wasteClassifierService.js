import { loadImageElement } from './imageUtils.js';

let mobilenetModelPromise = null;

export const WASTE_CATEGORY_DETAILS = {
  'Wet Waste': {
    bin: 'Green Bin (Organic / Compostable)',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accentColor: '#16a34a',
    summary: 'Biodegradable kitchen scraps, fruit/vegetable peels, food leftovers, and garden organic matter.',
    disposalSteps: [
      'Drain excess liquid and place in the Green municipal bin (no plastic liner inside compost).',
      'Hand over to morning Jabalpur Nagar Nigam tipper van compartment #1 (Wet/Gila Kachra).',
      'Ideal for home pit composting or community vermicompost units in Shakti Nagar & Badanpur.'
    ]
  },
  'Dry Waste': {
    bin: 'Blue Bin (Dry Non-Hazardous)',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    accentColor: '#0284c7',
    summary: 'Clean paper tissues, soiled dry packaging, wood scraps, textile rags, and inert dry sweepings.',
    disposalSteps: [
      'Keep dry and moisture-free before placing into the Blue municipal bin (Dry/Sukha Kachra).',
      'Bundle clean newspapers or textiles separately if reusable.',
      'Ensure no food residue mixes with dry paper waste.'
    ]
  },
  'Plastic Waste': {
    bin: 'Blue Bin (Dry Plastic / MRF Recovery)',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
    accentColor: '#d97706',
    summary: 'PET water bottles, HDPE containers, polythene bags, multilayer wrappers, and plastic cups.',
    disposalSteps: [
      'Rinse bottles and crush flat to reduce collection van volume.',
      'Never burn plastics in open plots or roadside drains (toxic dioxins).',
      'Drop clean PET/HDPE at a Swachh Kiosk in Badanpur or Shakti Nagar to earn 25 pts/kg.'
    ]
  },
  'E-Waste': {
    bin: 'Authorized E-Waste Drop-Off / Purple Slot',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    accentColor: '#7c3aed',
    summary: 'Discarded phones, chargers, laptops, keyboards, cables, batteries, and small appliances.',
    disposalSteps: [
      'NEVER mix electronics or lithium batteries into regular Green or Blue bins.',
      'Tape battery terminals before transport to prevent short-circuit fires in compactor trucks.',
      'Submit at Jabalpur authorized E-Waste collection centers for 60 pts/kg reward credit.'
    ]
  },
  'Hazardous Waste': {
    bin: 'Red / Domestic Hazardous Container',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
    accentColor: '#dc2626',
    summary: 'Expired medicines, syringes, chemical bottles, paint cans, aerosols, and sanitary/medical items.',
    disposalSteps: [
      'Seal securely in a marked puncture-proof bag or container away from children and animals.',
      'Hand over separately to sanitation staff — do NOT mix with recyclable dry waste.',
      'Report illegal biomedical or chemical dumping immediately via Complaint Tracking.'
    ]
  },
  'Recyclable Waste': {
    bin: 'Blue Bin / Material Recovery Facility (MRF)',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    accentColor: '#0d9488',
    summary: 'Glass bottles, aluminum/tin cans, clean cardboard boxes, corrugated cartons, and metal jars.',
    disposalSteps: [
      'Empty and lightly rinse glass jars or metal cans before storage.',
      'Flatten corrugated cardboard cartons to maximize collection efficiency.',
      'Log clean recyclables in the Recycling Rewards portal to earn 20 pts/kg.'
    ]
  }
};

const CATEGORY_KEYWORD_RULES = [
  {
    category: 'E-Waste',
    keywords: [
      'laptop', 'notebook', 'computer', 'keyboard', 'mouse', 'monitor', 'screen', 'television',
      'cellular telephone', 'mobile', 'ipod', 'printer', 'modem', 'router', 'hard disc',
      'speaker', 'microphone', 'headphone', 'earphone', 'remote control', 'joystick',
      'toaster', 'microwave', 'vacuum', 'hair dryer', 'iron', 'electric fan', 'cassette',
      'camera', 'reflex camera', 'polaroid', 'projector', 'oscilloscope', 'calculator',
      'switch', 'adapter', 'battery', 'clock', 'digital watch'
    ]
  },
  {
    category: 'Hazardous Waste',
    keywords: [
      'syringe', 'medicine chest', 'pill bottle', 'band aid', 'stethoscop', 'gas mask',
      'oxygen mask', 'lighter', 'matchstick', 'oil filter', 'jerrycan', 'chemical',
      'lab coat', 'petri dish', 'thermometer', 'fire extinguisher', 'mask', 'torch'
    ]
  },
  {
    category: 'Plastic Waste',
    keywords: [
      'water bottle', 'pop bottle', 'plastic bag', 'shopping bag', 'bucket', 'pail',
      'tub', 'water jug', 'cup', 'measuring cup', 'mixing bowl', 'soap dispenser',
      'lotion', 'shampoo', 'sunscreen', 'nipple', 'strainer', 'tray', 'shower cap',
      'toothbrush', 'comb', 'hair spray', 'trash can', 'ashcan'
    ]
  },
  {
    category: 'Recyclable Waste',
    keywords: [
      'beer bottle', 'wine bottle', 'beer glass', 'goblet', 'jar', 'milk can', 'tin',
      'can opener', 'carton', 'cardboard', 'crate', 'envelope', 'book', 'comic book',
      'binder', 'packet', 'newspaper', 'menu', 'cockscrew', 'teapot', 'pot', 'frying pan',
      'ladle', 'spoon', 'fork', 'knife', 'bottle', 'vase'
    ]
  },
  {
    category: 'Wet Waste',
    keywords: [
      'banana', 'orange', 'lemon', 'apple', 'granny smith', 'strawberry', 'pineapple',
      'pomegranate', 'fig', 'jackfruit', 'custard apple', 'mango', 'broccoli', 'cauliflower',
      'cabbage', 'cucumber', 'zucchini', 'bell pepper', 'mushroom', 'corn', 'potato',
      'tomato', 'carrot', 'onion', 'garlic', 'bread', 'bagel', 'pizza', 'burger',
      'hotdog', 'sandwich', 'burrito', 'meat', 'rice', 'plate', 'soup', 'coffee',
      'espresso', 'cupcake', 'ice cream', 'cake', 'leaf', 'flower', 'daisy', 'rose',
      'acorn', 'ear', 'dough', 'salad'
    ]
  },
  {
    category: 'Dry Waste',
    keywords: [
      'paper towel', 'toilet tissue', 'handkerchief', 'napkin', 'shoe', 'sneaker',
      'sandal', 'sock', 'jean', 'shirt', 'towel', 'doormat', 'rug', 'broom', 'mop',
      'feather', 'wood', 'log', 'lumber', 'twig', 'straw', 'hay', 'basket', 'umbrella',
      'cardigan', 'coat', 'backpack', 'wool', 'cloth'
    ]
  }
];

/**
 * Maps real MobileNet ImageNet predictions to our 6 Swachh AI waste classes.
 */
export function mapPredictionsToWasteCategory(predictions) {
  if (!Array.isArray(predictions) || predictions.length === 0) {
    return {
      category: null,
      mappedFromLabel: null,
      mappedConfidence: 0,
      matchQuality: 'Unmapped'
    };
  }

  for (const pred of predictions) {
    const label = pred.className.toLowerCase();
    for (const rule of CATEGORY_KEYWORD_RULES) {
      const mappedKeyword = rule.keywords.find((kw) => label.includes(kw));
      if (mappedKeyword) {
        return {
          category: rule.category,
          mappedFromLabel: pred.className,
          mappedKeyword,
          mappedConfidence: pred.probability,
          matchQuality: pred.probability >= 0.25 ? 'High' : 'Moderate'
        };
      }
    }
  }

  return {
    category: null,
    mappedFromLabel: predictions[0].className,
    mappedKeyword: null,
    mappedConfidence: predictions[0].probability,
    matchQuality: 'Unmapped'
  };
}

/**
 * Loads TensorFlow.js + MobileNet v2 lazily so initial bundle stays responsive.
 */
export async function getMobileNetModel() {
  if (!mobilenetModelPromise) {
    mobilenetModelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const mobilenet = await import('@tensorflow-models/mobilenet');
      return mobilenet.load({ version: 2, alpha: 1.0 });
    })();
  }
  return mobilenetModelPromise;
}

/**
 * Runs genuine neural network classification in the user's browser.
 */
export async function classifyWasteImageClientSide(imageSrc) {
  const startedAt = performance.now();
  const [model, imgElement] = await Promise.all([
    getMobileNetModel(),
    loadImageElement(imageSrc)
  ]);

  const predictions = await model.classify(imgElement, 5);
  const elapsedMs = Math.round(performance.now() - startedAt);
  const mapping = mapPredictionsToWasteCategory(predictions);

  return {
    engine: 'TensorFlow.js MobileNet v2 (Real Client-Side CNN)',
    modelInfo: 'ImageNet-1000 pre-trained CNN + Transparent Waste Keyword Mapper',
    isRealAi: true,
    elapsedMs,
    predictions: predictions.map((p) => ({
      className: p.className,
      probability: Number((p.probability * 100).toFixed(1))
    })),
    ...mapping,
    details: mapping.category ? WASTE_CATEGORY_DETAILS[mapping.category] : null
  };
}
