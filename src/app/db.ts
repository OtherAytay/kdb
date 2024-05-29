// import Dexie, { Transaction } from 'dexie';
// //import { exportDB, importDB, importInto } from "dexie-export-import";
// import type { ExportOptions, ImportOptions } from 'dexie-export-import';
// import { Brand, Field, Item, Label, LabelCategory, LabelItem } from './kdb-types';
// import { saveAs } from './utilities';
// class KinkDatabase extends Dexie {
//     item!: Dexie.Table<Item, number>;
//     brand!: Dexie.Table<Brand, number>;
//     property!: Dexie.Table<Field, number>;
//     feature!: Dexie.Table<Field, number>;
//     dimension!: Dexie.Table<Field, number>;

//     labelCategory!: Dexie.Table<LabelCategory, number>;
//     label!: Dexie.Table<Label, number>;
//     labelItem!: Dexie.Table<LabelItem, number[]>;

//     userColor!: Dexie.Table<String, number>;
//     userSize!: Dexie.Table<String, number>;

//     constructor() {
//         super("KinkDB")
//         this.version(1).stores({
//             item: '++id, name, category, brand_id', // description, url, image, purchase_date, price, currency, rating, rating_note, mf_size, mf_color, user_size, user_color
//             brand: '++id, name', // url, note, rating, rating_note
            
//             property: '++id, name, category, &[name+category]', // description, placeholder
//             feature: '++id, name, category, &[name+category]', // description
//             dimension: '++id, name, category, &[name+category]', // description
//             labelCategory: '++id, &name', // default_color, description
//             label: '++id, name, category_id', // color, description
//             labelItem: '[label_id+item_id]',
//             // group: '++id, &name', // description
//             // groupItem: '[group_id+item_id]',
            
//             userColor: 'name',
//             userSize: 'name',
//         });
//     }
// }
// export var db = new KinkDatabase();

// export async function exportKDB(progressCallback: Function | null = null) {
//     const exportDB = (await import('dexie-export-import')).exportDB;
//     var options: ExportOptions = { prettyJson: true }
//     // if (progressCallback) { options['progressCallback'] = progressCallback }
//     const exported = await exportDB(db, options)
    
//     var saveDate = new Date()
//     var saveDateString = saveDate.toISOString().slice(0, 10) + " " + saveDate.toTimeString().slice(0, 8).replaceAll(":", "-");
//     saveAs(exported, "KDB - " + saveDateString + ".kdb")
//     if (progressCallback) {progressCallback()};
// }

// export async function importKDB(kdb_file: Blob, progressCallback: Function | null = null) {
//     const importDB = (await import('dexie-export-import')).importDB;
//     var options: ImportOptions = {clearTablesBeforeImport: true}
//     db = await importDB(kdb_file, options) as KinkDatabase
//     if (progressCallback) {progressCallback()};
// }

// export async function importIntoKDB(kdb_file: Blob, progressCallback: Function | null = null) {
//     const importInto = (await import('dexie-export-import')).importInto;
//     await importInto(db, kdb_file).catch((err) => console.log(err))
//     if (progressCallback) {progressCallback()};
// }

// export async function exportItems(item_ids: number[]) {
//     const items = await db.item.bulkGet(item_ids)
    
//     var saveDate = new Date()
//     var saveDateString = saveDate.toISOString().slice(0, 10) + " " + saveDate.toTimeString().slice(0, 8).replaceAll(":", "-");
    
//     var saveName = `KDB Items - ${saveDateString}.kdbi`
    
//     var saveData = new Blob([JSON.stringify(items)], {
//         type: 'application/json',
//     });
//     saveAs(saveData, saveName)
// }

// export async function importItems(kdbi_file: Blob, progressCallback: Function | null = null) {
//     var fr = new FileReader()
//     fr.readAsText(kdbi_file);
//     fr.onload = async function () {
//         if (typeof fr.result == "string") {
//         var items = JSON.parse(fr.result);
//         items.forEach((item: Item) => delete item.id);
//         await db.item.bulkPut(items);
//         if (progressCallback) {progressCallback()};
//         }
//     }
// }

