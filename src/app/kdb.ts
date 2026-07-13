import _ from "lodash";
import * as api from "./api";
import { Brand, Field, Group, Item, Label, LabelCategory } from "./kdb-types";
import { fetchCatalog } from "./catalog/catalog";

/* --- Retrieval --- */

export async function fetchAll() {
    await fetchItems().catch(() => {})
    await fetchGroups().catch(() => {})
    await fetchBrands().catch(() => {})
    await fetchFields().catch(() => {})
    await fetchLabels().catch(() => {})
    await fetchCatalog().catch(() => {})
}

export async function fetchItems() {
    if ("items" in sessionStorage) { return Promise.reject() }

    let allItems = await api.getItems()
    allItems = allItems.map((item: any) => {
        let { purchase_date, ...rest } = item
        return {
            ...rest,
            purchase_date: purchase_date ? new Date(purchase_date) : purchase_date
        }
    })

    sessionStorage["items"] = JSON.stringify(allItems)
    return allItems
}

export async function createItem(item: Item) {
    const inserted = await api.createItem(item)
    if (inserted) {
        let store = JSON.parse(sessionStorage["items"] || "[]")
        store.push({ ...item, _id: inserted.id })
        sessionStorage["items"] = JSON.stringify(store)
    }
    return inserted
}

export async function editItem(id: string, item: Item) {
    const replaced = await api.updateItem(id, item)
    if (replaced) {
        let store = JSON.parse(sessionStorage["items"] || "[]")
        store = store.filter((i: Item) => i._id != id)
        store.push({ _id: id, ...item })
        sessionStorage["items"] = JSON.stringify(store)
    }
    return replaced
}

export async function duplicateItem(item: Item) {
    const { _id, ...rest } = item
    const inserted = await api.createItem(rest as any)
    if (inserted) {
        let store = JSON.parse(sessionStorage["items"] || "[]")
        store.push({ _id: inserted.id, ...rest })
        sessionStorage["items"] = JSON.stringify(store)
    }
    return inserted
}

export async function deleteItems(deleteItemsList: Item[]) {
    const itemIds = deleteItemsList.map((i) => i._id as string)
    for (const id of itemIds) {
        await api.deleteItem(id)
    }
    
    let store = JSON.parse(sessionStorage["items"] || "[]")
    store = store.filter((item: Item) => !itemIds.includes(item._id as string))
    sessionStorage["items"] = JSON.stringify(store)
    return { deletedCount: itemIds.length }
}

export async function fetchBrands() {
    if ("brands" in sessionStorage) { return Promise.reject() }

    const allBrands = await api.getBrands()
    sessionStorage["brands"] = JSON.stringify(allBrands)
    return allBrands
}

export async function createBrand(brand: Brand) {
    const inserted = await api.createBrand(brand)
    if (inserted) {
        let store = JSON.parse(sessionStorage["brands"] || "[]")
        store.push({ ...brand, _id: inserted.id })
        sessionStorage["brands"] = JSON.stringify(store)
    }
    return inserted
}

export async function fetchFields() {
    if ("fields" in sessionStorage) { return Promise.reject() }

    const allFields = await api.getFields()
    sessionStorage["fields"] = JSON.stringify(allFields)
    return allFields
}

export async function createField(field: Field) {
    const inserted = await api.createField(field)
    if (inserted) {
        let store = JSON.parse(sessionStorage["fields"] || "[]")
        store.push({ ...field, _id: inserted.id })
        sessionStorage["fields"] = JSON.stringify(store)
    }
    return inserted
}

export async function fetchLabels() {
    const allLabels = await api.getLabels()
    const allCategories = await api.getLabelCategories()

    sessionStorage['labels'] = JSON.stringify(allLabels)
    sessionStorage['label_categories'] = JSON.stringify(allCategories)
    return [allLabels, allCategories]
}

export async function createLabel(label: Label) {
    const inserted = await api.createLabel(label)
    if (inserted) {
        var store = JSON.parse(sessionStorage["labels"] || "[]")
        store.push({ ...label, _id: inserted.id })
        sessionStorage["labels"] = JSON.stringify(store)
    }
    return inserted
}

export async function editLabel(label: Label) {
    if (!label._id) return false;
    const updated = await api.updateLabel(label._id, label)
    if (updated) {
        var store = JSON.parse(sessionStorage["labels"] || "[]")
        store = store.map((l: Label) => l._id === label._id ? label : l)
        sessionStorage["labels"] = JSON.stringify(store)
    }
    return updated
}

export async function deleteLabel(label: Label) {
    if (!label._id) return false;
    await api.deleteLabel(label._id)
    
    // update items locally
    if (sessionStorage["items"]) {
        var cachedItems = JSON.parse(sessionStorage["items"])
        for (const item of cachedItems) {
            if (item.labels?.includes(label._id)) {
                item.labels.splice(item.labels.indexOf(label._id), 1)
            }
        }
        sessionStorage["items"] = JSON.stringify(cachedItems)
    }

    let store = JSON.parse(sessionStorage["labels"] || "[]")
    store = store.filter((l: Label) => l._id != label._id)
    sessionStorage["labels"] = JSON.stringify(store)
    return { deletedCount: 1 }
}

export async function createLabelCategory(labelCategory: LabelCategory) {
    const inserted = await api.createLabelCategory(labelCategory)
    if (inserted) {
        let store = JSON.parse(sessionStorage["label_categories"] || "[]")
        store.push({ ...labelCategory, _id: inserted.id })
        sessionStorage["label_categories"] = JSON.stringify(store)
    }
    return inserted
}

