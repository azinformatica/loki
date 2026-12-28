<template>
    <div style="display: flex">
        <div v-bind:style="dateTime ? 'width: 60%' : 'width: 100%'">
            <v-dialog
                ref="menu"
                :close-on-content-click="false"
                v-model="dialogDate"
                nudge-right="450"
                nudge-bottom="120"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="290px"
                v-if="!isDisabled"
            >
                <v-date-picker
                    v-model="date"
                    :value="value"
                    :locale="currentLanguage"
                    @input="updateModelDate($event), pickDateEvent()"
                    :min="minDate"
                    :max="maxDate"
                    class="az-date"
                />
            </v-dialog>
            <v-text-field
                ref="dateInput"
                :aria-label="ariaLabel"
                :aria-required="accessible && isRequired ? 'true' : undefined"
                :aria-describedby="accessible ? formatHintId : undefined"
                v-validate="checkDate"
                @focus="changeFocus"
                @blur="changeFocus"
                :name="nameDate"
                :error-messages="errors.collect(`${nameDate}`)"
                v-model="dateFormatted"
                :label="label"
                v-mask="'##/##/####'"
                :placeholder="placeholderDate"
                :disabled="isDisabled"
                :min-date="minDate"
                :max-date="maxDate"
                :persistentPlaceholder="persistentPlaceholder"
                append-icon="mdi-calendar"
                class="az-date-date-input"
                @click:append="openMenuDate"
                @keyup="validateAndParseDate(dateFormatted)"
            >
                <template v-slot:label v-if="this.$slots['label-date']">
                    <slot name="label-date" />
                </template>
                <template v-slot:append-outer v-if="this.$slots['append-outer']">
                    <slot name="append-outer" />
                </template>
                <template v-slot:append v-if="this.$slots['append']">
                    <v-btn icon @click="openMenuDate">
                        <v-icon small>mdi-calendar</v-icon>
                    </v-btn>
                    <slot name="append" />
                </template>
            </v-text-field>
            <span v-if="accessible" :id="formatHintId" class="az-date-sr-only">{{ computedFormatHint }}</span>
        </div>
        <div v-if="dateTime" style="margin-left: 10px; width: 40%">
            <v-dialog
                ref="menu"
                :close-on-content-click="false"
                v-model="dialogTime"
                nudge-right="540"
                nudge-bottom="120"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="290px"
                v-if="!isDisabled"
            >
                <v-time-picker
                    v-if="dialogTime"
                    v-model="time"
                    :locale="currentLanguage"
                    @click:hour="changeHour($event)"
                    @click:minute="changeMinute($event)"
                    format="24hr"
                    class="az-date"
                />
            </v-dialog>
            <v-text-field
                v-validate="{ required: isRequired }"
                :name="nameHour"
                :error-messages="errors.collect(`${nameHour}`)"
                :disabled="isDisabled"
                v-model="timeFormatted"
                v-mask="'##:##'"
                :placeholder="placeholderHour"
                append-icon="mdi-clock-outline"
                class="az-date-time-input"
                @click:append="openMenuTime"
                @focus="selectContentInputHour"
                @blur="validateTimeEvent(), updateModelTime(time)"
            />
        </div>
    </div>
</template>

