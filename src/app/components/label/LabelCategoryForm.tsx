import { Button, Center, ColorInput, TextInput, Textarea } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { app } from "@/app/mongo";
import { createLabelCategory } from "@/app/kdb";
import { LabelCategory } from "@/app/kdb-types";


export function LabelCategoryForm({ callback }: { callback?: any }) {
    /* --- Tag Group Creation Form */
    const [creatingLabelCategory, labelCategoryCreateHandlers] = useDisclosure();
    const labelCategoryForm = useForm({
        validateInputOnBlur: true,
        initialValues: {
            name: "",
            description: "",
            default_color: "",
        },
        validate: {
            name: (value) => value.length >= 1 ? null : "Name must not be empty",
            default_color: (value) => /#[A-Fa-f0-9]/.test(value) ? null : "Invalid color"
        }
    })

    function submitLabelCategory() {
        labelCategoryCreateHandlers.open()
        if (app.currentUser) {
            var tagGroup: LabelCategory = {
                owner_id: app.currentUser.id,
                name: labelCategoryForm.values.name,
                description: labelCategoryForm.values.description,
                default_color: labelCategoryForm.values.default_color,
            }
            createLabelCategory(tagGroup).then(() => {
                labelCategoryCreateHandlers.close();
                labelCategoryForm.reset()
                if (callback) { callback() }
            })
        }
    }

    return (
        <form onSubmit={labelCategoryForm.onSubmit(submitLabelCategory)}>
            <TextInput label="Name" {...labelCategoryForm.getInputProps('name')} />
            <Textarea label="Description" {...labelCategoryForm.getInputProps('description')} />
            <ColorInput label="Default Color" {...labelCategoryForm.getInputProps('default_color')} withEyeDropper={false} />
            <Center>
                <Button variant="filled" w="50%" mt="sm" loading={creatingLabelCategory} type="submit">Create Label Category</Button>
            </Center>
        </form>
    )
}