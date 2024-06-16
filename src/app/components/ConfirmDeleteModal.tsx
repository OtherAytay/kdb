import { Button, Modal, Stack, Text, Title } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import { TableType } from "../kdb-types";

export function ConfirmDeleteModal({ type, count, deleteHandler, opened, onClose }: { type: TableType, count: number, deleteHandler: any, opened: boolean, onClose: any }) {

    return (
      <Modal opened={opened} onClose={onClose} title={<Title order={2} fz="h3" tt="capitalize">{`Delete ${type}`}</Title>} >
        <Stack>
          <Text>
            Please confirm that you would like to delete <strong>{count} {type}</strong>.
            This action <strong>cannot</strong> be undone
          </Text>
          <Button color="red" leftSection={<IconTrash />} onClick={deleteHandler}>Delete</Button>
        </Stack>
  
      </Modal>
    )
  }