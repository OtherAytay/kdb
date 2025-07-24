import _ from "lodash";
import { app } from "../app/mongo";
import { Brand, Field, Group, Item, Label, LabelCategory } from "./kdb-types";
import { fetchCatalog } from "./catalog/catalog";

export const ClusterName = 'mongodb-atlas'
export const DBName = 'kink_db'

/* --- Retrieval --- */

export async function fetchAll() {
    await fetchItems()
    await fetchGroups()
    await fetchBrands()
    await fetchFields()
    await fetchLabels()
    await fetchCatalog()
}

export async function fetchItems() {
    if ("items" in sessionStorage) { return Promise.reject() }

    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const items = db.collection('items')

        let allItems: Item[] = await items.find()
        allItems = allItems.map((item) => {
            let { purchase_date, ...rest } = item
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

        const replaced = await items.findOneAndReplace({ _id: { $oid: id } }, item)

        if (replaced) {
            let store = JSON.parse(sessionStorage["items"])
            store = store.filter((i: Item) => i._id != id)
            store.push({ _id: id, ...item })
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
        const { _id, ...rest } = item

        const inserted = await items.insertOne(rest)

        if (inserted) {
            let store = JSON.parse(sessionStorage["items"])
            store.push({ _id: inserted.insertedId, ...rest })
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
    if ("brands" in sessionStorage) { return Promise.reject() }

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
    if ("fields" in sessionStorage) { return Promise.reject() }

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

export async function fetchLabels() {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const labels = db.collection('labels')
        const label_categories = db.collection('label_categories')

        const allLabels = await labels.find()
        const allCategories = await label_categories.find()

        sessionStorage['labels'] = JSON.stringify(allLabels)
        sessionStorage['label_categories'] = JSON.stringify(allCategories)
        return [allLabels, allCategories]
    }
}

export async function createLabel(label: Label) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const labels = db.collection("labels")

        const inserted = await labels.insertOne(label)

        if (inserted) {
            var store = JSON.parse(sessionStorage["labels"])
            store.push({ _id: inserted.insertedId.toString(), ...label })
            sessionStorage["labels"] = JSON.stringify(store)
        }
        return inserted
    }
    return false
}

export async function editLabel(label: Label) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const labels = db.collection("labels")

        const updated = await labels.updateOne(
            { _id: { $oid: label._id } },
            {
                $set: {
                    name: label.name,
                    description: label.description,
                    color: label.color,
                    category: label.category
                }
            }
        )

        if (updated.modifiedCount > 0) {
            var store = JSON.parse(sessionStorage["labels"])
            store.forEach((l: Label, idx: number) => {
                if (l._id == label._id) {
                    store[idx] = label
                }
            })
            sessionStorage["labels"] = JSON.stringify(store)
        }
        return updated
    }
    return false
}

export async function deleteLabel(label: Label) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const labels = db.collection("labels")
        const items = db.collection("items")

        const updated = await items.updateMany(
            {},
            { $pull: { labels: { $in: [label._id?.toString()] } } }
        )

        if (updated.modifiedCount > 0) {
            if (sessionStorage["items"]) {
                var cachedItems = JSON.parse(sessionStorage["items"])
                for (const item of cachedItems) {
                    if (item.labels.includes(label._id)) {
                        item.labels.splice(item.labels.indexOf(label._id), 1)
                    }
                }
                sessionStorage["items"] = JSON.stringify(cachedItems)
            }
        }

        const deleted = await labels.deleteOne({ _id: { $oid: label._id } })

        if (deleted.deletedCount > 0) {
            let store = JSON.parse(sessionStorage["labels"])
            store = store.filter((l: Label) => l._id != label._id)
            sessionStorage["labels"] = JSON.stringify(store)
        }
        return deleted
    }
    return false
}

export async function createLabelCategory(labelCategory: LabelCategory) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const label_categories = db.collection("label_categories")

        const inserted = await label_categories.insertOne(labelCategory)

        if (inserted) {
            let store = JSON.parse(sessionStorage["label_categories"])
            store.push({ _id: inserted.insertedId.toString(), ...labelCategory })
            sessionStorage["label_categories"] = JSON.stringify(store)
        }
        return inserted
    }
    return false
}

