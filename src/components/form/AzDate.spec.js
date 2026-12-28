import AzDate from './AzDate'
import { createLocalVue, shallowMount } from '@vue/test-utils'
import Vuetify from 'vuetify'
import Vue from 'vue'

Vue.use(Vuetify)
const localVue = createLocalVue()
localVue.directive('validate', {})
localVue.directive('mask', {})

describe('AzDate', () => {
    let wrapper

    const mountComponent = (propsData = {}) =>
        shallowMount(AzDate, {
            localVue,
            vuetify: new Vuetify(),
            propsData,
            provide: { $validator: {} },
            mocks: { errors: { collect: () => [] }, moment: jest.fn() },
        })

    afterEach(() => {
        wrapper.destroy()
        document.body.innerHTML = ''
    })

    describe('without accessible prop', () => {
        it('Keeps the calendar append icon and does not add the accessible texts', () => {
            wrapper = mountComponent({ label: 'Início Vigência', isRequired: true })
            const campo = wrapper.find('.az-date-date-input')

            expect(campo.attributes('appendicon')).toBe('mdi-calendar')
            expect(campo.attributes('aria-required')).toBeUndefined()
            expect(campo.attributes('aria-describedby')).toBeUndefined()
            expect(wrapper.find('.az-date-sr-only').exists()).toBe(false)
        })

        it('Does not pass persistentPlaceholder when the prop is not set', () => {
            wrapper = mountComponent()

            expect(wrapper.vm.persistentPlaceholder).toBeUndefined()
        })

        it('Does not move focus when the calendar opens and closes', async () => {
            wrapper = mountComponent()
            const focusDay = jest.spyOn(wrapper.vm, 'focusDayInCalendar')
            const focusInput = jest.spyOn(wrapper.vm, 'focusDateInput')

            wrapper.vm.openMenuDate()
            await wrapper.vm.$nextTick()
            wrapper.vm.pickDateEvent()
            await wrapper.vm.$nextTick()

            expect(focusDay).not.toHaveBeenCalled()
            expect(focusInput).not.toHaveBeenCalled()
        })
    })

    describe('calendar and clock buttons', () => {
        const fieldWithIcon = (inputClass, id) =>
            `<div class="${inputClass}"><div class="v-input__icon--append">` +
            `<button class="v-icon" id="${id}"></button></div></div>`

        const mountWithIcons = (propsData) => {
            wrapper = mountComponent(propsData)
            wrapper.vm.$el.innerHTML =
                fieldWithIcon('az-date-date-input', 'calendar') + fieldWithIcon('az-date-time-input', 'clock')
            wrapper.vm.describeOpenButtons()
        }

        it('Keeps the buttons in the tab order and names them after the field', () => {
            mountWithIcons({ ariaLabel: 'Data de entrada' })
            const calendar = wrapper.vm.$el.querySelector('#calendar')
            const clock = wrapper.vm.$el.querySelector('#clock')

            expect(calendar.getAttribute('tabindex')).toBeNull()
            expect(calendar.getAttribute('aria-label')).toBe('Abrir calendário de Data de entrada')
            expect(calendar.getAttribute('aria-haspopup')).toBe('dialog')
            expect(calendar.getAttribute('aria-expanded')).toBe('false')
            expect(clock.getAttribute('tabindex')).toBeNull()
            expect(clock.getAttribute('aria-label')).toBe('Abrir relógio de Data de entrada')
        })

        it('Uses generic names when the field has no name', () => {
            mountWithIcons({})

            expect(wrapper.vm.$el.querySelector('#calendar').getAttribute('aria-label')).toBe('Abrir calendário')
            expect(wrapper.vm.$el.querySelector('#clock').getAttribute('aria-label')).toBe('Abrir relógio')
        })

        it('Marks the calendar button as expanded while the calendar is open', async () => {
            mountWithIcons({ label: 'Início Vigência' })

            wrapper.vm.dialogDate = true
            wrapper.vm.describeOpenButtons()

            expect(wrapper.vm.$el.querySelector('#calendar').getAttribute('aria-expanded')).toBe('true')
        })

        it('Does not change buttons of other date fields on the page', () => {
            document.body.innerHTML = fieldWithIcon('az-date-date-input', 'other')
            mountWithIcons({ label: 'Início Vigência' })

            expect(document.getElementById('other').getAttribute('aria-label')).toBeNull()
        })
    })

    describe('with accessible prop', () => {
        it('Sets required and format hint keeping the append icon', () => {
            wrapper = mountComponent({ accessible: true, ariaLabel: 'Início Vigência', isRequired: true })
            const campo = wrapper.find('.az-date-date-input')

            expect(campo.attributes('aria-label')).toBe('Início Vigência')
            expect(campo.attributes('aria-required')).toBe('true')
            expect(campo.attributes('aria-describedby')).toBe(wrapper.vm.formatHintId)
            expect(campo.attributes('appendicon')).toBe('mdi-calendar')
            expect(wrapper.find('.az-date-sr-only').text()).toBe('Formato dia, mês e ano.')
        })

        it('Does not set aria-required when the field is not required', () => {
            wrapper = mountComponent({ accessible: true, ariaLabel: 'Início Vigência' })

            expect(wrapper.find('.az-date-date-input').attributes('aria-required')).toBeUndefined()
        })

        it('Names the calendar button after the field', () => {
            wrapper = mountComponent({ accessible: true, label: 'Data Reavaliação' })

            expect(wrapper.vm.computedCalendarButtonLabel).toBe('Abrir calendário de Data Reavaliação')
        })

        it('Uses the texts passed by props', () => {
            wrapper = mountComponent({
                accessible: true,
                calendarButtonLabel: 'Escolher data',
                formatHint: 'Use dd/mm/aaaa.',
            })

            expect(wrapper.vm.computedCalendarButtonLabel).toBe('Escolher data')
            expect(wrapper.vm.computedFormatHint).toBe('Use dd/mm/aaaa.')
        })

        it('Describes month, day and year when the format is MM/DD/YYYY', () => {
            wrapper = mountComponent({ accessible: true, dateFormat: 'MM/DD/YYYY' })

            expect(wrapper.vm.computedFormatHint).toBe('Formato mês, dia e ano.')
        })

        it('Moves focus to the calendar on open and back to the input on close', async () => {
            wrapper = mountComponent({ accessible: true })
            const focusDay = jest.spyOn(wrapper.vm, 'focusDayInCalendar').mockImplementation(() => {})
            const focusInput = jest.spyOn(wrapper.vm, 'focusDateInput').mockImplementation(() => {})

            wrapper.vm.openMenuDate()
            await wrapper.vm.$nextTick()
            expect(focusDay).toHaveBeenCalled()

            wrapper.vm.pickDateEvent()
            await wrapper.vm.$nextTick()
            expect(focusInput).toHaveBeenCalled()
        })

        it('Focuses the selected day inside the calendar', () => {
            jest.useFakeTimers()
            wrapper = mountComponent({ accessible: true })
            const calendar = document.createElement('div')
            calendar.innerHTML = `
                <div class="v-date-picker-table">
                    <button class="v-btn">1</button>
                    <button class="v-btn v-btn--active">15</button>
                </div>`
            document.body.appendChild(calendar)
            wrapper.vm.$refs.menu = { $refs: { content: calendar } }

            wrapper.vm.focusDayInCalendar()
            jest.runAllTimers()

            expect(document.activeElement.textContent).toBe('15')
            jest.useRealTimers()
        })
    })
})
