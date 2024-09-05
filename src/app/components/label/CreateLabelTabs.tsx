import { Tabs } from "@mantine/core";
import { LabelForm } from "./LabelForm";
import { LabelCategoryForm } from "./LabelCategoryForm";
import { LabelCategory } from "@/app/kdb-types";

export function CreateLabelTabs({ labelCategories: tagGroups, userSettings, reload }: { labelCategories: LabelCategory[], userSettings?: any, reload: any }) {
    return (
        <Tabs variant="pills" defaultValue="label">
            <Tabs.List justify="center">
                <Tabs.Tab value="label"> Label </Tabs.Tab>
                <Tabs.Tab value="category"> Label Category </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="label">
                <LabelForm labelCategories={tagGroups} userSettings={userSettings} callback={reload} />
            </Tabs.Panel>

            <Tabs.Panel value="category">
                <LabelCategoryForm callback={reload} />
            </Tabs.Panel>
        </Tabs>
    )
}