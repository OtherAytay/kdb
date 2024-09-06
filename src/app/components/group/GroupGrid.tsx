import { Group as GroupType, Item, Label, LabelCategory } from "@/app/kdb-types";
import { Anchor, Avatar, Button, Card, Group, ScrollArea, SimpleGrid, Table, Text, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import image from "next/image";
import { useMemo, useState } from "react";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { deleteGroup } from "@/app/kdb";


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