import { MeasureMemoryMode } from "vm";

export type Category = "dildo" | "anal" | "bdsm" | "clothing" | "cosmetic"

export interface Item {
    // General
    id?: number;
    name: string;
    category: Category;
    brand_id?: number;
    description?: string;
    url?: string;
    image?: string;
    purchase_date?: string;
    price?: number;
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
    id?: number;
    name: string;
    url?: string;
    note?: string;
    rating?: number;
    rating_note?: string;
}

export interface Field {
    id?: number;
    name: string;
    category: Category;
    description?: string;
    placeholder?: string;

    options?: string[] | boolean[] | number[];
}

export interface LabelCategory {
    id?: number;
    name: string;
    description?: string;
    default_color?: string;
}

export interface Label {
    id?: number;
    name: string;
    category_id?: number;
    color: string;
    description: string;
}

export interface LabelItem {
    label_id: number;
    item_id: number;
}