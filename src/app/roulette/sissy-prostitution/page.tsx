'use client'
import Configurator from "@/app/components/roulette/Configurator";
import { RouletteStatistics, Roulette, InitialStatistics, RouletteSettings, CustomizablePreset } from "@/app/roulette-types";
import { AppShell, Container } from "@mantine/core";

export default function Home() {
    return (
        <AppShell.Main mt="md">
            <Container fluid>
                <Configurator roulette={SissyProstitution} settings={SissyProstitutionSettings} />
            </Container>
        </AppShell.Main>
    )
}

export const SissyProstitution: Roulette = {
    name: "Sissy Prostitution",
    slug: "sissy-prostitution",
    image: "sissy-prostitution.png",
    description: "", // short description for landing page
    explanation: `
    <p>Multi-day or single-day experience. For a multi-day experience, remain in chastity until you have met your freedom goal and keep track of your savings and freedom goal progress. For a single-day experience, put on chastity (or not) and play!</p>

<p>You have been captured and forced to work in a brothel. Your pimp put you in chastity and you must save enough to pay him for your freedom. You need to work exactly one session each day (must at least go to sleep in between sessions). You should roll for and completely service as many clients as you can during the session. At the end of your session, pay your pimp your daily fee from your earnings that day, and add whatever is left to your savings.</p>

<p>If you don't earn your daily fee during the session, pay from your savings or add the amount you are short to your freedom goal. Then, your pimp will punish based on the remaining fee. Afterwards, a slave task will be rolled for you to complete by your next session.</p>

<p>Difficulties:  <ul><li>Easy: $300 per hour, $3000 freedom goal</li><li>Normal: $350 per hour, $8000 freedom goal</li><li>Hard: $400 per hour, $12000 freedom goal</ul></p>

<p>Durations:  - Short: 1 hour session  - Normal: 2 hour session  - Long: 3 hour session</p>

<p>Dice Roll Modifiers (trips, quads, quints): - trips (three of the same): Feeling slutty, deepthroat is free for this client (if requested) - quads (four of the same): Feeling extra slutty, deepthroat and anal is free for this client (if requested) - quints (five of the same): You're internalizing your status as an object for men's enjoyment, this client gets serviced for free.</p>

<p>For those settings their own options, the game is balanced based on the following facts: - The expected earnings value from each client is $113.3 - The expected time per client is 12 minutes doing tasks and 5 minutes preparing / transitioning between tasks: 17 minutes per client. - Loss from any additional modes is not accounted for. Be prepared to work hard, get lucky, or receive punishment if you stack a lot of additional modes. - The &quot;No More Anal&quot; side button enables mouth whore mode, but will refund half of the current customer's charges.</p>

<p>Interactive tease based on https://www.faproulette.co/12816/daily-sissy-prostitute/ and https://www.faproulette.co/13772/sissy-whore-ordeal/ with a my own twists, changes, and additions. This tease is packed with features not present in the faproulettes: positions, oral-only mode, cumshots, and more!</p>
    `, // long explainer for configuration page
}

