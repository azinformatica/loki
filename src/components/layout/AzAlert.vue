<template>
    <div v-if="accessible" class="az-alert-accessible">
        <v-snackbar v-model="show" :color="color" right top :timeout="timeout">
            <v-icon v-if="statusIcon" class="mr-2" small color="white" aria-hidden="true">{{ statusIcon }}</v-icon>
            <span :style="style" aria-hidden="true">{{ text }}</span>
            <a
                v-if="hasButtom"
                role="button"
                tabindex="0"
                @click="undoAction"
                @keydown.enter="undoAction"
                :style="styleButtom"
            >
                {{ mensageButtom }}
            </a>
            <v-btn plain @click="show = false" :style="styleButtomClose" :aria-label="closeButtonLabel">
                <v-icon small :color="iconColor" aria-hidden="true">mdi-close</v-icon>
            </v-btn>
        </v-snackbar>
        <div class="az-alert-sr-only" role="status" aria-live="polite" aria-atomic="true">
            {{ politeAnnouncement }}
        </div>
        <div class="az-alert-sr-only" role="alert" aria-live="assertive" aria-atomic="true">
            {{ assertiveAnnouncement }}
        </div>
    </div>
    <v-snackbar v-else v-model="show" :color="color" right top :timeout="timeout">
        <span :style="style">{{ text }}</span>
        <a v-if="hasButtom" @click="undoAction" :style="styleButtom">{{ mensageButtom }}</a>
        <v-btn plain @click="show = false" :style="styleButtomClose">
            <v-icon small :color="iconColor">mdi-close</v-icon>
        </v-btn>
    </v-snackbar>
</template>

<script>
import mutationTypes from '@azinformatica/loki/src/store/mutation-types'

const ERROR_TYPE = 'error'
const ANNOUNCEMENT_DELAY_MS = 150
const STATUS_ICONS = {
    success: 'mdi-check-circle',
    error: 'mdi-alert-circle',
    warning: 'mdi-alert',
    info: 'mdi-information',
}

export default {
    name: 'AzAlert',
    props: {
        accessible: {
            type: Boolean,
            default: false,
        },
        closeButtonLabel: {
            type: String,
            default: 'Fechar mensagem',
        },
    },
    data() {
        return {
            text: '',
            color: '',
            iconColor: '',
            show: false,
            hasButtom: false,
            style: '',
            styleButtom: '',
            mensageButtom: '',
            timeout: 6000,
            styleButtomClose: '',
            alertIcon: '',
            politeAnnouncement: '',
            assertiveAnnouncement: '',
            announcementTimer: null,
        }
    },
    computed: {
        statusIcon() {
            if (this.alertIcon) return this.alertIcon
            const key = (this.color || '').toLowerCase().trim()
            return STATUS_ICONS[key] || ''
        },
    },
    methods: {
        async undoAction() {
            const rollback = true
            await this.$store.commit(mutationTypes.ROLLBACK_ACTION, rollback)
            this.show = false
        },
        announce(message, interrupt) {
            clearTimeout(this.announcementTimer)
            this.politeAnnouncement = ''
            this.assertiveAnnouncement = ''
            this.announcementTimer = setTimeout(() => {
                if (interrupt) {
                    this.assertiveAnnouncement = message
                } else {
                    this.politeAnnouncement = message
                }
            }, ANNOUNCEMENT_DELAY_MS)
        },
    },
    created: function () {
        this.stopWatchingAlert = this.$store.watch(
            (state) => state.loki.alert,
            () => {
                const alert = this.$store.state.loki.alert
                if (alert && alert.message !== '') {
                    this.show = true
                    this.text = alert.message
                    this.hasButtom = alert.hasButtom
                    this.color = alert.type
                    this.style = alert.style
                    this.styleButtom = alert.styleButtom
                    this.iconColor = alert.iconColor
                    this.mensageButtom = alert.mensageButtom
                    this.timeout = alert.timeOut
                    this.styleButtomClose = alert.styleButtomClose
                    this.alertIcon = alert.icon || ''
                    if (this.accessible) {
                        this.announce(alert.message, alert.type === ERROR_TYPE || alert.interrupt === true)
                    }
                }
            }
        )
    },
    beforeDestroy() {
        clearTimeout(this.announcementTimer)
        if (this.stopWatchingAlert) this.stopWatchingAlert()
    },
}
</script>

<style lang="stylus" scoped>
v-snackbar
    width: 12px !important
</style>

<style lang="stylus">
.az-alert-sr-only
    position absolute !important
    width 1px !important
    height 1px !important
    padding 0 !important
    margin -1px !important
    overflow hidden !important
    clip rect(0, 0, 0, 0) !important
    white-space nowrap !important
    border 0 !important
</style>
