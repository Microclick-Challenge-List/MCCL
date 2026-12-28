import { store } from "../main.js";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchOGEditors, fetchList } from "../content.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <table class="list" v-if="list">
                    <tr v-for="([level, err], i) in list">
                        <td class="rank">
                            <p v-if="i + 1 <= 100" class="type-label-lg">#{{ i + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == i, 'error': !level }">
                            <button @click="selected = i">
                                <span class="type-label-lg">{{ level?.name || \`Error (\${err}.json)\` }}</span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">FPS</div>
                            <p>{{ level.fps || 'Any' }}</p>
                        </li>
                    </ul>
                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 100"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else-if="selected +1 <= 100"><strong>100%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}</p>
                            </td>
                        </tr>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev/" target="_blank">TheShittyList</a></p>
                    </div>
                    <template v-if="editors">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    <template v-if="ogeditors">
                        <h3>OG List Editors</h3>
                        <ol class="ogeditors">
                            <li v-for="editor in ogeditors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h3>Submission Requirements</h3>
                    <p>
                        - Achieved the record without using hacks (anything up to 360 FPS is allowed including Physics Bypass, any usage of CBF is banned).
                    </p>
                    <p>
                        - Achieved the record on the level that is listed on the site - please check the level ID before you submit a record.
                    </p>
                    <p>
                        - Have either source audio or clicks/taps in the video. Edited audio only does not count.
                    </p>
                    <p>
                        - The recording must have a previous attempt and entire death animation shown before the completion, unless the completion is on the first attempt. Everyplay records are exempt from this.
                    </p>
                    <p>
                        - The recording must also show the player hit the endwall, or the completion will be invalidated.
                    </p>
                    <p>
                        - Challenges must have to be up to 29 seconds maximum (either you want tiny or short length for your own level).
                    </p>
                    <p>
                        - Any form of hardware abuse is not allowed for swiftclick challenges.
                    </p>
                    <p>
                        - Once a level falls onto the Legacy List, we no longer accept the records for them.
                    </p>
                    <h3>Information</h3>
                    <p>
                        The Microclick Challenge List (MCCL) is a community-run <a style="color: #03bafc" href="https://en.wikipedia.org/wiki/Geometry_Dash">Geometry Dash</a> list that ranks the top 100 hardest micro-click challenges in the game. Micro-clicks involve performing extremely short taps within precise frame windows, where even a single frame can determine whether an attempt succeeds or fails. These challenges test a player's timing, precision, and consistency across various gamemodes, including Wave, Robot, and Ship.
                    </p>
                    <p>
                        The purpose of the MCCL is to document and rank some of the most difficult micro-click challenges in Geometry Dash. Rankings are determined by several factors, including input tightness, consistency, gameplay speed, and overall execution difficulty. The challenges featured on the list are intended to push the limits of human precision and demonstrate the level of control required to complete them.
                    </p>
                    <p>
                        Originally established in 2020, the list eventually became inactive and remained that way for approximately four years. It has now returned with Version 2, introducing revised rules and standards to better reflect the current state of micro-click challenges. These changes also include stricter regulations against hardware abuse, such as using external devices or software to automate rapid inputs. Any completion or verification found to involve these methods will be automatically rejected.
                    </p>
                    <p>
                        The revival was carried out with opakue's agreement, with special thanks to pixelfactorial for taking the initiative to bring the MCCL back. Their efforts in restoring the list, rebuilding its structure, and helping renew interest in the community have made this new version possible.
                    </p>
                    <p>
                        The MCCL is an independent, fan-made project and is not affiliated with, endorsed by, or associated with RobTopGames AB®. Like other community-maintained projects, including TSL (The Shitty List), TLL (The Layout List), and DDL (Denouement Demon List), it is operated independently by members of the Geometry Dash community.
                    </p>
                    <p>
                        List icon PFP by opakue.
                        Repository owned by pixelfactorial (pixel).
                    </p>
                    </template>
                    <h3>Cascading Menu Links</h3>
                    <p>
                        First Version of MCCL (Discontinued Google Site):
                        <a style="color: #03bafc" href="https://sites.google.com/view/microclickchallengelist">Main List</a>
                    </p>
                    <p>
                        Old & Abandoned Microclick Challenge List Site:
                        <a style="color: #03bafc" href="https://sites.google.com/view/microclickchallenges">Micro Click Challenges</a>
                    </p>
                    <p>
                        The MCCL Hardware Outrage:
                        <a style="color: #03bafc" href="https://sites.google.com/view/microclickchallengeslist">MCCL</a>
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        ogeditors: [],
        loading: true,
        selected: 0,
        errors: [],
        roleIconMap,
        store
    }),
    computed: {
        level() {
            return this.list[this.selected][0];
        },
        video() {
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    async mounted() {
        // Hide loading spinner
        this.list = await fetchList();
        this.editors = await fetchEditors();
        this.ogeditors = await fetchOGEditors();

        // Error handling
        if (!this.list) {
            this.errors = [
                "Failed to load list. Retry in a few minutes or notify list staff.",
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load level. (${err}.json)`;
                    })
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.")
            }
            if (!this.ogeditors) {
                this.errors.push("Failed to load OG list editors.")
            }
        }

        this.loading = false;
    },
    methods: {
        embed,
        score,
    },
};
