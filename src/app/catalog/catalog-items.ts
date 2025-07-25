import { Category } from "../kdb-types";

export type CatalogGroup = (
  "Bra" | "Panties" | "Top" | "Bottom" | "Legwear" | "Shoes" | "Accessories"
  | "Dress" | "Make-up" | "Skincare" | "Dildo" | "Anal Toy" | "BDSM Gear"
  | "Breast Manipulation" | "Chastity"
)
export const BRA = "Bra"
export const PANTIES = "Panties"
export const TOP = "Top"
export const BOTTOM = "Bottom"
export const DRESS = "Dress"
export const LEGWEAR = "Legwear"
export const SHOES = "Shoes"
export const ACCESSORIES = "Accessories"

// Ideas
export const MAKEUP = "Make-up"
export const SKINCARE = "Skincare"
export const DILDO = "Dildo"
export const ANAL_TOY = "Anal Toy"
export const BDSM_GEAR = "BDSM Gear"
export const BREAST_MANIPULATION = "Breast Manipulation"
export const CHASTITY = "Chastity"
export const HAIR_REMOVAL = "Hair Removal"

export interface CatalogGroupDetail {
  description?: string;
}

export type CatalogGroupFlat = { name: CatalogGroup } & CatalogGroupDetail

export const CatalogGroups: { [key in CatalogGroup]: CatalogGroupDetail } = {
  [BRA]: {},
  [PANTIES]: {},
  [TOP]: {},
  [BOTTOM]: {},
  [DRESS]: {},
  [LEGWEAR]: {},
  [SHOES]: {},
  [ACCESSORIES]: {},
  [MAKEUP]: {},
  [SKINCARE]: {},
  [DILDO]: {},
  [ANAL_TOY]: {},
  [BDSM_GEAR]: {},
  [BREAST_MANIPULATION]: {},
  [CHASTITY]: {},
}

export type CatalogItem = (
  "Bralette" | "Sports Bra" | "Push-up Bra" | "Padded Bra" | "Lace Bra" | "Cupless Bra"
  | "Panty" | "Hipster" | "G-String" | "Thong" | "Crotchless Panty"
  | "Short Sleeve T-Shirt" | "Short Sleeve Crop T-Shirt" | "Tank Top" | "Crop Tank Top" | "Tube Top" | "Long Sleeve T-Shirt" | "Long Sleeve Crop T-Shirt" | "Corset"
  | "Mini Skirt" | "Short Skirt" | "Leggings" | "Shorts" | "Bike Shorts" | "Booty Shorts" | "Jean Shorts" | "Jeans"
  | "Short Dress" | "Long Dress" | "Long Bodycon Dress" | "Backless Dress" | "Slip Dress"
  | "Socks" | "Knee High Stockings" | "Fishnet / Mesh Stockings" | "Garter Belt Stockings"
  | "Short Heels" | "High Heels" | "Sandals" | "Heel Boots" | "Knee-High Heel Boots"
  | "Pendant Necklace" | "Tight Necklace / Day Collar" | "Choker" | "Bracelet" | "Ankle Bracelet" | "Earrings" | "Ring" | "Wig"
  | "Eyeshadow" | "Eyeliner" | "Eye Primer" | "Mascara" | "Foundation" | "Concealer" | "Highlighter" | "Blush" | "Lipstick" | "Lipgloss" | "Nail Polish"
  | "Facial Cleanser" | "Facial Scrub" | "Moisturizer" | "Pumice Stone" | "Shaving Razor" | "Trimmer" | "Epilator"
  | "Small Dildo" | "Medium Dildo" | "Large Dildo" | "Extra Large Dildo" | "Squirting Dildo" | "Knotted Dildo" | "Fantasy Dildo"
  | "Small Plug" | "Medium Plug" | "Large Plug" | "Extra Large Plug" | "Thin Neck Plug" | "Vibrating Plug" | "Hollow Plug" | "Anal Hook" | "Anal Hose"
  | "Collar" | "Ball Gag" | "Open Mouth Gag" | "Dildo Gag" | "Nipple Clamps" | "Clover Nipple Clamps"
  | "Nipple Sucker" | "Nipple Corrector" | "Nipple Cover" | "Posture Corrector" | "Breast Tape" | "Breast Insert Pad" | "Breast Forms" | "Breastplate"
  | "Chastity Cage" | "Small Chastity Cage" | "Flat Chastity Cage" | "Inverted Chastity Cage" | "Chastity Cage Strap" | "Chastity Belt"
)
// Bra
export const BRALETTE = "Bralette"
export const SPORTS_BRA = "Sports Bra"
export const PUSHUP_BRA = "Push-up Bra"
export const PADDED_BRA = "Padded Bra"
export const LACE_BRA = "Lace Bra"
export const CUPLESS_BRA = "Cupless Bra"