export async function editLabelCategory(labelCategory: LabelCategory) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const label_categories = db.collection("label_categories")

        const updated = await label_categories.updateOne(
            { _id: { $oid: labelCategory._id } },
            {
                $set: {
                    name: labelCategory.name,
                    description: labelCategory.description,
                    default_color: labelCategory.default_color,
                }
            }
        )

        if (updated.modifiedCount > 0) {
            var store = JSON.parse(sessionStorage["label_categories"])
            store.forEach((lc: LabelCategory, idx: number) => {
                if (lc._id == labelCategory._id) {
                    store[idx] = labelCategory
                }
            })
            sessionStorage["label_categories"] = JSON.stringify(store)
        }
        return updated
    }
    return false
}

export async function deleteLabelCategory(labelCategory: LabelCategory, cascadeOption: string) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const labels = db.collection("labels")
        const label_categories = db.collection("label_categories")

        if (cascadeOption == "ungroup") {
            // Labels that already have colors: remove category assignment
            let groupedLabels = await labels.find({ category: labelCategory._id, color: { $not: { $in: ["", null] } } })
            let groupedLabelIds = groupedLabels.map((t) => t._id)
            await labels.updateMany({ _id: { $in: groupedLabelIds } }, { $set: { category: null } })

            // Labels that don't have a color: set color to category's default color, and remove category assignment
            let groupedLabelsNoColor = await labels.find({ category: labelCategory._id, color: { $in: ["", null] } })
            let groupedLabelNoColorIds = groupedLabelsNoColor.map((t) => t._id)
            await labels.updateMany({ _id: { $in: groupedLabelNoColorIds } }, { $set: { category: null, color: labelCategory.default_color } })

            let store = JSON.parse(sessionStorage["labels"])
            store = store.map((l: Label) => {
                if (l.category == labelCategory._id) {
                    let { category, color, ...rest } = l
                    return { ...rest, color: color ? color : labelCategory.default_color, category: null }
                } else {
                    return l
                }
            })
            sessionStorage["labels"] = JSON.stringify(store)
        } else if (cascadeOption == "delete") {
            const items = db.collection('items')

            const deleteLabels = await labels.find({ category: labelCategory._id })
            const deleteLabelIds = deleteLabels.map((t) => t._id.toString())

            const updated = await items.updateMany(
                { labels: { $elemMatch: { $in: deleteLabelIds } } },
                { $pull: { labels: { $in: deleteLabelIds } } }
            )

            if (updated.modifiedCount > 0) {
                if (sessionStorage["items"]) {
                    var cachedItems = JSON.parse(sessionStorage["items"])
                    for (const item of cachedItems) {
                        for (const label of deleteLabelIds) {
                            if (item.labels.includes(label)) {
                                item.labels.splice(item.labels.indexOf(label), 1)
                            }
                        }
                    }
                    sessionStorage["items"] = JSON.stringify(cachedItems)
                }
            }

            await labels.deleteMany({ category: labelCategory._id })

            let labelStore = JSON.parse(sessionStorage["labels"])
            labelStore = labelStore.filter((l: Label) => l.category != labelCategory._id)
            sessionStorage["labels"] = JSON.stringify(labelStore)
        }

        const deleted = await label_categories.deleteOne({ _id: { $oid: labelCategory._id } })

        if (deleted.deletedCount > 0) {
            let store = JSON.parse(sessionStorage["label_categories"])
            store = store.filter((lc: LabelCategory) => lc._id != labelCategory._id)
            sessionStorage["label_categories"] = JSON.stringify(store)
        }
        return deleted
    }
    return false
}