// db.on("populate", (transaction: Transaction) => {
//     // Example item + brand
//     transaction.table("item").add({ id: 1, "name": "Neo Elite 7.5", "category": "dildo", "brand_id": 1, "description": "", "url": "https://blushvibe.com/products/neo-elite-neon-pink-7-5-inch-dildo-suction-cup-base-by-blush-bl-82200?variant=41964900188331", "image": "https://blushvibe.com/cdn/shop/files/dtaotuknzlk2vsexn25k_2048x2048.jpg?v=1699999049", "price": 24.04, "currency": "$", "purchase_date": "2023-11-14", "rating": 5, "rating_note": "Dual density firmness is very comfortable, comfortable intermediate size", "mf_size": "", "mf_color": "Neon Pink", "user_size": "Medium", "user_color": "Hot Pink", "property_material": "Silicone", "property_appearance": "Realistic", "property_texture": "Smooth", "property_firmness": "Dual Density", "property_alignment": "P-Spot", "feature_suction": true, "feature_harnessable": true, "dimension_total_length": 7.5, "dimension_insertable_length": 7, "dimension_head_diameter": 1.5, "dimension_body_diameter": 1.5, "dimension_knot_diameter": null })
//     transaction.table("brand").add({ id: 1, "name": "Blush", "url": "https://blushvibe.com/", "note": "", "rating": 4, "rating_note": "Cheap but respectable quality sex toys" })
//     transaction.table("userColor").add("Hot Pink")
//     transaction.table("userSize").add("Medium")
    
//     // Properties
//     transaction.table("property").add({ name: "type", description: "e.g. Collar, mouth gag, nipple toy", category: "bdsm", placeholder: "Chastity" })
//     transaction.table("property").add({ name: "subtype", description: "e.g. Ball gag, dildo gag, open gag", category: "bdsm", placeholder: "Bar gag" })
//     transaction.table("property").add({ name: "type", description: "e.g. Top, bottom, panties, bra", category: "clothing", placeholder: "Bodysuit" })
//     transaction.table("property").add({ name: "subtype", description: "e.g. Shorts, skirt, leggings", category: "clothing", placeholder: "Skirt" })
//     transaction.table("property").add({ name: "type", description: "e.g. Eye, Lip, Face, Fragrance", category: "cosmetic", placeholder: "Hygiene" })
//     transaction.table("property").add({ name: "subtype", description: "e.g. Eyeliner, eye shadow, mascara, primer", category: "cosmetic", placeholder: "Mascara" })
//     transaction.table("property").add({ name: "material", description: "e.g. Silicone, glass, metal", category: "dildo", placeholder: "Silicone" })
//     transaction.table("property").add({ name: "material", description: "e.g. Silicone, glass, metal", category: "anal", placeholder: "Silicone" })
//     transaction.table("property").add({ name: "material", description: "e.g. Leather, metal, silicone", category: "bdsm", placeholder: "Leather" })
//     transaction.table("property").add({ name: "material", description: "e.g. Cotton, spandex, wool", category: "clothing", placeholder: "Cotton" })
//     transaction.table("property").add({ name: "appearance", description: "e.g. Realistic, fantasy, animal", category: "dildo", placeholder: "Realistic" })
//     transaction.table("property").add({ name: "base", description: "e.g. Circle, T-bar, Heart", category: "anal", placeholder: "T-Bar" })
//     transaction.table("property").add({ name: "texture", description: "e.g. Smooth, veiny, ribbed", category: "dildo", placeholder: "Smooth" })
//     transaction.table("property").add({ name: "texture", description: "e.g. Smooth, veiny, ribbed", category: "anal", placeholder: "Smooth" })
//     transaction.table("property").add({ name: "texture", description: "e.g. Smooth, ribbed, rough", category: "clothing", placeholder: "Smooth" })
//     transaction.table("property").add({ name: "firmness", description: "e.g. Soft, firm, dual density", category: "dildo", placeholder: "Dual Density" })
//     transaction.table("property").add({ name: "firmness", description: "e.g. Soft, firm, dual density", category: "anal", placeholder: "Dual Density" })
//     transaction.table("property").add({ name: "alignment", description: "e.g. Straight, curved, a-spot", category: "dildo", placeholder: "P-Spot" })
//     transaction.table("property").add({ name: "alignment", description: "e.g. Straight, curved, a-spot", category: "anal", placeholder: "P-Spot" })
//     transaction.table("property").add({ name: "style", description: "e.g. Ruffled, skater", category: "clothing", placeholder: "Ruffled" })
//     transaction.table("property").add({ name: "style", description: "e.g. Heavy, sheer", category: "cosmetic", placeholder: "Sheer" })
//     transaction.table("property").add({ name: "fit", description: "e.g. Bodycon, midi, maxi", category: "clothing", placeholder: "Bodycon" })
//     transaction.table("property").add({ name: "neckline", description: "e.g. V, square, halter", category: "clothing", placeholder: "Round" })
    
