import { app } from "@/app/mongo";
import { ClusterName, DBName, fetchBrands, fetchItems } from "../kdb";
import { CatalogAssignment, CatalogItem } from "./catalog-items";
import { Item } from "../kdb-types";

export async function fetchCatalog() {
    if ("catalog" in sessionStorage) { return Promise.reject()}

    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const catalog = db.collection('catalog')

        let catalogAssignment: CatalogAssignment = (await catalog.find())[0]
        let inserted = null
        if (!catalogAssignment) {
            let newAssignment = {owner_id: app.currentUser?.id}
            inserted = await catalog.insertOne({owner_id: app.currentUser?.id})
            catalogAssignment = {_id: inserted.insertedId, ...newAssignment }
        }

        sessionStorage["catalog"] = JSON.stringify(catalogAssignment)
        return catalogAssignment
    }
    return Promise.reject()
}

export async function assignCatalogItem(id: string, catalogItem: CatalogItem, item: Item | null) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const catalog = db.collection('catalog')
        
        const updated = await catalog.updateOne({ _id: { $oid: id } }, {$set: {[catalogItem]: item?._id}})
        return updated
    }
    return Promise.reject()
}

export async function unassignCatalogItem(id: string, catalogItem: CatalogItem) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const catalog = db.collection('catalog')
        
        const updated = await catalog.updateOne({ _id: { $oid: id } }, {$unset: {[catalogItem]: null}})
        return updated
    }
    return Promise.reject()
}