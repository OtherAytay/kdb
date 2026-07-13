import * as api from "../api";
import { fetchBrands, fetchItems } from "../kdb";
import { CatalogAssignment, CatalogItem } from "./catalog-items";
import { Item } from "../kdb-types";

export async function fetchCatalog() {
    if ("catalog" in sessionStorage) { return Promise.reject()}

    try {
        let catalogAssignment: CatalogAssignment = await api.getCatalog()
        // Backend returns {} (empty dict) when no catalog exists, not null
        if (!catalogAssignment || !('_id' in catalogAssignment)) {
            catalogAssignment = await api.createCatalog({})
        }
        sessionStorage["catalog"] = JSON.stringify(catalogAssignment)
        return catalogAssignment
    } catch (e) {
        return Promise.reject(e)
    }
}

export async function assignCatalogItem(id: string, catalogItem: CatalogItem, item: Item | null) {
    try {
        const updated = await api.updateCatalog(id, { [catalogItem]: item?._id })
        return updated
    } catch (e) {
        return Promise.reject(e)
    }
}

export async function unassignCatalogItem(id: string, catalogItem: CatalogItem) {
    try {
        const updated = await api.updateCatalog(id, { [catalogItem]: null })
        return updated
    } catch (e) {
        return Promise.reject(e)
    }
}