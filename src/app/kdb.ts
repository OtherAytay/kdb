import { app } from "../app/mongo";
import { Brand, Field, Item } from "./kdb-types";

const ClusterName = 'mongodb-atlas'
const DBName = 'kink_db'

/* --- Retrieval --- */

export async function fetchAll() {
    await fetchItems()
    await fetchBrands()
    await fetchFields()
}

export async function fetchItems() {
    if ("items" in sessionStorage) { return }
    
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const items = db.collection('items')
    
        const allItems: Item[] = await items.find()

        sessionStorage["items"] = JSON.stringify(allItems)
        return allItems
    }
    return Promise.reject()
}

export async function createItem(item: Item) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const items = db.collection('items')

        const inserted = await items.insertOne(item)
        if (inserted) {
            let store = JSON.parse(sessionStorage["items"])
            store.push({...item, _id: inserted.insertedId })
            sessionStorage["items"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}

export async function fetchBrands() {
    if ("brands" in sessionStorage) { return }

    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const brands = db.collection('brands')
    
        const allBrands: Item[] = await brands.find()

        sessionStorage["brands"] = JSON.stringify(allBrands)
        return allBrands
    }
    return Promise.reject()
}

export async function createBrand(brand: Brand) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const brands = db.collection('brands')

        const inserted = await brands.insertOne(brand)
        if (inserted) {
            let store = JSON.parse(sessionStorage["brands"])
            store.push({...brand, _id: inserted.insertedId })
            sessionStorage["brands"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}

export async function fetchFields() {
    if ("fields" in sessionStorage) { return }

    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const fields = db.collection('fields')
    
        const allFields: Field[] = await fields.find()

        sessionStorage["fields"] = JSON.stringify(allFields)
        return allFields
    }
    return Promise.reject()
}

export async function createField(field: Field) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const fields = db.collection('fields')

        const inserted = await fields.insertOne(field)
        if (inserted) {
            let store = JSON.parse(sessionStorage["fields"])
            store.push({...field, _id: inserted.insertedId })
            sessionStorage["fields"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}
