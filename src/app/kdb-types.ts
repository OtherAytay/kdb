import { MantineColor } from "@mantine/core";

export type Category = "dildo" | "anal" | "bdsm" | "clothing" | "cosmetic" | "gadget"
export const categoryList: {label: string, value: Category}[] = [
    {label: "Dildo", value: "dildo"}, 
    {label: "Anal Toy", value: "anal"}, 
    {label: "BDSM Gear", value: "bdsm"}, 
    {label: "Clothing", value: "clothing"}, 
    {label: "Cosmetic", value: "cosmetic"},
    {label: "Gadget", value: "gadget"}
]

export type TableType = "items" | "groups" | "brands" | "fields" | "labels"

export const fieldColorOptions = {
    "general": "blue",
    "property": "green",
    "feature": "violet",
    "dimension": "orange"
}

export interface Item {
    // General
    _id?: string;
    owner_id: string;
    category: Category;
    name: string;
    labels: string[]; // label object ids
    brand_id?: string;
    url?: string;
    image?: string;
    price?: number;
    purchase_date?: Date | null;
    wishlist?: number | null;
    description?: string;
    currency?: string;
    rating?: number;
    rating_note?: string;
    manufacturer_size?: string;
    manufacturer_color?: string;
    user_size?: string;
    user_color?: string;
    
    // Category-specific data
    [property: `property_${string}`] : string;
    [feature: `feature_${string}`]: boolean;
    [dimension: `dimension_${string}`] : number;
}

export interface Brand {
    _id?: string;
    owner_id: string;
    name: string;
    url?: string;
    note?: string;
    rating?: number;
    rating_note?: string;
}

export type FieldType = "property" | "feature" | "dimension"
export interface Field {
    _id?: string;
    id?: string;
    owner_id: string;
    name: string;
    type: FieldType;
    category: Category;
    default_field?: boolean;
    description?: string;
    placeholder?: string;
    
    options?: string[]; // List of values used for this Field
}

export interface LabelCategory {
    _id?: string;
    owner_id: string;
    name: string;
    description: string;
    default_color: MantineColor;
}

export interface Label {
    _id?: string;
    owner_id: string;
    name: string;
    description: string;
    color?: MantineColor;
    category?: string;
    exemplar?: string;
}

export interface ItemOrder {
    [item_id: string]: number; // lower order items should show at the top
}
export interface Group {
    _id?: string;
    owner_id: string;
    name: string;
    description: string;
    color: MantineColor;
    items: string[];
    order?: ItemOrder[];
}

export interface FilterSet {
    _id?: string;
    owner_id?: string;
    name: string;
    filters: any;
    is_default: boolean;
}