//     // Features
//     transaction.table("feature").add({ name: "balls", description: "Has testicles", category: "dildo" })
//     transaction.table("feature").add({ name: "suction", description: "Has suction cup base", category: "dildo" })
//     transaction.table("feature").add({ name: "suction", description: "Has suction cup base", category: "anal" })
//     transaction.table("feature").add({ name: "vibration", description: "Can vibrate", category: "anal" })
//     transaction.table("feature").add({ name: "vibration", description: "Can vibrate", category: "dildo" })
//     transaction.table("feature").add({ name: "thrusting", description: "Can thrust", category: "dildo" })
//     transaction.table("feature").add({ name: "thrusting", description: "Can thrust", category: "anal" })
//     transaction.table("feature").add({ name: "e_stim", description: "Is e-stim compatible", category: "dildo" })
//     transaction.table("feature").add({ name: "e_stim", description: "Is e-stim compatible", category: "anal" })
//     transaction.table("feature").add({ name: "squirting", description: "Has squirting cum tube", category: "dildo" })
//     transaction.table("feature").add({ name: "inflatable", description: "Van be inflated", category: "dildo" })
//     transaction.table("feature").add({ name: "inflatable", description: "Van be inflated", category: "anal" })
//     transaction.table("feature").add({ name: "vac_u_lock", description: "Is Vac-U-Lock compatible", category: "dildo" })
//     transaction.table("feature").add({ name: "vac_u_lock", description: "Is Vac-U-Lock compatible", category: "anal" })
//     transaction.table("feature").add({ name: "harnessable", description: "Is harness compatible", category: "dildo" })
//     transaction.table("feature").add({ name: "harnessable", description: "Is harness compatible", category: "anal" })
//     transaction.table("feature").add({ name: "ovipositor", description: "Can deposit eggs", category: "dildo" })
//     transaction.table("feature").add({ name: "tunnel", description: "Has a hollow center", category: "anal" })
//     transaction.table("feature").add({ name: "expanding", description: "Expands when inserted", category: "anal" })
//     transaction.table("feature").add({ name: "tail", description: "Has a tail attached", category: "anal" })
//     transaction.table("feature").add({ name: "lockable", description: "Can be locked to prevent removal", category: "anal" })
//     transaction.table("feature").add({ name: "lockable", description: "Can be locked to prevent removal", category: "bdsm" })
//     transaction.table("feature").add({ name: "lockable", description: "Can be locked to prevent removal", category: "clothing" })
//     transaction.table("feature").add({ name: "breathable", description: "Has holes for breathability", category: "bdsm" })
    
//     // Dimensions
//     transaction.table("dimension").add({ name: "total_length", description: "Length including base", category: "dildo" })
//     transaction.table("dimension").add({ name: "total_length", description: "Length including base", category: "anal" })
//     transaction.table("dimension").add({ name: "insertable_length", description: "Length excluding base", category: "dildo" })
//     transaction.table("dimension").add({ name: "insertable_length", description: "Length excluding base", category: "anal" })
//     transaction.table("dimension").add({ name: "head_diameter", description: "Diameter at widest point of dildo head", category: "dildo" })
//     transaction.table("dimension").add({ name: "body_diameter", description: "Diameter at widest point, excluding knots", category: "dildo" })
//     transaction.table("dimension").add({ name: "body_diameter", description: "Diameter at widest point, excluding knots", category: "anal" })
//     transaction.table("dimension").add({ name: "knot_diameter", description: "Diameter at knot / bead", category: "dildo" })
//     transaction.table("dimension").add({ name: "knot_diameter", description: "Diameter at knot / bead", category: "anal" })
//     transaction.table("dimension").add({ name: "gag_length", description: "Length of mouth gag", category: "bdsm" })
//     transaction.table("dimension").add({ name: "gag_diameter", description: "Diameter of mouth gag", category: "bdsm" })
//     transaction.table("dimension").add({ name: "band_circumference", description: "Max circumference of collar / cuff band", category: "bdsm" })
//     transaction.table("dimension").add({ name: "band_height", description: "Max height of collar / cuff band", category: "bdsm" })
    
//     // Label Categories & Labels
//     transaction.table("labelCategory").add({ id: 1, name: "Kinks", description: "Organize items by their associated kinks", default_color: "#d63384" })
//     transaction.table("label").add({ name: "Slave", description: "Give up control", category_id: 1, color: "#000000" })
//     transaction.table("label").add({ name: "Sissy", description: "Good girl for daddy", category_id: 1 })
//     transaction.table("labelCategory").add({ id: 2, name: "Clothing Styles", description: "Organize clothing by their styles", default_color: "#d63384" })
//     transaction.table("label").add({ name: "Slutty", description: "Revealing and promiscuous", category_id: 2 })
//     transaction.table("label").add({ name: "Modest", description: "Concealing and traditional", category_id: 2 })
//     transaction.table("label").add({ name: "Fetishwear", description: "Kinky!", category_id: 2 })
// })