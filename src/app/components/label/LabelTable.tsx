import { Label, LabelCategory } from "@/app/kdb-types";
import { Center, Group, ActionIcon, MantineColor, Avatar, ThemeIcon, Tooltip, ColorSwatch, useComputedColorScheme } from "@mantine/core";
import { IconPencil, IconTrash, IconTag, IconMusicOff } from "@tabler/icons-react";
import { DataTable } from "mantine-datatable";
import { useState } from "react";


type TableLabelGroup = LabelCategory | LabelUngroup
type LabelUngroup = {
  _id?: null;
  name: string;
  description: string;
  default_color: null;
}

export function LabelTable({ labels, labelCategories, expandedGroups, setExpandedGroups }: { labels: Label[], labelCategories: LabelCategory[], expandedGroups: (string | null)[], setExpandedGroups: any }) {
  const colorScheme = useComputedColorScheme()
  
  function editTag(event: React.MouseEvent, tag: Label | LabelCategory) {
    event.stopPropagation()
    // setEditTag(tag)
    // editModalHandlers.open()
  }

  function deleteTag(event: React.MouseEvent, tag: Label | LabelCategory) {
    event.stopPropagation()
    // setDeleteTag(tag)
    // deleteModalHandlers.open()
  }

  const ungroupedLabelGroup: LabelUngroup = {
    _id: null,
    name: "Ungrouped",
    description: "Labels not assigned to a category",
    default_color: null,
  }

  let groups: TableLabelGroup[] = labels.filter((l) => l.category == null).length > 0 ? [ungroupedLabelGroup, ...labelCategories] : labelCategories

  return (
    <DataTable
      withTableBorder
      //withColumnBorders
      highlightOnHover
      borderRadius="md"
      shadow="sm"
      miw={750}
      minHeight={150}
      height="73vh"
      noRecordsText="No labels or label categories. Add some with the create button above!"
      loaderType="bars"
      loaderSize="xl"
      scrollAreaProps={{ offsetScrollbars: true }}
      idAccessor="_id"

      defaultColumnProps={{
        titleStyle: { fontWeight: 700, textAlign: "center", fontSize: "1.1rem" }
      }}

      records={groups}
      columns={[
        { accessor: 'name', width: '30%' },
        { accessor: 'description', width: '40%' },
        { accessor: 'default_color', title: "Color", width: '15%', render: ({ default_color }) => default_color ? <LabelColor color={default_color} /> : null },
        {
          accessor: 'actions', width: '15%', render: (labelCategory) => {
            if (labelCategory._id == null) { return null } else {
              return (
                <Center>
                  <Group gap="0">
                    <ActionIcon variant="subtle" color="blue" onClick={(e) => editTag(e, labelCategory)}><IconPencil /></ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={(e) => deleteTag(e, labelCategory)}><IconTrash /></ActionIcon>
                  </Group>
                </Center>
              )
            }
          }
        }
      ]}

      rowExpansion={{
        allowMultiple: true,
        expanded: { recordIds: expandedGroups, onRecordIdsChange: setExpandedGroups },
        content: ({ record }) => (
          <DataTable
            noHeader
            //withColumnBorders
            withRowBorders={false}
            rowBorderColor="#00000000" // set borders transparent
            backgroundColor={colorScheme == 'dark' ? "dark.9" : 'gray.1'}
            minHeight={42}
            noRecordsText="No labels in this category. Add some with the create button above!"
            noRecordsIcon={<></>}

            // rowExpansion={{
            //   allowMultiple: true,
            //   content: ({ record }) => record.exemplar ? <Exemplar track={exemplars[record._id as string]} tag={record} tags={tags} tagGroups={tagGroups} setTags={setTags} /> : <Center><Text c="dimmed">No exemplar assigned for this tag!</Text></Center>
            // }}

            idAccessor="_id"
            records={labels.filter((label) => label.category == record._id)}
            columns={[
              { accessor: '_id', width: '5%', render: ({ color }) => <Center><IconTag color={color ? color : record.default_color as MantineColor} /></Center> },
              { accessor: 'name', width: '25%' },
              { accessor: 'description', width: '30%' },
              {
                accessor: 'exemplar', width: '10%', 
                // render: ({ _id, exemplar }) => {
                //   if (exemplar) {
                //     return <Center><Avatar src={exemplars[_id as string]?.image_url} /></Center>
                //   } else {
                //     return <Center><ThemeIcon color="red"><IconMusicOff /></ThemeIcon></Center>
                //   }
                // }
              },
              { accessor: 'color', width: '15%', render: ({ color }) => color ? <LabelColor color={color} /> : <Center>Default</Center> },
              {
                accessor: 'actions', width: '15%', render: (tag) => (
                  <Center >
                    <Group gap="0">
                      <ActionIcon variant="subtle" color="blue" onClick={(e) => editTag(e, tag)}><IconPencil /></ActionIcon>
                      <ActionIcon variant="subtle" color="red" onClick={(e) => deleteTag(e, tag)}><IconTrash /></ActionIcon>
                    </Group>
                  </Center>
                )
              }
            ]}
          />
        )
      }}
    />
  )
}

function LabelColor({ color }: { color: MantineColor }) {
  return (
    <Center>
      <Tooltip label={color} position="right">
        <ColorSwatch color={color} />
      </Tooltip>
    </Center>
  )
}