export async function editLabelCategory(labelCategory: LabelCategory) {
    if (!labelCategory._id) return false;
    const updated = await api.updateLabelCategory(labelCategory._id, labelCategory)
    if (updated) {
        var store = JSON.parse(sessionStorage["label_categories"] || "[]")
        store = store.map((lc: LabelCategory) => lc._id === labelCategory._id ? labelCategory : lc)
        sessionStorage["label_categories"] = JSON.stringify(store)
    }
    return updated
}

export async function deleteLabelCategory(labelCategory: LabelCategory, cascadeOption: string) {
    if (!labelCategory._id) return false;
    await api.deleteLabelCategory(labelCategory._id, cascadeOption)
    
    // Refresh labels to catch cascades
    await fetchLabels()

    let store = JSON.parse(sessionStorage["label_categories"] || "[]")
    store = store.filter((lc: LabelCategory) => lc._id != labelCategory._id)
    sessionStorage["label_categories"] = JSON.stringify(store)
    return { deletedCount: 1 }
}

export async function assignLabels(labels: string[], selectedItems: Item[]) {
    // simplified: update each item
    for (const item of selectedItems) {
        if (!item._id) continue;
        const newLabels = _.union(item.labels || [], labels);
        await api.updateItem(item._id, { ...item, labels: newLabels })
    }
    
    // Update items cache
    if (sessionStorage["items"]) {
        var cachedItems = JSON.parse(sessionStorage["items"])
        for (const item of selectedItems) {
            const cachedItem = cachedItems.find((i: any) => i._id === item._id)
            if (cachedItem) {
                cachedItem.labels = _.union(cachedItem.labels || [], labels)
            }
        }
        sessionStorage["items"] = JSON.stringify(cachedItems)
    }
    return true
}

export async function unassignLabels(labels: Label[], selectedItems: Item[]) {
    const labelIds = labels.map(l => l._id as string)
    
    for (const item of selectedItems) {
        if (!item._id) continue;
        const newLabels = (item.labels || []).filter(id => !labelIds.includes(id))
        await api.updateItem(item._id, { ...item, labels: newLabels })
    }

    if (sessionStorage["items"]) {
        var cachedItems = JSON.parse(sessionStorage["items"])
        for (const item of selectedItems) {
            const cachedItem = cachedItems.find((i: any) => i._id === item._id)
            if (cachedItem) {
                cachedItem.labels = (cachedItem.labels || []).filter((id: string) => !labelIds.includes(id))
            }
        }
        sessionStorage["items"] = JSON.stringify(cachedItems)
    }

    return true
}

export async function fetchGroups() {
    if ("groups" in sessionStorage) { return Promise.reject() }

    const allGroups = await api.getGroups()
    sessionStorage["groups"] = JSON.stringify(allGroups)
    return allGroups
}

export async function createGroup(group: Group) {
    const inserted = await api.createGroup(group)
    if (inserted) {
        var store = JSON.parse(sessionStorage["groups"] || "[]")
        store.push({ ...group, _id: inserted.id })
        sessionStorage["groups"] = JSON.stringify(store)
    }
    return inserted
}

export async function editGroup(group: Group) {
    if (!group._id) return false;
    const updated = await api.updateGroup(group._id, group)
    if (updated) {
        let store = JSON.parse(sessionStorage["groups"] || "[]")
        store = store.map((g: Group) => g._id === group._id ? group : g)
        sessionStorage["groups"] = JSON.stringify(store)
    }
    return updated
}

export async function deleteGroup(group: Group) {
    if (!group._id) return false;
    await api.deleteGroup(group._id)
    
    let store = JSON.parse(sessionStorage["groups"] || "[]")
    store = store.filter((g: Group) => g._id != group._id)
    sessionStorage["groups"] = JSON.stringify(store)
    return { deletedCount: 1 }
}

export async function assignGroups(groups: string[], selectedItems: Item[]) {
    const itemIds = selectedItems.map(i => i._id as string)
    for (const groupId of groups) {
        const group = (JSON.parse(sessionStorage["groups"] || "[]") as Group[]).find(g => g._id === groupId)
        if (group) {
            const newItems = _.union(group.items || [], itemIds)
            await api.updateGroup(groupId, { ...group, items: newItems })
        }
    }

    if (sessionStorage["groups"]) {
        var cachedGroups = JSON.parse(sessionStorage["groups"])
        for (const group of cachedGroups) {
            if (groups.includes(group._id)) {
                group.items = _.union(group.items || [], itemIds)
            }
        }
        sessionStorage["groups"] = JSON.stringify(cachedGroups)
    }
    return true
}

export async function unassignGroups(groups: Group[], selectedItems: Item[]) {
    const itemIds = selectedItems.map(i => i._id as string)
    for (const group of groups) {
        if (!group._id) continue;
        const newItems = (group.items || []).filter(id => !itemIds.includes(id))
        await api.updateGroup(group._id, { ...group, items: newItems })
    }

    if (sessionStorage["groups"]) {
        var cachedGroups = JSON.parse(sessionStorage["groups"])
        for (const group of cachedGroups) {
            if (groups.find(g => g._id === group._id)) {
                group.items = (group.items || []).filter((id: string) => !itemIds.includes(id))
            }
        }
        sessionStorage["groups"] = JSON.stringify(cachedGroups)
    }
    return true
}
