export interface Roulette {
    name: string;
    slug: string;
    image: string;
    description: string;
    explanation: any;
}

export interface RouletteSettings {
    [settings_group: string]: RouletteSettingsGroup
}

export interface RouletteSettingsGroup {
    displayName: string;
    description?: string;
    settings: {
        [key: string]: Setting | CustomizablePreset;
    }
}

type SettingValueType = string | boolean | number | string[]
type SettingType = "options" | "boolean" | "number"  | "string" | "list"
export interface Setting {
    type: SettingType;
    default: SettingValueType;
    displayName?: string;
    description?: string;
    options?: string[] // for options inputs
    prefix?: string; // for string or number inputs
    suffix?: string; // for string or number inputs
}

export interface CustomizablePreset {
    options: string[];
    default: string;
    displayName?: string;
    description?: string;
    settings: {
        [setting: string]: Setting
    }
    presets: {
        [preset: string]: {
            [setting: string]: SettingValueType
        };
    }
}

export interface RouletteStatistics {
    times_started: number;
    times_completed: number;
    first_played: Date | null;
    last_played: Date | null;
    first_completed: Date | null;
    last_completed: Date | null;
}

export const InitialStatistics: RouletteStatistics = {
    times_started: 0,
    times_completed: 0,
    first_played: null,
    last_played: null,
    first_completed: null,
    last_completed: null,
}