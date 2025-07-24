import { Category } from "../kdb-types";

export type CatalogGroup = (
  "Bra" | "Panties" | "Top" | "Bottom" | "Legwear" | "Shoes" | "Accessories"
  | "Dress" | "Make-up" | "Cosmetics" | "Dildo" | "Anal Toy" | "BDSM Gear"
  | "Breast Manipulation" | "Chastity" | "Fucking Machine" | "Hair Removal" | "Skincare"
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
export const COSMETICS = "Cosmetics"
export const DILDO = "Dildo"
export const ANAL_TOY = "Anal Toy"
export const BDSM_GEAR = "BDSM Gear"
export const BREAST_MANIPULATION = "Breast Manipulation"
export const CHASTITY = "Chastity"
export const FUCKING_MACHINE = "Fucking Machine"
export const HAIR_REMOVAL = "Hair Removal"
export const SKINCARE = "Skincare"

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
  [COSMETICS]: {},
  [DILDO]: {},
  [ANAL_TOY]: {},
  [BDSM_GEAR]: {},
  [BREAST_MANIPULATION]: {},
  [CHASTITY]: {},
  [FUCKING_MACHINE]: {},
  [HAIR_REMOVAL]: {},
  [SKINCARE]: {},
}

export type CatalogItem = (
  "Bralette" | "Sports Bra" | "Push-up Bra" | "Padded Bra" | "Lace Bra" | "Cupless Bra"
  | "Panty" | "Hipster" | "G-String" | "Thong" | "Crotchless Panty"
  | "Short Sleeve T-Shirt" | "Short Sleeve Crop T-Shirt" | "Tank Top" | "Crop Tank Top" | "Tube Top" | "Long Sleeve T-Shirt" | "Long Sleeve Crop T-Shirt"
  | "Mini Skirt" | "Short Skirt" | "Leggings" | "Shorts" | "Bike Shorts" | "Booty Shorts" | "Jean Shorts" | "Jeans"
  | "Short Dress" | "Long Dress" | "Long Bodycon Dress" | "Backless Dress" | "Slip Dress"
  | "Socks" | "Knee High Stockings" | "Fishnet / Mesh Stockings" | "Garter Belt Stockings"
  | "Short Heels" | "High Heels" | "Sandals" | "Heel Boots" | "Knee-High Heel Boots"
  | "Pendant Necklace" | "Tight Necklace / Day Collar" | "Choker" | "Bracelet" | "Ankle Bracelet" | "Earrings" | "Ring"
  | "Small Dildo" | "Medium Dildo" | "Large Dildo" | "Extra Large Dildo" | "Squirting Dildo" | "Knotted Dildo" | "Fantasy Dildo"
  | "Small Plug" | "Medium Plug" | "Large Plug" | "Extra Large Plug" | "Thin Neck Plug" | "Vibrating Plug" | "Hollow Plug" | "Anal Hook" | "Anal Hose"
  | "Nipple Sucker" | "Nipple Corrector" | "Nipple Cover" | "Breast Tape" | "Breast Insert Pad" | "Breast Forms" | "Breastplate"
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

// Make-up
// Cosmetics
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

// Breast Manipulation
export const NIPPLE_SUCKER = "Nipple Sucker"
export const NIPPLE_CORRECTOR = "Nipple Corrector"
export const NIPPLE_COVER = "Nipple Cover"
export const BREAST_TAPE = "Breast Tape"
export const BREAST_PAD = "Breast Insert Pad"
export const BREAST_FORM = "Breast Forms"
export const BREASTPLATE = "Breastplate"

// Chastity
// Fucking Machine
// Hair Removal
// Skincare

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
  // Make-up
  // Cosmetics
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
  // Fucking Machine
  // Hair Removal
  // Skincare
}