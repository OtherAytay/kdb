import * as api from "@/app/api";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { TextInput, Textarea, ColorInput, Select, Center, Button } from "@mantine/core";
import { useMemo } from "react";
import { LabelCategorySelectOption } from "./LabelCategorySelectOption";
import { Label, LabelCategory } from "@/app/kdb-types";
import { createLabel } from "@/app/kdb";

export function LabelForm({ labelCategories: labelCategories, userSettings, callback }: { labelCategories: LabelCategory[], userSettings?: any, callback?: any }) {
    let labelCategoryData: any = useMemo(() => {
        var map: any = {}
        labelCategories.forEach((labelCategory: LabelCategory) => {
            const { _id, ...rest } = labelCategory
            map[_id as string] = rest
        })
        return map
    }, [labelCategories])

    /* --- Label Creation Form */
    const [creatingLabel, labelCreateHandlers] = useDisclosure();
    const labelForm = useForm({
        validateInputOnBlur: true,
        initialValues: {
            name: "",
            description: "",
            color: "",
            category: "",
        },
        validate: {
            name: (value) => value.length >= 1 ? null : "Name must not be empty",
            color: (value, values) => /#[A-Fa-f0-9]/.test(value) || values.category ? null : "Invalid color"
        }
    })

    function submitLabel() {
        labelCreateHandlers.open()
        if (api.getAuthToken()) {
            var label: Label = {
                owner_id: "",
                name: labelForm.values.name,
                description: labelForm.values.description,
                color: labelForm.values.color,
                category: labelForm.values.category ? labelForm.values.category : undefined,
            }
            createLabel(label).then(() => {
                labelCreateHandlers.close();
                labelForm.reset()
                if (callback) { callback() }
            }).catch(e => {
                labelCreateHandlers.close();
                labelForm.setFieldError('name', e.message);
            })
        }
    }

    return (
        <form onSubmit={labelForm.onSubmit(submitLabel)}>
            <TextInput label="Name" {...labelForm.getInputProps('name')} />
            <Textarea label="Description" {...labelForm.getInputProps('description')} />
            <ColorInput label="Color" {...labelForm.getInputProps('color')} withEyeDropper={false} />
            <Select
                label="Label Category"
                searchable
                clearable
                data={labelCategories?.map((tg) => { return { label: tg.name, value: (tg._id as string).toString() } })}
                disabled={labelCategories ? labelCategories.length <= 0 : true}
                comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
                {...labelForm.getInputProps('category')} 
                renderOption={(option) => LabelCategorySelectOption(labelCategoryData, userSettings)(option)}
                />
            <Center>
                <Button variant="filled" w="50%" mt="sm" loading={creatingLabel} type="submit">Create Label</Button>
            </Center>
        </form>
    )
}