<script>
export default {
    props: {
        ariaLabel: {
            type: String,
            required: false,
            default: null,
        },
        dateFormat: {
            type: String,
            default: 'DD/MM/YYYY',
            validator: function (value) {
                return ['DD/MM/YYYY', 'MM/DD/YYYY'].indexOf(value) !== -1
            },
        },
        limparData: {
            type: Boolean,
            default: false,
        },
        dateTime: {
            type: Boolean,
            default: false,
        },
        value: {
            type: String,
            default: '',
        },
        label: {
            type: String,
            default: '',
        },
        isRequired: {
            type: Boolean,
            default: false,
        },
        nameDate: {
            type: String,
            default: '',
        },
        placeholderDate: {
            type: String,
            default: 'DD/MM/YYYY',
        },
        nameHour: {
            type: String,
            default: '',
        },
        placeholderHour: {
            type: String,
            default: 'HH:mm',
        },
        isDisabled: {
            type: Boolean,
            default: false,
        },
        minDate: {
            type: String,
        },
        maxDate: {
            type: String,
        },
        persistentPlaceholder: {
            type: Boolean,
            default: undefined,
        },
        accessible: {
            type: Boolean,
            default: false,
        },
        calendarButtonLabel: {
            type: String,
            default: null,
        },
        formatHint: {
            type: String,
            default: null,
        },
    },
    inject: ['$validator'],
    data() {
        return {
            date: null,
            dateFormatted: null,
            dateInvalid: false,
            hour: null,
            minute: null,
            time: null,
            timeFormatted: null,
            dialogDate: false,
            dialogTime: false,
            reverseDateFormatObj: {
                'DD/MM/YYYY': 'YYYY-MM-DD',
                'MM/DD/YYYY': 'YYYY-DD-MM',
            },
            focus: false,
            calendarFocusTimer: null,
        }
    },
    computed: {
        formatHintId() {
            return `az-date-format-hint-${this._uid}`
        },
        computedCalendarButtonLabel() {
            if (this.calendarButtonLabel) return this.calendarButtonLabel
            const fieldName = this.ariaLabel || this.label
            return fieldName ? `Abrir calendário de ${fieldName}` : 'Abrir calendário'
        },
        computedClockButtonLabel() {
            const fieldName = this.ariaLabel || this.label
            return fieldName ? `Abrir relógio de ${fieldName}` : 'Abrir relógio'
        },
        computedFormatHint() {
            if (this.formatHint) return this.formatHint
            return this.dateFormat === 'MM/DD/YYYY' ? 'Formato mês, dia e ano.' : 'Formato dia, mês e ano.'
        },
        reverseDateFormat() {
            return this.reverseDateFormatObj[this.dateFormat]
        },
        currentLanguage() {
            return this.$vuetify.lang.current
        },
        checkDate() {
            return {
                required: this.isRequired,
                date_format: this.dateFormat === 'DD/MM/YYYY' ? 'dd/MM/yyyy' : 'MM/dd/yyyy',
                ...this.validateDate,
            }
        },
        validateDate() {
            const validationDate = {}

            if (this.isRequired) {
                validationDate.required = true
            }

            if (this.dateFormatted && this.dateFormatted.length === 10) {
                validationDate.date_format = this.dateFormat === 'DD/MM/YYYY' ? 'dd/MM/yyyy' : 'MM/dd/yyyy'

                if (this.maxDate) {
                    validationDate.before = this.moment(this.maxDate).add(1, 'days').format(this.dateFormat)
                }

                if (this.minDate) {
                    validationDate.after = this.moment(this.minDate).subtract(1, 'days').format(this.dateFormat)
                }
            }
            return validationDate
        },
    },
    watch: {
        value: {
            handler(val) {
                this.updateDateTimeByModel(val)
                this.updateValue(val)
            },
            immediate: true,
        },
        limparData(val) {
            if (val) {
                this.dateFormatted = null
            }
        },
        dialogDate(opened) {
            if (!this.accessible) return
            if (opened) {
                this.focusDayInCalendar()
            } else {
                this.focusDateInput()
            }
        },
    },
    mounted() {
        this.describeOpenButtons()
    },
    updated() {
        this.describeOpenButtons()
    },
    beforeDestroy() {
        clearTimeout(this.calendarFocusTimer)
    },
    methods: {
        getFormattedDate(day, month, year) {
            const getFnDateFormat = {
                'DD/MM/YYYY': function () {
                    return `${day}/${month}/${year}`
                },
                'MM/DD/YYYY': function () {
                    return `${month}/${day}/${year}`
                },
            }

            return getFnDateFormat[this.dateFormat]()
        },
        formatDate(date) {
            if (!date) return null

            const [year, month, day] = date.split('-')
            return this.getFormattedDate(day, month, year)
        },
        pickDateEvent() {
            this.dialogDate = false
        },
        validateAndParseDate(date) {
            if (!date || !this.dateStringIsValid(date) || this.dateMaxIsAllowed(date) || this.dateMinIsAllowed(date)) {
                if (date === null || date.length === 0) {
                    this.date = null
                    this.dateFormatted = ''
                    this.$emit('input', null)
                }
                return
            }

            const dateObj = this.getDayMonthYearFromDateString(date)

            this.date = `${dateObj.year}-${dateObj.month}-${dateObj.day}`
            this.updateModelDate(this.date)
        },
        getDayMonthYearFromDateString(date) {
            const dateFormated = date.replace(new RegExp('/', 'g'), '')
            const getFnDateFormat = {
                'DD/MM/YYYY': function () {
                    return {
                        day: dateFormated.substring(0, 2),
                        month: dateFormated.substring(2, 4),
                        year: dateFormated.substring(4, 8),
                    }
                },
                'MM/DD/YYYY': function () {
                    return {
                        day: dateFormated.substring(2, 4),
                        month: dateFormated.substring(0, 2),
                        year: dateFormated.substring(4, 8),
                    }
                },
            }

            return getFnDateFormat[this.dateFormat]()
        },
        dayIsValidForMonthAndYear(day, month, year) {
            let daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
            const isLeapYear = (!(year % 4) && year % 100) || !(year % 400)

            if (isLeapYear) {
                daysInMonth[1] = 29
            }

            return day > 0 && day <= daysInMonth[--month]
        },
        dateStringIsValid(date) {
            if (date.length < 8) return false

            const dateObj = this.getDayMonthYearFromDateString(date)

            const monthIsValid = Number(dateObj.month) > 0 && Number(dateObj.month) < 13
            const yearIsValid = Number(dateObj.year) > 999

            if (!monthIsValid || !yearIsValid) return false

            return this.dayIsValidForMonthAndYear(Number(dateObj.day), Number(dateObj.month), Number(dateObj.year))
        },
        timeStringIsValid() {
            if (!this.timeFormatted || this.timeFormatted.length < 5) return false

            const firstTimeDigit = Number(this.timeFormatted.substring(0, 2))
            const secondTimeDigit = Number(this.timeFormatted.substring(3, 5))

            return firstTimeDigit < 24 && secondTimeDigit < 60
        },
        validateTimeEvent() {
            if (!this.timeStringIsValid()) {
                this.time = null
                this.timeFormatted = ''
                return
            }

            this.hour = this.timeFormatted.substring(0, 2)
            this.minute = this.timeFormatted.substring(3, 5)

            this.time = this.hour + ':' + this.minute
        },
        changeHour(value) {
            this.hour = value
        },
        changeMinute(value) {
            this.minute = value
            this.dialogTime = false
            this.changeTimeEvent()
            this.updateModelTime()
        },
        changeTimeEvent() {
            this.timeFormatted = this.time
            this.$refs.menu.save(this.time)
        },
        openMenuDate() {
            this.dialogDate = true
        },
        focusDayInCalendar() {
            clearTimeout(this.calendarFocusTimer)
            this.calendarFocusTimer = setTimeout(() => {
                const calendar = this.$refs.menu && this.$refs.menu.$refs && this.$refs.menu.$refs.content
                if (!calendar) return
                const day =
                    calendar.querySelector('.v-date-picker-table .v-btn--active') ||
                    calendar.querySelector('.v-date-picker-table .v-date-picker-table__current') ||
                    calendar.querySelector('.v-date-picker-table .v-btn:not([disabled])')
                if (day) day.focus()
            }, 200)
        },
        focusDateInput() {
            clearTimeout(this.calendarFocusTimer)
            this.$nextTick(() => {
                const input = this.$refs.dateInput && this.$refs.dateInput.$refs.input
                if (input) input.focus()
            })
        },
        openMenuTime() {
            this.dialogTime = true
        },
        setEmptyTimeAndDate() {
            this.time = null
            this.timeFormatted = ''
            this.date = null
            this.dateFormatted = ''
        },
        updateModelDate(value) {
            this.dateInvalid = false
            if (this.time && value) {
                const dateTimeWithTimezone = this.buildDateTimeWithTimezone(value, this.time)
                const dateTimeTimezoneZero = this.getDateTimeZeroTimezone(dateTimeWithTimezone)
                this.$emit('input', dateTimeTimezoneZero)
                return
            }
            if (this.time && !value) {
                this.$emit('input', value)
                return
            }
            if (!this.time && !value) {
                this.$emit('input', null)
                return
            }
            if (!this.time) {
                const dateTimeWithTimezone = this.buildDateTimeWithTimezone(value, '00:00')
                const dateTimeTimezoneZero = this.getDateTimeZeroTimezone(dateTimeWithTimezone)
                this.$emit('input', dateTimeTimezoneZero)
                this.selectContentInputHour()
            }
        },
        updateModelTime() {
            const value = ('0' + this.hour).slice(-2) + ':' + ('0' + this.minute).slice(-2)
            if (this.date && value) {
                const dateTimeWithTimezone = this.buildDateTimeWithTimezone(this.date, value)
                const dateTimeTimezoneZero = this.getDateTimeZeroTimezone(dateTimeWithTimezone)
                this.$emit('input', dateTimeTimezoneZero)
                return
            }
            if (this.date && !value) this.$emit('input', this.date)
        },
        updateDateTimeByModel(modelVal) {
            const maxLengthOfModelDateWithTime = 28

            if (!modelVal || modelVal.length > maxLengthOfModelDateWithTime) {
                this.setEmptyTimeAndDate()
                return
            }

            if (this.dateTime) this.updateDateWithTimeByModel(modelVal)
            else this.updateDateWithoutTimeByModel(modelVal)
        },
        updateDateWithTimeByModel(modelVal) {
            const maxLengthOfModel = 28,
                dateModelLength = 10,
                dateModelWithSeparatorLength = 11

            if (modelVal.length > dateModelWithSeparatorLength && modelVal.length < maxLengthOfModel) {
                this.time = null
                this.timeFormatted = ''
                return
            } else if (modelVal && modelVal.length < dateModelLength) {
                this.date = null
                this.dateFormatted = ''
                return
            }

            if (modelVal.length === dateModelLength) {
                this.date = modelVal
                this.dateFormatted = this.formatDate(modelVal)
            } else if (modelVal.length === maxLengthOfModel) {
                const dateTime = this.getDateTimeWithSystemTimezone(modelVal)
                const splitDateTime = dateTime.split('T')
                this.date = splitDateTime[0]
                this.dateFormatted = this.formatDate(this.date)
                this.time = splitDateTime[1].substring(0, 5)
                this.changeTimeEvent()
            }
        },
        updateDateWithoutTimeByModel(modelVal) {
            const maxDateModelLength = 10

            if (modelVal.length < maxDateModelLength) {
                this.date = null
                this.dateFormatted = ''
                return
            }

            if (modelVal.length >= maxDateModelLength) {
                this.date = modelVal.substring(0, maxDateModelLength)
                this.dateFormatted = this.formatDate(this.date)
            }
        },
        getDateTimeWithSystemTimezone(dateTime) {
            const offset = this.getOffsetFromCurrentDateTime(dateTime)
            return this.moment(dateTime)
                .utcOffset(offset)
                .format(this.reverseDateFormat + 'THH:mm:ss.SSSZZ')
        },
        getDateTimeZeroTimezone(dateTime) {
            const offset = this.getOffsetFromCurrentDateTime(dateTime)
            return this.moment(dateTime)
                .utcOffset(offset)
                .format(this.reverseDateFormat + 'THH:mm:ss.SSSZZ')
        },
        buildDateTimeWithTimezone(date, time) {
            const seconds = '00'
            const dateTime = date + 'T' + time + ':' + seconds
            const offset = this.getOffsetFromCurrentDateTime(dateTime)
            return dateTime + offset
        },
        getOffsetFromCurrentDateTime(dateTime) {
            return this.moment(dateTime).tz(this.$store.state.loki.timezone).format('Z')
        },
        selectContentInputHour() {
            this.$nextTick(() => {
                const input = document.getElementsByName(this.nameHour)[0]
                if (input) {
                    input.setSelectionRange(0, 5)
                }
            })
        },
        updateValue(val) {
            if (val) {
                const dateTime = this.getDateTimeWithSystemTimezone(val)
                const splitDateTime = dateTime.split('T')
                this.date = splitDateTime[0]
                this.dateFormatted = this.formatDate(this.date)
                this.time = splitDateTime[1].substring(0, 5)
                this.timeFormatted = this.time.replace(':', '')
            }
        },
        dateMinIsAllowed(date) {
            if (this.minDate) {
                const dateObj = this.getDayMonthYearFromDateString(date)
                const minDateObj = this.getDayMonthYearFromDateString(this.moment(this.minDate).format('DD/MM/YYYY'))
                return this.moment(this.moment(`${dateObj.year}-${dateObj.month}-${dateObj.day}`)).isBefore(
                    this.moment(`${minDateObj.year}-${minDateObj.month}-${minDateObj.day}`)
                )
            }
            return false
        },
        dateMaxIsAllowed(date) {
            if (this.maxDate) {
                const dateObj = this.getDayMonthYearFromDateString(date)
                const maxDateObj = this.getDayMonthYearFromDateString(this.moment(this.maxDate).format('DD/MM/YYYY'))
                return this.moment(`${dateObj.year}-${dateObj.month}-${dateObj.day}`).isAfter(
                    this.moment(`${maxDateObj.year}-${maxDateObj.month}-${maxDateObj.day}`)
                )
            }
            return false
        },
        describeOpenButtons() {
            this.describeOpenButton('.az-date-date-input', this.computedCalendarButtonLabel, this.dialogDate)
            this.describeOpenButton('.az-date-time-input', this.computedClockButtonLabel, this.dialogTime)
        },
        describeOpenButton(inputSelector, label, expanded) {
            const button = this.$el.querySelector(`${inputSelector} .v-input__icon--append .v-icon`)
            if (!button) return
            button.setAttribute('aria-label', label)
            button.setAttribute('aria-haspopup', 'dialog')
            button.setAttribute('aria-expanded', String(expanded))
        },
        changeFocus(event) {
            if (event.type === 'focus') {
                this.focus = true
            } else if (event.type === 'blur') {
                this.focus = false
            }
        },
    },
}
</script>

<style lang="stylus">
.az-date-sr-only
    position absolute !important
    width 1px !important
    height 1px !important
    padding 0 !important
    margin -1px !important
    overflow hidden !important
    clip rect(0, 0, 0, 0) !important
    white-space nowrap !important
    border 0 !important

.az-date
    .v-picker__title
        padding 10px 15px

    .v-date-picker-title__date
        font-size 20px

    .v-time-picker-title__time .v-picker__title__btn, .v-time-picker-title__time span
        font-size 40px
        height 50px

    .v-time-picker-title
        -webkit-box-pack center
        -ms-flex-pack center
        justify-content center
</style>