export async function assignLabels(labels: string[], selectedItems: Item[]) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const items = db.collection("items")

        const itemIds = selectedItems.map((item) => { return { $oid: item._id } })

        const updated = await items.updateMany(
            { "_id": { "$in": itemIds } },
            { "$addToSet": { "labels": { $each: labels } } },
        )

        if (updated.modifiedCount > 0) {
            // Update items cache
            if (sessionStorage["items"]) {
                var cachedItems = JSON.parse(sessionStorage["items"])
                for (const item of selectedItems) {
                    for (const i of cachedItems) {
                        if (i._id == item._id) {
                            for (const label of labels) {
                                if (!i.labels.includes(label)) {
                                    i.labels.push(label)
                                }
                            }
                        }
                    }
                }
                sessionStorage["items"] = JSON.stringify(cachedItems)
            }
        }

        return updated
    }
    return false
}

export async function unassignLabels(labels: Label[], selectedItems: Item[]) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const items = db.collection("items")
        const labels_collection = db.collection("labels")

        const itemIds = selectedItems.map((t) => t._id)
        const labelIds = labels.map((t) => t._id)

        const updated = await items.updateMany(
            { "_id": { "$in": itemIds.map((id) => { return { $oid: id } }) } },
            { "$pull": { "labels": { $in: labelIds } } },
        )

        const removeExemplarLabelIds = labels.filter((l) => l.exemplar ? itemIds.includes(l.exemplar) : null).filter((l) => l).map((l) => l._id) as string[]

        const removeExemplars = await labels_collection.updateMany(
            { "_id": { "$in": removeExemplarLabelIds.map((l) => { return { $oid: l } }) } },
            { "$unset": { "exemplar": "" } }
        )

        if (updated.modifiedCount > 0) {
            if (sessionStorage["items"]) {
                var cachedItems = JSON.parse(sessionStorage["items"])
                for (const item of selectedItems) {
                    for (const i of cachedItems) {
                        if (i._id == item._id) {
                            for (const label of labelIds) {
                                if (i.labels.includes(label)) {
                                    i.labels.splice(i.labels.indexOf(label), 1)
                                }
                            }
                        }
                    }
                }
                sessionStorage["items"] = JSON.stringify(cachedItems)
            }

            // Update label cache
            let labelStore = JSON.parse(sessionStorage["labels"])
            for (const label of labelStore) {
                if (removeExemplarLabelIds.includes(label._id as string)) {
                    delete label.exemplar
                }
            }
            sessionStorage["labels"] = JSON.stringify(labelStore)

            // Update exemplar cache
            if (sessionStorage["exemplars"]) {
                let exemplarStore = JSON.parse(sessionStorage["exemplars"])
                removeExemplarLabelIds.forEach((l) => delete exemplarStore[l])
                sessionStorage["exemplars"] = JSON.stringify(exemplarStore)
            }
        }

        return updated
    }
    return false
}

// export async function assignExemplar(tag: string, track: Track) {
//     const client = app.currentUser?.mongoClient('Cluster0')

//     if (client) {
//         const db = client.db("musik_tag")
//         const tags = db.collection("tags")

//         const updated = await tags.updateOne(
//             { _id: { $oid: tag } },
//             { $set: { exemplar: track.track_id } }
//         )

//         if (updated.modifiedCount > 0) {
//             let tagStore = JSON.parse(sessionStorage["tags"])
//             tagStore.filter((t: Tag) => t._id == tag)[0].exemplar = track.track_id
//             sessionStorage["tags"] = JSON.stringify(tagStore)

//             if (sessionStorage["exemplars"]) {
//                 let exemplarStore = JSON.parse(sessionStorage["exemplars"])
//                 exemplarStore[tag] = track
//                 sessionStorage["exemplars"] = JSON.stringify(exemplarStore)
//             }
//         }
//         return updated
//     }
//     return false
// }

// export async function unassignExemplar(tag: Tag) {
//     const client = app.currentUser?.mongoClient('Cluster0')

//     if (client) {
//         const db = client.db("musik_tag")
//         const tags = db.collection("tags")

//         const updated = await tags.updateOne(
//             { _id: { $oid: tag._id } },
//             { $unset: { exemplar: "" } }
//         )

