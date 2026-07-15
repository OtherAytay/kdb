'use client';
import { useState, useEffect } from 'react';
import { Container, Title, Button, Group, FileInput, Table, ActionIcon, Switch, Modal, TextInput, Paper, Text, AppShell } from '@mantine/core';
import { IconTrash, IconEdit, IconDownload, IconUpload } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import * as api from '@/app/api';

export default function AdminPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [editOpened, { open: openEdit, close: closeEdit }] = useDisclosure(false);
    const [editingUser, setEditingUser] = useState<any>(null);

    const loadUsers = async () => {
        try {
            const data = await api.adminGetUsers();
            setUsers(data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleExport = async () => {
        try {
            setLoading(true);
            const data = await api.exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kdb-export-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error(e);
            alert("Failed to export data");
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async () => {
        if (!importFile) return;
        if (!confirm("Are you sure? This will OVERWRITE the entire database for all users with the imported file.")) return;
        
        try {
            setLoading(true);
            const text = await importFile.text();
            const data = JSON.parse(text);
            await api.importData(data);
            alert("Import successful! Reloading...");
            window.location.reload();
        } catch (e) {
            console.error(e);
            alert("Failed to import data");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.adminDeleteUser(id);
            loadUsers();
        } catch (e) {
            console.error(e);
            alert("Failed to delete user");
        }
    };

    const handleSaveUser = async () => {
        if (!editingUser) return;
        try {
            await api.adminUpdateUser(editingUser.id, {
                display_name: editingUser.display_name,
                is_admin: editingUser.is_admin
            });
            closeEdit();
            loadUsers();
        } catch (e) {
            console.error(e);
            alert("Failed to update user");
        }
    };

    return (
        <AppShell.Main>
            <Container size="md" py="xl">
                <Title order={2} mb="lg">Admin Dashboard</Title>

                <Paper withBorder p="md" radius="md" mb="xl">
                    <Title order={4} mb="md">Database Import / Export</Title>
                    <Text size="sm" c="dimmed" mb="md">
                        Export the entire database for all users as a JSON file, or import an existing backup. 
                        Note: Importing will completely replace the current database.
                    </Text>
                    
                    <Group>
                        <Button leftSection={<IconDownload size={16} />} onClick={handleExport} loading={loading}>
                            Export Data
                        </Button>
                        <FileInput 
                            placeholder="Select backup file" 
                            accept="application/json"
                            value={importFile}
                            onChange={setImportFile}
                            style={{ flex: 1 }}
                        />
                        <Button leftSection={<IconUpload size={16} />} color="red" onClick={handleImport} disabled={!importFile} loading={loading}>
                            Import Data
                        </Button>
                    </Group>
                </Paper>

                <Paper withBorder p="md" radius="md">
                    <Title order={4} mb="md">User Management</Title>
                    <Table>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Email</Table.Th>
                                <Table.Th>Display Name</Table.Th>
                                <Table.Th>Admin</Table.Th>
                                <Table.Th>Actions</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {users.map((u) => (
                                <Table.Tr key={u.id}>
                                    <Table.Td>{u.email}</Table.Td>
                                    <Table.Td>{u.display_name || '-'}</Table.Td>
                                    <Table.Td>
                                        {u.is_admin ? (
                                            <Text c="green" fw={500}>Yes</Text>
                                        ) : (
                                            <Text c="dimmed">No</Text>
                                        )}
                                    </Table.Td>
                                    <Table.Td>
                                        <Group gap="xs">
                                            <ActionIcon variant="subtle" onClick={() => { setEditingUser({...u}); openEdit(); }}>
                                                <IconEdit size={16} />
                                            </ActionIcon>
                                            <ActionIcon variant="subtle" color="red" onClick={() => handleDeleteUser(u.id)}>
                                                <IconTrash size={16} />
                                            </ActionIcon>
                                        </Group>
                                    </Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>
                </Paper>

                <Modal opened={editOpened} onClose={closeEdit} title="Edit User">
                    {editingUser && (
                        <>
                            <TextInput 
                                label="Display Name" 
                                value={editingUser.display_name || ''} 
                                onChange={(e) => setEditingUser({...editingUser, display_name: e.target.value})}
                                mb="md"
                            />
                            <Switch 
                                label="Is Admin" 
                                checked={editingUser.is_admin} 
                                onChange={(e) => setEditingUser({...editingUser, is_admin: e.currentTarget.checked})}
                                mb="xl"
                            />
                            <Button fullWidth onClick={handleSaveUser}>Save Changes</Button>
                        </>
                    )}
                </Modal>
            </Container>
        </AppShell.Main>
    );
}
