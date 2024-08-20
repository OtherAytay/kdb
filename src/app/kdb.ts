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
    console.log(JSON.parse(sessionStorage["items"]))
    if ("items" in sessionStorage && !JSON.parse(sessionStorage["items"])) { return Promise.reject() }

    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const items = db.collection('items')

        let allItems: Item[] = await items.find()
        allItems = allItems.map((item) => { 
            let {purchase_date, ...rest} = item
            return {
                ...rest,
                purchase_date: purchase_date ? new Date(purchase_date) : purchase_date
            }
        })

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
            store.push({ ...item, _id: inserted.insertedId })
            sessionStorage["items"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}

export async function editItem(id: string, item: Item) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const items = db.collection('items')

        const replaced = await items.findOneAndReplace({ _id: {$oid: id} }, item)

        if (replaced) {
            let store = JSON.parse(sessionStorage["items"])
            store = store.filter((i: Item) => i._id != id)
            store.push({_id: id, ...item})
            sessionStorage["items"] = JSON.stringify(store)
        }
        return replaced
    }
    return Promise.reject()
}

export async function duplicateItem(item: Item) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const items = db.collection('items')
        const {_id, ...rest} = item

        const inserted = await items.insertOne(rest)

        if (inserted) {
            let store = JSON.parse(sessionStorage["items"])
            store.push({_id: inserted.insertedId, ...rest})
            sessionStorage["items"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}

export async function deleteItems(deleteItems: Item[]) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const items = db.collection('items')

        const itemIds: string[] = deleteItems.map((i: Item) => i._id as string)
        const deleted = await items.deleteMany({ _id: { $in: itemIds.map((id: string) => { return { $oid: id } }) } })

        if (deleted.deletedCount > 0) {
            let store = JSON.parse(sessionStorage["items"])
            store = store.filter((item: Item) => !itemIds.includes(item._id as string))
            sessionStorage["items"] = JSON.stringify(store)
        }
        return deleted
    }
    return Promise.reject()
}

export async function fetchBrands() {
    if ("brands" in sessionStorage && !JSON.parse(sessionStorage["brands"])) { return Promise.reject() }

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
            store.push({ ...brand, _id: inserted.insertedId })
            sessionStorage["brands"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}

export async function fetchFields() {
    if ("fields" in sessionStorage && !JSON.parse(sessionStorage["fields"])) { return Promise.reject() }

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
            store.push({ ...field, _id: inserted.insertedId })
            sessionStorage["fields"] = JSON.stringify(store)
        }
        return inserted
    }
    return Promise.reject()
}
