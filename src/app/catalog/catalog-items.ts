import { Category } from "../kdb-types";

export type CatalogGroup = "Bra" | "Top" | "Bottom"
export const BRA = "Bra"
export const TOP = "Top"
export const BOTTOM = "Bottom"

export interface CatalogGroupDetail {
  description?: string;
}

export type CatalogGroupFlat = {name: CatalogGroup} & CatalogGroupDetail

export const CatalogGroups: {[key in CatalogGroup]: CatalogGroupDetail} = {
  [BRA]: {},
  [TOP]: {},
  [BOTTOM]: {},
}

export type CatalogItem = (
  "Bralette" | "Sports Bra" | "Push-up Bra" | "Padded Bra" | "Lace Bra" | "Cupless Bra"
  | "Short Sleeve T-Shirt" | "Short Sleeve Crop T-Shirt" | "Tank Top" | "Crop Tank Top" | "Tube Top" | "Long Sleeve T-Shirt" | "Long Sleeve Crop T-Shirt"
  | "Mini Skirt" | "Short Skirt" | "Leggings" | "Shorts" | "Bike Shorts" | "Booty Shorts" | "Jean Shorts" | "Jeans"
)
export const BRALETTE = "Bralette"
export const SPORTS_BRA = "Sports Bra"
export const PUSHUP_BRA = "Push-up Bra"
export const PADDED_BRA = "Padded Bra"
export const LACE_BRA = "Lace Bra"
export const CUPLESS_BRA = "Cupless Bra"

export const SHORT_TSHIRT = "Short Sleeve T-Shirt"
export const SHORT_CROP_TSHIRT = "Short Sleeve Crop T-Shirt"
export const TANK_TOP = "Tank Top"
export const CROP_TANK_TOP = "Crop Tank Top"
export const TUBE_TOP = "Tube Top"
export const LONG_TSHIRT = "Long Sleeve T-Shirt"
export const LONG_CROP_TSHIRT = "Long Sleeve Crop T-Shirt"

export const MINI_SKIRT = "Mini Skirt" 
export const SHORT_SKIRT = "Short Skirt" 
export const LEGGINGS = "Leggings" 
export const SHORTS = "Shorts" 
export const BIKE_SHORTS = "Bike Shorts" 
export const BOOTY_SHORTS = "Booty Shorts" 
export const JEAN_SHORTS = "Jean Shorts" 
export const JEANS = "Jeans"

export type CatalogAssignment = {_id?: string} & {[key in CatalogItem]?: string;}

export interface CatalogItemDetail {
  description: string;
  category: Category;
  groups: string[]; // CatalogGroup names
  priority: number;
  budget: number;
}
export type CatalogItemFlat = {name: CatalogItem} & CatalogItemDetail

export const CatalogItems: {[key in CatalogItem]: CatalogItemDetail} = {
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
}