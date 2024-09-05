import { useMemo } from "react"
import { Item, Label, LabelCategory } from "@/app/kdb-types"
import { useDisclosure } from "@mantine/hooks"
import { useForm } from "@mantine/form"
import { assignLabels, unassignLabels } from "@/app/kdb"
import { Button, Center, Modal, MultiSelect, Tabs, Tooltip } from "@mantine/core"
import { LabelSelectOption } from "./LabelSelectOption"
import { CreateLabelTabs } from "./CreateLabelTabs"

export function LabelModal({ selectedItems, labels, labelCategories, userSettings, opened, close, reload }: { selectedItems: Item[], labels: Label[], labelCategories: LabelCategory[], userSettings?: any, opened: boolean, close: any, reload: any }) {
    // Label Data Preprocessing
    let ungroupedLabels = useMemo(() => { return { group: "Ungrouped", items: labels.filter((label) => label.category == null).map((label) => { return { label: label.name, value: (label._id as string).toString() } }) } }, [labels])
    let groupedLabels = useMemo(() => { return labelCategories?.map((labelCategory) => { return { group: labelCategory.name, items: labels.filter((label) => label.category == labelCategory._id).map((label) => { return { label: label.name, value: (label._id as string).toString() } }) } }) }, [labels, labelCategories])
    let labelData: any = useMemo(() => {
        var map: any = {}
        labels.forEach((label: Label) => {
            const { _id, color, ...rest } = label
            const labelCategory = label.category ? labelCategories.filter((t) => t._id == label.category)[0] : null
            let targetColor = label.color ? label.color : labelCategory?.default_color
            map[_id as string] = { ...rest, color: targetColor }
        })
        return map
    }, [labels])

    /* --- Label Assignment Form --- */
    const [assigningLabels, labelAssignHandlers] = useDisclosure();
    const assignForm = useForm<{ labels: string[] }>({
        validateInputOnBlur: true,
        initialValues: {
            labels: []
        },
        validate: {
            labels: (value) => value.length >= 1 ? null : "Must select at least 1 label",
        }
    })

    function submitAssignLabels() {
        labelAssignHandlers.open()
        assignLabels(assignForm.values.labels, selectedItems).then(() => {
            labelAssignHandlers.close();
            if (userSettings && userSettings.post_assign == "Close") { close() }
            assignForm.reset();
            reload();
        })
    }

    /* --- Label Unassignment Form --- */
    const [unassigningLabels, labelUnassignHandlers] = useDisclosure();
    const unassignForm = useForm<{ labels: string[] }>({
        validateInputOnBlur: true,
        initialValues: {
            labels: []
        },
        validate: {
            labels: (value) => value.length >= 1 ? null : "Must select at least 1 label",
        }
    })

    function submitUnassignLabels() {
        labelUnassignHandlers.open()
        const unassigningLabels = labels.filter((l) => unassignForm.values.labels.includes(l._id as string))
        unassignLabels(unassigningLabels, selectedItems).then(() => {
            labelUnassignHandlers.close();
            if (userSettings && userSettings.post_assign == "Close") { close() }
            unassignForm.reset();
            reload();
        })
    }

    // /* --- Exemplar Assignment Form --- */
    // const [assigningExemplars, exemplarAssignHandlers] = useDisclosure(false)
    // var exemplarTags = []
    // if (selectedItems.length == 1) {
    //     exemplarTags.push({ group: ungroupedTags.group, items: ungroupedTags.items.filter((i) => selectedItems[0].tags.includes(i.value)) })
    //     groupedTags.forEach((group) => {
    //         exemplarTags.push({ group: group.group, items: group.items.filter((i) => selectedItems[0].tags.includes(i.value)) })
    //     })
    // }
    // const exemplarForm = useForm<{ tag: string }>({
    //     validateInputOnBlur: true,
    //     initialValues: {
    //         tag: '',
    //     },
    //     validate: {
    //         tag: (value) => value.length >= 0 ? null : "Must select a tag",
    //     }
    // })

    // function submitAssignExemplar() {
    //     exemplarAssignHandlers.open()
    //     assignExemplar(exemplarForm.values.tag, selectedItems[0]).then(() => {
    //         exemplarAssignHandlers.close();
    //         if (userSettings && userSettings.post_assign == "Close") { close() }
    //         exemplarForm.reset();
    //         reload();
    //     })
    // }

    return (
        <Modal opened={opened} onClose={close} title="Manage Labels" transitionProps={{ transition: 'pop' }}>
            <Tabs defaultValue="assign">
                <Tabs.List mb="sm">
                    <Tabs.Tab value="assign"> Assign </Tabs.Tab>
                    <Tabs.Tab value="unassign"> Unassign </Tabs.Tab>
                    {/* {selectedItems.length != 1 ?
                        <Tooltip label="Select exactly 1 track to assign it as an exemplar">
                            <Tabs.Tab value="exemplar" disabled> Exemplar </Tabs.Tab>
                        </Tooltip>
                        : <Tabs.Tab value="exemplar"> Exemplar </Tabs.Tab>} */}
                    <Tabs.Tab value="create"> Create New </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="assign">
                    <form onSubmit={assignForm.onSubmit(submitAssignLabels)}>
                        <Center>
                            <Button variant="filled" w="50%" mb="sm" loading={assigningLabels} type="submit">Assign Labels</Button>
                        </Center>
                        <MultiSelect
                            searchable
                            placeholder="Select labels"
                            data={[
                                ungroupedLabels,
                                ...groupedLabels,
                            ]}
                            comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                            {...assignForm.getInputProps('labels')}
                            renderOption={(option) => LabelSelectOption(labelData, userSettings)(option)}
                        />
                    </form>
                </Tabs.Panel>

                <Tabs.Panel value="unassign">
                    <form onSubmit={unassignForm.onSubmit(submitUnassignLabels)}>
                        <Center>
                            <Button variant="filled" w="50%" mb="sm" loading={unassigningLabels} type="submit">Unassign Labels</Button>
                        </Center>
                        <MultiSelect
                            searchable
                            placeholder="Select labels"
                            data={[
                                ungroupedLabels,
                                ...groupedLabels,
                            ]}
                            comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                            {...unassignForm.getInputProps('labels')}
                            renderOption={(option) => LabelSelectOption(labelData, userSettings)(option)}
                        />
                    </form>
                </Tabs.Panel>

                {/* <Tabs.Panel value="exemplar">
                    <form onSubmit={exemplarForm.onSubmit(submitAssignExemplar)}>
                        <Center>
                            <Button variant="filled" w="50%" mb="sm" loading={assigningExemplars} type="submit">Assign Exemplar</Button>
                        </Center>
                        <Select
                            searchable
                            placeholder="Select tag"
                            data={exemplarTags}
                            comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                            {...exemplarForm.getInputProps('tag')}
                            renderOption={(option) => TagSelectOption(labelData, userSettings)(option)}
                        />
                    </form>
                </Tabs.Panel> */}

                <Tabs.Panel value="create">
                    <CreateLabelTabs labelCategories={labelCategories} userSettings={userSettings} reload={reload} />
                </Tabs.Panel>
            </Tabs>
        </Modal >
    )
}