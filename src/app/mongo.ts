import * as Realm from "realm-web";
import { Field } from "./kdb-types";

/* User Authentication */

export const app = new Realm.App({
    id: "application-0-wxhtxej",
});

export async function registerUser(name: string, email: string, password: string) {
    try {
        await app.emailPasswordAuth.registerUser({
            email: email,
            password: password,
        });

        await loginUser(email, password)

        if (app.currentUser) {
            var data = await app.currentUser.refreshCustomData()
            const customData = app.currentUser.mongoClient("mongodb-atlas").db('kink_db').collection("users")
            await customData.updateOne(
                { _id: { $oid: data._id } },
                { $set: { display_name: name } }
            )

            await app.currentUser.refreshCustomData()
            await createDefaultFields()
        }
    } catch (err) {
        throw err
    }
}

export async function loginUser(email: string, password: string) {
    try {
        const credentials = Realm.Credentials.emailPassword(
            email,
            password
        );

        // return user object
        const user = await app.logIn(credentials);
        return user;
    } catch (err) {
        throw err
    }

}

export async function logoutUser() {
    sessionStorage.clear()
    localStorage.clear()
    await app.currentUser?.logOut()
}

/* User Creation Default Fields */

const defaultProperties: any[] = [
    { type: "property", default_field: true, name: "type", description: "e.g. Collar, mouth gag, nipple toy", category: "bdsm", placeholder: "Chastity" },
    { type: "property", default_field: true, name: "subtype", description: "e.g. Ball gag, dildo gag, open gag", category: "bdsm", placeholder: "Bar gag" },
    { type: "property", default_field: true, name: "type", description: "e.g. Fucking machine, e-stim, stroker", category: "gadget", placeholder: "Nipple milker" },
    { type: "property", default_field: true, name: "subtype", description: "e.g. Thrusting machine, saddle machine", category: "gadget", placeholder: "Thrusting machine" },
    { type: "property", default_field: true, name: "type", description: "e.g. Top, bottom, panties, bra", category: "clothing", placeholder: "Bodysuit" },
    { type: "property", default_field: true, name: "subtype", description: "e.g. Shorts, skirt, leggings", category: "clothing", placeholder: "Skirt" },
    { type: "property", default_field: true, name: "type", description: "e.g. Eye, Lip, Face, Fragrance", category: "cosmetic", placeholder: "Hygiene" },
    { type: "property", default_field: true, name: "subtype", description: "e.g. Eyeliner, eye shadow, mascara, primer", category: "cosmetic", placeholder: "Mascara" },
    { type: "property", default_field: true, name: "material", description: "e.g. Silicone, glass, metal", category: "dildo", placeholder: "Silicone" },
    { type: "property", default_field: true, name: "material", description: "e.g. Silicone, glass, metal", category: "anal", placeholder: "Silicone" },
    { type: "property", default_field: true, name: "material", description: "e.g. Leather, metal, silicone", category: "bdsm", placeholder: "Leather" },
    { type: "property", default_field: true, name: "material", description: "e.g. Cotton, spandex, wool", category: "clothing", placeholder: "Cotton" },
    { type: "property", default_field: true, name: "appearance", description: "e.g. Realistic, fantasy, animal", category: "dildo", placeholder: "Realistic" },
    { type: "property", default_field: true, name: "base", description: "e.g. Circle, T-bar, Heart", category: "anal", placeholder: "T-Bar" },
    { type: "property", default_field: true, name: "texture", description: "e.g. Smooth, veiny, ribbed", category: "dildo", placeholder: "Smooth" },
    { type: "property", default_field: true, name: "texture", description: "e.g. Smooth, veiny, ribbed", category: "anal", placeholder: "Smooth" },
    { type: "property", default_field: true, name: "texture", description: "e.g. Smooth, ribbed, rough", category: "clothing", placeholder: "Smooth" },
    { type: "property", default_field: true, name: "firmness", description: "e.g. Soft, firm, dual density", category: "dildo", placeholder: "Dual Density" },
    { type: "property", default_field: true, name: "firmness", description: "e.g. Soft, firm, dual density", category: "anal", placeholder: "Dual Density" },
    { type: "property", default_field: true, name: "alignment", description: "e.g. Straight, curved, a-spot", category: "dildo", placeholder: "P-Spot" },
    { type: "property", default_field: true, name: "alignment", description: "e.g. Straight, curved, a-spot", category: "anal", placeholder: "P-Spot" },
    { type: "property", default_field: true, name: "style", description: "e.g. Ruffled, skater", category: "clothing", placeholder: "Ruffled" },
    { type: "property", default_field: true, name: "style", description: "e.g. Heavy, sheer", category: "cosmetic", placeholder: "Sheer" },
    { type: "property", default_field: true, name: "fit", description: "e.g. Bodycon, midi, maxi", category: "clothing", placeholder: "Bodycon" },
    { type: "property", default_field: true, name: "neckline", description: "e.g. V, square, halter", category: "clothing", placeholder: "Round" },
]

