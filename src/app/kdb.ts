import { app } from "../app/mongo";
import { Field, Item } from "./kdb-types";

const ClusterName = 'mongodb-atlas'
const DBName = 'kink_db'

/* --- Retrieval --- */

export async function fetchAll() {
    await fetchItems()
    await fetchBrands()
    await fetchFields()
}

export async function fetchItems() {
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
            store.push(item)
            sessionStorage["items"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}

export async function fetchBrands() {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const brands = db.collection('brands')
    
        const allBrands: Item[] = await brands.find()

        sessionStorage["brands"] = JSON.stringify(allBrands)
        return allBrands
    }
    return Promise.reject()
}

export async function fetchFields() {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const fields = db.collection('fields')
    
        const allFields: Field[] = await fields.find()

        sessionStorage["fields"] = JSON.stringify(allFields)
        return allFields
    }
    return Promise.reject()
}