//         if (updated.modifiedCount > 0) {
//             let tagStore = JSON.parse(sessionStorage["tags"])
//             tagStore.filter((t: Tag) => t._id == tag._id)[0].exemplar = null
//             sessionStorage["tags"] = JSON.stringify(tagStore)

//             let exemplarStore = sessionStorage["exemplars"] ? JSON.parse(sessionStorage["exemplars"]) : {}
//             delete exemplarStore[tag._id as string]
//             sessionStorage["exemplars"] = JSON.stringify(exemplarStore)
//         }
//         return updated
//     }
//     return false
// }

export async function fetchGroups() {
    if ("groups" in sessionStorage) { return Promise.reject() }

    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db) {
        const groups = db.collection('groups')

        const allGroups: Item[] = await groups.find()

        sessionStorage["groups"] = JSON.stringify(allGroups)
        return allGroups
    }
    return Promise.reject()
}

export async function createGroup(group: Group) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const groups = db.collection("groups")

        const inserted = await groups.insertOne(group)

        if (inserted) {
            var store = JSON.parse(sessionStorage["groups"])
            store.push({ _id: inserted.insertedId.toString(), ...group })
            sessionStorage["groups"] = JSON.stringify(store)
        }
        return inserted
    }
    return false
}

export async function editGroup(group: Group) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const groups = db.collection("groups")

        const updated = await groups.updateOne(
            { _id: { $oid: group._id } },
            {
                $set: {
                    name: group.name,
                    description: group.description,
                    color: group.color,
                }
            }
        )

        if (updated.modifiedCount > 0) {
            let store = JSON.parse(sessionStorage["groups"])
            store.forEach((g: Group, idx: number) => {
                if (g._id == group._id) {
                    store[idx] = group
                }
            })
            sessionStorage["groups"] = JSON.stringify(store)
        }
        return updated
    }
    return false
}

export async function deleteGroup(group: Group) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const groups = db.collection('groups')
        const deleted = await groups.deleteOne({ _id: {$oid: group._id} })

        if (deleted.deletedCount > 0) {
            let store = JSON.parse(sessionStorage["groups"])
            store = store.filter((g: Group) => g._id != group._id)
            sessionStorage["groups"] = JSON.stringify(store)
        }
        return deleted
    }
    return Promise.reject()
}

export async function assignGroups(groups: string[], selectedItems: Item[]) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const groups_collection = db.collection("groups")

        const itemIds = selectedItems.map((item) => item._id)
        const groupIds = groups.map((group) => { return { $oid: group } })

        const updated = await groups_collection.updateMany(
            { "_id": { "$in": groupIds } },
            { "$addToSet": { "items": { $each: itemIds } } },
        )

        if (updated.modifiedCount > 0) {
            // Update groups cache
            if (sessionStorage["groups"]) {
                var cachedGroups = JSON.parse(sessionStorage["groups"])
                for (const group of cachedGroups) {
                    if (groups.includes(group._id)) {
                        group.items = _.union(group.items, itemIds)
                    }
                }
                sessionStorage["groups"] = JSON.stringify(cachedGroups)
            }
        }

        return updated
    }
    return false
}

export async function unassignGroups(groups: Group[], selectedItems: Item[]) {
    const db = app.currentUser?.mongoClient(ClusterName).db(DBName)

    if (db && app.currentUser) {
        const groups_collection = db.collection("groups")

        const itemIds = selectedItems.map((t) => t._id)
        const groupIds = groups.map((group) => { return { $oid: group._id } })

        const updated = await groups_collection.updateMany(
            { "_id": { "$in": groupIds } },
            { "$pull": { "items": { $in: itemIds } } },
        )

        if (updated.modifiedCount > 0) {
            // Update groups cache
            if (sessionStorage["groups"]) {
                var cachedGroups = JSON.parse(sessionStorage["groups"])
                for (const group of cachedGroups) {
                    if (groups.includes(group._id)) {
                        group.items = _.difference(group.items, itemIds)
                    }
                }
                sessionStorage["groups"] = JSON.stringify(cachedGroups)
            }
        }

        return updated
    }
    return false
}
