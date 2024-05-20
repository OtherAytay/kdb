import { app } from "../app/mongo";
import { Item } from "./kdb-types";

const ClusterName = 'mongodb-atlas'

export async function fetchAll() {
    await fetchItems()
    await fetchBrands()
}

export async function fetchItems() {
    const db = app.currentUser?.mongoClient(ClusterName).db('kink_db')

    if (db) {
        const items = db.collection('items')
    
        const allItems: Item[] = await items.find()

        sessionStorage["items"] = JSON.stringify(allItems)
        return allItems
    }
    return Promise.reject()
}

export async function fetchBrands() {
    const db = app.currentUser?.mongoClient(ClusterName).db('kink_db')

    if (db) {
        const brands = db.collection('brands')
    
        const allBrands: Item[] = await brands.find()

        sessionStorage["brands"] = JSON.stringify(allBrands)
        return allBrands
    }
    return Promise.reject()
}