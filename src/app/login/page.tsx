'use client'
import * as api from "@/app/api"
import { AppShell, Button, Card, Center, Container, Group, PasswordInput, Progress, ScrollArea, Stack, Stepper, Text, TextInput, Title } from "@mantine/core"
import { useEffect, useState } from "react"
import { useForm } from "@mantine/form"
import { useRouter } from "next/navigation"
import { IconArrowLeft } from "@tabler/icons-react"

export default function Home() {
    const [register, setRegister] = useState(false)
    const [connected, setConnected] = useState(false)

    return (
        <AppShell.Main mt="md">
            <Container size="sm">
                <Card withBorder>
                    <Card.Section mb="md" mt="sm">
                        {register ? <Button pos="absolute" top={0} left={0} variant="transparent" px="xs" onClick={() => setRegister(false)}><IconArrowLeft />Login</Button> : null}
                        <Center>
                            <Title>{register ? "Setup New Account" : "Login"}</Title>
                        </Center>
                    </Card.Section>
                    <Card.Section p="md">
                        {register ? <RegisterForm setRegister={setRegister} connected={connected} /> : <LoginForm setRegister={setRegister} />}
                    </Card.Section>
                </Card>
            </Container>
        </AppShell.Main>

    )
}

function LoginForm({ setRegister }: { setRegister: any }) {
    const { push } = useRouter();

    const form = useForm({
        validateInputOnBlur: true,
        initialValues: {
            email: '',
            password: '',
        },
        validate: {
            email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
            password: (value) => (value.length >= 6 ? null : 'Password must be 6 characters or longer')
        }
    })

    function submit() {
        api.login(form.values.email, form.values.password).then(() => push('/')).catch((err) => form.setFieldError('password', err instanceof Error ? err.message : "Invalid Username / Password"))
    }

    return (
        <form onSubmit={form.onSubmit(submit)}>
            <Stack>
                <TextInput
                    label="Email"
                    placeholder="Email"
                    {...form.getInputProps('email')} />
                <PasswordInput
                    label="Password"
                    placeholder="Password"
                    {...form.getInputProps('password')} />
                <Group justify="center">
                    <Button variant="filled" type="submit">Login</Button>
                    <Button variant="default" onClick={() => setRegister(true)}>Create Account</Button>
                </Group>
            </Stack>
        </form>
    )
}

function RegisterForm({ setRegister, connected }: { setRegister: any, connected: boolean }) {
    const form = useForm({
        validateInputOnBlur: true,
        initialValues: {
            display_name: '',
            email: '',
            password: '',
            confirm: '',
        },
        validate: {
            email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
            password: (value) => (value.length >= 6 ? null : 'Password must be 6 characters or longer'),
            confirm: (value, values) => (values.password == value ? null : 'Passwords do not match')
        },
    })

    function submit() {
        api.register(form.values.email, form.values.password, form.values.display_name).then(() => setRegister(false)).catch((err) => form.setFieldError('email', err instanceof Error ? err.message : "Email already in use"))
    }

    const [active, setActive] = useState(connected ? 2 : 0)
    const [importLog, setImportLog] = useState("")

    return (
        <form onSubmit={form.onSubmit(submit)}>
            <Stack>
                <TextInput
                    withAsterisk
                    label="Display Name"
                    placeholder="John Doe"
                    {...form.getInputProps('display_name')} />
                <TextInput
                    withAsterisk
                    label="Email"
                    placeholder="jdoe@gmail.com"
                    {...form.getInputProps('email')} />
                <PasswordInput
                    withAsterisk
                    label="Password"
                    placeholder="Something I would never guess"
                    {...form.getInputProps('password')} />
                <PasswordInput
                    withAsterisk
                    label="Confirm Password"
                    placeholder="and you would never forget"
                    {...form.getInputProps('confirm')} />
                <Center>
                    <Button variant="filled" w="50%" type="submit">Create Account</Button>
                </Center>
            </Stack>
        </form>

        // <Stepper active={active}>
        //         <Stepper.Step label="Register">

        //         </Stepper.Step>
        //         <Stepper.Step label="Connect to Spotify">
        //             {/* <ConnectCard /> */}
        //         </Stepper.Step>
        //         <Stepper.Step label="Import Library">
        //             <Progress.Root size={30} mx="xl">
        //                 <Progress.Section color="green" value={33} animated>
        //                     <Progress.Label>Playlists</Progress.Label>
        //                 </Progress.Section>
        //                 <Progress.Section color="blue" value={33} animated>
        //                     <Progress.Label>Liked Tracks</Progress.Label>
        //                 </Progress.Section>
        //             </Progress.Root>

        //             <Card>
        //                 <ScrollArea>
        //                     {importLog}
        //                 </ScrollArea>
        //             </Card>
        //         </Stepper.Step>
        //     </Stepper>
    )
}