const SissyProstitutionSettings: RouletteSettings = {
    options: {
        displayName: "Options",
        description: "",
        settings: {
            untimed: { type: "boolean", default: false },
            difficulty: {
                default: "normal",
                options: ["easy", "normal", "hard"],
                settings: {
                    hourly_fee: { type: "number", default: 350, prefix: "$" },
                    debt: { type: "number", default: 8000, prefix: "$" },
                },
                presets: {
                    easy: {
                        hourly_fee: 300,
                        debt: 3000,
                    },
                    normal: {
                        hourly_fee: 350,
                        debt: 8000,
                    },
                    hard: {
                        hourly_fee: 400,
                        debt: 12000,
                    },
                }
            },
            session_duration: {
                default: "normal",
                options: ["short", "normal", "long"],
                settings: {
                    duration: { type: "number", default: 2, suffix: "hrs" }
                },
                presets: {
                    short: { duration: 1 },
                    normal: { duration: 2 },
                    long: { duration: 3 },
                }
            },
            //task_time_multiplier:
            //balancing_method: 
        }
    },
    modes: {
        displayName: "Modes",
        description: "Additional modes that can modify game play. Generally, each mode will make your experience more challenging.",
        settings: {
            enslaved: { type: "boolean", default: false, description: "Wear a collar at all times, complete a slave task after every session." },
            mouth_whore: { type: "boolean", default: false, description: "Oral tasks only." },
            painslut: { type: "boolean", default: false, description: "Every client will flog you. Ensure flogging is enabled." },
            kinky_clientele: { type: "boolean", default: false, description: "Every client will have a kink." },
            cumshots: { type: "boolean", default: false, description: "After completing all sexual tasks for a client, they will cum in or on you." },
            positions: { type: "boolean", default: true, description: "Client chooses the position for each task." },
            //poorly_behaved: {type: "boolean", default: false, description: "Be punished for the equivalent of $50 each session"},
            //cock_hungry: {type: "boolean", default: false, description: "Give every client a free blowjob"}
        }
    },
    kinks_and_toys: {
        displayName: "Kinks & Toys",
        description: "Select which kinks and toys you would like to experience.",
        settings: {
            dildos: { type: "list", default: ["Small", "Medium", "Large"] },
            buttplug: { type: "boolean", default: true },
            anal_hook: { type: "boolean", default: false },
            mouth_gag: { type: "boolean", default: true },
            collar: { type: "boolean", default: true },
            handcuffs: { type: "boolean", default: true },
            blindfold: { type: "boolean", default: true },
            nipple_clamps: { type: "boolean", default: true },
            rope_bondage: { type: "boolean", default: false },
            flogging: { type: "boolean", default: false },
            bodywriting: { type: "boolean", default: false },
        }
    }
}

export interface SPStatistics extends RouletteStatistics {
    men_serviced: number;
    sizes_serviced: {
        [size: string]: number,
    }
    blowjobs_given: number;
    blowjobs_given_free: number;
    deepthroats_given: number;
    anal_received: number;
    cumshots_received: {
        chest: number,
        face: number,
        mouth: number,
        tongue: number,
        throat: number,
        back: number,
        stomach: number,
        ass: number
    };
    positions_worked: {
        oral: {
            kneel_wall: number,
            kneel_floor: number,
            off_bed: number,
            kneel_look_up: number,
            stomach_wall: number,
            stomach_floor: number,
            doggy_wall: number,
            doggy_floor: number,
            back_wall: number,
        },
        anal: {
            lie_back: number,
            lie_side: number,
            lie_stomach: number,
            doggy_wall: number,
            stand_wall: number,
            stand_hand: number,
            face_down: number,
            squat_chair: number,
            squat_floor: number,
        }
    };
    toys_used: {
        buttplug: number,
        mouth_gag: number,
        collar: number,
        blindfold: number,
        nipple_clamps: number,
        handcuffs: number,
        rope_bondage: number,
        bodywriting: number,
        anal_hook: number,
    };
    hours_worked: number;
    hours_mouth_whore: number,
    money_earned: number;
    punishment_fees: number,
    flogs_received: number,
    kinks_fulfilled: number,
    slave_tasks_completed: number,
}

const InitialSPStatistics: SPStatistics = {
    ...InitialStatistics,
    men_serviced: 0,
    sizes_serviced: {},
    blowjobs_given: 0,
    blowjobs_given_free: 0,
    deepthroats_given: 0,
    anal_received: 0,
    cumshots_received: {
        chest: 0,
        face: 0,
        mouth: 0,
        tongue: 0,
        throat: 0,
        back: 0,
        stomach: 0,
        ass: 0
    },
    positions_worked: {
        oral: {
            kneel_wall: 0,
            kneel_floor: 0,
            off_bed: 0,
            kneel_look_up: 0,
            stomach_wall: 0,
            stomach_floor: 0,
            doggy_wall: 0,
            doggy_floor: 0,
            back_wall: 0,
        },
        anal: {
            lie_back: 0,
            lie_side: 0,
            lie_stomach: 0,
            doggy_wall: 0,
            stand_wall: 0,
            stand_hand: 0,
            face_down: 0,
            squat_chair: 0,
            squat_floor: 0,
        }
    },
    toys_used: {
        buttplug: 0,
        mouth_gag: 0,
        collar: 0,
        blindfold: 0,
        nipple_clamps: 0,
        handcuffs: 0,
        rope_bondage: 0,
        bodywriting: 0,
        anal_hook: 0,
    },
    hours_worked: 0,
    hours_mouth_whore: 0,
    money_earned: 0,
    punishment_fees: 0,
    flogs_received: 0,
    kinks_fulfilled: 0,
    slave_tasks_completed: 0,
}