// Panties
export const PANTY = "Panty"
export const HIPSTER = "Hipster"
export const GSTRING = "G-String"
export const THONG = "Thong"
export const CROTCHLESS = "Crotchless Panty"

// Top
export const SHORT_TSHIRT = "Short Sleeve T-Shirt"
export const SHORT_CROP_TSHIRT = "Short Sleeve Crop T-Shirt"
export const TANK_TOP = "Tank Top"
export const CROP_TANK_TOP = "Crop Tank Top"
export const TUBE_TOP = "Tube Top"
export const LONG_TSHIRT = "Long Sleeve T-Shirt"
export const LONG_CROP_TSHIRT = "Long Sleeve Crop T-Shirt"
export const CORSET = "Corset"

// Bottom
export const MINI_SKIRT = "Mini Skirt"
export const SHORT_SKIRT = "Short Skirt"
export const LEGGINGS = "Leggings"
export const SHORTS = "Shorts"
export const BIKE_SHORTS = "Bike Shorts"
export const BOOTY_SHORTS = "Booty Shorts"
export const JEAN_SHORTS = "Jean Shorts"
export const JEANS = "Jeans"

// Dress
export const SHORT_DRESS = "Short Dress"
export const LONG_DRESS = "Long Dress"
export const LONG_BODYCON_DRESS = "Long Bodycon Dress"
export const BACKLESS_DRESS = "Backless Dress"
export const SLIP_DRESS = "Slip Dress"

// Legwear
export const SOCKS = "Socks"
export const STOCKINGS = "Knee High Stockings"
export const FISHNET_STOCKINGS = "Fishnet / Mesh Stockings"
export const GARTER_STOCKINGS = "Garter Belt Stockings"

// Shoes
export const SHORT_HEELS = "Short Heels"
export const HIGH_HEELS = "High Heels"
export const SANDALS = "Sandals"
export const HEEL_BOOTS = "Heel Boots"
export const KNEE_HEEL_BOOTS = "Knee-High Heel Boots"

// Accessories
export const PENDANT_NECKLACE = "Pendant Necklace"
export const DAY_COLLAR = "Tight Necklace / Day Collar"
export const CHOKER = "Choker"
export const BRACELET = "Bracelet"
export const ANKLET = "Ankle Bracelet"
export const EARRING = "Earrings"
export const RING = "Ring"
export const WIG = "Wig"

// Make-up
export const EYESHADOW = "Eyeshadow"
export const EYELINER = "Eyeliner"
export const EYE_PRIMER = "Eye Primer"
export const MASCARA = "Mascara"
export const FOUNDATION = "Foundation"
export const CONCEALER = "Concealer"
export const HIGHLIGHTER = "Highlighter"
export const BLUSH = "Blush"
export const LIPSTICK = "Lipstick"
export const LIPGLOSS = "Lipgloss"
export const NAIL_POLISH = "Nail Polish"

// Skincare
export const FACIAL_CLEANSER = "Facial Cleanser"
export const FACIAL_SCRUB = "Facial Scrub"
export const MOISTURIZER = "Moisturizer"
export const PUMICE_STONE = "Pumice Stone"
export const RAZOR = "Shaving Razor"
export const TRIMMER = "Trimmer"
export const EPILATOR = "Epilator"

// Dildo
export const S_DILDO = "Small Dildo"
export const M_DILDO = "Medium Dildo"
export const L_DILDO = "Large Dildo"
export const XL_DILDO = "Extra Large Dildo"
export const SQUIRTING_DILDO = "Squirting Dildo"
export const KNOTTED_DILDO = "Knotted Dildo"
export const FANTASY_DILDO = "Fantasy Dildo"

