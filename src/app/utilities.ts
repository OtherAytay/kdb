import { Item } from "./kdb-types"

export const categoryDisplayName = {
    "dildo": "Dildo",
    "anal": "Anal Toy",
    "bdsm": "BDSM Gear",
    "clothing": "Clothing",
    "cosmetic": "Cosmetic",
    "gadget": "Gadget"
}

export function parseLocalDate(dateStr: string | Date | null | undefined): Date | null {
    if (!dateStr) return null;
    if (dateStr instanceof Date) return dateStr;
    
    const datePart = dateStr.split('T')[0];
    const parts = datePart.split('-');
    if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        return new Date(year, month, day);
    }
    return new Date(dateStr);
}

export function deserializeItems(localStorageValue: any) {
    if (!localStorageValue || localStorageValue === "undefined") return []
    let allItems: Item[] = JSON.parse(localStorageValue)
    allItems = allItems.map((item) => {
        let { purchase_date, ...rest } = item
        return {
            ...rest,
            purchase_date: parseLocalDate(purchase_date)
        }
    })
    return allItems
}

export function displayDate(date: Date) {
    let dateString = date.toDateString()
    return dateString.slice(4)
}

export function toDBName(displayName: string) {
    return displayName.trim().replaceAll(" ", "_").replaceAll("-", "_").toLowerCase()
}


export function toDisplayName(dbName: string) {
    return dbName.trim().replaceAll("_", " ").split(" ").map((word) => word.slice(0, 1).toUpperCase() + word.slice(1)).join(' ')
}

export function displayCurrency(value: number) {
    let USDollar = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});
    return USDollar.format(value)
}

export function saveAs(content: any, fileName: string) {
    const a = document.createElement("a");
    const isBlob = content.toString().indexOf("Blob") > -1;
    let url = content;
    if (isBlob) {
        url = window.URL.createObjectURL(content);
    }
    a.href = url;
    a.download = fileName;
    a.click();
    if (isBlob) {
        window.URL.revokeObjectURL(url);
    }
}

export function median(array: any[]) { 
    if (!array) { return NaN }
    array.sort((a, b) => b - a); 
    const length = array.length; 
    if (length % 2 == 0) { 
        return (array[length / 2] + array[(length / 2) - 1]) / 2; 
    } else { 
        return array[Math.floor(length / 2)]; 
    } 
}

export function medianBy(array: any[], attribute: string) {
    if (!array) { return NaN }
    return median(array.map((e: any) => e[attribute]))
}