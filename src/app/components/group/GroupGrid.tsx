import { Group as GroupType, Item } from "@/app/kdb-types";
import { Anchor, Avatar, Card, Group, SimpleGrid, Table, Text, Title } from "@mantine/core";
import image from "next/image";
import { useMemo } from "react";


export function GroupGrid({ groups, setGroups, items }: { groups: GroupType[], setGroups: any, items: Item[] }) {

  return (
    <>
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3, xl: 5 }}>
        {groups.map((group, idx) => <GroupCard key={idx} group={group} items={items} />)}
      </SimpleGrid>
    </>
  )
}

export function GroupCard({ group, items, key }: { group: GroupType, items: Item[], key: number }) {
  const groupItems = useMemo(() => items.filter((item) => group.items.includes(item._id as string)), [group, items])

  return (
    <Card key={key} withBorder style={{borderColor: group.color}}>
      <Card.Section inheritPadding withBorder pb="xs">
        <Title ta="center" p="xs" order={3} size="h2" c={group.color}>{group.name}</Title>
        <Text ta="center">{group.description}</Text>
      </Card.Section>
      <Card.Section inheritPadding>
        <Table>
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
        </Table>
      </Card.Section>
    </Card>
  )
}