// Anal Toy
export const S_PLUG = "Small Plug"
export const M_PLUG = "Medium Plug"
export const L_PLUG = "Large Plug"
export const XL_PLUG = "Extra Large Plug"
export const THIN_NECK_PLUG = "Thin Neck Plug"
export const VIBRATING_PLUG = "Vibrating Plug"
export const HOLLOW_PLUG = "Hollow Plug"
export const ANAL_HOOK = "Anal Hook"
export const ANAL_HOSE = "Anal Hose"

// BDSM Gear
export const COLLAR = "Collar"
export const BALL_GAG = "Ball Gag"
export const OPEN_MOUTH_GAG = "Open Mouth Gag"
export const DILDO_GAG = "Dildo Gag"
export const NIPPLE_CLAMPS = "Nipple Clamps"
export const CLOVER_CLAMPS = "Clover Nipple Clamps"

// Breast Manipulation
export const NIPPLE_SUCKER = "Nipple Sucker"
export const NIPPLE_CORRECTOR = "Nipple Corrector"
export const NIPPLE_COVER = "Nipple Cover"
export const POSTURE_CORRECTOR = "Posture Corrector"
export const BREAST_TAPE = "Breast Tape"
export const BREAST_PAD = "Breast Insert Pad"
export const BREAST_FORM = "Breast Forms"
export const BREASTPLATE = "Breastplate"

// Chastity
export const CHASTITY_CAGE = "Chastity Cage"
export const SMALL_CHASTITY_CAGE = "Small Chastity Cage"
export const FLAT_CHASTITY_CAGE = "Flat Chastity Cage"
export const INVERTED_CHASTITY_CAGE = "Inverted Chastity Cage"
export const CHASTITY_CAGE_STRAP = "Chastity Cage Strap"
export const CHASTITY_BELT = "Chastity Belt"

export type CatalogAssignment = { _id?: string } & { [key in CatalogItem]?: string; }

export interface CatalogItemDetail {
  description: string;
  category: Category;
  groups: string[]; // CatalogGroup names
  priority: number;
  budget: number;
}
export type CatalogItemFlat = { name: CatalogItem } & CatalogItemDetail

