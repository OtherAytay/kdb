import { MeasureMemoryMode } from "vm";

type category = "dildo" | "anal" | "bdsm" | "clothing" | "cosmetic"

export interface Item {
    // General
    id?: number;
    name: string;
    category: category;
    brandId?: number;
    description?: string;
    url?: string;
    image?: string;
    price?: number;
    currency?: string;
    rating?: number;
    ratingNote?: string;
    manufacturerSize?: string;
    manufacturerColor?: string;
    userSize?: string;
    userColor?: string;

    // Category-specific data
    [property: `property_${string}`] : string;
    [feature: `feature_${string}`]: boolean;
    [dimension: `dimension_${string}`] : number;
}

export interface Field {
    id?: number;
    name: string;
    category: category;
    description?: string;
    placeholder?: string;

    options?: string[] | boolean[] | number[];
}

export interface LabelCategory {
    id?: number;
    name: string;
    description?: string;
    defaultColor?: string;
}

export interface Label {
    id?: number;
    name: string;
    categoryId?: number;
    color: string;
    description: string;
}

export interface LabelItem {
    labelId: number;
    itemId: number;
}