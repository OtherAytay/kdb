import { Group as GroupType, Item, Label, LabelCategory } from "@/app/kdb-types";
import { Anchor, Avatar, Button, Card, Center, ColorInput, Group, Modal, ScrollArea, SimpleGrid, Table, Text, Textarea, TextInput, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { deleteGroup, editGroup } from "@/app/kdb";
import { useForm, UseFormReturnType } from "@mantine/form";


export function GroupGrid({ groups, setGroups, items }: { groups: GroupType[], setGroups: any, items: Item[] }) {
  const [editTargetGroup, setEditGroup] = useState<GroupType>()
  const [editModalOpened, editModalHandlers] = useDisclosure(false)
  const [deleteTargetGroup, setDeleteGroup] = useState<GroupType>()
  const [deleteModalOpened, deleteModalHandlers] = useDisclosure(false)

  function confirmDelete() {
    deleteGroup(deleteTargetGroup as GroupType).then(() => {
      setGroups(JSON.parse(sessionStorage["groups"]))
      deleteModalHandlers.close()
    })
  }

  return (
    <>
      <ConfirmDeleteModal type="groups" count={1} deleteHandler={confirmDelete} opened={deleteModalOpened} onClose={deleteModalHandlers.close} />
      {editTargetGroup ? <EditModal group={editTargetGroup} setGroups={setGroups} opened={editModalOpened} close={editModalHandlers.close} /> : null }
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3, xl: 5 }}>
        {groups.map((group, idx) =>
          <GroupCard
            key={idx} group={group} items={items}
            openEditModal={editModalHandlers.open} openDeleteModal={deleteModalHandlers.open}
            setEditGroup={setEditGroup} setDeleteGroup={setDeleteGroup}
          />)}
      </SimpleGrid>
    </>
  )
}

export function GroupCard({ group, items, openEditModal, setEditGroup, openDeleteModal, setDeleteGroup }: { group: GroupType, items: Item[], openEditModal: any, setEditGroup: any, openDeleteModal: any, setDeleteGroup: any }) {
  const groupItems = useMemo(() => items.filter((item) => group.items.includes(item._id as string)), [group, items])

  function editGroup() {
    setEditGroup(group)
    openEditModal()
  }

  function deleteGroup() {
    setDeleteGroup(group)
    openDeleteModal()
  }

  return (
    <Card display="flex" withBorder style={{ borderColor: group.color }}>
      <Card.Section inheritPadding withBorder pb="xs">
        <Title ta="center" p="xs" order={3} size="h2" c={group.color}>{group.name}</Title>
        <Text ta="center">{group.description}</Text>
      </Card.Section>
      <Card.Section flex="1" inheritPadding withBorder >
        <ScrollArea.Autosize mah="30vh">
          <Table withRowBorders={false}>
            <Table.Tbody>
              {groupItems.map((item, idx) => (
                <Table.Tr key={idx}>
                  <Table.Td>
                    <Group wrap="nowrap">
                      <Avatar src={item.image} radius="sm" />
                      <Anchor href={"/item/" + item._id}>{item.name}</Anchor>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea.Autosize>
      </Card.Section>
      <Card.Section flex="0" inheritPadding p="xs">
        <Group gap="xs" justify="end">
          <Button size="sm" color="blue" leftSection={<IconPencil />} onClick={editGroup}>Edit</Button>
          <Button size="sm" color="red" leftSection={<IconTrash />} onClick={deleteGroup}>Delete</Button>
        </Group>
      </Card.Section>
    </Card>
  )
}

function EditModal({ group, setGroups, opened, close }: { group: GroupType, setGroups: any, opened: boolean, close: any }) {
  /* --- LabelCategory Editing Form */
  const [editingGroup, editGroupHandlers] = useDisclosure();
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
    editGroupHandlers.open()
    if (group) {
      var edited: GroupType = {
        _id: group._id,
        owner_id: group.owner_id,
        name: groupForm.values.name,
        description: groupForm.values.description,
        color: groupForm.values.color,
        items: group.items
      }

      editGroup(edited).then(() => {
        editGroupHandlers.close()
        if (sessionStorage["groups"]) {
          setGroups(JSON.parse(sessionStorage["groups"]))
        }
        groupForm.reset()
        close()
      }).catch(e => {
        editGroupHandlers.close()
        groupForm.setFieldError('name', e.message);
      })
    }
  }

  var formDisplay: any = null
  var form: UseFormReturnType<any, any> | null = null
  if (group) {
    form = groupForm
    form.setInitialValues(group)

    formDisplay = (
      <form onSubmit={groupForm.onSubmit(submitGroup)}>
        <TextInput label="Name" {...groupForm.getInputProps('name')} />
        <Textarea label="Description" {...groupForm.getInputProps('description')} />
        <ColorInput label="Color" {...groupForm.getInputProps('color')} withEyeDropper={false} />
        <Center>
          <Button variant="filled" w="50%" mt="sm" loading={editingGroup} type="submit">Edit Label Category</Button>
        </Center>
      </form>
    )
  }

  useEffect(() => {
    form?.reset()
  }, [group])

  function handleClose() {
    form?.reset()
    close()
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={`Edit Group`}
      transitionProps={{ transition: 'pop' }}>
      {formDisplay}
    </Modal>
  )
}