const defaultFeatures: any[] = [
    { type: "feature", default_field: true, name: "balls", description: "Has testicles", category: "dildo" },
    { type: "feature", default_field: true, name: "suction", description: "Has suction cup base", category: "dildo" },
    { type: "feature", default_field: true, name: "suction", description: "Has suction cup base", category: "anal" },
    { type: "feature", default_field: true, name: "vibration", description: "Can vibrate", category: "anal" },
    { type: "feature", default_field: true, name: "vibration", description: "Can vibrate", category: "dildo" },
    { type: "feature", default_field: true, name: "thrusting", description: "Can thrust", category: "dildo" },
    { type: "feature", default_field: true, name: "thrusting", description: "Can thrust", category: "anal" },
    { type: "feature", default_field: true, name: "e_stim", description: "Is e-stim compatible", category: "dildo" },
    { type: "feature", default_field: true, name: "e_stim", description: "Is e-stim compatible", category: "anal" },
    { type: "feature", default_field: true, name: "squirting", description: "Has squirting cum tube", category: "dildo" },
    { type: "feature", default_field: true, name: "inflatable", description: "Can be inflated", category: "dildo" },
    { type: "feature", default_field: true, name: "inflatable", description: "Can be inflated", category: "anal" },
    { type: "feature", default_field: true, name: "vac_u_lock", description: "Is Vac-U-Lock compatible", category: "dildo" },
    { type: "feature", default_field: true, name: "vac_u_lock", description: "Is Vac-U-Lock compatible", category: "anal" },
    { type: "feature", default_field: true, name: "klic_lock", description: "Is KlicLock compatible", category: "dildo" },
    { type: "feature", default_field: true, name: "klic_lock", description: "Is KlicLock compatible", category: "anal" },
    { type: "feature", default_field: true, name: "harnessable", description: "Is harness compatible", category: "dildo" },
    { type: "feature", default_field: true, name: "harnessable", description: "Is harness compatible", category: "anal" },
    { type: "feature", default_field: true, name: "ovipositor", description: "Can deposit eggs", category: "dildo" },
    { type: "feature", default_field: true, name: "tunnel", description: "Has a hollow center", category: "anal" },
    { type: "feature", default_field: true, name: "expanding", description: "Expands when inserted", category: "anal" },
    { type: "feature", default_field: true, name: "tail", description: "Has a tail attached", category: "anal" },
    { type: "feature", default_field: true, name: "lockable", description: "Can be locked to prevent removal", category: "anal" },
    { type: "feature", default_field: true, name: "lockable", description: "Can be locked to prevent removal", category: "bdsm" },
    { type: "feature", default_field: true, name: "lockable", description: "Can be locked to prevent removal", category: "clothing" },
    { type: "feature", default_field: true, name: "breathable", description: "Has holes for breathability", category: "bdsm" },
    { type: "feature", default_field: true, name: "battery", description: "Battery-powered for untethered use", category: "gadget" },
]

const defaultDimensions: any[] = [
    { type: "dimension", default_field: true, name: "total_length", description: "Length including base", category: "dildo", unit: "in" },
    { type: "dimension", default_field: true, name: "total_length", description: "Length including base", category: "anal", unit: "in" },
    { type: "dimension", default_field: true, name: "insertable_length", description: "Length excluding base", category: "dildo", unit: "in" },
    { type: "dimension", default_field: true, name: "insertable_length", description: "Length excluding base", category: "anal", unit: "in" },
    { type: "dimension", default_field: true, name: "head_diameter", description: "Diameter at widest point of dildo head", category: "dildo", unit: "in" },
    { type: "dimension", default_field: true, name: "body_diameter", description: "Diameter at widest point, excluding knots", category: "dildo", unit: "in" },
    { type: "dimension", default_field: true, name: "body_diameter", description: "Diameter at widest point, excluding knots", category: "anal", unit: "in" },
    { type: "dimension", default_field: true, name: "knot_diameter", description: "Diameter at knot / bead", category: "dildo", unit: "in" },
    { type: "dimension", default_field: true, name: "knot_diameter", description: "Diameter at knot / bead", category: "anal", unit: "in" },
    { type: "dimension", default_field: true, name: "gag_length", description: "Length of mouth gag", category: "bdsm", unit: "in" },
    { type: "dimension", default_field: true, name: "gag_diameter", description: "Diameter of mouth gag", category: "bdsm", unit: "in" },
    { type: "dimension", default_field: true, name: "band_circumference", description: "Max circumference of collar / cuff band", category: "bdsm", unit: "in" },
    { type: "dimension", default_field: true, name: "band_height", description: "Max height of collar / cuff band", category: "bdsm", unit: "in" },
    { type: "dimension", default_field: true, name: "min_stroke_depth", description: "Minimum depth of stroke", category: "gadget", unit: "in" },
    { type: "dimension", default_field: true, name: "max_stroke_depth", description: "Maximum depth of stroke", category: "gadget", unit: "in" },
    { type: "dimension", default_field: true, name: "motor_wattage", description: "Maximum motor wattage", category: "gadget", unit: "W" },
]

async function createDefaultFields() {
    const client = app.currentUser?.mongoClient('mongodb-atlas').db('kink_db')

    if (app.currentUser && client) {
        const fields = client.collection("fields")

        const defaultFields = [...defaultProperties, ...defaultFeatures, ...defaultDimensions].map((f: Field) => { return { ...f, owner_id: app.currentUser?.id } })
        const inserted = await fields.insertMany(defaultFields)
        return inserted
    }
}