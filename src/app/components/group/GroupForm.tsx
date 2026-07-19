import { Button, Center, ColorInput, TextInput, Textarea } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import * as api from "@/app/api";
import { Group } from "@/app/kdb-types";
import { createGroup } from "@/app/kdb";


export function GroupForm({ callback }: { callback?: any }) {
    /* --- Group Creation Form */
    const [creatingGroup, groupCreateHandlers] = useDisclosure();
    const groupForm = useForm({
        validateInputOnBlur: true,
        initialValues: {
            name: "",
            description: "",
            color: "",
        },
        validate: {
            name: (value) => value.length >= 1 ? null : "Name must not be empty",
            color: (value) => /#[A-Fa-f0-9]/.test(value) ? null : "Invalid color"
        }
    })

    function submitGroup() {
        groupCreateHandlers.open()
        if (api.getAuthToken()) {
            var group: Group = {
                owner_id: "",
                name: groupForm.values.name,
                description: groupForm.values.description,
                color: groupForm.values.color,
                items: []
            }
            createGroup(group).then(() => {
                groupCreateHandlers.close();
                groupForm.reset()
                if (callback) { callback() }
            }).catch(e => {
                groupCreateHandlers.close();
                groupForm.setFieldError('name', e.message);
            })
        }
    }

    return (
        <form onSubmit={groupForm.onSubmit(submitGroup)}>
            <TextInput label="Name" {...groupForm.getInputProps('name')} />
            <Textarea label="Description" {...groupForm.getInputProps('description')} />
            <ColorInput label="Color" {...groupForm.getInputProps('color')} withEyeDropper={false} />
            <Center>
                <Button variant="filled" w="50%" mt="sm" loading={creatingGroup} type="submit">Create Group</Button>
            </Center>
        </form>
    )
}