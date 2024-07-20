import { CustomizablePreset, Roulette, RouletteSettings, RouletteSettingsGroup, Setting } from "@/app/roulette-types";
import { deslugify, getImage } from "@/app/utilities";
import { Card, Container, Grid, Group, Image, SimpleGrid, Stack, Title, Text, Switch, Tooltip, Center, SegmentedControl, Select, NumberInput, Divider, TextInput, TagsInput, TypographyStylesProvider } from "@mantine/core";
import _ from "lodash";

export interface ConfiguratorType {
    roulette: Roulette;
    settings: RouletteSettings;
}


export default function Configurator({ roulette, settings }: ConfiguratorType) {
    return (
        <Container fluid>
            <Stack>
                <Card><Title ta="center">{roulette.name}</Title></Card>
                <Grid>
                    <Grid.Col span={{ base: 12, sm: 6, lg: 4, xl: 3 }}>
                        <RouletteDisplay roulette={roulette} />
                    </Grid.Col>
                    <Grid.Col span={{ base: 12, sm: 6, lg: 8, xl: 9 }}>
                        <RouletteSettingsDisplay settings={settings} />
                    </Grid.Col>
                </Grid>
            </Stack>
        </Container>
    )
}

function RouletteDisplay({ roulette }: { roulette: Roulette }) {
    return (
        <Card>
            <Card.Section>
                <Image src={getImage(roulette)} />
            </Card.Section>
            <Card.Section inheritPadding>
                <TypographyStylesProvider>
                    <div dangerouslySetInnerHTML={{__html: roulette.explanation}} />
                </TypographyStylesProvider>

            </Card.Section>
        </Card>
    )
}

function RouletteSettingsDisplay({ settings }: { settings: RouletteSettings }) {
    return (
        <SimpleGrid cols={{ base: 1, lg: 2, xl: 3 }}>
            {Object.entries(settings).map(([name, settingsGroup]) => <RouletteSettingsGroupCard name={name} settingsGroup={settingsGroup} />)}
        </SimpleGrid>
    )
}

function RouletteSettingsGroupCard({ name, settingsGroup }: { name: string, settingsGroup: RouletteSettingsGroup }) {
    let description = null
    if (settingsGroup.description) {
        description = (
            <Card.Section p="xs" withBorder>
                <Text ta="center">{settingsGroup.description}</Text>
            </Card.Section>
        )
    }

    return (
        <Card>
            <Card.Section p="xs" withBorder>
                <Title order={2} tt={settingsGroup.displayName ? undefined : "capitalize"} ta="center">{settingsGroup.displayName ? settingsGroup.displayName : deslugify(name)}</Title>
            </Card.Section>
            {description}
            <Card.Section p="xs">
                <Stack gap="xs">
                    {Object.entries(settingsGroup.settings).map(([name, setting], idx) => (
                        <>
                            {idx != 0 ? <Divider /> : null}
                            <SettingDispatch name={name} setting={setting} />
                        </>
                    ))}
                </Stack>
            </Card.Section>
        </Card>
    )
}
/** Settings dispatch component  */
function SettingDispatch({ name, setting }: { name: string, setting: Setting | CustomizablePreset }) {
    if ("presets" in setting) {
        return <CustomizablePresetSetting name={name} setting={setting} />
    } else if (setting.type == "options") {
        return <OptionsSetting name={name} setting={setting} />
    } else if (setting.type == "boolean") {
        return <BooleanSetting name={name} setting={setting} />
    } else if (setting.type == "number") {
        return <NumberSetting name={name} setting={setting} />
    } else if (setting.type == "string") {
        return <StringSetting name={name} setting={setting} />
    } else if (setting.type == "list") {
        return <ListSetting name={name} setting={setting} />
    }
}

function OptionsSetting({ name, setting }: { name: string, setting: Setting }) {
    return (
        <SegmentedControl
            data={setting.options as string[]}
        />
    )
}

function BooleanSetting({ name, setting }: { name: string, setting: Setting }) {
    return (
        <Group grow>
            <DescriptionLabel label={name} description={setting.description} />
            <Center>
                <Switch
                    defaultChecked={setting.default ? true : false}
                />
            </Center>
        </Group>
    )
}

function NumberSetting({ name, setting }: { name: string, setting: Setting }) {
    return (
        <Group grow>
            <DescriptionLabel label={name} description={setting.description} />
            <Center>
                <NumberInput
                    defaultValue={setting.default as number}
                />
            </Center>
        </Group>
    )
}

function StringSetting({ name, setting }: { name: string, setting: Setting }) {
    return (
        <Group grow>
            <DescriptionLabel label={name} description={setting.description} />
            <Center>
                <TextInput
                    defaultValue={setting.default as string}
                />
            </Center>
        </Group>
    )
}

function ListSetting({ name, setting }: { name: string, setting: Setting }) {
    return (
        <Group grow>
            <DescriptionLabel label={name} description={setting.description} />
            <Center>
                <TagsInput
                    data={setting.options}
                    defaultValue={setting.default as string[]}
                />
            </Center>
        </Group>
    )
}

function CustomizablePresetSetting({ name, setting }: { name: string, setting: CustomizablePreset }) {
    let options = null
    let allOptions = [...setting.options, "custom"]
    if (allOptions.length > 3) {
        options = (
            <Select
                tt="capitalize"
                data={allOptions.map((option) => { return { label: _.capitalize(option), value: option } })}
                defaultValue={setting.default}
            />
        )
    } else {
        options = <SegmentedControl tt="capitalize" data={allOptions} />
    }

    return (
        <Stack>
            <Group grow>
                <DescriptionLabel label={name} description={setting.description} />
                {options}

            </Group>
            <Stack>
                {Object.entries(setting.settings).map(([name, setting]) => <SettingDispatch name={name} setting={setting} />)}
            </Stack>
        </Stack>
    )
}

function DescriptionLabel({ label, description }: { label: string, description?: string }) {
    let descriptionLabel = <Text tt="capitalize" ta="center">{deslugify(label)}</Text>
    if (description) {
        descriptionLabel = (
            <Tooltip label={description}>
                {descriptionLabel}
            </Tooltip>
        )
    }

    return descriptionLabel
}