export const CatalogItems: { [key in CatalogItem]: CatalogItemDetail } = {
  // Bras
  [BRALETTE]: {
    description: "hello",
    category: "clothing",
    groups: [BRA],
    priority: 5,
    budget: 10
  },
  [SPORTS_BRA]: {
    description: "High coverage, tight-fitting breathable bra",
    category: "clothing",
    groups: [BRA],
    priority: 3,
    budget: 20
  },
  [PUSHUP_BRA]: {
    description: "",
    category: "clothing",
    groups: [BRA],
    priority: 3,
    budget: 30
  },
  [PADDED_BRA]: {
    description: "",
    category: "clothing",
    groups: [BRA],
    priority: 4,
    budget: 20
  },
  [LACE_BRA]: {
    description: "",
    category: "clothing",
    groups: [BRA],
    priority: 3,
    budget: 20
  },
  [CUPLESS_BRA]: {
    description: "",
    category: "clothing",
    groups: [BRA],
    priority: 2,
    budget: 20
  },
  // Panties
  [PANTY]: {
    description: "",
    category: "clothing",
    groups: [PANTIES],
    priority: 4,
    budget: 10
  },
  [HIPSTER]: {
    description: "",
    category: "clothing",
    groups: [PANTIES],
    priority: 3,
    budget: 10
  },
  [GSTRING]: {
    description: "",
    category: "clothing",
    groups: [PANTIES],
    priority: 4,
    budget: 10
  },
  [THONG]: {
    description: "",
    category: "clothing",
    groups: [PANTIES],
    priority: 5,
    budget: 10
  },
  [CROTCHLESS]: {
    description: "",
    category: "clothing",
    groups: [PANTIES],
    priority: 2,
    budget: 10
  },
  // Tops
  [SHORT_TSHIRT]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 5,
    budget: 10
  },
  [SHORT_CROP_TSHIRT]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 5,
    budget: 10
  },
  [TANK_TOP]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 5,
    budget: 10
  },
  [CROP_TANK_TOP]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 5,
    budget: 10
  },
  [TUBE_TOP]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 2,
    budget: 10
  },
  [LONG_TSHIRT]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 3,
    budget: 10
  },
  [LONG_CROP_TSHIRT]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 3,
    budget: 10
  },
  [CORSET]: {
    description: "",
    category: "clothing",
    groups: [TOP],
    priority: 2,
    budget: 100
  },
  // Bottoms
  [MINI_SKIRT]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 5,
    budget: 10
  },
  [SHORT_SKIRT]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 5,
    budget: 10
  },
  [LEGGINGS]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 4,
    budget: 10
  },
  [SHORTS]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 4,
    budget: 10
  },
  [BIKE_SHORTS]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 3,
    budget: 10
  },
  [BOOTY_SHORTS]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 3,
    budget: 10
  },
  [JEAN_SHORTS]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 2,
    budget: 20
  },
  [JEANS]: {
    description: "",
    category: "clothing",
    groups: [BOTTOM],
    priority: 3,
    budget: 30
  },
  // Dress
  [SHORT_DRESS]: {
    description: "",
    category: "clothing",
    groups: [DRESS],
    priority: 4,
    budget: 30
  },
  [LONG_DRESS]: {
    description: "",
    category: "clothing",
    groups: [DRESS],
    priority: 3,
    budget: 50
  },
  [LONG_BODYCON_DRESS]: {
    description: "",
    category: "clothing",
    groups: [DRESS],
    priority: 3,
    budget: 40
  },
  [BACKLESS_DRESS]: {
    description: "",
    category: "clothing",
    groups: [DRESS],
    priority: 3,
    budget: 30
  },
  [SLIP_DRESS]: {
    description: "",
    category: "clothing",
    groups: [DRESS],
    priority: 1,
    budget: 20
  },
  // Legwear
  [SOCKS]: {
    description: "",
    category: "clothing",
    groups: [LEGWEAR],
    priority: 3,
    budget: 5
  },
  [STOCKINGS]: {
    description: "",
    category: "clothing",
    groups: [LEGWEAR],
    priority: 5,
    budget: 10
  },
  [FISHNET_STOCKINGS]: {
    description: "",
    category: "clothing",
    groups: [LEGWEAR],
    priority: 3,
    budget: 10
  },
  [GARTER_STOCKINGS]: {
    description: "",
    category: "clothing",
    groups: [LEGWEAR],
    priority: 3,
    budget: 15
  },
  // Shoes
  [SHORT_HEELS]: {
    description: "2-3 in Heel",
    category: "clothing",
    groups: [SHOES],
    priority: 5,
    budget: 50
  },
  [HIGH_HEELS]: {
    description: "4+ in heel",
    category: "clothing",
    groups: [SHOES],
    priority: 4,
    budget: 60
  },
  [SANDALS]: {
    description: "",
    category: "clothing",
    groups: [SHOES],
    priority: 3,
    budget: 40
  },
  [HEEL_BOOTS]: {
    description: "",
    category: "clothing",
    groups: [SHOES],
    priority: 2,
    budget: 50
  },
  [KNEE_HEEL_BOOTS]: {
    description: "",
    category: "clothing",
    groups: [SHOES],
    priority: 1,
    budget: 70
  },
  // Accessories
  [PENDANT_NECKLACE]: {
    description: "",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 4,
    budget: 25
  },
  [DAY_COLLAR]: {
    description: "",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 4,
    budget: 20
  },
  [CHOKER]: {
    description: "",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 4,
    budget: 15
  },
  [BRACELET]: {
    description: "",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 2,
    budget: 15
  },
  [ANKLET]: {
    description: "",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 1,
    budget: 15
  },
  [EARRING]: {
    description: "Real or Clip-on",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 3,
    budget: 50
  },
  [RING]: {
    description: "",
    category: "clothing",
    groups: [ACCESSORIES],
    priority: 3,
    budget: 50
  },
  [WIG]: {
    description: "",
    category: "cosmetic",
    groups: [ACCESSORIES],
    priority: 2,
    budget: 30
  },
  // Make-up
  [EYESHADOW]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 4,
    budget: 10
  },
  [EYELINER]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 4,
    budget: 10
  },
  [EYE_PRIMER]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 3,
    budget: 10
  },
  [MASCARA]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 2,
    budget: 10
  },
  [FOUNDATION]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 3,
    budget: 10
  },
  [CONCEALER]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 2,
    budget: 10
  },
  [HIGHLIGHTER]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 2,
    budget: 10
  },
  [BLUSH]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 2,
    budget: 10
  },
  [LIPSTICK]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 4,
    budget: 10
  },
  [LIPGLOSS]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 3,
    budget: 10
  },
  [NAIL_POLISH]: {
    description: "",
    category: "cosmetic",
    groups: [MAKEUP],
    priority: 4,
    budget: 10
  },
  // Skincare
  [FACIAL_CLEANSER]: {
    description: "",
    category: "cosmetic",
    groups: [SKINCARE],
    priority: 5,
    budget: 10
  },
  [FACIAL_SCRUB]: {
    description: "",
    category: "cosmetic",
    groups: [SKINCARE],
    priority: 5,
    budget: 10
  },
  [MOISTURIZER]: {
    description: "",
    category: "cosmetic",
    groups: [SKINCARE],
    priority: 5,
    budget: 20
  },
  [PUMICE_STONE]: {
    description: "",
    category: "cosmetic",
    groups: [SKINCARE],
    priority: 3,
    budget: 5
  },
  [RAZOR]: {
    description: "",
    category: "gadget",
    groups: [SKINCARE],
    priority: 5,
    budget: 30
  },
  [TRIMMER]: {
    description: "",
    category: "gadget",
    groups: [SKINCARE],
    priority: 3,
    budget: 50
  },
  [EPILATOR]: {
    description: "Longer-lasting and smoother results - for some pain",
    category: "gadget",
    groups: [SKINCARE],
    priority: 1,
    budget: 100
  },
  // Dildo
  [S_DILDO]: {
    description: "Can be inserted with no/minimal stretching",
    category: "dildo",
    groups: [DILDO],
    priority: 5,
    budget: 30
  },
  [M_DILDO]: {
    description: "Can be inserted with little stretching",
    category: "dildo",
    groups: [DILDO],
    priority: 5,
    budget: 40
  },
  [L_DILDO]: {
    description: "Can be inserted with some stretching",
    category: "dildo",
    groups: [DILDO],
    priority: 4,
    budget: 50
  },
  [XL_DILDO]: {
    description: "Can be inserted with considerable stretching (and pain)",
    category: "dildo",
    groups: [DILDO],
    priority: 3,
    budget: 80
  },
  [SQUIRTING_DILDO]: {
    description: "Capable of ejaculating fake cum",
    category: "dildo",
    groups: [DILDO],
    priority: 3,
    budget: 50
  },
  [KNOTTED_DILDO]: {
    description: "Has a knot in the shaft with increased diameter",
    category: "dildo",
    groups: [DILDO],
    priority: 2,
    budget: 50
  },
  [FANTASY_DILDO]: {
    description: "Vibrant colors and/or weird texture reminiscent of monsters",
    category: "dildo",
    groups: [DILDO],
    priority: 1,
    budget: 50
  },
  // Anal Toy
  [S_PLUG]: {
    description: "Can be inserted with no/minimal stretching",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 5,
    budget: 30
  },
  [M_PLUG]: {
    description: "Can be inserted with little stretching",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 5,
    budget: 50
  },
  [L_PLUG]: {
    description: "Can be inserted with some stretching",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 4,
    budget: 60
  },
  [XL_PLUG]: {
    description: "Can be inserted with considerable stretching (and pain)",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 3,
    budget: 80
  },
  [THIN_NECK_PLUG]: {
    description: "Thin neck allows wear over longer periods and sleep",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 4,
    budget: 40
  },
  [VIBRATING_PLUG]: {
    description: "Constant anal stimulation",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 3,
    budget: 100
  },
  [HOLLOW_PLUG]: {
    description: "Has a hole allowing for additional access",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 1,
    budget: 30
  },
  [ANAL_HOOK]: {
    description: "Hook that can be tied to a collar or harness",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 3,
    budget: 30
  },
  [ANAL_HOSE]: {
    description: "Extra long toy for depth play (15+ in)",
    category: "anal",
    groups: [ANAL_TOY],
    priority: 3,
    budget: 80
  },
  // BDSM Gear
  [COLLAR]: {
    description: "Preferably with a ring to attach other gear",
    category: "bdsm",
    groups: [BDSM_GEAR],
    priority: 5,
    budget: 10
  },
  [BALL_GAG]: {
    description: "",
    category: "bdsm",
    groups: [BDSM_GEAR],
    priority: 4,
    budget: 20
  },
  [OPEN_MOUTH_GAG]: {
    description: "Ring or spider gag to allow use of your mouth",
    category: "bdsm",
    groups: [BDSM_GEAR],
    priority: 3,
    budget: 20
  },
  [DILDO_GAG]: {
    description: "Gag that trains that your gag reflex",
    category: "bdsm",
    groups: [BDSM_GEAR],
    priority: 3,
    budget: 20
  },
  [NIPPLE_CLAMPS]: {
    description: "",
    category: "bdsm",
    groups: [BDSM_GEAR],
    priority: 5,
    budget: 20
  },
  [CLOVER_CLAMPS]: {
    description: "Clover-style clamps are extra intense",
    category: "bdsm",
    groups: [BDSM_GEAR],
    priority: 3,
    budget: 20
  },
  // Breast Manipulation
  [NIPPLE_SUCKER]: {
    description: "Holds suction on the nipples",
    category: "bdsm",
    groups: [BREAST_MANIPULATION],
    priority: 4,
    budget: 10
  },
  [NIPPLE_CORRECTOR]: {
    description: "Device that pulls nipples more erect",
    category: "gadget",
    groups: [BREAST_MANIPULATION],
    priority: 4,
    budget: 40
  },
  [NIPPLE_COVER]: {
    description: "Adhesive patch to cover nipples",
    category: "cosmetic",
    groups: [BREAST_MANIPULATION],
    priority: 3,
    budget: 10
  },
  [POSTURE_CORRECTOR]: {
    description: "Chest harness that pulls your shoulders back and pushes breasts up",
    category: "clothing",
    groups: [BREAST_MANIPULATION],
    priority: 3,
    budget: 30
  },
  [BREAST_TAPE]: {
    description: "Skin-safe tape to pull breasts together and up",
    category: "cosmetic",
    groups: [BREAST_MANIPULATION],
    priority: 3,
    budget: 10
  },
  [BREAST_PAD]: {
    description: "Pad to place inside bra to push-up and enhance breasts",
    category: "cosmetic",
    groups: [BREAST_MANIPULATION],
    priority: 3,
    budget: 20
  },
  [BREAST_FORM]: {
    description: "Silicone form to imitate breast enlargements",
    category: "cosmetic",
    groups: [BREAST_MANIPULATION],
    priority: 2,
    budget: 50
  },
  [BREASTPLATE]: {
    description: "Silicone breasts worn over the entire chest",
    category: "cosmetic",
    groups: [BREAST_MANIPULATION],
    priority: 1,
    budget: 100
  },
  // Chastity
  [CHASTITY_CAGE]: {
    description: "Basic cage without shrinkage",
    category: "bdsm",
    groups: [CHASTITY],
    priority: 5,
    budget: 100
  },
  [SMALL_CHASTITY_CAGE]: {
    description: "Smaller cage that forces some shrinkage",
    category: "bdsm",
    groups: [CHASTITY],
    priority: 4,
    budget: 100
  },
  [FLAT_CHASTITY_CAGE]: {
    description: "Flat cage that forces complete shrinkage",
    category: "bdsm",
    groups: [CHASTITY],
    priority: 3,
    budget: 100
  },
  [INVERTED_CHASTITY_CAGE]: {
    description: "Inverted cage that pushes your clitty inside",
    category: "bdsm",
    groups: [CHASTITY],
    priority: 2,
    budget: 100
  },
  [CHASTITY_CAGE_STRAP]: {
    description: "Strap that secures your cage tight to your body",
    category: "bdsm",
    groups: [CHASTITY],
    priority: 2,
    budget: 15
  },
  [CHASTITY_BELT]: {
    description: "Belt that completely secures your clitty and boipussy",
    category: "bdsm",
    groups: [CHASTITY],
    priority: 3,
    budget: 200
  },
}