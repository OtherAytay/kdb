import { Group as GroupType } from "@/app/kdb-types";
import { Group, Button, ActionIcon, Tooltip, Modal, TextInput } from "@mantine/core";
import { IconTableMinus, IconTablePlus, IconPlus } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { GroupForm } from "./GroupForm";

export function GroupActions({ groups, setGroups }:
  { groups: GroupType[], setGroups: any, }) {
  const [createModalOpened, createModalHandlers] = useDisclosure(false)

  return (
    <>
      <CreateModal
        groups={groups} setGroups={setGroups}
        opened={createModalOpened} close={createModalHandlers.close}
      />
      <Group grow preventGrowOverflow={false}>
        <Group>
          
        </Group>
        <Group flex="0">
          <Button onClick={createModalHandlers.open} leftSection={<IconPlus />}>Create</Button>
        </Group>
      </Group>
    </>
  )
}

function CreateModal({ setGroups, opened, close }:
  { groups: GroupType[], setGroups: any, opened: boolean, close: any }) {

  function reload() {
    if (sessionStorage["groups"]) {
      setGroups(JSON.parse(sessionStorage["groups"]))
    }
  }

  return (
    <Modal opened={opened} onClose={close} title="Create Group" transitionProps={{ transition: 'pop' }}>
      <GroupForm callback={reload}/>
    </Modal>
  )
}