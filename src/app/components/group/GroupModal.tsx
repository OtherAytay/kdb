import { Group, Item } from "@/app/kdb-types"
import { useDisclosure } from "@mantine/hooks"
import { useForm } from "@mantine/form"
import { assignGroups, unassignGroups } from "@/app/kdb"
import { Button, Center, Modal, MultiSelect, Tabs } from "@mantine/core"
import { GroupForm } from "@/app/components/group/GroupForm"
import { GroupSelectOption } from "./GroupSelectOption"
import { useMemo } from "react"

export function GroupModal({ selectedItems, groups, userSettings, opened, close, reload }: { selectedItems: Item[], groups: Group[], userSettings?: any, opened: boolean, close: any, reload: any }) {
    let groupsSelect = groups.map((g) => { return { label: g.name, value: g._id as string } })
    let groupData: any = useMemo(() => {
        var map: any = {}
        groups.forEach((group: Group) => {
            const { _id, ...rest } = group
            map[_id as string] = rest
        })
        return map
    }, [groups])

  /* --- Group Assignment Form --- */
  const [assigningGroups, groupAssignHandlers] = useDisclosure();
  const assignForm = useForm<{ groups: string[] }>({
    validateInputOnBlur: true,
    initialValues: {
      groups: []
    },
    validate: {
      groups: (value) => value.length >= 1 ? null : "Must select at least 1 group",
    }
  })

  function submitAssignGroups() {
    groupAssignHandlers.open()
    assignGroups(assignForm.values.groups, selectedItems).then(() => {
      groupAssignHandlers.close();
      if (userSettings && userSettings.post_assign == "Close") { close() }
      assignForm.reset();
      reload();
    })
  }

  /* --- Group Unassignment Form --- */
  const [unassigningGroups, groupUnassignHandlers] = useDisclosure();
  const unassignForm = useForm<{ groups: string[] }>({
    validateInputOnBlur: true,
    initialValues: {
      groups: []
    },
    validate: {
      groups: (value) => value.length >= 1 ? null : "Must select at least 1 group",
    }
  })

  function submitUnassignGroups() {
    groupUnassignHandlers.open()
    const unassigningGroups = groups.filter((g) => unassignForm.values.groups.includes(g._id as string))
    unassignGroups(unassigningGroups, selectedItems).then(() => {
      groupUnassignHandlers.close();
      if (userSettings && userSettings.post_assign == "Close") { close() }
      unassignForm.reset();
      reload();
    })
  }

  return (
    <Modal opened={opened} onClose={close} title="Manage Groups" transitionProps={{ transition: 'pop' }}>
      <Tabs defaultValue="assign">
        <Tabs.List mb="sm">
          <Tabs.Tab value="assign"> Assign </Tabs.Tab>
          <Tabs.Tab value="unassign"> Unassign </Tabs.Tab>
          <Tabs.Tab value="create"> Create New </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="assign">
          <form onSubmit={assignForm.onSubmit(submitAssignGroups)}>
            <Center>
              <Button variant="filled" w="50%" mb="sm" loading={assigningGroups} type="submit">Assign Groups</Button>
            </Center>
            <MultiSelect
              searchable
              placeholder="Select groups"
              data={groupsSelect}
              comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
              {...assignForm.getInputProps('groups')}
              renderOption={(option) => GroupSelectOption(groupData, userSettings)(option)}
            />
          </form>
        </Tabs.Panel>

        <Tabs.Panel value="unassign">
          <form onSubmit={unassignForm.onSubmit(submitUnassignGroups)}>
            <Center>
              <Button variant="filled" w="50%" mb="sm" loading={unassigningGroups} type="submit">Unassign Groups</Button>
            </Center>
            <MultiSelect
              searchable
              placeholder="Select groups"
              data={groupsSelect}
              comboboxProps={{ transitionProps: { transition: 'scale-y', duration: 200 } }}
              {...unassignForm.getInputProps('groups')}
              renderOption={(option) => GroupSelectOption(groupData, userSettings)(option)}
            />
          </form>
        </Tabs.Panel>

        <Tabs.Panel value="create">
          <GroupForm callback={reload}/>
        </Tabs.Panel>
      </Tabs>
    </Modal >
  )
}